#!/usr/bin/env bash
set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
SRC_DECK="${REPO_ROOT}/steamdeck"
APP_DIR="${HOME}/Applications/SecondHome"
ASSETS_DIR="${APP_DIR}/assets"
DESKTOP_FILE="${HOME}/.local/share/applications/second-home.desktop"
STEAM_USER_DIR="${HOME}/.local/share/Steam/userdata/205807879"
GRID_DIR="${STEAM_USER_DIR}/config/grid"
SHORTCUTS_VDF="${STEAM_USER_DIR}/config/shortcuts.vdf"

echo "Installing Second Home for Steam Deck..."
mkdir -p "${APP_DIR}" "${ASSETS_DIR}" "${GRID_DIR}" "${HOME}/Pictures/SecondHome" "${HOME}/.local/share/applications"

cp "${SRC_DECK}/SecondHome" "${APP_DIR}/SecondHome"
cp "${SRC_DECK}/deck_bridge.py" "${APP_DIR}/deck_bridge.py"
chmod +x "${APP_DIR}/SecondHome" "${APP_DIR}/deck_bridge.py"

bash "${SRC_DECK}/sync-bundle.sh" "${APP_DIR}/bundle"

echo "Rendering Steam Library artwork PNGs..."
rsvg-convert -w 256 -h 256 "${SRC_DECK}/art/icon.svg" -o "${ASSETS_DIR}/icon-256.png"
rsvg-convert -w 920 -h 430 "${SRC_DECK}/art/grid.svg" -o "${ASSETS_DIR}/grid.png"
rsvg-convert -w 600 -h 900 "${SRC_DECK}/art/capsule.svg" -o "${ASSETS_DIR}/capsule.png"
rsvg-convert -w 1920 -h 620 "${SRC_DECK}/art/hero.svg" -o "${ASSETS_DIR}/hero.png"
rsvg-convert -w 640 -h 240 "${SRC_DECK}/art/logo.svg" -o "${ASSETS_DIR}/logo.png"

cat > "${DESKTOP_FILE}" <<EOF
[Desktop Entry]
Name=Second Home
Comment=Cozy live 2-player home for couples with Photo Booth and 27 mini-games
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

echo "Second Home installed at ${APP_DIR}/SecondHome (Steam AppID: ${APP_ID}, alreadyRegistered=${ALREADY_ADDED})"
