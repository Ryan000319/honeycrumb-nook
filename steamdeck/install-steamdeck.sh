#!/usr/bin/env bash
set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
SRC_DECK="${REPO_ROOT}/steamdeck"
SRC_ELECTRON="${SRC_DECK}/electron"

ELECTRON_VERSION="v35.1.5"
ELECTRON_ZIP="electron-${ELECTRON_VERSION}-linux-x64.zip"
ELECTRON_URL="https://github.com/electron/electron/releases/download/${ELECTRON_VERSION}/${ELECTRON_ZIP}"
CACHE_DIR="${HOME}/.cache/secondhome-electron"
CACHED_ZIP="${CACHE_DIR}/${ELECTRON_ZIP}"

APP_DIR="${HOME}/Applications/SecondHome"
APP_RESOURCES="${APP_DIR}/resources/app"
ASSETS_DIR="${APP_DIR}/assets"
DESKTOP_FILE="${HOME}/.local/share/applications/second-home.desktop"
STEAM_USER_DIR="${HOME}/.local/share/Steam/userdata/205807879"
GRID_DIR="${STEAM_USER_DIR}/config/grid"
SHORTCUTS_VDF="${STEAM_USER_DIR}/config/shortcuts.vdf"

for cmd in curl unzip rsvg-convert python3; do
  if ! command -v "${cmd}" >/dev/null 2>&1; then
    echo "Error: required tool '${cmd}' is not installed." >&2
    exit 1
  fi
done

echo "Installing Second Home v5.15.0 (native Electron ${ELECTRON_VERSION}) for Steam Deck..."
mkdir -p "${APP_DIR}" "${ASSETS_DIR}" "${CACHE_DIR}" "${GRID_DIR}" "${HOME}/Pictures/SecondHome" "${HOME}/.local/share/applications"

if [ ! -f "${CACHED_ZIP}" ] || ! unzip -tq "${CACHED_ZIP}" >/dev/null 2>&1; then
  echo "Downloading Electron ${ELECTRON_VERSION} (${ELECTRON_ZIP})..."
  rm -f "${CACHED_ZIP}.part"
  curl -fL --retry 3 --retry-delay 2 -o "${CACHED_ZIP}.part" "${ELECTRON_URL}"
  mv "${CACHED_ZIP}.part" "${CACHED_ZIP}"
else
  echo "Using cached Electron archive: ${CACHED_ZIP}"
fi

STAGE_DIR="$(mktemp -d -t secondhome-electron.XXXXXX)"
cleanup() {
  rm -rf "${STAGE_DIR}"
}
trap cleanup EXIT

echo "Extracting Electron ${ELECTRON_VERSION} runtime..."
unzip -q -o "${CACHED_ZIP}" -d "${STAGE_DIR}"

if [ ! -f "${STAGE_DIR}/electron" ]; then
  echo "Error: expected Electron binary not found in archive." >&2
  exit 1
fi

mv "${STAGE_DIR}/electron" "${STAGE_DIR}/SecondHome"
chmod +x "${STAGE_DIR}/SecondHome"
rm -f "${STAGE_DIR}/resources/default_app.asar"

# Remove stale v27 Python bridge and legacy flat bundle files while preserving assets/
rm -f "${APP_DIR}/deck_bridge.py" "${APP_DIR}/SecondHome" "${APP_DIR}/resources/default_app.asar"
rm -rf "${APP_DIR}/bundle"

cp -a "${STAGE_DIR}/." "${APP_DIR}/"
chmod +x "${APP_DIR}/SecondHome"

echo "Installing Electron app scripts and Steam Input layout..."
mkdir -p "${APP_RESOURCES}"
cp "${SRC_ELECTRON}/package.json" "${APP_RESOURCES}/package.json"
cp "${SRC_ELECTRON}/main.js" "${APP_RESOURCES}/main.js"
cp "${SRC_ELECTRON}/preload.js" "${APP_RESOURCES}/preload.js"
cp "${SRC_DECK}/steam-input-secondhome.vdf" "${APP_DIR}/steam-input-secondhome.vdf"

