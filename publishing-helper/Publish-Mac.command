#!/bin/sh
cd "$(dirname "$0")" || exit 1
if ! command -v node >/dev/null 2>&1; then
  echo 'Install Node.js LTS from https://nodejs.org/ and reopen this file.'
else
  node publish.mjs
fi
printf '\nPress Enter to close...'
read -r answer
