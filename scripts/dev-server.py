#!/usr/bin/env python3
"""Zero-dependency no-cache static preview server for Second Home."""

import argparse
import hashlib
import hmac
import http.server
import json
import os
import pathlib
import re
import secrets
import socketserver
import threading
import time
import urllib.parse

ROOM_STATE_RE = re.compile(r"^/api/room/([A-Za-z0-9]{4,8})/state$")
ROOM_IDENTITY_RE = re.compile(r"^/api/room/([A-Za-z0-9]{4,8})/identity$")
ROOM_CLAIM_RE = re.compile(r"^/api/room/([A-Za-z0-9]{4,8})/claim$")
ROOM_PIN_RE = re.compile(r"^/api/room/([A-Za-z0-9]{4,8})/pin$")
ROOM_API_PREFIX_RE = re.compile(r"^/api/room/[^/]+/(?:state|identity|claim|pin)$")
HOST_PIN_RE = re.compile(r"^\d{4}$")

MAX_HOST_TOKENS = 8
PIN_FAIL_MAX_ATTEMPTS = 8
PIN_FAIL_WINDOW_MS = 5 * 60 * 1000
MAX_JSON_BODY_BYTES = 65536

_STORE_LOCK = threading.Lock()
_MOCK_ROOMS = {}
_PIN_FAILURES = {}

