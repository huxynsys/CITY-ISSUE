#!/usr/bin/env bash
# PreToolUse hook: asks the user to confirm package installs and package runners.
# Input: JSON on stdin with tool_input.command. Output: an "ask" decision, or nothing to allow.
raw="$(cat)"
[ -z "$raw" ] && exit 0
cmd="$(printf '%s' "$raw" | python3 -c 'import sys,json
try: print(json.load(sys.stdin).get("tool_input",{}).get("command",""))
except Exception: pass' 2>/dev/null)"
[ -z "$cmd" ] && exit 0

install_re='\b(npm|pnpm|yarn|pip|pip3|uv|poetry)\b.*\b(install|i|add|create|dlx)\b[[:space:]]+[^[:space:]]'
runner_re='\bnpx\b[[:space:]]+[^[:space:]]'
if printf '%s' "$cmd" | grep -Eq "$install_re" ||
   { printf '%s' "$cmd" | grep -Eq "$runner_re" && ! printf '%s' "$cmd" | grep -Eq '\bnpx\b[[:space:]]+--no-install'; }; then
  echo '{"hookSpecificOutput":{"permissionDecision":"ask","permissionDecisionReason":"Package install or run detected. Before approving, confirm each package exists and is widely used (for example npm view <name>), and that it is listed in tech.md or approved by you."}}'
fi
exit 0
