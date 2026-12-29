#!/bin/sh
set -eu
rev=adaf8c6bd913538fd4fba94d35e1e7b23d741ead
sha=2c8989b9fe3262e96b464f1ba7307855c2d4dcd29669d6e4b3f54b8e747af247
mkdir -p dist/receiver
out="$PWD/dist/receiver"
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT
cd "$work"
curl -fsSL "https://codeload.github.com/bsv-blockchain/go-wallet-toolbox/tar.gz/$rev" -o source.tar.gz
node -e 'if(require("node:crypto").createHash("sha256").update(require("node:fs").readFileSync("source.tar.gz")).digest("hex")!==process.argv[1])process.exit(1)' "$sha"
tar -xzf source.tar.gz --strip-components=1
arch=$(docker version --format '{{.Server.Arch}}')
GOOS=linux GOARCH="$arch" CGO_ENABLED=0 go build -trimpath -ldflags="-s -w" -o "$out/" ./cmd/pos ./cmd/infra
cp LICENSE* "$out/"
