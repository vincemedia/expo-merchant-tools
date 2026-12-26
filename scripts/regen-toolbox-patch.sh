#!/usr/bin/env bash
# Writes patches/@bsv+expo-wallet-toolbox+<installed version>.patch from the edited copy in node_modules.
#
# Why this exists: `npx patch-package @bsv/expo-wallet-toolbox` fails here. It installs the pristine
# package alone into a temp folder, and the toolbox depends on `react-native-engine-native`, which is not on the
# npm registry (E404). This script does the same diff by hand, against the pristine tarball. Proven on the
# 0.25.1 tree: its output was byte-identical to the patch that was tracked then.
# It stops, and writes nothing, when node_modules has a toolbox version other than the one in package.json,
# or when node_modules has no edits.
#
# Usage (from the repo root):  bash scripts/regen-toolbox-patch.sh
# Then check:                  git diff --stat patches/
# It prints the `diff --git` headers that were added or removed against the tracked patch: only the files
# you meant to change may show up there.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
PKG="@bsv/expo-wallet-toolbox"
VER="$(node -p "require('$ROOT/node_modules/$PKG/package.json').version")"
WANT="$(node -p "require('$ROOT/package.json').dependencies['$PKG']")"
# patch-package applies a patch only to the exact version in its name. A stale node_modules gives a patch
# for the wrong version, which install then skips or rejects.
if [ "$VER" != "$WANT" ]; then
  echo "node_modules has $PKG $VER, but package.json asks for $WANT. Run npm ci, edit again, then rerun." >&2
  exit 1
fi
PATCH="$ROOT/patches/@bsv+expo-wallet-toolbox+$VER.patch"

WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT
cd "$WORK"
# Pristine source: the published package from the npm registry.
npm pack "$PKG@$VER" --silent >/dev/null && mv ./*.tgz ./pristine.tgz
mkdir x && tar xzf ./pristine.tgz -C x
mkdir -p repo/node_modules/@bsv && cd repo
git init -q
cp -R ../x/package "node_modules/$PKG"
git add -f -A
git -c user.email=a@b -c user.name=x commit -qm pristine
rsync -a --delete "$ROOT/node_modules/$PKG/" "node_modules/$PKG/"
git add -f -A
git diff --cached --no-color --ignore-space-at-eol --no-ext-diff --src-prefix=a/ --dst-prefix=b/ > "$WORK/new.patch"

# An unedited node_modules gives an empty diff. Do not write it: an empty patch file breaks install.
if [ ! -s "$WORK/new.patch" ]; then
  echo "node_modules/$PKG is the same as the published $VER. No patch written." >&2
  exit 1
fi

# the new patch must apply to the pristine package, with no fuzz
rm -rf "node_modules/$PKG" && cp -R ../x/package "node_modules/$PKG"
git apply --check "$WORK/new.patch"

OLD_HEADERS="$( [ -f "$PATCH" ] && grep '^diff --git' "$PATCH" | sort || true)"
NEW_HEADERS="$(grep '^diff --git' "$WORK/new.patch" | sort || true)"
echo "diff --git headers changed against the tracked patch (nothing below = same set of files):"
diff <(printf '%s\n' "$OLD_HEADERS") <(printf '%s\n' "$NEW_HEADERS") || true

cp "$WORK/new.patch" "$PATCH"
echo "wrote $PATCH ($(wc -l < "$PATCH") lines)"
