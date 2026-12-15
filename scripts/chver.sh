#!/bin/bash

set -e

cd "$(dirname "$0")/.."

if [[ $# -ne 1 || -z "$1" ]]; then
  echo "Usage: $0 <version>" >&2
  exit 1
fi

node - "$1" <<'NODE'
const fs = require('node:fs')
const version = process.argv[2]
const paths = [
  'package.json',
  'packages/app/package.json',
  'packages/app/src/extension/manifest.json',
]

for (const path of paths) {
  const source = fs.readFileSync(path, 'utf8')
  const manifest = JSON.parse(source)
  manifest.version = version
  const newline = source.endsWith('\n') ? '\n' : ''
  fs.writeFileSync(path, JSON.stringify(manifest, null, 2) + newline)
}
NODE
