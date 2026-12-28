#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
IOS_DIR="$(cd "${SCRIPT_DIR}/.." && pwd)"
REPO_ROOT="$(cd "${IOS_DIR}/.." && pwd)"
DEST_DIR="${IOS_DIR}/SecondHome/WebBundle"

echo "Staging Second Home web bundle into ${DEST_DIR}"
rm -rf "${DEST_DIR}"
mkdir -p "${DEST_DIR}/js" "${DEST_DIR}/assets"

cp "${REPO_ROOT}/index.html" "${DEST_DIR}/index.html"
cp "${REPO_ROOT}/styles.css" "${DEST_DIR}/styles.css"
cp "${REPO_ROOT}/manifest.webmanifest" "${DEST_DIR}/manifest.webmanifest"
cp -R "${REPO_ROOT}/js/." "${DEST_DIR}/js/"
cp -R "${REPO_ROOT}/assets/." "${DEST_DIR}/assets/"

# Strip raw source art if present to keep the .ipa lean
rm -rf "${DEST_DIR}/assets/raw"

echo "Staged web bundle successfully."
