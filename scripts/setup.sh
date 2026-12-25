#!/bin/bash
set -euo pipefail
cdpath="$(cd "$(dirname "$0")" && pwd)"
[[ "$(uname -s)" == Darwin ]] || { echo "Use setup.ps1 on Windows"; exit 2; }
case "$(uname -m)" in
 arm64) arch=arm64; sha=372331b969779ab5d15b949884fc6eaf88d5afe87bde8ba881d6400b9100ffc4 ;;
 x86_64) arch=x64; sha=ffd5ee293467927f3ee731a553eb88fd1f48cf74eebc2d74a6babe4af228673b ;;
 *) echo "Unsupported Mac architecture"; exit 2 ;;
esac
root="$HOME/Library/Caches/binbin-demo-edit"
folder="node-v24.15.0-darwin-$arch"
export PATH="$PATH:/opt/homebrew/bin:/usr/local/bin"
ready() {
 command -v node >/dev/null && command -v npm >/dev/null &&
 node -e "process.exit(process.arch==='$arch' && parseInt(process.versions.node)>=22 ? 0 : 1)" && npm --version >/dev/null
}
if ! ready; then
 export PATH="$root/$folder/bin:$PATH"
 if ! ready; then
  if [[ "${1:-}" == --check ]]; then echo "Missing Node.js 22+ or npm. Run setup.sh without --check."; exit 2; fi
  mkdir -p "$root"
  tmp="$(mktemp -d "$root/install.XXXXXXXX")"
  curl -fSL --retry 2 --connect-timeout 20 "https://nodejs.org/dist/v24.15.0/$folder.tar.gz" -o "$tmp/node.tar.gz"
  (cd "$tmp" && echo "$sha  node.tar.gz" | shasum -a 256 -c -)
  tar -xzf "$tmp/node.tar.gz" -C "$tmp"
  if [[ -e "$root/$folder" ]]; then mv "$root/$folder" "$tmp/previous"; fi
  mv "$tmp/$folder" "$root/$folder"
  rm "$tmp/node.tar.gz"
  ready || { echo 'Node.js or npm did not start'; exit 1; }
 fi
fi
exec node "$cdpath/runtime.mjs" "$@"
