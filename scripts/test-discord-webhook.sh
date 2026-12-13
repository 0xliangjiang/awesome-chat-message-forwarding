#!/usr/bin/env bash
# Quick smoke test for a Discord Webhook with SUPPRESS_EMBEDS (flags: 4)
# to prevent duplicate link preview cards when forwarding X/Twitter posts.
set -euo pipefail
WEBHOOK_URL="${1:?Usage: $0 <DISCORD_WEBHOOK_URL> [MESSAGE]}"
CONTENT="${2:-[Test] Discord webhook with suppressed link previews: https://ljforward.com/zh}"

curl -fsS -X POST "$WEBHOOK_URL"   -H "Content-Type: application/json"   -d "$(python3 -c 'import json,sys; print(json.dumps({"content":sys.argv[1],"flags":4,"allowed_mentions":{"parse":[]}}, ensure_ascii=False))' "$CONTENT")"
echo ""
