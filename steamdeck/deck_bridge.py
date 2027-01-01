#!/usr/bin/env python3
"""Second Home Steam Deck Local Hardware Bridge & Offline Bundle Server.

Listens strictly on 127.0.0.1:
  - Port 41927 (configurable): /deck/status, /deck/save-photo, /deck/quit
  - Port 41928 (configurable): static offline web bundle with canonical MIME types

Zero external dependencies (Python 3 stdlib only).
"""

import argparse
import base64
import datetime
import glob
import json
import mimetypes
import os
import re
import signal
import sys
import threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlparse

MAX_PHOTO_BYTES = 10 * 1024 * 1024
PICTURES_DIR = Path.home() / "Pictures" / "SecondHome"
SAFE_FILENAME_RE = re.compile(r"[^A-Za-z0-9._-]+")

CANONICAL_MIME = {
    ".html": "text/html; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".js": "application/javascript; charset=utf-8",
    ".mjs": "application/javascript; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".webmanifest": "application/manifest+json; charset=utf-8",
    ".svg": "image/svg+xml",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".webp": "image/webp",
    ".ico": "image/x-icon",
    ".woff2": "font/woff2",
    ".txt": "text/plain; charset=utf-8",
    ".xml": "application/xml; charset=utf-8",
}

QUIT_EVENT = threading.Event()
QUIT_FILE_PATH = None


def read_text_file(path):
    try:
        return Path(path).read_text(encoding="utf-8").strip()
    except Exception:
        return ""


def read_battery_info():
    pct = None
    charging = False
    for bat_dir in sorted(glob.glob("/sys/class/power_supply/BAT*")):
        cap = read_text_file(os.path.join(bat_dir, "capacity"))
        status = read_text_file(os.path.join(bat_dir, "status")).lower()
        if cap.isdigit():
            pct = max(0, min(100, int(cap)))
            charging = status in ("charging", "full")
            break
    return pct, charging


def read_thermal_info():
    apu_temp = None
    gpu_temp = None
    for name_path in sorted(glob.glob("/sys/class/hwmon/hwmon*/name")):
        sensor_name = read_text_file(name_path).lower()
        hw_dir = os.path.dirname(name_path)
        raw_temp = read_text_file(os.path.join(hw_dir, "temp1_input"))
        if not raw_temp.isdigit():
            continue
        temp_c = round(int(raw_temp) / 1000.0, 1)
        if sensor_name == "k10temp" and apu_temp is None:
            apu_temp = temp_c
        elif sensor_name == "amdgpu" and gpu_temp is None:
            gpu_temp = temp_c
    return apu_temp, gpu_temp


def detect_refresh_hz():
    # Default 60Hz; OLED Deck models can expose 90Hz via mode files or env override
    env_hz = os.environ.get("SECONDHOME_REFRESH_HZ", "").strip()
    if env_hz.isdigit():
        return max(60, min(120, int(env_hz)))
    return 60


def build_status_payload():
    battery_pct, charging = read_battery_info()
    apu_temp, gpu_temp = read_thermal_info()
    gamescope = bool(
        os.environ.get("GAMESCOPE_WAYLAND_DISPLAY")
        or os.environ.get("SteamGamepadUI")
        or os.environ.get("SteamTenfoot")
    )
    has_webcam = len(glob.glob("/dev/video*")) > 0
    return {
        "ok": True,
        "platform": "steamdeck",
        "version": "5.14.0",
        "batteryPct": battery_pct,
        "charging": charging,
        "apuTempC": apu_temp,
        "gpuTempC": gpu_temp,
        "gamescope": gamescope,
        "hasWebcam": has_webcam,
        "refreshHz": detect_refresh_hz(),
        "picturesDir": str(PICTURES_DIR),
    }


def sanitize_photo_filename(raw_name):
    stamp = datetime.datetime.now().strftime("%Y%m%d-%H%M%S")
    if not raw_name:
        return f"SecondHome-Strip-{stamp}.png"
    base = os.path.basename(str(raw_name))
    clean = SAFE_FILENAME_RE.sub("-", base).strip(".-")
    if not clean:
        return f"SecondHome-Strip-{stamp}.png"
    if not clean.lower().endswith((".png", ".jpg", ".jpeg", ".webp")):
        clean += ".png"
    return clean[:96]


def write_cors_headers(handler):
    handler.send_header("Access-Control-Allow-Origin", "*")
    handler.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
    handler.send_header("Access-Control-Allow-Headers", "Content-Type")
    handler.send_header("Access-Control-Allow-Private-Network", "true")
    handler.send_header("Cache-Control", "no-store")


