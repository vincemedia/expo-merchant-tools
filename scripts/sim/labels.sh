#!/usr/bin/env bash
# Print the text, label and id of every element on the device's screen:
# what a flow can match. For writing and repairing flows.
#   bash scripts/sim/labels.sh <device id>
set -euo pipefail
maestro --device "${1:?device id}" hierarchy 2>/dev/null | node -e '
  const raw = require("fs").readFileSync(0, "utf8");
  const tree = JSON.parse(raw.slice(raw.indexOf("{")));
  const seen = new Set();
  (function walk(n) {
    const a = n.attributes || {};
    const id = a["resource-id"] || "";
    // an app testID has no package, but a system id has one
    if (id.includes(":id/")) { (n.children || []).forEach(walk); return; }
    const line = [a.text, a.accessibilityText, id && "#" + id].filter(Boolean).join(" | ");
    if (line && !seen.has(line)) { seen.add(line); console.log(line); }
    (n.children || []).forEach(walk);
  })(tree);'
