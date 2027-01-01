#!/usr/bin/env bash
set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
TARGET_BUNDLE="${1:-${HOME}/Applications/SecondHome/resources/app/bundle}"

mkdir -p "${TARGET_BUNDLE}"
rm -rf "${TARGET_BUNDLE}/js" "${TARGET_BUNDLE}/assets"
cp "${REPO_ROOT}/index.html" "${TARGET_BUNDLE}/"
cp "${REPO_ROOT}/styles.css" "${TARGET_BUNDLE}/"
cp "${REPO_ROOT}/sw.js" "${TARGET_BUNDLE}/"
cp "${REPO_ROOT}/manifest.webmanifest" "${TARGET_BUNDLE}/"
[ -f "${REPO_ROOT}/ios-download.html" ] && cp "${REPO_ROOT}/ios-download.html" "${TARGET_BUNDLE}/" || true
cp -r "${REPO_ROOT}/js" "${TARGET_BUNDLE}/js"
cp -r "${REPO_ROOT}/assets" "${TARGET_BUNDLE}/assets"
echo "Synced lean web bundle to ${TARGET_BUNDLE}"