class BridgeHandler(BaseHTTPRequestHandler):
    def log_message(self, format, *args):
        return

    def send_json(self, code, payload):
        body = json.dumps(payload).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        write_cors_headers(self)
        self.end_headers()
        self.wfile.write(body)

    def do_OPTIONS(self):
        self.send_response(204)
        write_cors_headers(self)
        self.end_headers()

    def do_GET(self):
        parsed = urlparse(self.path)
        if parsed.path in ("/deck/status", "/health"):
            self.send_json(200, build_status_payload())
            return
        self.send_json(404, {"ok": False, "error": "not_found"})

    def do_POST(self):
        parsed = urlparse(self.path)
        if parsed.path == "/deck/save-photo":
            length = int(self.headers.get("Content-Length") or "0")
            if length <= 0 or length > MAX_PHOTO_BYTES * 2:
                self.send_json(413, {"ok": False, "error": "invalid_size"})
                return
            try:
                raw = self.rfile.read(length)
                data = json.loads(raw.decode("utf-8"))
            except Exception:
                self.send_json(400, {"ok": False, "error": "invalid_json"})
                return

            data_url = str(data.get("dataUrl") or "")
            if not data_url.startswith("data:image/") or ";base64," not in data_url:
                self.send_json(400, {"ok": False, "error": "invalid_image_data"})
                return
            header, b64 = data_url.split(";base64,", 1)
            ext = ".png"
            if "image/jpeg" in header:
                ext = ".jpg"
            elif "image/webp" in header:
                ext = ".webp"
            try:
                img_bytes = base64.b64decode(b64, validate=True)
            except Exception:
                self.send_json(400, {"ok": False, "error": "bad_base64"})
                return
            if len(img_bytes) == 0 or len(img_bytes) > MAX_PHOTO_BYTES:
                self.send_json(413, {"ok": False, "error": "photo_too_large"})
                return

            PICTURES_DIR.mkdir(parents=True, exist_ok=True)
            fname = sanitize_photo_filename(data.get("filename"))
            if not fname.lower().endswith(ext):
                stem = os.path.splitext(fname)[0]
                fname = f"{stem}{ext}"
            out_path = PICTURES_DIR / fname
            out_path.write_bytes(img_bytes)
            self.send_json(
                200,
                {
                    "ok": True,
                    "filename": fname,
                    "path": str(out_path),
                    "bytes": len(img_bytes),
                },
            )
            return

        if parsed.path == "/deck/quit":
            if QUIT_FILE_PATH:
                try:
                    Path(QUIT_FILE_PATH).write_text("quit\n", encoding="utf-8")
                except Exception:
                    pass
            self.send_json(200, {"ok": True, "quitting": True})
            threading.Thread(target=lambda: QUIT_EVENT.set(), daemon=True).start()
            return

        self.send_json(404, {"ok": False, "error": "not_found"})


def make_bundle_handler(bundle_dir: Path):
    bundle_root = bundle_dir.resolve()

    class BundleHandler(BaseHTTPRequestHandler):
        def log_message(self, format, *args):
            return

        def do_HEAD(self):
            self._serve(head_only=True)

        def do_GET(self):
            self._serve(head_only=False)

        def _serve(self, head_only=False):
            parsed = urlparse(self.path)
            rel = parsed.path.lstrip("/")
            if not rel:
                rel = "index.html"
            target = (bundle_root / rel).resolve()
            try:
                target.relative_to(bundle_root)
            except ValueError:
                self.send_error(403)
                return
            if not target.is_file():
                target = bundle_root / "index.html"
            if not target.is_file():
                self.send_error(404)
                return
            ext = target.suffix.lower()
            ctype = CANONICAL_MIME.get(ext) or mimetypes.guess_type(str(target))[0] or "application/octet-stream"
            payload = target.read_bytes()
            self.send_response(200)
            self.send_header("Content-Type", ctype)
            self.send_header("Content-Length", str(len(payload)))
            self.send_header("Cache-Control", "no-store, must-revalidate")
            self.end_headers()
            if not head_only:
                self.wfile.write(payload)

    return BundleHandler


def main():
    global QUIT_FILE_PATH
    parser = argparse.ArgumentParser()
    parser.add_argument("--bridge-port", type=int, default=41927)
    parser.add_argument("--bundle-port", type=int, default=41928)
    parser.add_argument("--bundle-dir", type=str, default=str(Path.home() / "Applications" / "SecondHome" / "bundle"))
    parser.add_argument("--quit-file", type=str, default="")
    args = parser.parse_args()
    QUIT_FILE_PATH = args.quit_file or None

    PICTURES_DIR.mkdir(parents=True, exist_ok=True)
    bridge_srv = ThreadingHTTPServer(("127.0.0.1", args.bridge_port), BridgeHandler)
    bridge_thread = threading.Thread(target=bridge_srv.serve_forever, daemon=True)
    bridge_thread.start()

    bundle_srv = None
    bundle_path = Path(args.bundle_dir)
    if bundle_path.is_dir():
        bundle_srv = ThreadingHTTPServer(("127.0.0.1", args.bundle_port), make_bundle_handler(bundle_path))
        bundle_thread = threading.Thread(target=bundle_srv.serve_forever, daemon=True)
        bundle_thread.start()

    def _stop(_signum, _frame):
        QUIT_EVENT.set()

    signal.signal(signal.SIGTERM, _stop)
    signal.signal(signal.SIGINT, _stop)

    QUIT_EVENT.wait()
    bridge_srv.shutdown()
    if bundle_srv:
        bundle_srv.shutdown()
    return 0


if __name__ == "__main__":
    sys.exit(main())