YT_CURATED_CATEGORIES = {
    "cozy": [
        {"id": "lTRiuFIWV54", "title": "1 AM Study Session - Lo-Fi Hip Hop Mix", "channel": "Lofi Girl", "dur": "1:01:14", "tags": "lofi chill beats study cozy rain"},
        {"id": "L_LUpnjgPso", "title": "Crackling Cabin Hearth Fireplace", "channel": "Cozy Hearth", "dur": "10:00:00", "tags": "fireplace hearth cabin warm fire cozy"},
        {"id": "tpiyEe_CqB4", "title": "Sleepy Cat Cafe Kittens Compilation", "channel": "Cute Pet Club", "dur": "15:20", "tags": "cat cafe kittens cute pets cozy"},
        {"id": "Dx5qFachd3A", "title": "Rainy Coffeehouse Jazz Piano", "channel": "Cafe Music BGM", "dur": "LIVE", "tags": "jazz cafe coffee rain piano music cozy"},
        {"id": "4xDzrJKXOOY", "title": "Cozy Synth and Late Night Cafe Vibes", "channel": "Lofi Girl", "dur": "LIVE", "tags": "synthwave lofi cafe chill night music"},
        {"id": "eZe4Q_58UTU", "title": "Rainy Tokyo Golden Hour Walk", "channel": "Rambalac", "dur": "42:18", "tags": "tokyo japan travel walk rain cozy"},
    ],
    "lofi": [
        {"id": "lTRiuFIWV54", "title": "1 AM Study Session - Lo-Fi Hip Hop Mix", "channel": "Lofi Girl", "dur": "1:01:14", "tags": "lofi study beats chill"},
        {"id": "5yx6BWlEVcY", "title": "Chillhop Radio - Jazzy and Lo-Fi Beats", "channel": "Chillhop Music", "dur": "LIVE", "tags": "chillhop lofi jazz radio beats"},
        {"id": "4xDzrJKXOOY", "title": "Synthwave Radio - Beats to Chill To", "channel": "Lofi Girl", "dur": "LIVE", "tags": "synthwave lofi chill game"},
        {"id": "7NOSDKb0HlU", "title": "Evening Lo-Fi Beats and Warm Tea", "channel": "Chillhop Music", "dur": "1:15:00", "tags": "lofi evening tea chill beats"},
        {"id": "jfKfPfyJRdk", "title": "Lo-Fi Hip Hop Radio - Study Beats", "channel": "Lofi Girl", "dur": "LIVE", "tags": "lofi girl radio beats relax study"},
        {"id": "DWcJFNfaw9c", "title": "Ambient Piano and Rain Late Night", "channel": "Cozy Sounds", "dur": "LIVE", "tags": "ambient piano rain sleep lofi"},
    ],
    "anime": [
        {"id": "DWcJFNfaw9c", "title": "Relaxing Ghibli-Style Piano and Rain", "channel": "Cozy Sounds", "dur": "LIVE", "tags": "anime ghibli piano rain relaxing"},
        {"id": "lTRiuFIWV54", "title": "Midnight Anime Study Session Beats", "channel": "Lofi Girl", "dur": "1:01:14", "tags": "anime lofi midnight study"},
        {"id": "1ZYbU82GVz4", "title": "Dreamy Acoustic Twilight Melodies", "channel": "Soothing Music", "dur": "3:00:00", "tags": "anime twilight acoustic guitar calm"},
        {"id": "5yx6BWlEVcY", "title": "Cozy Rooftop Anime Chillhop Radio", "channel": "Chillhop Music", "dur": "LIVE", "tags": "anime chillhop rooftop radio"},
        {"id": "7NOSDKb0HlU", "title": "Warm Lantern Evening Instrumental", "channel": "Chillhop Music", "dur": "1:15:00", "tags": "anime lantern evening instrumental"},
        {"id": "bmVKaAV_7-A", "title": "Sunlit Bakery Piano Soundtrack", "channel": "Cafe Music BGM", "dur": "2:00:00", "tags": "anime bakery cafe piano"},
    ],
    "pets": [
        {"id": "tpiyEe_CqB4", "title": "Sleepy Cat Cafe Kittens Compilation", "channel": "Cute Pet Club", "dur": "15:20", "tags": "pets cats kittens cafe cute"},
        {"id": "cbP2N1BQdYc", "title": "Tiny Kittens Playing Together", "channel": "Cute Pet Club", "dur": "10:12", "tags": "pets kittens cats cute funny"},
        {"id": "J---aiyznGQ", "title": "Classic Happy Keyboard Cat", "channel": "Keyboard Cat", "dur": "0:55", "tags": "pets cat keyboard funny classic"},
        {"id": "hY7m5jjJ9mM", "title": "Cute Baby Cats Having the Best Day", "channel": "Meow Studio", "dur": "8:30", "tags": "pets cats baby meow cute"},
        {"id": "mRf3-JkwqfU", "title": "Sleepy Shiba and Corgi Naps", "channel": "Puppy Daily", "dur": "9:45", "tags": "pets dogs puppies shiba corgi cute"},
        {"id": "L_LUpnjgPso", "title": "Warm Fireplace Cat Nap Ambience", "channel": "Cozy Hearth", "dur": "10:00:00", "tags": "pets cat nap fireplace warm"},
    ],
    "cooking": [
        {"id": "bmVKaAV_7-A", "title": "Cozy Bakery Morning Jazz and Pastries", "channel": "Cafe Music BGM", "dur": "2:00:00", "tags": "cooking baking bakery pastry cafe"},
        {"id": "Dx5qFachd3A", "title": "Rainy Cafe Espresso and Baking Jazz", "channel": "Cafe Music BGM", "dur": "LIVE", "tags": "cooking coffee espresso baking cafe"},
        {"id": "4xDzrJKXOOY", "title": "Late Night Kitchen Groove Beats", "channel": "Lofi Girl", "dur": "LIVE", "tags": "cooking kitchen late night groove"},
        {"id": "lTRiuFIWV54", "title": "Warm Tea and Baking Soundtrack", "channel": "Lofi Girl", "dur": "1:01:14", "tags": "cooking tea baking soundtrack"},
        {"id": "7NOSDKb0HlU", "title": "Sunday Pancake Morning Beats", "channel": "Chillhop Music", "dur": "1:15:00", "tags": "cooking pancake breakfast morning"},
        {"id": "1ZYbU82GVz4", "title": "Gentle Acoustic Kitchen Ambience", "channel": "Soothing Music", "dur": "3:00:00", "tags": "cooking kitchen acoustic calm"},
    ],
    "music": [
        {"id": "Dx5qFachd3A", "title": "Rainy Coffeehouse Jazz Trio", "channel": "Cafe Music BGM", "dur": "LIVE", "tags": "music jazz piano coffeehouse"},
        {"id": "DWcJFNfaw9c", "title": "Ambient Piano and Rain Session", "channel": "Cozy Sounds", "dur": "LIVE", "tags": "music ambient piano rain"},
        {"id": "bmVKaAV_7-A", "title": "Warm Cafe Jazz Instrumental", "channel": "Cafe Music BGM", "dur": "2:00:00", "tags": "music jazz instrumental cafe"},
        {"id": "1ZYbU82GVz4", "title": "Relaxing Acoustic Guitar for Two", "channel": "Soothing Music", "dur": "3:00:00", "tags": "music acoustic guitar relaxing"},
        {"id": "5yx6BWlEVcY", "title": "Jazzy Chillhop Lounge Radio", "channel": "Chillhop Music", "dur": "LIVE", "tags": "music chillhop lounge jazz"},
        {"id": "7NOSDKb0HlU", "title": "Evening Beats and Warm Vinyl", "channel": "Chillhop Music", "dur": "1:15:00", "tags": "music vinyl beats evening"},
    ],
    "travel": [
        {"id": "eZe4Q_58UTU", "title": "Rainy Tokyo Evening Walk", "channel": "Rambalac", "dur": "42:18", "tags": "travel tokyo japan walk rain"},
        {"id": "L_LUpnjgPso", "title": "Snowy Alpine Cabin Fireplace", "channel": "Cozy Hearth", "dur": "10:00:00", "tags": "travel alpine cabin snow cozy"},
        {"id": "Dx5qFachd3A", "title": "Paris Corner Cafe Rainy Jazz", "channel": "Cafe Music BGM", "dur": "LIVE", "tags": "travel paris cafe jazz rain"},
        {"id": "1ZYbU82GVz4", "title": "Golden Hour Coastal Sunset Guitar", "channel": "Soothing Music", "dur": "3:00:00", "tags": "travel coast sunset beach guitar"},
        {"id": "bmVKaAV_7-A", "title": "Kyoto Morning Tea House Ambience", "channel": "Cafe Music BGM", "dur": "2:00:00", "tags": "travel kyoto japan tea morning"},
        {"id": "lTRiuFIWV54", "title": "Late Night Train Window Beats", "channel": "Lofi Girl", "dur": "1:01:14", "tags": "travel train night window lofi"},
    ],
    "comedy": [
        {"id": "J---aiyznGQ", "title": "Classic Happy Keyboard Cat", "channel": "Keyboard Cat", "dur": "0:55", "tags": "comedy funny cat classic laugh"},
        {"id": "hY7m5jjJ9mM", "title": "Funny Cats and Silly Moments", "channel": "Meow Studio", "dur": "8:30", "tags": "comedy funny cats silly"},
        {"id": "mRf3-JkwqfU", "title": "Goofy Shiba and Corgi Playtime", "channel": "Puppy Daily", "dur": "9:45", "tags": "comedy funny puppies goofy dogs"},
        {"id": "cbP2N1BQdYc", "title": "Silly Tiny Kittens Tumbling", "channel": "Cute Pet Club", "dur": "10:12", "tags": "comedy funny kittens cute"},
        {"id": "tpiyEe_CqB4", "title": "Wholesome Sleepy Cat Cafe Antics", "channel": "Cute Pet Club", "dur": "15:20", "tags": "comedy wholesome cat cafe"},
        {"id": "5yx6BWlEVcY", "title": "Upbeat Feel-Good Chillhop Hangout", "channel": "Chillhop Music", "dur": "LIVE", "tags": "comedy upbeat chill hangout"},
    ],
}


