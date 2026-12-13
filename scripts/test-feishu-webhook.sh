#!/usr/bin/env bash
# Quick smoke test for a Feishu / Lark custom bot webhook.
set -euo pipefail
WEBHOOK_URL="${1:?Usage: $0 <FEISHU_WEBHOOK_URL> [MESSAGE]}"
TEXT="${2:-[Test] Feishu webhook connectivity check OK}"

curl -fsS -X POST "$WEBHOOK_URL"   -H "Content-Type: application/json"   -d "$(python3 -c 'import json,sys; print(json.dumps({"msg_type":"text","content":{"text":sys.argv[1]}}, ensure_ascii=False))' "$TEXT")"
echo ""
