#!/bin/bash
cd "$(dirname "$0")" || exit 1
if ! command -v node >/dev/null; then
  echo '请先安装 Node.js 22 或更新版 https://nodejs.org/'
  exit 1
fi
node server/local.mjs