def _format_yt_video(item):
    vid = item["id"]
    thumb = f"https://i.ytimg.com/vi/{vid}/hqdefault.jpg"
    return {
        "id": vid,
        "videoId": vid,
        "title": item["title"],
        "channel": item["channel"],
        "dur": item["dur"],
        "duration": item["dur"],
        "thumb": thumb,
        "thumbnail": thumb,
    }


def _search_curated_youtube(query="", category="cozy"):
    clean_cat = _sanitize_str(category, 24).lower() or "cozy"
    if clean_cat not in YT_CURATED_CATEGORIES:
        clean_cat = "cozy"
    clean_q = _sanitize_str(query, 80)
    if not clean_q:
        videos = [_format_yt_video(v) for v in YT_CURATED_CATEGORIES[clean_cat]]
        return clean_cat, clean_cat, videos

    tokens = [tok for tok in re.split(r"[^a-z0-9]+", clean_q.lower()) if tok]
    seen = set()
    scored = []
    for cat_key, items in YT_CURATED_CATEGORIES.items():
        for item in items:
            vid = item["id"]
            if vid in seen:
                continue
            seen.add(vid)
            haystack = f"{item['title']} {item['channel']} {item.get('tags', '')} {cat_key}".lower()
            score = sum(2 if tok in item["title"].lower() else (1 if tok in haystack else 0) for tok in tokens)
            if score > 0:
                scored.append((score, item))

    scored.sort(key=lambda pair: pair[0], reverse=True)
    matched = [pair[1] for pair in scored]
    matched_ids = {v["id"] for v in matched}
    for fallback_item in YT_CURATED_CATEGORIES["cozy"]:
        if len(matched) >= 6:
            break
        if fallback_item["id"] not in matched_ids:
            matched.append(fallback_item)
            matched_ids.add(fallback_item["id"])

    videos = [_format_yt_video(v) for v in matched[:12]]
    return clean_cat, clean_q, videos


