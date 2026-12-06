#!/bin/sh
set -eu

cd "$(dirname "$0")"
if [ "$(git branch --show-current)" != "main" ]; then
  echo "請切換到 main，正式版僅由 main 部署。" >&2
  exit 1
fi
if [ -n "$(git status --porcelain)" ]; then
  echo "請先提交變更，再執行部署。" >&2
  exit 1
fi

git push origin main
echo "已推送 main；請至 GitHub Actions 確認正式版部署結果。"
