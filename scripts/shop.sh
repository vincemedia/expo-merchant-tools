#!/usr/bin/env bash
# Lifecycle for the single-host Compose template. Never source a shop's .env.
set -euo pipefail
umask 077
unset CHECKOUT_CASHIER_KEY CHECKOUT_SECRET CHECKOUT_RETURN_ORIGINS POS_LOCATION_KEYS WEBHOOK_URL WEBHOOK_SECRET
unset BSV_SECOND_BROADCASTER_URL BSV_VERIFICATION RATE_URL SECOND_RATE_URL MT_GRANTS MT_WEBHOOKS TILL_LOCATIONS HISTORICAL_RATE_URL MT_BROADCASTER COMPOSE_PROJECT_NAME COMPOSE_FILE COMPOSE_PROFILES STORE_DB_PASSWORD WALLET_DB_PASSWORD BSV_NETWORK CHAIN MERCHANT_ID STORE_HOST GATEWAY_HOST SHOP
root="$(cd "$(dirname "$0")/.." && pwd -P)"
action="${1:-}"
dir="${2:?Supply an absolute deployment directory}"
fail(){ echo "$*" >&2; exit 1; }
[[ "$dir" = /* && "$dir" != / ]] || fail 'Use an absolute, private deployment path.'
if [[ "$action" = restore ]]; then
  parent=$(cd "$(dirname "$dir")" && pwd -P)
  dir="$parent/$(basename "$dir")"
else
  dir=$(cd "$dir" && pwd -P)
fi
case "$dir" in "$root"|"$root"/*) fail 'Keep deployment files outside the repository.';; esac
verify_shop(){
  if [[ -f "$root/scripts/install.cjs" ]]; then
    (cd "$root" && node scripts/install.cjs --verify "$dir")
  else
    "$root/node_modules/.bin/tsx" "$root/scripts/install.ts" --verify "$dir"
  fi
}
compose(){ docker compose --env-file "$dir/.env" -f "$dir/compose.yaml" --profile public "$@"; }
digest(){ openssl dgst -sha256 -r "$1" | cut -d' ' -f1; }
project(){ sed -n 's/^COMPOSE_PROJECT_NAME=//p' "$dir/.env"; }
check_project(){
  name=$(project)
  [[ "$name" =~ ^merchant-[a-f0-9]{12}$ ]] || fail 'Unexpected project name'
}
psql_shop(){ compose exec -T "$1" psql -X -v ON_ERROR_STOP=1 -At -U postgres merchant -c "$2"; }
counts(){
  for service in db wallet-db; do
    psql_shop "$service" "select format('select %L, count(*) from %I;', tablename, tablename) from pg_tables where schemaname='public' order by tablename" |
      compose exec -T "$service" psql -X -v ON_ERROR_STOP=1 -At -U postgres merchant
  done
}
refresh_health(){
  node - "$dir" "$1" "${2:-}" <<'JS'
const fs=require('node:fs'),{X509Certificate}=require('node:crypto')
const dir=process.argv[2],path=dir+'/health/status.json',now=Date.now()
const row=fs.existsSync(path)?JSON.parse(fs.readFileSync(path)):{checked:0,backup:0}
row.expiry=Date.parse(new X509Certificate(fs.readFileSync(dir+'/storage.crt')).validTo)
if(process.argv[3]==='drill'){
  const report=JSON.parse(fs.readFileSync(process.argv[4]))
  if(!row.digest || report.digest!==row.digest || report.source!==row.project || !Number.isSafeInteger(report.at) || report.at<row.backup || report.at>now+60000) throw Error('Restore report must match the latest archive and shop')
  row.drill=report.at
}else{
  row[process.argv[3]]=now
  if(process.argv[3]==='backup'){
    row.digest=process.argv[4]
    row.project=fs.readFileSync(dir+'/.env','utf8').match(/^COMPOSE_PROJECT_NAME=(.+)$/m)[1]
  }
}
fs.writeFileSync(path+'.new',JSON.stringify(row))
fs.renameSync(path+'.new',path)
console.log('Storage TLS expires',new Date(row.expiry).toISOString(),'· Last snapshot',row.backup?new Date(row.backup).toISOString():'never')
if(process.argv[3]==='checked' && (!row.backup || now-row.backup>36*3600000)){
  console.error('Backup overdue. Run shop backup and verify the off-host copy.');process.exitCode=2
}
JS
}
resume=0
stage=''
part=''
locked=0
cleanup(){
  code=$?
  trap - EXIT
  if [[ "$resume" = 1 ]]; then compose start "${writers[@]}" || code=1; fi
  if [[ -n "$stage" ]]; then rm -rf "$stage"; fi
  if [[ -n "$part" ]]; then rm -f "$part"; fi
  if [[ "$locked" = 1 ]]; then rmdir "$dir/.maintenance"; fi
  exit "$code"
}
trap cleanup EXIT
trap 'exit 1' INT TERM
if [[ "$action" = restore ]]; then
  file="${3:?Supply trusted .age snapshot}" identity="${4:?Supply age identity file}" expected="${5:?Supply independently saved SHA-256}"
  [[ "$(digest "$file")" = "$expected" ]] || fail 'Snapshot fingerprint differs'
  mkdir -m 700 "$dir"
  stage=$(mktemp -d "$dir/.restore.XXXXXXXX")
  age -d -i "$identity" "$file" | tar -xzf - -C "$stage"
  [[ "$(docker version --format '{{.Server.Arch}}')" = "$(cat "$stage/arch")" ]] || fail 'Use the same Docker architecture'
  for f in .env merchant.key infra-config.yaml storage.crt storage.key Storagefile Caddyfile compose.yaml bin app health; do
    mv "$stage/$f" "$dir/$f"
  done
  # The source project and its volumes are never selected, even during a drill on the same host.
  source_project=$(project)
  new="merchant-$(openssl rand -hex 6)"
  [[ "$new" != "$(project)" ]] || fail 'Project collision'
  sed "s/^COMPOSE_PROJECT_NAME=.*/COMPOSE_PROJECT_NAME=$new/" "$dir/.env" > "$dir/.new"
  mv "$dir/.new" "$dir/.env"
  check_project
  [[ "$name" = "$new" && -z "$(docker volume ls -q --filter "name=^${new}_")" ]] || fail 'Choose a fresh deployment'
  node - "$stage/pos-state.json" <<'JS'
const state=JSON.parse(require('node:fs').readFileSync(process.argv[2]))
if(!state.sales || !state.cashiers || !state.nonces) throw Error('Missing gateway state')
JS
  compose up -d --wait db wallet-db
  for service in db wallet-db; do
    compose exec -T "$service" pg_restore --exit-on-error --single-transaction -U postgres -d merchant < "$stage/$service.dump"
  done
  counts > "$stage/after"
  cmp "$stage/counts" "$stage/after"
  # A snapshot can predate a revocation. Keep the audit rows, but never revive
  # dashboard access or the old deployment review on the replacement host.
  if [[ "$(psql_shop db "SELECT to_regclass('public.mt_pairings') IS NOT NULL")" = t ]]; then
    psql_shop db "BEGIN;
      UPDATE mt_pairings SET revoked=floor(extract(epoch from clock_timestamp())*1000)::bigint WHERE revoked IS NULL;
      UPDATE mt_launch SET review_scope=NULL, review_ref=NULL;
      COMMIT;" >/dev/null
  fi
  docker run --rm -i --network none -v "${name}_state:/state" postgres:16-alpine sh -ec 'umask 077; test ! -e /state/pos-state.json; cat > /state/pos-state.json' < "$stage/pos-state.json"
  compose stop db wallet-db
  node - "$dir/restore-report.json" "$source_project" "$expected" <<'JS'
require('node:fs').writeFileSync(process.argv[2],JSON.stringify({source:process.argv[3],digest:process.argv[4],at:Date.now()}),{flag:'wx'})
JS
  echo "Restored and checked both databases and gateway state in $SECONDS seconds. All services are stopped. Keep the original gateway offline before cutover."
  exit
fi
check_project
mkdir "$dir/.maintenance" || fail 'Another maintenance operation may be running.'
locked=1
mkdir -p "$dir/health"
case "$action" in
  backup)
    recipient="${3:?Supply a public age recipient}" dest="${4:?Supply an existing private backup directory}"
    [[ "$recipient" = age1* ]] || fail 'Use an age public recipient'
    dest=$(cd "$dest" && pwd -P)
    [[ "$dest" != "$dir" && "$dest" != "$dir/"* && "$dest" != "$root" && "$dest" != "$root/"* ]] || fail 'Store backups outside the shop and repository'
    file="$dest/$name-$(date -u +%Y%m%dT%H%M%SZ).tar.gz.age"
    [[ ! -e "$file" ]] || fail 'Snapshot exists'
    part=$(mktemp "$dest/.snapshot.XXXXXXXX")
    stage=$(mktemp -d "$dir/.snapshot.XXXXXXXX")
    docker version --format '{{.Server.Arch}}' > "$stage/arch"
    printf '' | age -r "$recipient" >/dev/null
    running=$(compose ps --services --status running)
    writers=()
    for service in edge store gateway secure-storage storage; do
      if grep -qx "$service" <<< "$running"; then writers+=("$service"); fi
    done
    if (( ${#writers[@]} )); then resume=1; compose stop "${writers[@]}"; fi
    for service in db wallet-db; do
      compose exec -T "$service" pg_dump -Fc -U postgres merchant > "$stage/$service.dump"
    done
    counts > "$stage/counts"
    docker volume inspect "${name}_state" >/dev/null
    docker run --rm --network none -v "${name}_state:/state:ro" postgres:16-alpine cat /state/pos-state.json > "$stage/pos-state.json"
    if [[ "$resume" = 1 ]]; then compose start "${writers[@]}"; resume=0; fi
    COPYFILE_DISABLE=1 tar -czf - -C "$dir" .env merchant.key infra-config.yaml storage.crt storage.key Storagefile Caddyfile compose.yaml bin app health -C "$stage" arch counts db.dump wallet-db.dump pos-state.json |
      age -r "$recipient" > "$part"
    mv "$part" "$file"
    part=''
    echo "Snapshot $file"
    sha=$(digest "$file")
    echo "Save this checksum separately $sha"
    refresh_health backup "$sha"
    ;;
  record-drill)
    refresh_health drill "${3:?Supply trusted restore-report.json}"
    ;;
  health|maintain)
    if ! openssl x509 -in "$dir/storage.crt" -noout -checkend 2592000; then
      [[ "$action" = maintain ]] || fail 'Renew storage TLS with shop maintain'
      stage=$(mktemp -d "$dir/.tls.XXXXXXXX")
      openssl req -x509 -newkey rsa:3072 -nodes -days 365 -subj /CN=secure-storage -addext subjectAltName=DNS:secure-storage -keyout "$stage/new.key" -out "$stage/new.crt" 2>/dev/null
      cp "$dir/storage.crt" "$dir/storage.key" "$stage/"
      mv "$stage/new.crt" "$dir/storage.crt"
      mv "$stage/new.key" "$dir/storage.key"
      if ! compose up -d --wait --force-recreate --no-deps secure-storage gateway || ! verify_shop; then
        mv "$stage/storage.crt" "$stage/storage.key" "$dir/"
        compose up -d --wait --force-recreate --no-deps secure-storage gateway
        fail 'Renewal failed. Original certificate restored.'
      fi
    fi
    verify_shop
    refresh_health checked
    ;;
  *) fail 'Use backup, restore, record-drill, health or maintain';;
esac
