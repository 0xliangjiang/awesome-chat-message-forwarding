#!/usr/bin/env bash
# Quick smoke test for iPhone Bark APNs push alerts.
set -euo pipefail
BARK_URL="${1:?Usage: $0 <BARK_PUSH_URL> [TITLE] [BODY]}"
TITLE="${2:-Alert Test}"
BODY="${3:-Real-time forwarding push verified.}"

curl -fsS -X POST "$BARK_URL"   -H "Content-Type: application/json"   -d "$(python3 -c 'import json,sys; print(json.dumps({"title":sys.argv[1],"body":sys.argv[2],"level":"timeSensitive"}, ensure_ascii=False))' "$TITLE" "$BODY")"
echo ""
