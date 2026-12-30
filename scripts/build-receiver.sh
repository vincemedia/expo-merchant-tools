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
cp "$out/../../deploy/statement.go" pkg/pos/statement.go
cp "$out/../../deploy/action_evidence.go" pkg/storage/internal/actions/action_evidence.go
cp "$out/../../deploy/action_evidence_test.go" pkg/storage/internal/actions/action_evidence_test.go
go test ./pkg/storage/internal/actions/action_evidence.go ./pkg/storage/internal/actions/action_evidence_test.go
node -e 'const fs=require("fs"),f="pkg/storage/internal/actions/list_actions_mapping.go",s=fs.readFileSync(f,"utf8"),k="if err := l.mapInputsToAction(action, tx, details.inputMap, details.rawTxMap, args); err != nil {\n\t\t\t\treturn err\n\t\t\t}"
if(s.split(k).length!==2)throw Error("Verify upstream transaction mapping")
fs.writeFileSync(f,s.replace(k,k+"\n if args.IncludeLabels.Value() && timeFilterRequested { statementEvidence(action, tx.CreatedAt.UnixMilli(), details.rawTxMap[*tx.TxID]) }"))'
# Keep the extension behind upstream signature, replay and owner checks.
node -e 'const fs=require("fs"),f="pkg/pos/service.go",s=fs.readFileSync(f,"utf8"),k="case \"info\":"
if(s.split(k).length!==2)throw Error("Verify the upstream POS dispatch")
fs.writeFileSync(f,s.replace(k,"case \"mt.activity\": return s.activity(ctx,owner,p.Body,p.Nonce)\ncase \"mt.statement\": return s.statement(ctx,state,owner,body.Invoice,p.Nonce)\n"+k))'
cp "$out/../../deploy/broadcaster.go" pkg/infra/broadcaster.go
node -e 'const fs=require("fs"),f="pkg/infra/server.go",s=fs.readFileSync(f,"utf8"),k="err = cfg.Validate()"
if(s.split(k).length!==2)throw Error("Verify upstream service initialisation")
fs.writeFileSync(f,s.replace(k,"if err = cfg.merchantBroadcaster(); err != nil { return nil,err }\n"+k))'
arch=${TARGETARCH:-$(docker version --format '{{.Server.Arch}}')}
GOOS=linux GOARCH="$arch" CGO_ENABLED=0 go build -trimpath -ldflags="-s -w" -o "$out/" ./cmd/pos ./cmd/infra
cp LICENSE* "$out/"