bash "${SRC_DECK}/sync-bundle.sh" "${APP_RESOURCES}/bundle"

echo "Rendering Steam Library artwork PNGs..."
rsvg-convert -w 256 -h 256 "${SRC_DECK}/art/icon.svg" -o "${ASSETS_DIR}/icon-256.png"
rsvg-convert -w 920 -h 430 "${SRC_DECK}/art/grid.svg" -o "${ASSETS_DIR}/grid.png"
rsvg-convert -w 600 -h 900 "${SRC_DECK}/art/capsule.svg" -o "${ASSETS_DIR}/capsule.png"
rsvg-convert -w 1920 -h 620 "${SRC_DECK}/art/hero.svg" -o "${ASSETS_DIR}/hero.png"
rsvg-convert -w 640 -h 240 "${SRC_DECK}/art/logo.svg" -o "${ASSETS_DIR}/logo.png"

cat > "${DESKTOP_FILE}" <<EOF
[Desktop Entry]
Name=Second Home
Comment=Live 2-player home for couples with studio Photo Booth and 27 mini-games
Exec=${APP_DIR}/SecondHome
Icon=${ASSETS_DIR}/icon-256.png
Terminal=false
Type=Application
Categories=Game;
StartupWMClass=SecondHome
EOF
chmod +x "${DESKTOP_FILE}"

# Check if already registered in Steam shortcuts.vdf
ALREADY_ADDED=0
if [ -f "${SHORTCUTS_VDF}" ]; then
  if python3 -c "
import sys
data = open('${SHORTCUTS_VDF}', 'rb').read()
sys.exit(0 if b'Second Home\x00' in data else 1)
"; then
    ALREADY_ADDED=1
  fi
fi

if [ "${ALREADY_ADDED}" -eq 0 ] && command -v steamos-add-to-steam >/dev/null 2>&1; then
  echo "Adding Second Home to Steam Library via steamos-add-to-steam..."
  steamos-add-to-steam "${DESKTOP_FILE}" || true
  sleep 2
fi

# Resolve exact unsigned 32-bit shortcut AppID from shortcuts.vdf (or crc32 formula fallback)
APP_ID="$(python3 -c "
import re, struct, zlib
vdf = '${SHORTCUTS_VDF}'
appid = None
try:
    data = open(vdf, 'rb').read()
    m = re.search(rb'\x02appid\x00(.{4})\x01AppName\x00Second Home\x00', data, re.DOTALL | re.IGNORECASE)
    if m:
        appid = struct.unpack('<I', m.group(1))[0]
except Exception:
    pass
if appid is None:
    exe = '\"${APP_DIR}/SecondHome\"'
    name = 'Second Home'
    appid = (zlib.crc32((exe + name).encode('utf-8')) & 0xFFFFFFFF) | 0x80000000
print(appid)
")"

echo "Installing custom Steam artwork for AppID ${APP_ID}..."
cp "${ASSETS_DIR}/grid.png" "${GRID_DIR}/${APP_ID}.png"
cp "${ASSETS_DIR}/capsule.png" "${GRID_DIR}/${APP_ID}p.png"
cp "${ASSETS_DIR}/hero.png" "${GRID_DIR}/${APP_ID}_hero.png"
cp "${ASSETS_DIR}/logo.png" "${GRID_DIR}/${APP_ID}_logo.png"
cp "${ASSETS_DIR}/icon-256.png" "${GRID_DIR}/${APP_ID}_icon.png"

echo "Second Home v5.15.0 installed at ${APP_DIR}/SecondHome (Electron ${ELECTRON_VERSION}, Steam AppID: ${APP_ID}, alreadyRegistered=${ALREADY_ADDED})"