def _sha256_hex(value):
    return hashlib.sha256(str(value).encode("utf-8")).hexdigest()


def _generate_host_token():
    return secrets.token_hex(24)


def _generate_host_pin():
    return str(1000 + secrets.randbelow(9000))


def _sanitize_str(value, max_len):
    if not isinstance(value, str):
        return ""
    return value.strip()[:max_len]


def _sanitize_role(value):
    if not isinstance(value, str):
        return None
    low = value.strip().lower()
    return low if low in ("you", "her") else None


def _verify_host_token(room, raw_token):
    if not room or not room.get("host_token_hashes"):
        return False
    if not isinstance(raw_token, str):
        return False
    token = raw_token.strip().lower()
    if len(token) < 16 or len(token) > 128:
        return False
    digest = _sha256_hex(token)
    matched = False
    for entry in room["host_token_hashes"]:
        if hmac.compare_digest(entry.get("hash", ""), digest):
            matched = True
    return matched


def _append_host_token(entries, raw_token, device_id, now_ms):
    digest = _sha256_hex(raw_token.strip().lower())
    clean_dev = _sanitize_str(device_id, 64)
    kept = []
    for entry in entries or []:
        if not isinstance(entry, dict) or not entry.get("hash"):
            continue
        if hmac.compare_digest(entry["hash"], digest):
            continue
        if clean_dev and entry.get("deviceId") == clean_dev:
            continue
        kept.append(entry)
    kept.append({"hash": digest, "deviceId": clean_dev, "createdAt": now_ms})
    return kept[-MAX_HOST_TOKENS:]


