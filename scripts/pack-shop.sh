#!/usr/bin/env bash
# Build the same distribution locally or in an architecture matrix.
set -euo pipefail
export TARGETARCH="${TARGETARCH:-$(docker version --format '{{.Server.Arch}}')}"
case "$TARGETARCH" in amd64|arm64) ;; *) echo "Unsupported Linux architecture" >&2; exit 1;; esac
npm run selfhost -- --build-only
sh scripts/build-receiver.sh
out="dist/installers/linux-$TARGETARCH"
rm -rf "$out"
mkdir -p "$out"/{deploy,scripts,dist/receiver,dist/selfhost/{public,server}}
notices=(LICENSE NOTICE PATENTS DISCLAIMER.md)
cp "${notices[@]}" "$out/"
cp deploy/{Caddyfile,Storagefile,compose.yaml,wizard.html} "$out/deploy/"
cp scripts/shop.sh scripts/connect.mjs scripts/preflight.mjs "$out/scripts/"
cp dist/receiver/{infra,pos,LICENSE} "$out/dist/receiver/"
cp dist/selfhost/{start,migrate}.cjs "$out/dist/selfhost/"
cp server/schema.sql "$out/dist/selfhost/server/"
cp public/{card.html,card.js,card.css,commerce.css,dashboard.html,dashboard.js,icon.png,manifest.json,pay-button.js,pay.html,pay.js,playground.html,playground.js} "$out/dist/selfhost/public/"
node_modules/.bin/esbuild scripts/{install,identity}.ts --define:process.env.MT_TESTNET_PREVIEW="${MT_PREVIEW:-0}" --bundle --platform=node --target=node22 --out-extension:.js=.cjs --outdir="$out/scripts"
COPYFILE_DISABLE=1 tar -czf "dist/merchant-tools-linux-$TARGETARCH.tar.gz" -C "$out" "${notices[@]}" deploy scripts dist
