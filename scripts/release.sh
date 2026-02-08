#!/usr/bin/env bash
set -euo pipefail

# QA Assistant release helper

PHASE="${1:-all}"

banner() {
  printf "
==> %s
" "$1"
}

run() {
  echo "+ $*"
  "$@"
}

phase_build() {
  banner "Building CLI and Extension"
  run pnpm build
}

phase_chrome() {
  banner "Packing Chrome extension"
  local version output_dir zip_path
  version="$(node -p 'require("./package.json").version')"
  output_dir="apps/browser-extension/.output"
  zip_path="dist/qa-assistant-chrome-v${version}.zip"
  
  run mkdir -p dist
  if [ ! -d "${output_dir}/chrome-mv3" ]; then
    echo "Missing ${output_dir}/chrome-mv3 (wxt build failed?)"
    exit 1
  fi
  
  run bash -c "cd "${output_dir}/chrome-mv3" && zip -r -FS "../../../${zip_path}" ."
  echo "Chrome extension packed to: ${zip_path}"
}

case "$PHASE" in
  build) phase_build ;;
  chrome) phase_chrome ;;
  all)
    phase_build
    phase_chrome
    ;;
  *)
    echo "Usage: scripts/release.sh [phase]"
    echo "Phases: build, chrome, all"
    exit 2
    ;;
esac