def _check_pin_rate_limit(room_code, device_id, now_ms):
    key = f"{room_code}:{_sanitize_str(device_id, 64) or 'anon'}"
    cutoff = now_ms - PIN_FAIL_WINDOW_MS
    attempts = [ts for ts in _PIN_FAILURES.get(key, []) if ts > cutoff]
    if not attempts:
        _PIN_FAILURES.pop(key, None)
        return False, 0
    _PIN_FAILURES[key] = attempts
    if len(attempts) >= PIN_FAIL_MAX_ATTEMPTS:
        retry_sec = max(1, int((attempts[0] + PIN_FAIL_WINDOW_MS - now_ms + 999) // 1000))
        return True, retry_sec
    return False, 0


def _record_pin_failure(room_code, device_id, now_ms):
    key = f"{room_code}:{_sanitize_str(device_id, 64) or 'anon'}"
    cutoff = now_ms - PIN_FAIL_WINDOW_MS
    attempts = [ts for ts in _PIN_FAILURES.get(key, []) if ts > cutoff]
    attempts.append(now_ms)
    _PIN_FAILURES[key] = attempts
    if len(attempts) >= PIN_FAIL_MAX_ATTEMPTS:
        retry_sec = max(1, int((attempts[0] + PIN_FAIL_WINDOW_MS - now_ms + 999) // 1000))
        return True, retry_sec
    return False, 0


def _clear_pin_failures(room_code, device_id):
    key = f"{room_code}:{_sanitize_str(device_id, 64) or 'anon'}"
    _PIN_FAILURES.pop(key, None)


def _build_public_identity(code, room):
    has_host = bool(room and room.get("host_token_hashes"))
    has_state = bool(room and room.get("room_state") is not None)
    exists = bool(has_host or has_state)
    is_legacy = bool(has_state and not has_host)
    rs = (room or {}).get("room_state") or {}
    return {
        "ok": True,
        "exists": exists,
        "code": code,
        "roomCode": code,
        "hostName": (room or {}).get("host_name", ""),
        "partnerName": (room or {}).get("partner_name", ""),
        "hostOnline": False,
        "partnerOnline": False,
        "hasHostPin": bool(room and HOST_PIN_RE.match(room.get("host_pin", ""))),
        "isLegacyUnclaimed": is_legacy,
        "hostAvatar": (rs.get("avatars") or {}).get("you") if isinstance(rs, dict) else None,
        "partnerAvatar": (rs.get("avatars") or {}).get("her") if isinstance(rs, dict) else None,
        "activeRoom": (rs.get("activeRoomId") if isinstance(rs, dict) else None) or "bakery",
        "cozyDays": max(1, int(rs.get("cozyDays", 1))) if isinstance(rs, dict) else 1,
    }


class NoCacheHandler(http.server.SimpleHTTPRequestHandler):
    def _send_json(self, payload, status=200):
        body = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type, Upgrade")
        self.end_headers()
        self.wfile.write(body)

    def _read_json_body(self):
        try:
            length = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            return None
        if length <= 0 or length > MAX_JSON_BODY_BYTES:
            return None
        raw = self.rfile.read(length)
        try:
            parsed = json.loads(raw.decode("utf-8"))
        except Exception:
            return None
        return parsed if isinstance(parsed, dict) else None

    def do_OPTIONS(self):
        route = self.path.split("?", 1)[0]
        if route.startswith("/api/"):
            self.send_response(204)
            self.send_header("Access-Control-Allow-Origin", "*")
            self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
            self.send_header("Access-Control-Allow-Headers", "Content-Type, Upgrade")
            self.end_headers()
            return
        self.send_response(405)
        self.end_headers()

    def do_POST(self):
        route = self.path.split("?", 1)[0]
        claim_match = ROOM_CLAIM_RE.match(route)
        if claim_match:
            code = claim_match.group(1).upper()
            body = self._read_json_body()
            if body is None:
                return self._send_json({"ok": False, "error": "Invalid JSON"}, status=400)
            return self._handle_room_claim(code, body)

        pin_match = ROOM_PIN_RE.match(route)
        if pin_match:
            code = pin_match.group(1).upper()
            body = self._read_json_body()
            if body is None:
                return self._send_json({"ok": False, "error": "Invalid JSON"}, status=400)
            return self._handle_room_pin(code, body)

        if ROOM_API_PREFIX_RE.match(route):
            return self._send_json(
                {"ok": False, "error": "Invalid room code; expected 4 to 8 alphanumeric characters"},
                status=400,
            )
        return self._send_json({"ok": False, "error": "Not Found"}, status=404)

    def _handle_room_claim(self, code, body):
        now_ms = int(time.time() * 1000)
        action = _sanitize_str(body.get("action"), 16).lower() or "claim"
        requested_role = _sanitize_role(body.get("requestedRole") or body.get("role")) or "you"
        device_id = _sanitize_str(body.get("deviceId"), 64) or "anon"
        display_name = _sanitize_str(body.get("displayName") or body.get("name"), 24)
        raw_token = body.get("hostToken").strip().lower() if isinstance(body.get("hostToken"), str) else ""
        raw_pin = body.get("hostPin").strip() if isinstance(body.get("hostPin"), str) else ""

        with _STORE_LOCK:
            room = _MOCK_ROOMS.get(code)
            has_host = bool(room and room.get("host_token_hashes"))
            has_state = bool(room and room.get("room_state") is not None)
            exists = bool(has_host or has_state)
            is_legacy = bool(has_state and not has_host)

            if not exists:
                if requested_role == "her":
                    return self._send_json({"ok": False, "error": "room_not_found", "code": code}, status=404)
                new_token = _generate_host_token()
                new_pin = raw_pin if HOST_PIN_RE.match(raw_pin) else _generate_host_pin()
                room = {
                    "room_code": code,
                    "host_token_hashes": _append_host_token([], new_token, device_id, now_ms),
                    "host_pin": new_pin,
                    "host_name": display_name,
                    "partner_name": "",
                    "room_state": None,
                    "created_at": now_ms,
                    "updated_at": now_ms,
                }
                _MOCK_ROOMS[code] = room
                return self._send_json({
                    "ok": True,
                    "created": True,
                    "code": code,
                    "roomCode": code,
                    "role": "you",
                    "hostVerified": True,
                    "hostToken": new_token,
                    "hostPin": new_pin,
                    "hostName": room["host_name"],
                    "partnerName": room["partner_name"],
                    "hostAlreadyOnline": False,
                })

            if requested_role == "you":
                if has_host and raw_token and _verify_host_token(room, raw_token):
                    _clear_pin_failures(code, device_id)
                    if display_name:
                        room["host_name"] = display_name
                        room["updated_at"] = now_ms
                    return self._send_json({
                        "ok": True,
                        "created": False,
                        "code": code,
                        "roomCode": code,
                        "role": "you",
                        "hostVerified": True,
                        "hostToken": raw_token,
                        "hostPin": room["host_pin"],
                        "hostName": room["host_name"],
                        "partnerName": room["partner_name"],
                        "hostAlreadyOnline": False,
                    })

                if action == "create" and has_host:
                    return self._send_json({
                        "ok": False,
                        "error": "room_already_exists",
                        "code": code,
                        "hostName": room.get("host_name", ""),
                        "hasHostPin": bool(HOST_PIN_RE.match(room.get("host_pin", ""))),
                    }, status=409)

                if is_legacy:
                    new_token = _generate_host_token()
                    new_pin = raw_pin if HOST_PIN_RE.match(raw_pin) else _generate_host_pin()
                    room["host_token_hashes"] = _append_host_token([], new_token, device_id, now_ms)
                    room["host_pin"] = new_pin
                    if display_name:
                        room["host_name"] = display_name
                    room["updated_at"] = now_ms
                    return self._send_json({
                        "ok": True,
                        "created": False,
                        "migratedLegacy": True,
                        "code": code,
                        "roomCode": code,
                        "role": "you",
                        "hostVerified": True,
                        "hostToken": new_token,
                        "hostPin": new_pin,
                        "hostName": room.get("host_name", ""),
                        "partnerName": room.get("partner_name", ""),
                        "hostAlreadyOnline": False,
                    })

                if not raw_pin:
                    return self._send_json({
                        "ok": False,
                        "error": "host_pin_required",
                        "code": code,
                        "hostName": room.get("host_name", ""),
                        "partnerName": room.get("partner_name", ""),
                        "hasHostPin": bool(HOST_PIN_RE.match(room.get("host_pin", ""))),
                    }, status=403)

                limited, retry_sec = _check_pin_rate_limit(code, device_id, now_ms)
                if limited:
                    return self._send_json({
                        "ok": False,
                        "error": "pin_rate_limited",
                        "retryAfterSec": retry_sec,
                        "code": code,
                    }, status=429)

                saved_pin = room.get("host_pin", "")
                if not (HOST_PIN_RE.match(raw_pin) and HOST_PIN_RE.match(saved_pin) and hmac.compare_digest(raw_pin, saved_pin)):
                    now_limited, now_retry = _record_pin_failure(code, device_id, now_ms)
                    if now_limited:
                        return self._send_json({
                            "ok": False,
                            "error": "pin_rate_limited",
                            "retryAfterSec": now_retry,
                            "code": code,
                        }, status=429)
                    return self._send_json({
                        "ok": False,
                        "error": "invalid_host_pin",
                        "code": code,
                        "hostName": room.get("host_name", ""),
                        "hasHostPin": True,
                    }, status=403)

                _clear_pin_failures(code, device_id)
                new_token = _generate_host_token()
                room["host_token_hashes"] = _append_host_token(
                    room.get("host_token_hashes", []), new_token, device_id, now_ms
                )
                if display_name:
                    room["host_name"] = display_name
                room["updated_at"] = now_ms
                return self._send_json({
                    "ok": True,
                    "created": False,
                    "code": code,
                    "roomCode": code,
                    "role": "you",
                    "hostVerified": True,
                    "hostToken": new_token,
                    "hostPin": room["host_pin"],
                    "hostName": room.get("host_name", ""),
                    "partnerName": room.get("partner_name", ""),
                    "hostAlreadyOnline": False,
                })

            # Partner ('her') claim on existing room: zero secrets returned
            if display_name:
                room["partner_name"] = display_name
                room["updated_at"] = now_ms
            return self._send_json({
                "ok": True,
                "code": code,
                "roomCode": code,
                "role": "her",
                "hostVerified": False,
                "hostName": room.get("host_name", ""),
                "partnerName": room.get("partner_name", ""),
                "partnerAlreadyOnline": False,
            })

    def _handle_room_pin(self, code, body):
        now_ms = int(time.time() * 1000)
        raw_token = body.get("hostToken").strip().lower() if isinstance(body.get("hostToken"), str) else ""
        device_id = _sanitize_str(body.get("deviceId"), 64)
        new_pin = body.get("newPin")
        revoke_others = body.get("revokeOtherDevices") is True

        with _STORE_LOCK:
            room = _MOCK_ROOMS.get(code)
            if not _verify_host_token(room, raw_token):
                return self._send_json({"ok": False, "error": "unauthorized_host"}, status=403)

            if new_pin is not None and str(new_pin).strip() != "":
                candidate = str(new_pin).strip()
                if not HOST_PIN_RE.match(candidate):
                    return self._send_json({"ok": False, "error": "invalid_pin_format"}, status=400)
                room["host_pin"] = candidate

            if revoke_others:
                caller_hash = _sha256_hex(raw_token)
                kept = [e for e in room.get("host_token_hashes", []) if hmac.compare_digest(e.get("hash", ""), caller_hash)]
                room["host_token_hashes"] = kept or [{"hash": caller_hash, "deviceId": device_id, "createdAt": now_ms}]

            room["updated_at"] = now_ms
            return self._send_json({
                "ok": True,
                "code": code,
                "roomCode": code,
                "hostPin": room["host_pin"],
                "trustedDeviceCount": len(room.get("host_token_hashes", [])),
            })

    def do_GET(self):
        parsed_url = urllib.parse.urlparse(self.path)
        route = parsed_url.path
        query_params = urllib.parse.parse_qs(parsed_url.query)
        if route in ("/ios", "/ios/"):
            self.path = "/ios-download.html"
            return super().do_GET()
        if route == "/api/youtube/trending":
            raw_cat = (query_params.get("category") or ["cozy"])[0]
            category, query, videos = _search_curated_youtube(query="", category=raw_cat)
            return self._send_json({
                "ok": True,
                "category": category,
                "query": query,
                "source": "curated",
                "results": videos,
                "videos": videos,
            })
        if route == "/api/youtube/search":
            raw_q = (query_params.get("q") or [""])[0]
            raw_cat = (query_params.get("category") or ["cozy"])[0]
            category, query, videos = _search_curated_youtube(query=raw_q, category=raw_cat)
            return self._send_json({
                "ok": True,
                "category": category,
                "query": query,
                "source": "curated",
                "results": videos,
                "videos": videos,
            })
        if route == "/api/health":
            return self._send_json({
                "ok": True,
                "service": "second-home",
                "mode": "local-dev",
                "ws": False,
                "version": "5.5.0",
                "ts": int(time.time() * 1000),
            })
        identity_match = ROOM_IDENTITY_RE.match(route)
        if identity_match:
            code = identity_match.group(1).upper()
            with _STORE_LOCK:
                room = _MOCK_ROOMS.get(code)
                payload = _build_public_identity(code, room)
            return self._send_json(payload)
        room_state_match = ROOM_STATE_RE.match(route)
        if room_state_match:
            code = room_state_match.group(1).upper()
            with _STORE_LOCK:
                room = _MOCK_ROOMS.get(code)
                exists = bool(room and (room.get("host_token_hashes") or room.get("room_state") is not None))
                rs = room.get("room_state") if room else None
            return self._send_json({
                "ok": True,
                "roomCode": code,
                "exists": exists,
                "roomState": rs,
                "recentChat": [],
                "onlineCount": 0,
                "rev": 0,
            })
        if ROOM_API_PREFIX_RE.match(route):
            return self._send_json(
                {"ok": False, "error": "Invalid room code; expected 4 to 8 alphanumeric characters"},
                status=400,
            )
        if route == "/api/ios/release":
            return self._send_json({
                "ok": True,
                "mode": "pwa",
                "version": "5.5.0",
                "minIosVersion": "16.0",
                "bundleId": os.environ.get("APNS_BUNDLE_ID", "com.honeycrumb.secondhome"),
                "appStoreUrl": os.environ.get("IOS_APP_STORE_URL", ""),
                "testFlightUrl": os.environ.get("IOS_TESTFLIGHT_URL", ""),
                "ipaUrl": os.environ.get("IOS_IPA_URL", ""),
                "altStoreFeedUrl": "",
                "iosPageUrl": "https://honeycrumb-nook.honeycrumb.workers.dev/ios",
            })
        if route == "/.well-known/apple-app-site-association":
            team_id = os.environ.get("APPLE_TEAM_ID", "TEAMID")
            bundle_id = os.environ.get("APNS_BUNDLE_ID", "com.honeycrumb.secondhome")
            return self._send_json({
                "applinks": {
                    "details": [
                        {
                            "appIDs": [f"{team_id}.{bundle_id}"],
                            "components": [
                                {"/": "/", "?": {"room": "?*"}},
                                {"/": "/ios"},
                                {"/": "/"},
                            ],
                        }
                    ]
                }
            })
        if route == "/ios/altstore.json":
            ipa_url = os.environ.get("IOS_IPA_URL", "")
            versions = []
            if ipa_url:
                versions = [
                    {
                        "version": "5.5.0",
                        "date": "2026-12-29",
                        "localizedDescription": "Second Home 5.5.0 with 22 mini-games, 10 travel destinations, 10 watercolor pets, Couple Cozy Rank, and Room Voice.",
                        "downloadURL": ipa_url,
                        "size": 12000000,
                        "minOSVersion": "16.0",
                    }
                ]
            return self._send_json({
                "ok": True,
                "name": "Second Home",
                "subtitle": "Our cozy place for two",
                "note": "Install via Safari Add to Home Screen",
                "apps": [
                    {
                        "name": "Second Home",
                        "bundleIdentifier": os.environ.get("APNS_BUNDLE_ID", "com.honeycrumb.secondhome"),
                        "developerName": "Honeycrumb Nook",
                        "localizedDescription": "Cozy live 2-player home for couples with 22 mini-games, 10 travel destinations, 10 pets, and Room Voice.",
                        "iconURL": "https://honeycrumb-nook.honeycrumb.workers.dev/assets/icons/icon-512.png",
                        "tintColor": "E87A88",
                        "versions": versions,
                    }
                ],
            })
        return super().do_GET()

    def end_headers(self):
        self.send_header("Cache-Control", "no-store, must-revalidate")
        super().end_headers()

    def log_message(self, format, *args):
        pass


class ReusableThreadingServer(socketserver.ThreadingMixIn, http.server.HTTPServer):
    allow_reuse_address = True
    daemon_threads = True


def main():
    parser = argparse.ArgumentParser(description="Serve Second Home locally without caching.")
    parser.add_argument("--host", default="127.0.0.1", help="Bind address (default: 127.0.0.1)")
    parser.add_argument("--port", type=int, default=8766, help="Port to listen on (default: 8766)")
    args = parser.parse_args()

    repo_root = pathlib.Path(__file__).resolve().parent.parent
    os.chdir(repo_root)

    with ReusableThreadingServer((args.host, args.port), NoCacheHandler) as httpd:
        print(f"Second Home preview listening on http://{args.host}:{args.port}/", flush=True)
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            pass


if __name__ == "__main__":
    main()
