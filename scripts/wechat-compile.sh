#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
WECHAT_CLI="${WECHAT_CLI:-/Applications/wechatwebdevtools.app/Contents/MacOS/cli}"
MODE="${1:-open}"

if [[ ! -x "$WECHAT_CLI" ]]; then
  echo "WeChat DevTools CLI not found: $WECHAT_CLI" >&2
  echo "Set WECHAT_CLI=/path/to/cli and retry." >&2
  exit 1
fi

case "$MODE" in
  open)
    "$WECHAT_CLI" open --project "$ROOT_DIR"
    ;;
  clean)
    "$WECHAT_CLI" cache --clean compile --project "$ROOT_DIR"
    "$WECHAT_CLI" open --project "$ROOT_DIR"
    ;;
  preview)
    "$WECHAT_CLI" preview --project "$ROOT_DIR" --qr-format terminal
    ;;
  *)
    echo "Usage: $0 [open|clean|preview]" >&2
    echo "  open    Open project in WeChat DevTools and trigger compile." >&2
    echo "  clean   Clean compile cache, then open project." >&2
    echo "  preview Generate a preview QR code in terminal." >&2
    exit 1
    ;;
esac
