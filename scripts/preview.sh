#!/usr/bin/env bash
# Stage only an explicit allowlist. Other files in dist can be private.
set -euo pipefail
version=$(node -p "require('./package.json').version")
sdk=$(node -p "require('./packages/payments/package.json').version")
revision=$(git rev-parse HEAD)
out=dist/preview-$revision
mkdir -p "$out"
npm run sdk:pack
npm run woo:pack
for arch in arm64 amd64; do
  TARGETARCH=$arch npm run pack:shop
  cp "dist/merchant-tools-linux-$arch.tar.gz" "$out/"
done
native=$(docker version --format '{{.Server.Arch}}')
(cd "dist/installers/linux-$native" && MT_RESTORE_DRILL=1 node scripts/install.cjs --smoke)
cp dist/merchant-tools-bsv.zip "dist/merchant-tools-payments-$sdk.tgz" "$out/"
cp docs/distribution.md "$out/INSTALL.md"
printf 'Merchant Tools %s testnet preview\nRevision %s\nAPI v1, SDK %s, Node 22, Docker Compose v2\nNative applications distributed separately. No funded payment implied.\n' "$version" "$revision" "$sdk" > "$out/BUILD.txt"
(cd "$out" && shasum -a 256 BUILD.txt INSTALL.md merchant-tools-* > installer-SHA256SUMS && shasum -a 256 -c installer-SHA256SUMS)
echo "$out"
