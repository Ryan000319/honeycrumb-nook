import { DurableObject } from "cloudflare:workers";

const PROTOCOL_VERSION = 1;
const ROOM_WS_ROUTE_RE = /^\/api\/room\/([A-Za-z0-9]{4,8})\/ws$/;
const ROOM_STATE_ROUTE_RE = /^\/api\/room\/([A-Za-z0-9]{4,8})\/state$/;
const ROOM_IDENTITY_ROUTE_RE = /^\/api\/room\/([A-Za-z0-9]{4,8})\/identity$/;
const ROOM_CLAIM_ROUTE_RE = /^\/api\/room\/([A-Za-z0-9]{4,8})\/claim$/;
const ROOM_PIN_ROUTE_RE = /^\/api\/room\/([A-Za-z0-9]{4,8})\/pin$/;
const ROOM_GAME_ROUTE_RE = /^\/api\/room\/([A-Za-z0-9]{4,8})\/game$/;
const ROOM_IOS_REG_ROUTE_RE = /^\/api\/room\/([A-Za-z0-9]{4,8})\/ios\/(register|unregister)$/;
const ROOM_NUDGE_ROUTE_RE = /^\/api\/room\/([A-Za-z0-9]{4,8})\/nudge$/;
const ROOM_PHOTOBOOTH_ROUTE_RE = /^\/api\/room\/([A-Za-z0-9]{4,8})\/photobooth(?:\/([A-Za-z0-9_-]{4,64}))?$/;
const ROOM_WS_PREFIX_RE = /^\/api\/room\/[^/]+\/(?:ws|state|identity|claim|pin|game|nudge|photobooth(?:\/[^/]+)?|ios\/(?:register|unregister))$/;

const YT_CATEGORY_QUERIES = {
  lofi: "cozy lofi hip hop chill beats",
  music: "acoustic indie chill music playlist",
  pets: "cute cats and puppies funny compilation",
  cooking: "cozy japanese baking cafe cooking",
  anime: "studio ghibli relaxing ambience piano",
  trailers: "new animated movie trailers 2026",
  travel: "kyoto paris cozy walking tour 4k",
  comedy: "wholesome funny couple moments clean",
};

const YT_FALLBACK_VIDEOS = {
  lofi: [
    { id: "jfKfPfyJRdk", title: "lofi hip hop radio - beats to relax and study to", channel: "Lofi Girl", dur: "LIVE" },
    { id: "5yx6BWlEVcY", title: "Chillhop Radio - jazzy and lofi hip hop beats", channel: "Chillhop Music", dur: "LIVE" },
    { id: "4xDzrJKXOOY", title: "synthwave radio - beats to chill and game to", channel: "Lofi Girl", dur: "LIVE" },
    { id: "lTRiuFIWV54", title: "1 AM Study Session - lofi hip hop mix", channel: "Lofi Girl", dur: "1:01:14" },
  ],
  music: [
    { id: "DWcJFNfaw9c", title: "Ambient Piano and Rain - Late Night Session", channel: "Cozy Sounds", dur: "LIVE" },
    { id: "bmVKaAV_7-A", title: "Warm Cafe Jazz Instrumental", channel: "Cafe Music BGM", dur: "2:00:00" },
    { id: "1ZYbU82GVz4", title: "Relaxing Acoustic Guitar for Two", channel: "Soothing Music", dur: "3:00:00" },
    { id: "7NOSDKb0HlU", title: "Evening Lo-Fi Beats and Tea", channel: "Chillhop Music", dur: "1:15:00" },
  ],
  pets: [
    { id: "cbP2N1BQdYc", title: "Tiny Kittens Playing Together Compilation", channel: "Cute Pet Club", dur: "10:12" },
    { id: "J---aiyznGQ", title: "Classic Happy Keyboard Cat", channel: "Keyboard Cat", dur: "0:55" },
    { id: "hY7m5jjJ9mM", title: "Cute Baby Cats Having the Best Day", channel: "Meow Studio", dur: "8:30" },
    { id: "mRf3-JkwqfU", title: "Sleepy Shiba and Corgi Naps", channel: "Puppy Daily", dur: "9:45" },
  ],
  cooking: [
    { id: "bmVKaAV_7-A", title: "Cozy Bakery Morning Jazz and Pastry Ambience", channel: "Cafe Music BGM", dur: "2:00:00" },
    { id: "4xDzrJKXOOY", title: "Late Night Kitchen Groove", channel: "Lofi Girl", dur: "LIVE" },
    { id: "lTRiuFIWV54", title: "Warm Tea and Baking Soundtrack", channel: "Lofi Girl", dur: "1:01:14" },
    { id: "jfKfPfyJRdk", title: "Rainy Afternoon Baking Beats", channel: "Lofi Girl", dur: "LIVE" },
  ],
};

function sanitizeYtText(str, maxLen = 96) {
  return String(str || "")
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/gu, "")
    .replace(/[\x00-\x1F\x7F]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLen);
}

function stableStringify(value) {
  if (value === null || value === undefined || typeof value !== "object") {
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    let out = "[";
    for (let i = 0; i < value.length; i += 1) {
      if (i > 0) out += ",";
      out += stableStringify(value[i]);
    }
    return out + "]";
  }
  const keys = Object.keys(value).sort();
  let out = "{";
  let first = true;
  for (let i = 0; i < keys.length; i += 1) {
    const k = keys[i];
    if (value[k] === undefined) continue;
    if (!first) out += ",";
    first = false;
    out += JSON.stringify(k) + ":" + stableStringify(value[k]);
  }
  return out + "}";
}

async function handleYouTubeSearchRequest(url, ctx) {
  const rawCat = String(url.searchParams.get("category") || "lofi").toLowerCase().trim();
  const category = YT_CATEGORY_QUERIES[rawCat] ? rawCat : "lofi";
  const rawQ = sanitizeYtText(url.searchParams.get("q") || "", 80);
  const query = rawQ || YT_CATEGORY_QUERIES[category];
  const cacheKeyUrl = new URL("https://yt-cache.internal/search");
  cacheKeyUrl.searchParams.set("q", query.toLowerCase());
  const cacheKey = new Request(cacheKeyUrl.toString());

  try {
    const cached = await caches.default.match(cacheKey);
    if (cached) return cached;
  } catch {
    // Ignore cache unavailable errors
  }

  let videos = [];
  let source = "youtube";
  try {
    const ytRes = await fetch(
      `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}&hl=en`,
      {
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
          "Accept-Language": "en-US,en;q=0.9",
        },
        cf: { cacheTtl: 300, cacheEverything: true },
      }
    );
    if (ytRes.ok) {
      const html = await ytRes.text();
      const match = html.match(/var ytInitialData = (\{[\s\S]*?\});<\/script>/);
      if (match) {
        const data = JSON.parse(match[1]);
        const seen = new Set();
        const walk = (node) => {
          if (!node || typeof node !== "object" || videos.length >= 16) return;
          if (node.videoRenderer && typeof node.videoRenderer.videoId === "string") {
            const v = node.videoRenderer;
            const id = v.videoId;
            if (YOUTUBE_VIDEO_ID_RE.test(id) && !seen.has(id)) {
              seen.add(id);
              const title = sanitizeYtText(
                Array.isArray(v.title?.runs) ? v.title.runs.map((r) => r.text).join("") : v.title?.simpleText || "",
                96
              );
              const channel = sanitizeYtText(
                v.ownerText?.runs?.[0]?.text || v.longBylineText?.runs?.[0]?.text || "YouTube",
                42
              );
              const dur = sanitizeYtText(v.lengthText?.simpleText || "LIVE", 16) || "LIVE";
              const thumb = `https://i.ytimg.com/vi/${id}/mqdefault.jpg`;
              if (title) {
                videos.push({ id, title, channel, dur, thumb });
              }
            }
            return;
          }
          if (Array.isArray(node)) {
            for (let i = 0; i < node.length; i += 1) {
              if (videos.length >= 16) break;
              walk(node[i]);
            }
          } else {
            const keys = Object.keys(node);
            for (let i = 0; i < keys.length; i += 1) {
              if (videos.length >= 16) break;
              walk(node[keys[i]]);
            }
          }
        };
        walk(data);
      }
    }
  } catch {
    // Fallback below
  }

  if (videos.length === 0) {
    source = "curated";
    const fb = YT_FALLBACK_VIDEOS[category] || YT_FALLBACK_VIDEOS.lofi;
    videos = fb.map((v) => ({
      ...v,
      thumb: `https://i.ytimg.com/vi/${v.id}/mqdefault.jpg`,
    }));
  }

  const resp = Response.json(
    { ok: true, query, category, source, videos },
    {
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "public, max-age=600",
        "Access-Control-Allow-Origin": "*",
      },
    }
  );
  if (source === "youtube" && ctx?.waitUntil) {
    ctx.waitUntil(caches.default.put(cacheKey, resp.clone()).catch(() => undefined));
  }
  return resp;
}
const WEATHER_CACHE = new Map();
const WEATHER_CACHE_TTL_MS = 15 * 60 * 1000;
const WEATHER_CACHE_MAX_ENTRIES = 64;
const WEATHER_FETCH_TIMEOUT_MS = 3500;
const VALID_LIGHTING_MODES = new Set(["day", "golden", "dusk", "night"]);
const VALID_WEATHER_CONDITIONS = new Set(["clear", "rain", "snow", "autumn", "breeze"]);
const DEFAULT_LIVING_PANTRY = {
  berries: 3,
  honey: 2,
  matcha: 2,
  flour: 3,
  herbs: 2,
  cream: 2,
};

function sanitizeWeatherCity(raw) {
  return String(raw || "")
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/gu, "")
    .replace(/[^\p{L}\p{N}\s,.'-]/gu, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 64);
}

function mapWmoToWeather(wmoCode, tempC, latitude = 0, date = new Date()) {
  const code = Number.isFinite(Number(wmoCode)) ? Math.floor(Number(wmoCode)) : 0;
  const month = date.getUTCMonth() + 1; // 1..12
  const isSouthern = Number.isFinite(Number(latitude)) && Number(latitude) < 0;
  const isAutumn = isSouthern ? (month >= 3 && month <= 5) : (month >= 9 && month <= 11);

  if ((code >= 71 && code <= 77) || code === 85 || code === 86) {
    return { condition: "snow", label: "Soft Snowfall" };
  }
  if (code === 56 || code === 57 || code === 66 || code === 67) {
    return { condition: "snow", label: "Freezing Mist" };
  }
  if (code === 95 || code === 96 || code === 99) {
    return { condition: "rain", label: "Stormy Skies" };
  }
  if (code >= 80 && code <= 82) {
    return { condition: "rain", label: "Passing Showers" };
  }
  if (code >= 61 && code <= 65) {
    return { condition: "rain", label: "Cozy Rain" };
  }
  if (code >= 51 && code <= 55) {
    return { condition: "rain", label: "Light Drizzle" };
  }
  if (code === 45 || code === 48) {
    return isAutumn
      ? { condition: "autumn", label: "Crisp Autumn Mist" }
      : { condition: "breeze", label: "Misty Breeze" };
  }
  if (code === 2 || code === 3) {
    return isAutumn
      ? { condition: "autumn", label: "Crisp Autumn Air" }
      : { condition: "breeze", label: "Gentle Breeze" };
  }
  if (code === 1) {
    return isAutumn
      ? { condition: "autumn", label: "Golden Autumn" }
      : { condition: "clear", label: "Mostly Clear" };
  }
  if (code === 0) {
    if (isAutumn && Number.isFinite(tempC) && tempC <= 18) {
      return { condition: "autumn", label: "Crisp Autumn Sky" };
    }
    return { condition: "clear", label: "Clear Skies" };
  }
  return isAutumn
    ? { condition: "autumn", label: "Autumn Air" }
    : { condition: "clear", label: "Clear Skies" };
}

function buildWeatherFallbackResponse(city) {
  return Response.json(
    {
      ok: true,
      fallback: true,
      condition: "clear",
      label: "Clear Skies",
      tempC: 21,
      city,
    },
    {
      status: 200,
      headers: CORS_NO_STORE_HEADERS,
    }
  );
}

async function handleWeatherRequest(url) {
  const city = sanitizeWeatherCity(url.searchParams.get("city") || "");
  if (!city) {
    return buildWeatherFallbackResponse("");
  }

  const now = Date.now();
  const cacheKey = city.toLowerCase();
  const cached = WEATHER_CACHE.get(cacheKey);
  if (cached && now - cached.storedAt < WEATHER_CACHE_TTL_MS) {
    WEATHER_CACHE.delete(cacheKey);
    WEATHER_CACHE.set(cacheKey, cached);
    return Response.json(cached.payload, {
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "public, max-age=900",
        "Access-Control-Allow-Origin": "*",
      },
    });
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), WEATHER_FETCH_TIMEOUT_MS);
  try {
    const geoRes = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`,
      {
        headers: { Accept: "application/json" },
        signal: controller.signal,
      }
    );
    if (!geoRes.ok) {
      return buildWeatherFallbackResponse(city);
    }
    const geoData = await geoRes.json();
    const place = Array.isArray(geoData?.results) ? geoData.results[0] : null;
    if (!place || !Number.isFinite(Number(place.latitude)) || !Number.isFinite(Number(place.longitude))) {
      return buildWeatherFallbackResponse(city);
    }

    const lat = Number(place.latitude);
    const lon = Number(place.longitude);
    const resolvedCity = sanitizeWeatherCity(place.name) || city;

    const wxRes = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(lat)}&longitude=${encodeURIComponent(lon)}&current=weather_code,temperature_2m`,
      {
        headers: { Accept: "application/json" },
        signal: controller.signal,
      }
    );
    if (!wxRes.ok) {
      return buildWeatherFallbackResponse(resolvedCity);
    }
    const wxData = await wxRes.json();
    const current = wxData?.current;
    if (!isPlainObject(current)) {
      return buildWeatherFallbackResponse(resolvedCity);
    }

    const rawTemp = Number(current.temperature_2m);
    const tempC = Number.isFinite(rawTemp) ? Math.max(-60, Math.min(60, Math.round(rawTemp))) : 21;
    const wmoCode = Number.isFinite(Number(current.weather_code)) ? Math.floor(Number(current.weather_code)) : 0;
    const mapped = mapWmoToWeather(wmoCode, tempC, lat, new Date(now));

    const payload = {
      ok: true,
      fallback: false,
      condition: mapped.condition,
      label: mapped.label,
      tempC,
      city: resolvedCity,
      wmoCode,
      fetchedAt: now,
    };

    // Prune expired entries and enforce max 64 entries in isolate memory Map
    for (const [k, entry] of WEATHER_CACHE.entries()) {
      if (now - entry.storedAt >= WEATHER_CACHE_TTL_MS) {
        WEATHER_CACHE.delete(k);
      }
    }
    while (WEATHER_CACHE.size >= WEATHER_CACHE_MAX_ENTRIES) {
      const oldestKey = WEATHER_CACHE.keys().next().value;
      if (oldestKey === undefined) break;
      WEATHER_CACHE.delete(oldestKey);
    }
    WEATHER_CACHE.set(cacheKey, { storedAt: now, payload });

    return Response.json(payload, {
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "public, max-age=900",
        "Access-Control-Allow-Origin": "*",
      },
    });
  } catch {
    return buildWeatherFallbackResponse(city);
  } finally {
    clearTimeout(timer);
  }
}

const HEX_TOKEN_RE = /^[0-9a-fA-F]{32,256}$/;
const HOST_PIN_RE = /^\d{4}$/;
const MAX_HOST_TOKENS = 8;
const PIN_FAIL_MAX_ATTEMPTS = 8;
const PIN_FAIL_WINDOW_MS = 5 * 60 * 1000;
const MAX_PIN_FAILURE_DEVICES = 128;
const MAX_CHAT_HISTORY = 40;
const MAX_SCRAPBOOK_ITEMS = 36;
const MAX_QUESTION_HISTORY = 60;
const MAX_ATTACHMENT_CACHE_ENTRIES = 64;
const LIVE_ACTIVITY_MIN_INTERVAL_MS = 20000;
const MAX_MESSAGE_BYTES = 262144;
const MAX_STATE_BYTES = 204800;
const MAX_PHOTOBOOTH_BODY_BYTES = 245760;
const MAX_PHOTOBOOTH_FRAME_CHARS = 52000;
const MAX_PHOTOBOOTH_WS_FRAME_CHARS = 56000;
const MAX_PHOTOBOOTH_LIVE_PREVIEW_CHARS = 16000;
const MAX_PHOTOBOOTH_STRIPS = 12;
const PHOTOBOOTH_FRAME_DATA_RE = /^data:image\/(?:jpeg|webp|png);base64,[A-Za-z0-9+/=]+$/;
const PHOTOBOOTH_MODES = new Set(["duo", "alternating", "together"]);
const PHOTOBOOTH_STATUSES = new Set(["waiting_partner", "complete"]);
const PHOTOBOOTH_SYNC_KINDS = new Set([
  "join",
  "presence_ack",
  "leave",
  "ready",
  "mode_change",
  "countdown_start",
  "live_preview",
  "frame_snap",
  "frame_retake",
  "strip_saved",
  "strip_deleted",
]);
const MAX_IOS_DEVICES_PER_ROOM = 6;
const DOUBLE_PET_WINDOW_MS = 3500;
const DOUBLE_PET_COOLDOWN_MS = 2000;
const RESET_CONFIRM_TOKEN = "SECOND_HOME_RESET";

const ROOM_LABELS = {
  bakery: "Bakery Nook",
  living: "Living Room",
  kitchen: "Home Kitchen",
  office: "Couple Studio",
  garden: "Sunlit Garden",
  loft: "Bedroom Loft",
  bath: "Hinoki Spa Bath",
  dest_paris: "Paris Terrace",
  dest_beach: "Coral Cove Beach",
  dest_kyoto: "Kyoto Sakura Bridge",
  dest_alps: "Snowdrop Alps Chalet",
  dest_santorini: "Santorini Sunset",
  dest_aurora: "Aurora Fjords",
  dest_venice: "Venice Starlight Canal",
  dest_seoul: "Seoul Night Market",
  dest_tuscany: "Tuscany Sunflower Villa",
  dest_maldives: "Maldives Overwater Lagoon",
};

const VALID_HOUSE_ROOM_IDS = new Set([
  "bakery",
  "living",
  "kitchen",
  "office",
  "garden",
  "loft",
  "bath",
]);
const YOUTUBE_VIDEO_ID_RE = /^[A-Za-z0-9_-]{11}$/;
const VALID_BLANKET_COLORS = new Set(["cream", "rose", "sage", "butter", "lavender"]);
const VALID_TV_REACTIONS = new Set(["heart", "laugh", "popcorn", "blanket", "music", "sparkle"]);
const VALID_TV_ACTIONS = new Set([
  "load",
  "play",
  "pause",
  "seek",
  "queue_add",
  "queue_remove",
  "fireplace",
  "blanket",
]);
const VALID_FOCUS_ACTIONS = new Set(["start", "pause", "reset", "complete"]);
const VALID_GARDEN_ACTIONS = new Set(["plant", "water", "fertilize", "harvest", "bouquet"]);
const VALID_HOUSE_FX_ROOMS = new Set(["kitchen", "bath"]);
const VALID_HOUSE_FX_ACTIONS = new Set([
  "cook",
  "eat",
  "note_add",
  "note_toggle",
  "note_del",
  "bath_bomb",
  "candles",
  "soak",
  "duck",
]);
const GARDEN_PLOT_ID_RE = /^plot_[0-5]$/;
const OFFICE_DESK_SLOTS = [
  "desk",
  "mat",
  "tech",
  "keyboard",
  "lamp",
  "drink",
  "buddy",
  "wall",
];
const DEFAULT_OFFICE_DESK_YOU = {
  desk: "oak",
  mat: "linen",
  tech: "pastel_monitor",
  keyboard: "cream_mech",
  lamp: "brass_banker",
  drink: "matcha_mug",
  buddy: "succulent",
  wall: "headphones_polaroids",
  updatedAt: 0,
};
const DEFAULT_OFFICE_DESK_HER = {
  desk: "cream",
  mat: "sakura",
  tech: "cozy_laptop",
  keyboard: "berry_keys",
  lamp: "mushroom_glow",
  drink: "boba_cup",
  buddy: "mini_plush",
  wall: "fairy_postcards",
  updatedAt: 0,
};
const DEFAULT_OWNED_DESK_ITEMS = [
  "oak",
  "linen",
  "pastel_monitor",
  "cream_mech",
  "brass_banker",
  "matcha_mug",
  "succulent",
  "headphones_polaroids",
  "cream",
  "sakura",
  "cozy_laptop",
  "berry_keys",
  "mushroom_glow",
  "boba_cup",
  "mini_plush",
  "fairy_postcards",
];
const DEFAULT_OWNED_BATH_BOMBS = ["bomb_sakura", "bomb_yuzu"];
const SECRET_STATE_KEYS = new Set([
  "hostPin",
  "hostToken",
  "host_pin",
  "host_token_hashes",
  "newPin",
]);

const FORBIDDEN_KEYS = new Set(["__proto__", "constructor", "prototype"]);
const UTF8_ENCODER = new TextEncoder();

let cachedApnsJwt = { token: "", issuedAt: 0, cacheKey: "" };

function bytesToHex(bytes) {
  let out = "";
  for (let i = 0; i < bytes.length; i += 1) {
    out += bytes[i].toString(16).padStart(2, "0");
  }
  return out;
}

function generateHostToken() {
  const bytes = new Uint8Array(24);
  crypto.getRandomValues(bytes);
  return bytesToHex(bytes);
}

function generateHostPin() {
  const buf = new Uint32Array(1);
  crypto.getRandomValues(buf);
  return String(1000 + (buf[0] % 9000));
}

async function sha256Hex(value) {
  const digest = await crypto.subtle.digest("SHA-256", UTF8_ENCODER.encode(String(value)));
  return bytesToHex(new Uint8Array(digest));
}

function timingSafeEqualStr(a, b) {
  if (typeof a !== "string" || typeof b !== "string") return false;
  const aBytes = UTF8_ENCODER.encode(a);
  const bBytes = UTF8_ENCODER.encode(b);
  if (aBytes.length === 0 || aBytes.length !== bBytes.length) return false;
  let diff = 0;
  for (let i = 0; i < aBytes.length; i += 1) {
    diff |= aBytes[i] ^ bBytes[i];
  }
  return diff === 0;
}

function isSafeKey(key) {
  return typeof key === "string" && key.length > 0 && !FORBIDDEN_KEYS.has(key);
}

function copySafeEntries(target, source) {
  if (!isPlainObject(source)) return target;
  for (const [k, v] of Object.entries(source)) {
    if (isSafeKey(k)) {
      target[k] = v;
    }
  }
  return target;
}

function utf8ByteLength(str) {
  return UTF8_ENCODER.encode(String(str)).byteLength;
}

function exceedsUtf8ByteLimit(str, maxBytes) {
  if (typeof str !== "string") return false;
  if (str.length > maxBytes) return true;
  if (str.length * 3 <= maxBytes) return false;
  return utf8ByteLength(str) > maxBytes;
}

function safeNonNegInt(value, fallback = 0) {
  return typeof value === "number" && Number.isFinite(value) && value >= 0
    ? Math.floor(value)
    : fallback;
}

function safeMinOneInt(value, fallback = 1) {
  return typeof value === "number" && Number.isFinite(value) && value >= 1
    ? Math.floor(value)
    : fallback;
}

function base64UrlEncode(input) {
  const bytes = input instanceof Uint8Array ? input : UTF8_ENCODER.encode(String(input));
  let bin = "";
  for (let i = 0; i < bytes.length; i += 1) {
    bin += String.fromCharCode(bytes[i]);
  }
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function pemToArrayBuffer(pem) {
  const clean = String(pem || "")
    .replace(/-----BEGIN [A-Z ]+-----/g, "")
    .replace(/-----END [A-Z ]+-----/g, "")
    .replace(/\s+/g, "");
  const bin = atob(clean);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) {
    bytes[i] = bin.charCodeAt(i);
  }
  return bytes.buffer;
}

async function buildApnsJwt(env) {
  const keyId = env?.APNS_KEY_ID || "";
  const teamId = env?.APNS_TEAM_ID || env?.APPLE_TEAM_ID || "";
  const pem = env?.APNS_PRIVATE_KEY_P8 || "";
  if (!keyId || !teamId || !pem) return "";

  const cacheKey = `${teamId}:${keyId}`;
  const nowSec = Math.floor(Date.now() / 1000);
  if (
    cachedApnsJwt.token &&
    cachedApnsJwt.cacheKey === cacheKey &&
    nowSec - cachedApnsJwt.issuedAt < 2700
  ) {
    return cachedApnsJwt.token;
  }

  const header = base64UrlEncode(JSON.stringify({ alg: "ES256", kid: keyId, typ: "JWT" }));
  const claims = base64UrlEncode(JSON.stringify({ iss: teamId, iat: nowSec }));
  const signingInput = `${header}.${claims}`;

  const key = await crypto.subtle.importKey(
    "pkcs8",
    pemToArrayBuffer(pem),
    { name: "ECDSA", namedCurve: "P-256" },
    false,
    ["sign"]
  );
  const sig = new Uint8Array(
    await crypto.subtle.sign(
      { name: "ECDSA", hash: "SHA-256" },
      key,
      UTF8_ENCODER.encode(signingInput)
    )
  );
  const jwt = `${signingInput}.${base64UrlEncode(sig)}`;
  cachedApnsJwt = { token: jwt, issuedAt: nowSec, cacheKey };
  return jwt;
}

const CORS_NO_STORE_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Upgrade",
  "Cache-Control": "no-store",
};

const NON_PET_ACTIONS = new Set(["rename", "move", "walk", "idle"]);

const ENVELOPE_META_KEYS = new Set([
  "v",
  "type",
  "roomCode",
  "senderId",
  "role",
  "ts",
  "msgId",
  "payload",
]);

function isPlainObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function sanitizeRole(value) {
  if (typeof value !== "string") {
    return null;
  }
  const lowered = value.trim().toLowerCase();
  if (lowered === "you" || lowered === "her") {
    return lowered;
  }
  return null;
}

function sanitizeString(value, maxLen) {
  if (typeof value !== "string") {
    return "";
  }
  return value.trim().slice(0, maxLen);
}

function sanitizeFiniteNumber(value, fallback) {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

function sanitizeExtra(value) {
  if (!isPlainObject(value)) {
    return {};
  }
  try {
    const clean = copySafeEntries({}, value);
    const encoded = JSON.stringify(clean);
    if (!exceedsUtf8ByteLimit(encoded, 512)) {
      return copySafeEntries({}, JSON.parse(encoded));
    }
  } catch {
    // Ignore non-serializable extra payloads
  }
  return {};
}

function extractMessageData(msg) {
  const data = {};
  if (!isPlainObject(msg)) {
    return data;
  }
  for (const [key, val] of Object.entries(msg)) {
    if (!ENVELOPE_META_KEYS.has(key) && isSafeKey(key)) {
      data[key] = val;
    }
  }
  if (isPlainObject(msg.payload)) {
    copySafeEntries(data, msg.payload);
  }
  return data;
}

function isEligiblePetAction(data) {
  if (!isPlainObject(data)) {
    return true;
  }
  const actionRaw = data.action ?? data.kind ?? data.type;
  if (typeof actionRaw !== "string" || !actionRaw.trim()) {
    return true;
  }
  return !NON_PET_ACTIONS.has(actionRaw.trim().toLowerCase());
}

function sanitizeCloseCode(code) {
  if (
    typeof code === "number" &&
    Number.isInteger(code) &&
    code >= 1000 &&
    code <= 4999 &&
    code !== 1005 &&
    code !== 1006 &&
    code !== 1015
  ) {
    return code;
  }
  return 1000;
}

function scrapbookItemKey(item) {
  if (typeof item.id === "string" && item.id.trim()) {
    return `id:${item.id.trim()}`;
  }
  return `fb:${String(item.roomId || "")}|${String(item.spotId || "")}|${String(item.title || "")}|${String(item.caption || "")}|${String(item.dateLabel || "")}`;
}

function scrapbookItemTime(item) {
  if (typeof item.createdAt === "number" && Number.isFinite(item.createdAt)) return item.createdAt;
  if (typeof item.ts === "number" && Number.isFinite(item.ts)) return item.ts;
  if (typeof item.id === "string") {
    const m = item.id.match(/_(\d{12,14})$/);
    if (m) return Number(m[1]);
  }
  return 0;
}

function mergeScrapbook(existingList, incomingList) {
  const inc = Array.isArray(incomingList) ? incomingList : [];
  const ext = Array.isArray(existingList) ? existingList : [];
  const byKey = new Map();
  const maxLen = Math.max(inc.length, ext.length);

  for (let i = 0; i < maxLen; i += 1) {
    if (i < inc.length && isPlainObject(inc[i])) {
      const k = scrapbookItemKey(inc[i]);
      if (!byKey.has(k)) {
        byKey.set(k, { item: copySafeEntries({}, inc[i]), ts: scrapbookItemTime(inc[i]), order: i * 2 });
      }
    }
    if (i < ext.length && isPlainObject(ext[i])) {
      const k = scrapbookItemKey(ext[i]);
      if (!byKey.has(k)) {
        byKey.set(k, { item: copySafeEntries({}, ext[i]), ts: scrapbookItemTime(ext[i]), order: i * 2 + 1 });
      }
    }
  }

  const entries = Array.from(byKey.values());
  entries.sort((a, b) => {
    if (a.ts !== b.ts && a.ts > 0 && b.ts > 0) return b.ts - a.ts;
    return a.order - b.order;
  });
  return entries.slice(0, MAX_SCRAPBOOK_ITEMS).map((e) => e.item);
}

function unionStringIds(...lists) {
  const out = new Set();
  for (const list of lists) {
    if (!Array.isArray(list)) continue;
    for (const item of list) {
      if (typeof item === "string" && item.trim()) {
        out.add(item);
      }
    }
  }
  return Array.from(out);
}

function unionMilestoneIds(...lists) {
  const out = new Set();
  for (const list of lists) {
    if (!Array.isArray(list)) continue;
    for (const item of list) {
      if (typeof item === "number" && Number.isFinite(item) && item >= 0) {
        out.add(Math.floor(item));
      } else if (typeof item === "string" && item.trim()) {
        const asNum = Number(item);
        if (Number.isFinite(asNum) && asNum >= 0 && String(Math.floor(asNum)) === item.trim()) {
          out.add(Math.floor(asNum));
        } else {
          out.add(item.trim());
        }
      }
    }
  }
  return Array.from(out);
}

function mergeVouchers(existingList, incomingList) {
  const byId = new Map();
  const order = [];
  const ingest = (list, isIncoming) => {
    if (!Array.isArray(list)) return;
    for (let i = 0; i < list.length; i += 1) {
      const raw = list[i];
      if (!isPlainObject(raw)) continue;
      const item = copySafeEntries({}, raw);
      const vid =
        typeof item.id === "string" && item.id.trim()
          ? `id:${item.id.trim()}`
          : `fb:${String(item.title || "")}|${String(item.detail || "")}|${String(item.createdAt || i)}`;
      const prev = byId.get(vid);
      if (!prev) {
        byId.set(vid, item);
        order.push(vid);
      } else {
        const combined = isIncoming
          ? copySafeEntries(copySafeEntries({}, prev), item)
          : copySafeEntries(copySafeEntries({}, item), prev);
        const isRedeemed = Boolean(prev.redeemed || item.redeemed);
        combined.redeemed = isRedeemed;
        if (isRedeemed) {
          const rAt = Math.max(safeNonNegInt(prev.redeemedAt, 0), safeNonNegInt(item.redeemedAt, 0));
          if (rAt > 0) combined.redeemedAt = rAt;
          if (!combined.redeemedBy) {
            combined.redeemedBy = prev.redeemedBy || item.redeemedBy || undefined;
          }
          if (!combined.redeemedLabel) {
            combined.redeemedLabel = prev.redeemedLabel || item.redeemedLabel || undefined;
          }
        }
        byId.set(vid, combined);
      }
    }
  };

  ingest(incomingList, true);
  ingest(existingList, false);

  const unredeemed = [];
  const redeemed = [];
  for (const key of order) {
    const item = byId.get(key);
    if (!item) continue;
    if (item.redeemed) {
      redeemed.push(item);
    } else {
      unredeemed.push(item);
    }
  }
  return [...unredeemed, ...redeemed].slice(0, 40);
}

function mergeQuestionJar(prevQRaw, nextQRaw) {
  const prevQ = isPlainObject(prevQRaw) ? copySafeEntries({}, prevQRaw) : {};
  const nextQ = isPlainObject(nextQRaw) ? copySafeEntries({}, nextQRaw) : {};
  const prevDate = typeof prevQ.dateKey === "string" && prevQ.dateKey ? prevQ.dateKey : (typeof prevQ.dayKey === "string" ? prevQ.dayKey : "");
  const nextDate = typeof nextQ.dateKey === "string" && nextQ.dateKey ? nextQ.dateKey : (typeof nextQ.dayKey === "string" ? nextQ.dayKey : "");

  // Union history by dateKey (cap 60), merging non-empty role answers
  const histByDate = new Map();
  const histOrder = [];
  for (const list of [nextQ.history, prevQ.history]) {
    if (!Array.isArray(list)) continue;
    for (let i = 0; i < list.length; i += 1) {
      const entry = list[i];
      if (!isPlainObject(entry)) continue;
      const clean = copySafeEntries({}, entry);
      const dk = typeof clean.dateKey === "string" && clean.dateKey.trim()
        ? clean.dateKey.trim()
        : `idx:${String(clean.promptId || "")}|${String(clean.you || "")}|${String(clean.her || "")}`;
      const existing = histByDate.get(dk);
      if (!existing) {
        histByDate.set(dk, clean);
        histOrder.push(dk);
      } else {
        const mergedEntry = copySafeEntries({}, existing);
        if (!mergedEntry.you && typeof clean.you === "string" && clean.you.trim()) mergedEntry.you = clean.you;
        if (!mergedEntry.her && typeof clean.her === "string" && clean.her.trim()) mergedEntry.her = clean.her;
        if (!mergedEntry.promptId && clean.promptId) mergedEntry.promptId = clean.promptId;
        if (!mergedEntry.prompt && clean.prompt) mergedEntry.prompt = clean.prompt;
        histByDate.set(dk, mergedEntry);
      }
    }
  }
  const mergedHistory = histOrder
    .map((k) => histByDate.get(k))
    .filter(Boolean)
    .sort((a, b) => {
      const da = typeof a.dateKey === "string" ? a.dateKey : "";
      const db = typeof b.dateKey === "string" ? b.dateKey : "";
      if (da && db && da !== db) return db.localeCompare(da);
      return 0;
    })
    .slice(0, MAX_QUESTION_HISTORY);

  if (prevDate && (!nextDate || prevDate > nextDate)) {
    return {
      ...prevQ,
      dateKey: prevDate,
      dayKey: prevDate,
      history: mergedHistory,
    };
  }
  if (nextDate && (!prevDate || nextDate > prevDate)) {
    return {
      ...nextQ,
      dateKey: nextDate,
      dayKey: nextDate,
      history: mergedHistory,
    };
  }

  // Same date (or both empty): merge answers per role, protecting human replies from bot placeholders
  const prevAns = isPlainObject(prevQ.answers) ? prevQ.answers : {};
  const nextAns = isPlainObject(nextQ.answers) ? nextQ.answers : {};
  const prevBotRole = prevQ.botRepliedRole === "you" || prevQ.botRepliedRole === "her" ? prevQ.botRepliedRole : "";
  const nextBotRole = nextQ.botRepliedRole === "you" || nextQ.botRepliedRole === "her" ? nextQ.botRepliedRole : "";
  const mergedAnswers = { you: "", her: "" };
  let mergedBotRole = nextBotRole || prevBotRole;

  for (const who of ["you", "her"]) {
    const pText = typeof prevAns[who] === "string" ? prevAns[who].trim() : "";
    const nText = typeof nextAns[who] === "string" ? nextAns[who].trim() : "";
    const prevIsBot = prevBotRole === who;
    const nextIsBot = nextBotRole === who;
    if (pText && nText) {
      if (nextIsBot && !prevIsBot) {
        mergedAnswers[who] = prevAns[who];
        if (mergedBotRole === who) mergedBotRole = "";
      } else if (prevIsBot && !nextIsBot) {
        mergedAnswers[who] = nextAns[who];
        if (mergedBotRole === who) mergedBotRole = "";
      } else {
        mergedAnswers[who] = nextAns[who];
      }
    } else if (nText) {
      mergedAnswers[who] = nextAns[who];
      if (!nextIsBot && mergedBotRole === who) mergedBotRole = "";
    } else if (pText) {
      mergedAnswers[who] = prevAns[who];
      if (!prevIsBot && mergedBotRole === who) mergedBotRole = "";
    }
  }

  const activeDate = nextDate || prevDate;
  const result = {
    ...prevQ,
    ...nextQ,
    dateKey: activeDate,
    dayKey: activeDate,
    answers: mergedAnswers,
    revealed: Boolean(prevQ.revealed || nextQ.revealed || (mergedAnswers.you && mergedAnswers.her)),
    rewardClaimed: Boolean(prevQ.rewardClaimed || nextQ.rewardClaimed),
    history: mergedHistory,
  };
  if (mergedBotRole) {
    result.botRepliedRole = mergedBotRole;
  } else {
    delete result.botRepliedRole;
  }
  return result;
}

function mergeDreamJar(prevJarRaw, nextJarRaw) {
  const hasPrev = isPlainObject(prevJarRaw);
  const hasNext = isPlainObject(nextJarRaw);
  const prevJar = hasPrev ? copySafeEntries({}, prevJarRaw) : {};
  const nextJar = hasNext ? copySafeEntries({}, nextJarRaw) : {};

  if (!hasNext) return prevJar;

  const sameTarget =
    hasPrev &&
    (prevJar.kind || "spot") === (nextJar.kind || "spot") &&
    (prevJar.roomId || null) === (nextJar.roomId || null) &&
    (prevJar.spotId || null) === (nextJar.spotId || null) &&
    Number(prevJar.targetTier || 0) === Number(nextJar.targetTier || 0);

  if (sameTarget) {
    const mergedJar = copySafeEntries(copySafeEntries({}, prevJar), nextJar);
    mergedJar.youCoins = Math.max(safeNonNegInt(prevJar.youCoins, 0), safeNonNegInt(nextJar.youCoins, 0));
    mergedJar.herCoins = Math.max(safeNonNegInt(prevJar.herCoins, 0), safeNonNegInt(nextJar.herCoins, 0));
    const prevCost = typeof prevJar.coinCost === "number" && Number.isFinite(prevJar.coinCost) && prevJar.coinCost > 0
      ? Math.floor(prevJar.coinCost)
      : 0;
    const nextCost = typeof nextJar.coinCost === "number" && Number.isFinite(nextJar.coinCost) && nextJar.coinCost > 0
      ? Math.floor(nextJar.coinCost)
      : 0;
    if (nextCost > 0 || prevCost > 0) {
      mergedJar.coinCost = nextCost > 0 ? nextCost : prevCost;
    }
    const prevMats = isPlainObject(prevJar.materialsAdded) ? prevJar.materialsAdded : {};
    const nextMats = isPlainObject(nextJar.materialsAdded) ? nextJar.materialsAdded : {};
    const mats = {};
    for (const [k, v] of Object.entries(prevMats)) {
      if (isSafeKey(k)) mats[k] = safeNonNegInt(v, 0);
    }
    for (const [k, v] of Object.entries(nextMats)) {
      if (isSafeKey(k)) {
        const prevVal = Object.prototype.hasOwnProperty.call(mats, k) ? mats[k] : 0;
        mats[k] = Math.max(prevVal, safeNonNegInt(v, 0));
      }
    }
    mergedJar.materialsAdded = mats;
    return mergedJar;
  }

  // Target changed (or brand new jar): sanitize incoming non-negative values and preserve coinCost
  const freshJar = copySafeEntries({}, nextJar);
  freshJar.youCoins = safeNonNegInt(nextJar.youCoins, 0);
  freshJar.herCoins = safeNonNegInt(nextJar.herCoins, 0);
  if (typeof nextJar.coinCost === "number" && Number.isFinite(nextJar.coinCost) && nextJar.coinCost > 0) {
    freshJar.coinCost = Math.floor(nextJar.coinCost);
  }
  const mats = {};
  if (isPlainObject(nextJar.materialsAdded)) {
    for (const [k, v] of Object.entries(nextJar.materialsAdded)) {
      if (isSafeKey(k)) mats[k] = safeNonNegInt(v, 0);
    }
  }
  freshJar.materialsAdded = mats;
  return freshJar;
}

function mergePetCare(prevRaw, nextRaw) {
  const prevPc = isPlainObject(prevRaw) ? copySafeEntries({}, prevRaw) : {};
  const nextPc = isPlainObject(nextRaw) ? copySafeEntries({}, nextRaw) : {};
  const clampPct = (v, fb) =>
    typeof v === "number" && Number.isFinite(v) ? Math.max(0, Math.min(100, Math.round(v))) : fb;

  const prevFed = safeNonNegInt(prevPc.lastFedAt, 0);
  const nextFed = safeNonNegInt(nextPc.lastFedAt, 0);
  const prevPet = safeNonNegInt(prevPc.lastPetAt, 0);
  const nextPet = safeNonNegInt(nextPc.lastPetAt, 0);

  const prevHunger = clampPct(prevPc.hunger, 82);
  const nextHunger = clampPct(nextPc.hunger, prevHunger);
  const hunger =
    nextFed > prevFed
      ? nextHunger
      : (prevFed > nextFed ? prevHunger : Math.max(prevHunger, nextHunger));

  const prevAff = clampPct(prevPc.affection, 78);
  const nextAff = clampPct(nextPc.affection, prevAff);
  const affection =
    nextPet > prevPet
      ? nextAff
      : (prevPet > nextPet ? prevAff : Math.max(prevAff, nextAff));

  const prevLatest = Math.max(prevFed, prevPet);
  const nextLatest = Math.max(nextFed, nextPet);
  const mood =
    nextLatest >= prevLatest
      ? (typeof nextPc.mood === "string" && nextPc.mood ? nextPc.mood : (prevPc.mood || "happy"))
      : (typeof prevPc.mood === "string" && prevPc.mood ? prevPc.mood : (nextPc.mood || "happy"));

  return {
    ...prevPc,
    ...nextPc,
    hunger,
    affection,
    lastFedAt: Math.max(prevFed, nextFed),
    lastPetAt: Math.max(prevPet, nextPet),
    mood,
  };
}

function mergeDailyQuests(prevRaw, nextRaw) {
  const prevDq = isPlainObject(prevRaw) ? copySafeEntries({}, prevRaw) : {};
  const nextDq = isPlainObject(nextRaw) ? copySafeEntries({}, nextRaw) : {};
  const prevDate = typeof prevDq.dateKey === "string" && prevDq.dateKey ? prevDq.dateKey : (typeof prevDq.dayKey === "string" ? prevDq.dayKey : "");
  const nextDate = typeof nextDq.dateKey === "string" && nextDq.dateKey ? nextDq.dateKey : (typeof nextDq.dayKey === "string" ? nextDq.dayKey : "");

  const sanitizeCounts = (raw) => {
    const out = {};
    if (!isPlainObject(raw)) return out;
    for (const [k, v] of Object.entries(raw)) {
      if (isSafeKey(k)) {
        out[k] = safeNonNegInt(v, 0);
      }
    }
    return out;
  };

  if (prevDate && (!nextDate || prevDate > nextDate)) {
    return {
      ...prevDq,
      dateKey: prevDate,
      dayKey: prevDate,
      counts: sanitizeCounts(prevDq.counts),
      claimedParcel: Boolean(prevDq.claimedParcel),
    };
  }
  if (nextDate && (!prevDate || nextDate > prevDate)) {
    return {
      ...nextDq,
      dateKey: nextDate,
      dayKey: nextDate,
      counts: sanitizeCounts(nextDq.counts),
      claimedParcel: Boolean(nextDq.claimedParcel),
    };
  }

  const prevCounts = sanitizeCounts(prevDq.counts);
  const nextCounts = sanitizeCounts(nextDq.counts);
  const mergedCounts = { ...prevCounts };
  for (const [k, v] of Object.entries(nextCounts)) {
    const existingVal = Object.prototype.hasOwnProperty.call(mergedCounts, k) ? mergedCounts[k] : 0;
    mergedCounts[k] = Math.max(existingVal, v);
  }
  const activeDate = nextDate || prevDate;
  const quests = Array.isArray(nextDq.quests) && nextDq.quests.length > 0
    ? nextDq.quests
    : (Array.isArray(prevDq.quests) ? prevDq.quests : []);
  return {
    ...prevDq,
    ...nextDq,
    dateKey: activeDate,
    dayKey: activeDate,
    quests,
    counts: mergedCounts,
    claimedParcel: Boolean(prevDq.claimedParcel || nextDq.claimedParcel),
  };
}

function mergeWeeklyStamps(prevRaw, nextRaw) {
  const prevWs = isPlainObject(prevRaw) ? copySafeEntries({}, prevRaw) : {};
  const nextWs = isPlainObject(nextRaw) ? copySafeEntries({}, nextRaw) : {};
  const prevWeek = typeof prevWs.weekKey === "string" ? prevWs.weekKey : "";
  const nextWeek = typeof nextWs.weekKey === "string" ? nextWs.weekKey : "";

  if (prevWeek && (!nextWeek || prevWeek > nextWeek)) {
    return {
      weekKey: prevWeek,
      days: unionStringIds(prevWs.days).slice(0, 7),
      claimedChest: Boolean(prevWs.claimedChest),
    };
  }
  if (nextWeek && (!prevWeek || nextWeek > prevWeek)) {
    return {
      weekKey: nextWeek,
      days: unionStringIds(nextWs.days).slice(0, 7),
      claimedChest: Boolean(nextWs.claimedChest),
    };
  }
  return {
    weekKey: nextWeek || prevWeek,
    days: unionStringIds(prevWs.days, nextWs.days).slice(0, 7),
    claimedChest: Boolean(prevWs.claimedChest || nextWs.claimedChest),
  };
}

function mergeDailyDuets(prevRaw, nextRaw) {
  const prevDd = isPlainObject(prevRaw) ? copySafeEntries({}, prevRaw) : {};
  const nextDd = isPlainObject(nextRaw) ? copySafeEntries({}, nextRaw) : {};
  const prevDate = typeof prevDd.dateKey === "string" ? prevDd.dateKey : "";
  const nextDate = typeof nextDd.dateKey === "string" ? nextDd.dateKey : "";

  if (prevDate && (!nextDate || prevDate > nextDate)) {
    return {
      dateKey: prevDate,
      ids: unionStringIds(prevDd.ids).slice(0, 16),
    };
  }
  if (nextDate && (!prevDate || nextDate > prevDate)) {
    return {
      dateKey: nextDate,
      ids: unionStringIds(nextDd.ids).slice(0, 16),
    };
  }
  return {
    dateKey: nextDate || prevDate,
    ids: unionStringIds(prevDd.ids, nextDd.ids).slice(0, 16),
  };
}

function mergeArcadeMeta(prevMetaRaw, nextMetaRaw) {
  const prevMeta = isPlainObject(prevMetaRaw) ? copySafeEntries({}, prevMetaRaw) : {};
  const nextMeta = isPlainObject(nextMetaRaw) ? copySafeEntries({}, nextMetaRaw) : {};

  const mergedStars = {};
  if (isPlainObject(prevMeta.stars)) {
    for (const [k, v] of Object.entries(prevMeta.stars)) {
      if (isSafeKey(k) && typeof v === "number" && Number.isFinite(v) && v >= 0) {
        mergedStars[k] = Math.min(3, Math.floor(v));
      }
    }
  }
  if (isPlainObject(nextMeta.stars)) {
    for (const [k, v] of Object.entries(nextMeta.stars)) {
      if (isSafeKey(k) && typeof v === "number" && Number.isFinite(v) && v >= 0) {
        const prevVal = Object.prototype.hasOwnProperty.call(mergedStars, k) ? mergedStars[k] : 0;
        mergedStars[k] = Math.max(prevVal, Math.min(3, Math.floor(v)));
      }
    }
  }

  const mergedBest = {};
  if (isPlainObject(prevMeta.bestScores)) {
    for (const [k, v] of Object.entries(prevMeta.bestScores)) {
      if (isSafeKey(k) && typeof v === "number" && Number.isFinite(v) && v >= 0) {
        mergedBest[k] = Math.floor(v);
      }
    }
  }
  if (isPlainObject(nextMeta.bestScores)) {
    for (const [k, v] of Object.entries(nextMeta.bestScores)) {
      if (isSafeKey(k) && typeof v === "number" && Number.isFinite(v) && v >= 0) {
        const prevVal = Object.prototype.hasOwnProperty.call(mergedBest, k) ? mergedBest[k] : 0;
        mergedBest[k] = Math.max(prevVal, Math.floor(v));
      }
    }
  }

  let totalStars = 0;
  for (const val of Object.values(mergedStars)) {
    totalStars += val;
  }

  const claimedMilestones = unionMilestoneIds(
    prevMeta.claimedStarMilestones,
    nextMeta.claimedStarMilestones,
    prevMeta.claimedMilestones,
    nextMeta.claimedMilestones
  );

  return {
    ...prevMeta,
    ...nextMeta,
    stars: mergedStars,
    bestScores: mergedBest,
    totalStars,
    harmonyPoints: Math.max(safeNonNegInt(prevMeta.harmonyPoints, 0), safeNonNegInt(nextMeta.harmonyPoints, 0)),
    crumbStamps: Math.max(safeNonNegInt(prevMeta.crumbStamps, 0), safeNonNegInt(nextMeta.crumbStamps, 0)),
    cozyDays: Math.max(safeMinOneInt(prevMeta.cozyDays, 1), safeMinOneInt(nextMeta.cozyDays, 1)),
    capsuleCranks: Math.max(safeNonNegInt(prevMeta.capsuleCranks, 0), safeNonNegInt(nextMeta.capsuleCranks, 0)),
    pondLog: unionStringIds(prevMeta.pondLog, nextMeta.pondLog),
    latteStamps: unionStringIds(prevMeta.latteStamps, nextMeta.latteStamps),
    claimedStarMilestones: claimedMilestones,
    claimedMilestones: [...claimedMilestones],
    dailyQuests: mergeDailyQuests(prevMeta.dailyQuests, nextMeta.dailyQuests),
    weeklyStamps: mergeWeeklyStamps(prevMeta.weeklyStamps, nextMeta.weeklyStamps),
    dailyDuets: mergeDailyDuets(prevMeta.dailyDuets, nextMeta.dailyDuets),
  };
}

function mergeMinigames(prevRaw, nextRaw) {
  const prevM = isPlainObject(prevRaw) ? copySafeEntries({}, prevRaw) : {};
  const nextM = isPlainObject(nextRaw) ? copySafeEntries({}, nextRaw) : {};
  const merged = copySafeEntries(copySafeEntries({}, prevM), nextM);

  const legacyNumericKeys = [
    "durianHerScore",
    "durianYourScore",
    "tilesHerBest",
    "tilesYourBest",
    "pantryHerBest",
    "pantryYourBest",
    "teaMergeHerScore",
    "teaMergeYourScore",
    "plushieClawHerBest",
    "plushieClawYourBest",
    "pancakeHerBest",
    "pancakeYourBest",
  ];
  for (const key of legacyNumericKeys) {
    if (key in prevM || key in nextM) {
      merged[key] = Math.max(safeNonNegInt(prevM[key], 0), safeNonNegInt(nextM[key], 0));
    }
  }

  const labelScorePairs = [
    ["durianHerBest", "durianHerScore"],
    ["durianYourBest", "durianYourScore"],
    ["teaMergeHerBest", "teaMergeHerScore"],
    ["teaMergeYourBest", "teaMergeYourScore"],
  ];
  for (const [labelKey, scoreKey] of labelScorePairs) {
    const pScore = safeNonNegInt(prevM[scoreKey], 0);
    const nScore = safeNonNegInt(nextM[scoreKey], 0);
    if (nScore > pScore && typeof nextM[labelKey] === "string" && nextM[labelKey]) {
      merged[labelKey] = nextM[labelKey];
    } else if (pScore > nScore && typeof prevM[labelKey] === "string" && prevM[labelKey]) {
      merged[labelKey] = prevM[labelKey];
    } else if (typeof nextM[labelKey] === "string" && nextM[labelKey]) {
      merged[labelKey] = nextM[labelKey];
    } else if (typeof prevM[labelKey] === "string" && prevM[labelKey]) {
      merged[labelKey] = prevM[labelKey];
    }
  }

  if (isPlainObject(prevM.records) || isPlainObject(nextM.records)) {
    const mergedRecords = {};
    const prevRecs = isPlainObject(prevM.records) ? prevM.records : {};
    const nextRecs = isPlainObject(nextM.records) ? nextM.records : {};
    const allIds = new Set([...Object.keys(prevRecs), ...Object.keys(nextRecs)]);
    for (const gameId of allIds) {
      if (!isSafeKey(gameId)) continue;
      const pRec = isPlainObject(prevRecs[gameId]) ? copySafeEntries({}, prevRecs[gameId]) : {};
      const nRec = isPlainObject(nextRecs[gameId]) ? copySafeEntries({}, nextRecs[gameId]) : {};
      const pYou = safeNonNegInt(pRec.youBest, 0);
      const nYou = safeNonNegInt(nRec.youBest, 0);
      const pHer = safeNonNegInt(pRec.herBest, 0);
      const nHer = safeNonNegInt(nRec.herBest, 0);
      const pYouLbl = typeof pRec.youLabel === "string" ? pRec.youLabel : "";
      const nYouLbl = typeof nRec.youLabel === "string" ? nRec.youLabel : "";
      const pHerLbl = typeof pRec.herLabel === "string" ? pRec.herLabel : "";
      const nHerLbl = typeof nRec.herLabel === "string" ? nRec.herLabel : "";
      mergedRecords[gameId] = {
        ...pRec,
        ...nRec,
        youBest: Math.max(pYou, nYou),
        herBest: Math.max(pHer, nHer),
        youLabel: nYou > pYou ? (nYouLbl || pYouLbl) : (pYou > nYou ? (pYouLbl || nYouLbl) : (nYouLbl || pYouLbl)),
        herLabel: nHer > pHer ? (nHerLbl || pHerLbl) : (pHer > nHer ? (pHerLbl || nHerLbl) : (nHerLbl || pHerLbl)),
        bestStars: Math.min(3, Math.max(safeNonNegInt(pRec.bestStars, 0), safeNonNegInt(nRec.bestStars, 0))),
        plays: Math.max(safeNonNegInt(pRec.plays, 0), safeNonNegInt(nRec.plays, 0)),
        bestCombo: Math.max(safeNonNegInt(pRec.bestCombo, 0), safeNonNegInt(nRec.bestCombo, 0)),
        lastPlayedAt: Math.max(safeNonNegInt(pRec.lastPlayedAt, 0), safeNonNegInt(nRec.lastPlayedAt, 0)),
      };
    }
    merged.records = mergedRecords;
  }

  return merged;
}

function mergeCalendar(prevRaw, nextRaw, isStaleRev) {
  const prevCal = isPlainObject(prevRaw) ? copySafeEntries({}, prevRaw) : {};
  const nextCal = isPlainObject(nextRaw) ? copySafeEntries({}, nextRaw) : {};
  const merged = copySafeEntries(copySafeEntries({}, prevCal), nextCal);

  if (isStaleRev) {
    if (!nextCal.startDate && prevCal.startDate) merged.startDate = prevCal.startDate;
    if (!nextCal.anniversaryDate && prevCal.anniversaryDate) merged.anniversaryDate = prevCal.anniversaryDate;
  }

  if (Array.isArray(prevCal.milestones) || Array.isArray(nextCal.milestones)) {
    const byId = new Map();
    const order = [];
    const ingest = (list, preferNew) => {
      if (!Array.isArray(list)) return;
      for (let i = 0; i < list.length; i += 1) {
        const ms = list[i];
        if (!isPlainObject(ms)) continue;
        const clean = copySafeEntries({}, ms);
        const key = typeof clean.id === "string" && clean.id.trim()
          ? `id:${clean.id.trim()}`
          : `fb:${String(clean.title || "")}|${String(clean.date || "")}|${i}`;
        const existing = byId.get(key);
        if (!existing) {
          byId.set(key, clean);
          order.push(key);
        } else if (preferNew) {
          byId.set(key, copySafeEntries(copySafeEntries({}, existing), clean));
        }
      }
    };
    ingest(prevCal.milestones, false);
    ingest(nextCal.milestones, true);
    merged.milestones = order
      .map((k) => byId.get(k))
      .filter(Boolean)
      .slice(0, 20);
  }

  return merged;
}

function computeGardenStage(growthPts) {
  const pts = typeof growthPts === "number" && Number.isFinite(growthPts) ? growthPts : 0;
  if (pts >= 100) return 3;
  if (pts >= 66) return 2;
  if (pts >= 33) return 1;
  return 0;
}

function sanitizeVideoId(value) {
  if (typeof value !== "string") return "";
  const trimmed = value.trim();
  return YOUTUBE_VIDEO_ID_RE.test(trimmed) ? trimmed : "";
}

function sanitizeTvQueue(rawQueue) {
  if (!Array.isArray(rawQueue)) return [];
  const out = [];
  const seenIds = new Set();
  for (let i = 0; i < rawQueue.length && out.length < 12; i += 1) {
    const item = rawQueue[i];
    if (!isPlainObject(item)) continue;
    const videoId = sanitizeVideoId(item.videoId);
    if (!videoId) continue;
    const id = sanitizeString(item.id, 48) || `tvq_${i}_${videoId}`;
    if (seenIds.has(id)) continue;
    seenIds.add(id);
    out.push({
      id,
      videoId,
      title: sanitizeString(item.title, 80),
      addedBy: sanitizeRole(item.addedBy) || "you",
      addedAt: safeNonNegInt(item.addedAt, 0),
    });
  }
  return out;
}

function sanitizeTvState(rawTv) {
  const tv = isPlainObject(rawTv) ? copySafeEntries({}, rawTv) : {};
  const videoId = sanitizeVideoId(tv.videoId);
  const rawPos = Number(tv.positionSec);
  const positionSec = Number.isFinite(rawPos) && rawPos >= 0 ? Math.min(86400, Math.round(rawPos * 100) / 100) : 0;
  return {
    videoId,
    title: sanitizeString(tv.title, 80),
    playing: Boolean(videoId && tv.playing),
    positionSec,
    updatedAt: safeNonNegInt(tv.updatedAt, 0),
    updatedBy: sanitizeRole(tv.updatedBy) || "you",
    queue: sanitizeTvQueue(tv.queue),
  };
}

function sanitizeOfficeDesk(rawDesk, role) {
  const defaults = role === "her" ? DEFAULT_OFFICE_DESK_HER : DEFAULT_OFFICE_DESK_YOU;
  const src = isPlainObject(rawDesk) ? copySafeEntries({}, rawDesk) : {};
  const out = {};
  for (const slot of OFFICE_DESK_SLOTS) {
    const val = sanitizeString(src[slot], 40);
    out[slot] = val || defaults[slot];
  }
  out.updatedAt = safeNonNegInt(src.updatedAt, 0);
  return out;
}

function sanitizeFocusTimer(rawTimer) {
  const t = isPlainObject(rawTimer) ? copySafeEntries({}, rawTimer) : {};
  const rawDur = safeNonNegInt(t.durationSec, 1500);
  const durationSec = Math.max(60, Math.min(7200, rawDur || 1500));
  return {
    active: Boolean(t.active),
    mode: sanitizeString(t.mode, 16) || "focus",
    durationSec,
    endsAt: safeNonNegInt(t.endsAt, 0),
    startedBy: sanitizeRole(t.startedBy) || "you",
    completedCount: safeNonNegInt(t.completedCount, 0),
    updatedAt: safeNonNegInt(t.updatedAt, 0),
  };
}

function sanitizeGardenPlot(rawPlot, index) {
  const id = `plot_${index}`;
  const src = isPlainObject(rawPlot) ? copySafeEntries({}, rawPlot) : {};
  const seedId = sanitizeString(src.seedId, 40);
  const rawPts = typeof src.growthPts === "number" && Number.isFinite(src.growthPts) ? src.growthPts : 0;
  const growthPts = seedId ? Math.max(0, Math.min(100, Math.round(rawPts))) : 0;
  return {
    id,
    seedId,
    plantedAt: seedId ? safeNonNegInt(src.plantedAt, 0) : 0,
    stage: seedId ? computeGardenStage(growthPts) : 0,
    growthPts,
    lastWateredAt: safeNonNegInt(src.lastWateredAt, 0),
    lastWateredBy: sanitizeRole(src.lastWateredBy) || "",
    partnerWateredAt: safeNonNegInt(src.partnerWateredAt, 0),
    bloomCount: safeNonNegInt(src.bloomCount, 0),
    updatedAt: safeNonNegInt(src.updatedAt, 0),
  };
}

function indexGardenPlots(rawPlots) {
  const map = new Map();
  if (!Array.isArray(rawPlots)) return map;
  for (let i = 0; i < rawPlots.length; i += 1) {
    const p = rawPlots[i];
    if (!isPlainObject(p)) continue;
    let idx = i;
    if (typeof p.id === "string" && GARDEN_PLOT_ID_RE.test(p.id.trim())) {
      idx = Number(p.id.trim().slice(5));
    }
    if (idx >= 0 && idx <= 5) {
      map.set(idx, sanitizeGardenPlot(p, idx));
    }
  }
  return map;
}

function sanitizeCounterDish(rawDish) {
  if (!isPlainObject(rawDish)) return null;
  const dish = copySafeEntries({}, rawDish);
  const recipeId = sanitizeString(dish.recipeId, 48);
  if (!recipeId) return null;
  const id = sanitizeString(dish.id, 48) || `dish_${safeNonNegInt(dish.cookedAt, 0)}_${recipeId}`;
  const eatenBy = unionStringIds(dish.eatenBy).filter((r) => r === "you" || r === "her");
  return {
    id,
    recipeId,
    cookedBy: sanitizeRole(dish.cookedBy) || "you",
    cookedAt: safeNonNegInt(dish.cookedAt, 0),
    servingsLeft: Math.min(4, safeNonNegInt(dish.servingsLeft, 0)),
    eatenBy,
  };
}

function sanitizeFridgeNotes(rawNotes) {
  if (!Array.isArray(rawNotes)) return [];
  const out = [];
  const seen = new Set();
  for (let i = 0; i < rawNotes.length && out.length < 12; i += 1) {
    const item = rawNotes[i];
    if (!isPlainObject(item)) continue;
    const text = sanitizeString(item.text, 160);
    if (!text) continue;
    const id = sanitizeString(item.id, 48) || `note_${safeNonNegInt(item.ts, i)}_${i}`;
    if (seen.has(id)) continue;
    seen.add(id);
    out.push({
      id,
      text,
      author: sanitizeRole(item.author) || "you",
      color: sanitizeString(item.color, 20) || "butter",
      done: Boolean(item.done),
      ts: safeNonNegInt(item.ts, 0),
    });
  }
  return out;
}

function mergeHouseState(prevHouseRaw, nextHouseRaw, options = {}) {
  const hasPrev = isPlainObject(prevHouseRaw);
  const hasNext = isPlainObject(nextHouseRaw);
  const prevH = hasPrev ? copySafeEntries({}, prevHouseRaw) : {};
  const nextH = hasNext ? copySafeEntries({}, nextHouseRaw) : {};
  const isStaleRev = Boolean(options.isStaleRev);

  // 1. Living Room (TV LWW by tv.updatedAt; fireplaceOn/blanketColor LWW by living.updatedAt)
  const prevLiving = isPlainObject(prevH.living) ? copySafeEntries({}, prevH.living) : {};
  const nextLiving = isPlainObject(nextH.living) ? copySafeEntries({}, nextH.living) : {};
  const hasPrevTv = isPlainObject(prevLiving.tv);
  const hasNextTv = isPlainObject(nextLiving.tv);
  const prevTv = sanitizeTvState(prevLiving.tv);
  const nextTv = sanitizeTvState(nextLiving.tv);
  const mergedTv = hasNextTv && (!hasPrevTv || nextTv.updatedAt >= prevTv.updatedAt) ? nextTv : prevTv;

  const prevLivingUpd = safeNonNegInt(prevLiving.updatedAt, 0);
  const nextLivingUpd = safeNonNegInt(nextLiving.updatedAt, 0);
  const useNextLiving = isPlainObject(nextH.living) && (!isPlainObject(prevH.living) || nextLivingUpd >= prevLivingUpd);
  const livingWinner = useNextLiving ? nextLiving : prevLiving;
  const livingFallback = useNextLiving ? prevLiving : nextLiving;
  const rawBlanket = sanitizeString(livingWinner.blanketColor ?? livingFallback.blanketColor, 20);
  const blanketColor = VALID_BLANKET_COLORS.has(rawBlanket) ? rawBlanket : "cream";
  const fireplaceOn = typeof livingWinner.fireplaceOn === "boolean"
    ? livingWinner.fireplaceOn
    : (typeof livingFallback.fireplaceOn === "boolean" ? livingFallback.fireplaceOn : true);
  const cinemaDim = typeof livingWinner.cinemaDim === "boolean"
    ? livingWinner.cinemaDim
    : (typeof livingFallback.cinemaDim === "boolean" ? livingFallback.cinemaDim : false);

  const mergedLiving = {
    tv: mergedTv,
    fireplaceOn,
    cinemaDim,
    blanketColor,
    updatedAt: Math.max(prevLivingUpd, nextLivingUpd),
  };

  // 2. Office Studio (independent per-role desks.you & desks.her LWW by updatedAt, ownedDeskItems union, focusTimer LWW + max completedCount)
  const prevOffice = isPlainObject(prevH.office) ? copySafeEntries({}, prevH.office) : {};
  const nextOffice = isPlainObject(nextH.office) ? copySafeEntries({}, nextH.office) : {};
  const prevDesks = isPlainObject(prevOffice.desks) ? copySafeEntries({}, prevOffice.desks) : {};
  const nextDesks = isPlainObject(nextOffice.desks) ? copySafeEntries({}, nextOffice.desks) : {};
  const mergedDesks = {};
  for (const role of ["you", "her"]) {
    const hasPrevRole = isPlainObject(prevDesks[role]);
    const hasNextRole = isPlainObject(nextDesks[role]);
    const pDesk = sanitizeOfficeDesk(prevDesks[role], role);
    const nDesk = sanitizeOfficeDesk(nextDesks[role], role);
    mergedDesks[role] = hasNextRole && (!hasPrevRole || nDesk.updatedAt >= pDesk.updatedAt) ? nDesk : pDesk;
  }
  const ownedDeskItems = unionStringIds(
    DEFAULT_OWNED_DESK_ITEMS,
    prevOffice.ownedDeskItems,
    nextOffice.ownedDeskItems
  );
  const hasPrevFocus = isPlainObject(prevOffice.focusTimer);
  const hasNextFocus = isPlainObject(nextOffice.focusTimer);
  const pFocus = sanitizeFocusTimer(prevOffice.focusTimer);
  const nFocus = sanitizeFocusTimer(nextOffice.focusTimer);
  const focusWinner = hasNextFocus && (!hasPrevFocus || nFocus.updatedAt >= pFocus.updatedAt) ? nFocus : pFocus;
  const mergedFocusTimer = {
    ...focusWinner,
    completedCount: Math.max(pFocus.completedCount, nFocus.completedCount),
  };

  const mergedOffice = {
    desks: mergedDesks,
    ownedDeskItems,
    focusTimer: mergedFocusTimer,
  };

  // 3. Garden Nursery (6 fixed plots merged per-plot by updatedAt, tie takes max growth/water/blooms; bouquets valid-room merge; pressedFlowers union; harvestedCount max)
  const prevGarden = isPlainObject(prevH.garden) ? copySafeEntries({}, prevH.garden) : {};
  const nextGarden = isPlainObject(nextH.garden) ? copySafeEntries({}, nextH.garden) : {};
  const prevPlotMap = indexGardenPlots(prevGarden.plots);
  const nextPlotMap = indexGardenPlots(nextGarden.plots);
  const mergedPlots = [];
  for (let i = 0; i < 6; i += 1) {
    const pPlot = prevPlotMap.get(i) || null;
    const nPlot = nextPlotMap.get(i) || null;
    if (!pPlot && !nPlot) {
      mergedPlots.push(sanitizeGardenPlot(null, i));
    } else if (nPlot && !pPlot) {
      mergedPlots.push(nPlot);
    } else if (pPlot && !nPlot) {
      mergedPlots.push(pPlot);
    } else {
      const maxBlooms = Math.max(pPlot.bloomCount, nPlot.bloomCount);
      if (nPlot.updatedAt > pPlot.updatedAt) {
        mergedPlots.push({ ...nPlot, bloomCount: maxBlooms });
      } else if (pPlot.updatedAt > nPlot.updatedAt) {
        mergedPlots.push({ ...pPlot, bloomCount: maxBlooms });
      } else {
        // Same-timestamp tie: take max growthPts/stage/water timestamps
        const seedId = nPlot.seedId || pPlot.seedId;
        const growthPts = seedId ? Math.max(pPlot.growthPts, nPlot.growthPts) : 0;
        const lastWateredAt = Math.max(pPlot.lastWateredAt, nPlot.lastWateredAt);
        const lastWateredBy =
          nPlot.lastWateredAt >= pPlot.lastWateredAt
            ? (nPlot.lastWateredBy || pPlot.lastWateredBy)
            : (pPlot.lastWateredBy || nPlot.lastWateredBy);
        mergedPlots.push({
          id: `plot_${i}`,
          seedId,
          plantedAt: seedId ? Math.max(pPlot.plantedAt, nPlot.plantedAt) : 0,
          stage: seedId ? Math.max(computeGardenStage(growthPts), pPlot.stage, nPlot.stage) : 0,
          growthPts,
          lastWateredAt,
          lastWateredBy,
          partnerWateredAt: Math.max(pPlot.partnerWateredAt, nPlot.partnerWateredAt),
          bloomCount: maxBlooms,
          updatedAt: Math.max(pPlot.updatedAt, nPlot.updatedAt),
        });
      }
    }
  }

  const seedInventory = {};
  if (isPlainObject(prevGarden.seedInventory)) {
    for (const [k, v] of Object.entries(prevGarden.seedInventory)) {
      if (isSafeKey(k)) seedInventory[k] = safeNonNegInt(v, 0);
    }
  }
  if (isPlainObject(nextGarden.seedInventory)) {
    for (const [k, v] of Object.entries(nextGarden.seedInventory)) {
      if (!isSafeKey(k)) continue;
      const nextVal = safeNonNegInt(v, 0);
      const prevVal = Object.prototype.hasOwnProperty.call(seedInventory, k) ? seedInventory[k] : 0;
      seedInventory[k] = isStaleRev ? Math.max(prevVal, nextVal) : nextVal;
    }
  }

  const bouquets = {};
  if (isPlainObject(prevGarden.bouquets)) {
    for (const [roomId, flowerId] of Object.entries(prevGarden.bouquets)) {
      if (VALID_HOUSE_ROOM_IDS.has(roomId) && typeof flowerId === "string" && flowerId.trim()) {
        bouquets[roomId] = sanitizeString(flowerId, 40);
      }
    }
  }
  if (isPlainObject(nextGarden.bouquets)) {
    for (const [roomId, flowerId] of Object.entries(nextGarden.bouquets)) {
      if (!VALID_HOUSE_ROOM_IDS.has(roomId)) continue;
      if (flowerId === null || flowerId === "") {
        delete bouquets[roomId];
      } else if (typeof flowerId === "string" && flowerId.trim()) {
        bouquets[roomId] = sanitizeString(flowerId, 40);
      }
    }
  }

  const mergedGarden = {
    plots: mergedPlots,
    seedInventory,
    bouquets,
    pressedFlowers: unionStringIds(prevGarden.pressedFlowers, nextGarden.pressedFlowers),
    harvestedCount: Math.max(
      safeNonNegInt(prevGarden.harvestedCount, 0),
      safeNonNegInt(nextGarden.harvestedCount, 0)
    ),
  };

  // 4. Kitchen (counterDish LWW or same-id min servings + union eatenBy; fridgeNotes LWW + preserve 3s partner additions cap 12; cookedRecipes union; mealsShared/buffUntil max)
  const prevKitchen = isPlainObject(prevH.kitchen) ? copySafeEntries({}, prevH.kitchen) : {};
  const nextKitchen = isPlainObject(nextH.kitchen) ? copySafeEntries({}, nextH.kitchen) : {};
  const prevKitchenUpd = safeNonNegInt(prevKitchen.updatedAt, 0);
  const nextKitchenUpd = safeNonNegInt(nextKitchen.updatedAt, 0);
  const useNextKitchen = isPlainObject(nextH.kitchen) && (!isPlainObject(prevH.kitchen) || nextKitchenUpd >= prevKitchenUpd);

  const prevDish = sanitizeCounterDish(prevKitchen.counterDish);
  const nextDish = sanitizeCounterDish(nextKitchen.counterDish);
  let mergedDish = null;
  if (prevDish && nextDish && prevDish.id === nextDish.id) {
    mergedDish = {
      ...prevDish,
      ...nextDish,
      servingsLeft: Math.min(prevDish.servingsLeft, nextDish.servingsLeft),
      eatenBy: unionStringIds(prevDish.eatenBy, nextDish.eatenBy).filter((r) => r === "you" || r === "her"),
    };
  } else if (useNextKitchen) {
    mergedDish = Object.prototype.hasOwnProperty.call(nextKitchen, "counterDish") ? nextDish : prevDish;
  } else {
    mergedDish = prevDish;
  }

  const prevNotes = sanitizeFridgeNotes(prevKitchen.fridgeNotes);
  const nextNotes = sanitizeFridgeNotes(nextKitchen.fridgeNotes);
  const hasPrevNotes = Array.isArray(prevKitchen.fridgeNotes);
  const hasNextNotes = Array.isArray(nextKitchen.fridgeNotes);
  let mergedNotes;
  if (useNextKitchen && hasNextNotes) {
    const winnerNotes = [...nextNotes];
    const winnerIds = new Set(winnerNotes.map((n) => n.id));
    const winTs = nextKitchenUpd;
    for (const pNote of prevNotes) {
      if (!winnerIds.has(pNote.id) && pNote.ts > 0 && winTs > 0 && Math.abs(winTs - pNote.ts) <= 3000) {
        winnerNotes.push(pNote);
        winnerIds.add(pNote.id);
      }
    }
    mergedNotes = winnerNotes.slice(0, 12);
  } else if (!useNextKitchen && hasPrevNotes) {
    const winnerNotes = [...prevNotes];
    const winnerIds = new Set(winnerNotes.map((n) => n.id));
    const winTs = prevKitchenUpd;
    for (const nNote of nextNotes) {
      if (!winnerIds.has(nNote.id) && nNote.ts > 0 && winTs > 0 && Math.abs(winTs - nNote.ts) <= 3000) {
        winnerNotes.push(nNote);
        winnerIds.add(nNote.id);
      }
    }
    mergedNotes = winnerNotes.slice(0, 12);
  } else {
    mergedNotes = hasNextNotes ? nextNotes : prevNotes;
  }

  const mergedKitchen = {
    counterDish: mergedDish,
    fridgeNotes: mergedNotes,
    cookedRecipes: unionStringIds(prevKitchen.cookedRecipes, nextKitchen.cookedRecipes),
    mealsShared: Math.max(
      safeNonNegInt(prevKitchen.mealsShared, 0),
      safeNonNegInt(nextKitchen.mealsShared, 0)
    ),
    buffUntil: Math.max(
      safeNonNegInt(prevKitchen.buffUntil, 0),
      safeNonNegInt(nextKitchen.buffUntil, 0)
    ),
    updatedAt: Math.max(prevKitchenUpd, nextKitchenUpd),
  };

  // 5. Spa Bath (activeBombId/candlesOn/rubberDuckColor LWW by bath.updatedAt; ownedBombs union; spaBuffUntil/soakCount max)
  const prevBath = isPlainObject(prevH.bath) ? copySafeEntries({}, prevH.bath) : {};
  const nextBath = isPlainObject(nextH.bath) ? copySafeEntries({}, nextH.bath) : {};
  const prevBathUpd = safeNonNegInt(prevBath.updatedAt, 0);
  const nextBathUpd = safeNonNegInt(nextBath.updatedAt, 0);
  const useNextBath = isPlainObject(nextH.bath) && (!isPlainObject(prevH.bath) || nextBathUpd >= prevBathUpd);
  const bathWinner = useNextBath ? nextBath : prevBath;
  const bathFallback = useNextBath ? prevBath : nextBath;

  const mergedBath = {
    activeBombId: sanitizeString(bathWinner.activeBombId ?? bathFallback.activeBombId, 40) || "bomb_sakura",
    ownedBombs: unionStringIds(DEFAULT_OWNED_BATH_BOMBS, prevBath.ownedBombs, nextBath.ownedBombs),
    candlesOn: typeof bathWinner.candlesOn === "boolean"
      ? bathWinner.candlesOn
      : (typeof bathFallback.candlesOn === "boolean" ? bathFallback.candlesOn : true),
    rubberDuckColor: sanitizeString(bathWinner.rubberDuckColor ?? bathFallback.rubberDuckColor, 20) || "butter",
    spaBuffUntil: Math.max(
      safeNonNegInt(prevBath.spaBuffUntil, 0),
      safeNonNegInt(nextBath.spaBuffUntil, 0)
    ),
    soakCount: Math.max(
      safeNonNegInt(prevBath.soakCount, 0),
      safeNonNegInt(nextBath.soakCount, 0)
    ),
    updatedAt: Math.max(prevBathUpd, nextBathUpd),
  };

  return {
    living: mergedLiving,
    office: mergedOffice,
    garden: mergedGarden,
    kitchen: mergedKitchen,
    bath: mergedBath,
  };
}

function stripSecretKeys(obj) {
  if (!isPlainObject(obj)) return obj;
  for (const key of SECRET_STATE_KEYS) {
    delete obj[key];
  }
  return obj;
}

function sanitizeRoomFxMap(raw) {
  const out = {};
  if (!isPlainObject(raw)) return out;
  for (const [rid, val] of Object.entries(raw)) {
    if (!isSafeKey(rid) || !isPlainObject(val)) continue;
    const roomObj = {};
    for (const [k, v] of Object.entries(val)) {
      if (isSafeKey(k) && typeof v === "boolean") {
        roomObj[k] = v;
      }
    }
    out[rid] = roomObj;
  }
  return out;
}

function mergeRoomFxMap(prevRaw, nextRaw) {
  const merged = sanitizeRoomFxMap(prevRaw);
  const incoming = sanitizeRoomFxMap(nextRaw);
  for (const [rid, val] of Object.entries(incoming)) {
    merged[rid] = {
      ...(isPlainObject(merged[rid]) ? merged[rid] : {}),
      ...val,
    };
  }
  return merged;
}

function sanitizeWeatherCacheObj(raw) {
  if (!isPlainObject(raw)) return null;
  const condition = VALID_WEATHER_CONDITIONS.has(raw.condition) ? raw.condition : "clear";
  const rawTemp = Number(raw.tempC);
  return {
    condition,
    label: sanitizeString(raw.label, 48) || "Clear Skies",
    tempC: Number.isFinite(rawTemp) ? Math.max(-60, Math.min(60, Math.round(rawTemp))) : 21,
    city: sanitizeWeatherCity(raw.city),
    fetchedAt: safeNonNegInt(raw.fetchedAt, 0),
  };
}

function sanitizeCarriedDrinkObj(raw) {
  if (!isPlainObject(raw)) return null;
  const kind = sanitizeString(raw.kind, 32);
  if (!kind) return null;
  return {
    kind,
    label: sanitizeString(raw.label, 48) || kind,
    expiresAt: safeNonNegInt(raw.expiresAt, 0),
  };
}

function sanitizeLivingMailItem(raw) {
  if (!isPlainObject(raw)) return null;
  const id = sanitizeString(raw.id, 64);
  if (!id) return null;
  const from = raw.from === "her" ? "her" : "you";
  const to = raw.to === "you" || raw.to === "her" ? raw.to : (from === "you" ? "her" : "you");
  return {
    id,
    from,
    to,
    title: sanitizeString(raw.title, 80),
    body: sanitizeString(raw.body, 500),
    sealColor: sanitizeString(raw.sealColor, 24) || "rose",
    giftCoins: Math.min(5000, safeNonNegInt(raw.giftCoins, 0)),
    deliverAt: safeNonNegInt(raw.deliverAt, 0),
    createdAt: safeNonNegInt(raw.createdAt, 0),
    openedAt: safeNonNegInt(raw.openedAt, 0),
  };
}

function sanitizeLivingWish(wish) {
  if (typeof wish === "string") {
    const clean = sanitizeString(wish, 140);
    return clean || null;
  }
  if (!isPlainObject(wish)) return null;
  const out = {};
  for (const [k, v] of Object.entries(wish)) {
    if (!isSafeKey(k)) continue;
    if (typeof v === "string") out[k] = sanitizeString(v, 140);
    else if (typeof v === "number" && Number.isFinite(v)) out[k] = v;
    else if (typeof v === "boolean") out[k] = v;
  }
  return Object.keys(out).length > 0 ? out : null;
}

function sanitizeLivingHomeState(raw) {
  const src = isPlainObject(raw) ? raw : {};
  const rw = isPlainObject(src.weather) ? src.weather : {};
  const rl = isPlainObject(src.loft) ? src.loft : {};
  const rk = isPlainObject(src.kitchen) ? src.kitchen : {};
  const rb = isPlainObject(src.bakery) ? src.bakery : {};
  const rp = isPlainObject(src.pets) ? src.pets : {};
  const ro = isPlainObject(src.office) ? src.office : {};
  const rpol = isPlainObject(src.polaroids) ? src.polaroids : {};
  const rrit = isPlainObject(src.rituals) ? src.rituals : {};
  const rpb = isPlainObject(src.photobooth) ? src.photobooth : {};

  const mailById = new Map();
  if (Array.isArray(src.mail)) {
    for (const item of src.mail) {
      const clean = sanitizeLivingMailItem(item);
      if (clean && !mailById.has(clean.id)) {
        mailById.set(clean.id, clean);
      }
    }
  }

  const wishes = [];
  if (Array.isArray(rl.wishes)) {
    for (const w of rl.wishes) {
      const cw = sanitizeLivingWish(w);
      if (cw !== null) wishes.push(cw);
      if (wishes.length >= 30) break;
    }
  }

  const rawPantry = isPlainObject(rk.pantry) ? rk.pantry : {};
  const pantry = {};
  for (const [k, defVal] of Object.entries(DEFAULT_LIVING_PANTRY)) {
    const rawVal = rawPantry[k];
    pantry[k] = typeof rawVal === "number" && Number.isFinite(rawVal)
      ? Math.max(0, Math.min(99, Math.floor(rawVal)))
      : defVal;
  }

  const rtp = isPlainObject(rk.tablePlates) ? rk.tablePlates : {};
  const clampPct = (v, fb) =>
    typeof v === "number" && Number.isFinite(v) ? Math.max(0, Math.min(100, Math.floor(v))) : fb;

  return {
    weather: {
      enabled: Boolean(rw.enabled),
      mode: rw.mode === "manual" ? "manual" : "auto",
      manual: VALID_WEATHER_CONDITIONS.has(rw.manual) ? rw.manual : "clear",
      cities: {
        you: sanitizeWeatherCity(rw.cities?.you),
        her: sanitizeWeatherCity(rw.cities?.her),
      },
      cache: {
        you: sanitizeWeatherCacheObj(rw.cache?.you),
        her: sanitizeWeatherCacheObj(rw.cache?.her),
      },
    },
    mail: Array.from(mailById.values()).slice(0, 30),
    loft: {
      bedMadeDate: sanitizeString(rl.bedMadeDate, 16),
      sleeping: {
        you: Boolean(rl.sleeping?.you),
        her: Boolean(rl.sleeping?.her),
      },
      tuckedBy: {
        you: sanitizeString(rl.tuckedBy?.you, 24),
        her: sanitizeString(rl.tuckedBy?.her, 24),
      },
      wakeupNotes: {
        you: sanitizeString(rl.wakeupNotes?.you, 160),
        her: sanitizeString(rl.wakeupNotes?.her, 160),
      },
      wishes,
    },
    kitchen: {
      pantry,
      marketRestockDate: sanitizeString(rk.marketRestockDate, 16),
      tablePlates: {
        dishId: sanitizeString(rtp.dishId, 48),
        label: sanitizeString(rtp.label, 64),
        servingsLeft: Math.min(12, safeNonNegInt(rtp.servingsLeft, 0)),
        platedAt: safeNonNegInt(rtp.platedAt, 0),
      },
    },
    bakery: {
      carriedDrink: {
        you: sanitizeCarriedDrinkObj(rb.carriedDrink?.you),
        her: sanitizeCarriedDrinkObj(rb.carriedDrink?.her),
      },
      morningToastDate: sanitizeString(rb.morningToastDate, 16),
    },
    pets: {
      bowlFood: clampPct(rp.bowlFood, 100),
      bowlWater: clampPct(rp.bowlWater, 100),
      bowlUpdatedAt: safeNonNegInt(rp.bowlUpdatedAt, 0),
    },
    office: {
      canvasPixels: typeof ro.canvasPixels === "string"
        ? ro.canvasPixels.replace(/[^0-9a-fA-F.]/g, "").slice(0, 256)
        : "",
    },
    polaroids: {
      pinnedIds: Array.isArray(rpol.pinnedIds)
        ? Array.from(new Set(rpol.pinnedIds.map((id) => sanitizeString(id, 64)).filter(Boolean))).slice(0, 3)
        : [],
    },
    rituals: {
      lastPlantMistDate: sanitizeString(rrit.lastPlantMistDate, 16),
      lastLaundryFoldDate: sanitizeString(rrit.lastLaundryFoldDate, 16),
      ritualsDoneTotal: safeNonNegInt(rrit.ritualsDoneTotal, 0),
    },
    photobooth: {
      lastStripId: sanitizeString(rpb.lastStripId, 64),
      pendingFrom: rpb.pendingFrom === "you" || rpb.pendingFrom === "her" ? rpb.pendingFrom : "",
      pendingCount: Math.min(MAX_PHOTOBOOTH_STRIPS, safeNonNegInt(rpb.pendingCount, 0)),
      totalStrips: Math.min(MAX_PHOTOBOOTH_STRIPS, safeNonNegInt(rpb.totalStrips, 0)),
    },
  };
}

function maxDateStr(a, b) {
  const sa = typeof a === "string" ? a : "";
  const sb = typeof b === "string" ? b : "";
  return sb > sa ? sb : sa;
}

function mergeLivingHomeState(prevRaw, nextRaw, options = {}) {
  const prev = sanitizeLivingHomeState(prevRaw);
  if (!isPlainObject(nextRaw)) return prev;
  const next = sanitizeLivingHomeState(nextRaw);
  const isStaleRev = Boolean(options.isStaleRev);

  const hasW = isPlainObject(nextRaw.weather);
  const pickCache = (role) => {
    const pc = prev.weather.cache[role];
    const nc = next.weather.cache[role];
    if (!pc && !nc) return null;
    if (!nc) return pc;
    if (!pc) return nc;
    return nc.fetchedAt >= pc.fetchedAt ? nc : pc;
  };
  const weather = {
    enabled: hasW && typeof nextRaw.weather.enabled === "boolean" ? next.weather.enabled : prev.weather.enabled,
    mode: hasW && typeof nextRaw.weather.mode === "string" ? next.weather.mode : prev.weather.mode,
    manual: hasW && VALID_WEATHER_CONDITIONS.has(nextRaw.weather.manual) ? next.weather.manual : prev.weather.manual,
    cities: {
      you: hasW && isPlainObject(nextRaw.weather.cities) && Object.prototype.hasOwnProperty.call(nextRaw.weather.cities, "you")
        ? next.weather.cities.you
        : prev.weather.cities.you,
      her: hasW && isPlainObject(nextRaw.weather.cities) && Object.prototype.hasOwnProperty.call(nextRaw.weather.cities, "her")
        ? next.weather.cities.her
        : prev.weather.cities.her,
    },
    cache: {
      you: pickCache("you"),
      her: pickCache("her"),
    },
  };

  const mailById = new Map();
  const ingestMail = (list) => {
    for (const item of list) {
      const existingItem = mailById.get(item.id);
      if (!existingItem) {
        mailById.set(item.id, { ...item });
      } else {
        mailById.set(item.id, {
          ...existingItem,
          ...item,
          openedAt: Math.max(existingItem.openedAt || 0, item.openedAt || 0),
        });
      }
    }
  };
  ingestMail(prev.mail);
  if (Array.isArray(nextRaw.mail)) {
    ingestMail(next.mail);
  }
  const mail = Array.from(mailById.values())
    .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))
    .slice(0, 30);

  const hasL = isPlainObject(nextRaw.loft);
  const wishMap = new Map();
  const ingestWishes = (list) => {
    for (const w of list) {
      const key = typeof w === "string"
        ? `s:${w}`
        : (isPlainObject(w) && typeof w.id === "string" && w.id ? `o:${w.id}` : `j:${JSON.stringify(w)}`);
      wishMap.set(key, typeof w === "string" ? w : { ...w });
    }
  };
  ingestWishes(prev.loft.wishes);
  if (hasL && Array.isArray(nextRaw.loft.wishes)) {
    ingestWishes(next.loft.wishes);
  }
  const loft = {
    bedMadeDate: maxDateStr(prev.loft.bedMadeDate, hasL ? next.loft.bedMadeDate : ""),
    sleeping: {
      you: hasL && isPlainObject(nextRaw.loft.sleeping) && typeof nextRaw.loft.sleeping.you === "boolean"
        ? next.loft.sleeping.you
        : prev.loft.sleeping.you,
      her: hasL && isPlainObject(nextRaw.loft.sleeping) && typeof nextRaw.loft.sleeping.her === "boolean"
        ? next.loft.sleeping.her
        : prev.loft.sleeping.her,
    },
    tuckedBy: {
      you: hasL && isPlainObject(nextRaw.loft.tuckedBy) && Object.prototype.hasOwnProperty.call(nextRaw.loft.tuckedBy, "you")
        ? next.loft.tuckedBy.you
        : prev.loft.tuckedBy.you,
      her: hasL && isPlainObject(nextRaw.loft.tuckedBy) && Object.prototype.hasOwnProperty.call(nextRaw.loft.tuckedBy, "her")
        ? next.loft.tuckedBy.her
        : prev.loft.tuckedBy.her,
    },
    wakeupNotes: {
      you: hasL && isPlainObject(nextRaw.loft.wakeupNotes) && Object.prototype.hasOwnProperty.call(nextRaw.loft.wakeupNotes, "you")
        ? next.loft.wakeupNotes.you
        : prev.loft.wakeupNotes.you,
      her: hasL && isPlainObject(nextRaw.loft.wakeupNotes) && Object.prototype.hasOwnProperty.call(nextRaw.loft.wakeupNotes, "her")
        ? next.loft.wakeupNotes.her
        : prev.loft.wakeupNotes.her,
    },
    wishes: Array.from(wishMap.values()).slice(0, 30),
  };

  const hasK = isPlainObject(nextRaw.kitchen);
  const nextPantry = {};
  for (const key of Object.keys(DEFAULT_LIVING_PANTRY)) {
    if (hasK && isPlainObject(nextRaw.kitchen.pantry) && Object.prototype.hasOwnProperty.call(nextRaw.kitchen.pantry, key)) {
      nextPantry[key] = isStaleRev
        ? Math.max(prev.kitchen.pantry[key], next.kitchen.pantry[key])
        : next.kitchen.pantry[key];
    } else {
      nextPantry[key] = prev.kitchen.pantry[key];
    }
  }
  const prevTp = prev.kitchen.tablePlates;
  const nextTp = next.kitchen.tablePlates;
  let mergedPlates = prevTp;
  if (hasK && isPlainObject(nextRaw.kitchen.tablePlates)) {
    if (nextTp.platedAt > prevTp.platedAt) {
      mergedPlates = nextTp;
    } else if (nextTp.platedAt === prevTp.platedAt) {
      mergedPlates = nextTp.dishId === prevTp.dishId
        ? { ...nextTp, servingsLeft: Math.min(prevTp.servingsLeft, nextTp.servingsLeft) }
        : nextTp;
    } else if (nextTp.platedAt === 0 && !nextTp.dishId && !isStaleRev) {
      mergedPlates = nextTp;
    }
  }
  const kitchen = {
    pantry: nextPantry,
    marketRestockDate: maxDateStr(prev.kitchen.marketRestockDate, hasK ? next.kitchen.marketRestockDate : ""),
    tablePlates: { ...mergedPlates },
  };

  const hasB = isPlainObject(nextRaw.bakery);
  const bakery = {
    carriedDrink: {
      you: hasB && isPlainObject(nextRaw.bakery.carriedDrink) && Object.prototype.hasOwnProperty.call(nextRaw.bakery.carriedDrink, "you")
        ? next.bakery.carriedDrink.you
        : prev.bakery.carriedDrink.you,
      her: hasB && isPlainObject(nextRaw.bakery.carriedDrink) && Object.prototype.hasOwnProperty.call(nextRaw.bakery.carriedDrink, "her")
        ? next.bakery.carriedDrink.her
        : prev.bakery.carriedDrink.her,
    },
    morningToastDate: maxDateStr(prev.bakery.morningToastDate, hasB ? next.bakery.morningToastDate : ""),
  };

  const hasP = isPlainObject(nextRaw.pets);
  let pets = { ...prev.pets };
  if (hasP) {
    if (next.pets.bowlUpdatedAt > prev.pets.bowlUpdatedAt) {
      pets = { ...next.pets };
    } else if (next.pets.bowlUpdatedAt === prev.pets.bowlUpdatedAt) {
      pets = {
        bowlFood: Math.max(prev.pets.bowlFood, next.pets.bowlFood),
        bowlWater: Math.max(prev.pets.bowlWater, next.pets.bowlWater),
        bowlUpdatedAt: prev.pets.bowlUpdatedAt,
      };
    }
  }

  const hasO = isPlainObject(nextRaw.office);
  const office = {
    canvasPixels: hasO && typeof nextRaw.office.canvasPixels === "string" && (!isStaleRev || next.office.canvasPixels)
      ? next.office.canvasPixels
      : prev.office.canvasPixels,
  };

  const hasPol = isPlainObject(nextRaw.polaroids);
  const polaroids = {
    pinnedIds: hasPol && Array.isArray(nextRaw.polaroids.pinnedIds) && !isStaleRev
      ? [...next.polaroids.pinnedIds]
      : [...prev.polaroids.pinnedIds],
  };

  const hasR = isPlainObject(nextRaw.rituals);
  const rituals = {
    lastPlantMistDate: maxDateStr(prev.rituals.lastPlantMistDate, hasR ? next.rituals.lastPlantMistDate : ""),
    lastLaundryFoldDate: maxDateStr(prev.rituals.lastLaundryFoldDate, hasR ? next.rituals.lastLaundryFoldDate : ""),
    ritualsDoneTotal: Math.max(prev.rituals.ritualsDoneTotal, hasR ? next.rituals.ritualsDoneTotal : 0),
  };

  const hasPb = isPlainObject(nextRaw.photobooth);
  const photobooth = hasPb && !isStaleRev
    ? { ...next.photobooth }
    : { ...prev.photobooth };

  return {
    weather,
    mail,
    loft,
    kitchen,
    bakery,
    pets,
    office,
    polaroids,
    rituals,
    photobooth,
  };
}

function mergeRoomState(existing, incoming, options = {}) {
  const cleanIncoming = stripSecretKeys(copySafeEntries({}, incoming));
  delete cleanIncoming.ui;
  delete cleanIncoming.rev;
  delete cleanIncoming.updatedAt;
  delete cleanIncoming.updatedBy;
  delete cleanIncoming.reset;
  delete cleanIncoming.confirmReset;
  delete cleanIncoming.baseRev;

  const allowFullReset =
    options.replace === true && options.confirmReset === RESET_CONFIRM_TOKEN;

  if (!isPlainObject(existing) || allowFullReset) {
    const fresh = stripSecretKeys(copySafeEntries({}, cleanIncoming));
    delete fresh.ui;
    if ("coins" in fresh) {
      fresh.coins = safeNonNegInt(fresh.coins, 0);
    }
    if (isPlainObject(fresh.materials)) {
      const cleanMats = {};
      for (const [k, v] of Object.entries(fresh.materials)) {
        if (isSafeKey(k)) cleanMats[k] = safeNonNegInt(v, 0);
      }
      fresh.materials = cleanMats;
    }
    if (Array.isArray(fresh.scrapbook)) {
      fresh.scrapbook = mergeScrapbook([], fresh.scrapbook);
    }
    if (Array.isArray(fresh.vouchers)) {
      fresh.vouchers = mergeVouchers([], fresh.vouchers);
    }
    if (isPlainObject(fresh.arcadeMeta)) {
      fresh.arcadeMeta = mergeArcadeMeta({}, fresh.arcadeMeta);
    }
    if (isPlainObject(fresh.jukebox) && typeof fresh.jukebox.activeTrackId === "string" && fresh.jukebox.activeTrackId) {
      fresh.activeTrackId = fresh.jukebox.activeTrackId;
    }
    if (isPlainObject(fresh.house)) {
      fresh.house = mergeHouseState(null, fresh.house);
    }
    if ("lighting" in fresh && !VALID_LIGHTING_MODES.has(fresh.lighting)) {
      fresh.lighting = "day";
    }
    fresh.autoLighting = typeof fresh.autoLighting === "boolean" ? fresh.autoLighting : true;
    if ("roomDim" in fresh) {
      fresh.roomDim = Boolean(fresh.roomDim);
    }
    if (isPlainObject(fresh.roomFx)) {
      fresh.roomFx = sanitizeRoomFxMap(fresh.roomFx);
    }
    if (isPlainObject(fresh.livingHome)) {
      fresh.livingHome = sanitizeLivingHomeState(fresh.livingHome);
    }
    if ("activeRoomId" in fresh && !VALID_HOUSE_ROOM_IDS.has(fresh.activeRoomId)) {
      delete fresh.activeRoomId;
    }
    return fresh;
  }

  const existingRev = Number.isInteger(options.existingRev)
    ? options.existingRev
    : (Number.isInteger(existing.rev) ? existing.rev : 0);
  const baseRev = Number.isInteger(options.baseRev) && options.baseRev >= 0 ? options.baseRev : null;
  const isStaleRev = baseRev !== null && existingRev > 0 && baseRev < existingRev;

  const merged = copySafeEntries(copySafeEntries({}, existing), cleanIncoming);
  delete merged.ui;

  // Never let a partner's sync unfairly clobber an existing room choice (stay backwards compatible if omitted)
  if (typeof existing.activeRoomId === "string" && VALID_HOUSE_ROOM_IDS.has(existing.activeRoomId)) {
    merged.activeRoomId = existing.activeRoomId;
  } else if (typeof cleanIncoming.activeRoomId === "string" && VALID_HOUSE_ROOM_IDS.has(cleanIncoming.activeRoomId)) {
    merged.activeRoomId = cleanIncoming.activeRoomId;
  } else {
    delete merged.activeRoomId;
  }

  if (VALID_LIGHTING_MODES.has(cleanIncoming.lighting)) {
    merged.lighting = cleanIncoming.lighting;
  } else if (VALID_LIGHTING_MODES.has(existing.lighting)) {
    merged.lighting = existing.lighting;
  }

  merged.autoLighting = typeof cleanIncoming.autoLighting === "boolean"
    ? cleanIncoming.autoLighting
    : (typeof existing.autoLighting === "boolean" ? existing.autoLighting : true);

  if (typeof cleanIncoming.roomDim === "boolean") {
    merged.roomDim = cleanIncoming.roomDim;
  } else if (typeof existing.roomDim === "boolean") {
    merged.roomDim = existing.roomDim;
  }

  // Validate finite non-negative coins and protect against stale-rev overwrites
  const prevCoins = safeNonNegInt(existing.coins, 0);
  if (typeof cleanIncoming.coins === "number" && Number.isFinite(cleanIncoming.coins) && cleanIncoming.coins >= 0) {
    const nextCoins = Math.floor(cleanIncoming.coins);
    merged.coins = isStaleRev ? Math.max(prevCoins, nextCoins) : nextCoins;
  } else if ("coins" in existing || "coins" in cleanIncoming) {
    merged.coins = prevCoins;
  }

  // Validate finite non-negative materials and protect against stale-rev overwrites
  if (isPlainObject(existing.materials) || isPlainObject(cleanIncoming.materials)) {
    const nextMaterials = {};
    if (isPlainObject(existing.materials)) {
      for (const [k, v] of Object.entries(existing.materials)) {
        if (isSafeKey(k)) {
          nextMaterials[k] = safeNonNegInt(v, 0);
        }
      }
    }
    if (isPlainObject(cleanIncoming.materials)) {
      for (const [k, v] of Object.entries(cleanIncoming.materials)) {
        if (!isSafeKey(k)) continue;
        if (typeof v === "number" && Number.isFinite(v) && v >= 0) {
          const nextVal = Math.floor(v);
          const prevVal = Object.prototype.hasOwnProperty.call(nextMaterials, k) ? nextMaterials[k] : 0;
          nextMaterials[k] = isStaleRev ? Math.max(prevVal, nextVal) : nextVal;
        }
      }
    }
    merged.materials = nextMaterials;
  }

  if (isPlainObject(existing.spots) || isPlainObject(cleanIncoming.spots)) {
    const nextSpots = isPlainObject(existing.spots) ? copySafeEntries({}, existing.spots) : {};
    if (isPlainObject(cleanIncoming.spots)) {
      for (const [spotId, spotVal] of Object.entries(cleanIncoming.spots)) {
        if (!isSafeKey(spotId) || !isPlainObject(spotVal)) {
          continue;
        }
        const prevSpot = isPlainObject(nextSpots[spotId]) ? copySafeEntries({}, nextSpots[spotId]) : {};
        const prevUnlocked = Number.isInteger(prevSpot.unlockedTier) && prevSpot.unlockedTier >= 0 ? prevSpot.unlockedTier : 0;
        const incomingUnlocked = Number.isInteger(spotVal.unlockedTier) && spotVal.unlockedTier >= 0
          ? spotVal.unlockedTier
          : prevUnlocked;
        const unlockedTier = Math.max(prevUnlocked, incomingUnlocked);
        const prevActive = Number.isInteger(prevSpot.activeTier) && prevSpot.activeTier >= 0
          ? Math.min(unlockedTier, prevSpot.activeTier)
          : prevUnlocked;
        const hasIncomingActive = Number.isInteger(spotVal.activeTier) && spotVal.activeTier >= 0;
        let activeTier;
        if (!hasIncomingActive) {
          activeTier = prevActive;
        } else if (incomingUnlocked < prevUnlocked || (isStaleRev && spotVal.activeTier < prevActive)) {
          activeTier = Math.max(prevActive, Math.min(unlockedTier, spotVal.activeTier));
        } else {
          activeTier = Math.max(0, Math.min(unlockedTier, spotVal.activeTier));
        }
        const mergedSpot = copySafeEntries(copySafeEntries({}, prevSpot), spotVal);
        mergedSpot.unlockedTier = unlockedTier;
        mergedSpot.activeTier = activeTier;
        mergedSpot.tier = activeTier;
        nextSpots[spotId] = mergedSpot;
      }
    }
    merged.spots = nextSpots;
  }

  if (isPlainObject(existing.roomStyles) || isPlainObject(cleanIncoming.roomStyles)) {
    const nextRoomStyles = isPlainObject(existing.roomStyles) ? copySafeEntries({}, existing.roomStyles) : {};
    if (isPlainObject(cleanIncoming.roomStyles)) {
      for (const [roomId, styleVal] of Object.entries(cleanIncoming.roomStyles)) {
        if (!isSafeKey(roomId) || !isPlainObject(styleVal)) {
          continue;
        }
        const prevStyle = isPlainObject(nextRoomStyles[roomId]) ? nextRoomStyles[roomId] : {};
        nextRoomStyles[roomId] = copySafeEntries(copySafeEntries({}, prevStyle), styleVal);
      }
    }
    merged.roomStyles = nextRoomStyles;
  }

  if (isPlainObject(existing.avatars) || isPlainObject(cleanIncoming.avatars)) {
    const nextAvatars = isPlainObject(existing.avatars) ? copySafeEntries({}, existing.avatars) : {};
    if (isPlainObject(cleanIncoming.avatars)) {
      for (const who of ["you", "her"]) {
        if (isPlainObject(cleanIncoming.avatars[who])) {
          const prevLook = isPlainObject(nextAvatars[who]) ? nextAvatars[who] : {};
          nextAvatars[who] = copySafeEntries(copySafeEntries({}, prevLook), cleanIncoming.avatars[who]);
        }
      }
      for (const [key, val] of Object.entries(cleanIncoming.avatars)) {
        if (key !== "you" && key !== "her" && isSafeKey(key)) {
          nextAvatars[key] = val;
        }
      }
    }
    merged.avatars = nextAvatars;
  }

  if (isPlainObject(existing.dreamJar) || isPlainObject(cleanIncoming.dreamJar)) {
    merged.dreamJar = mergeDreamJar(existing.dreamJar, cleanIncoming.dreamJar);
  }

  const unionArrayKeys = [
    "unlockedRooms",
    "ownedWalls",
    "ownedFloors",
    "ownedSkies",
    "ownedCloset",
    "ownedPets",
    "ownedPetAccessories",
    "ownedTracks",
    "ownedPlushies",
  ];
  for (const key of unionArrayKeys) {
    if (Array.isArray(existing[key]) || Array.isArray(cleanIncoming[key])) {
      merged[key] = unionStringIds(existing[key], cleanIncoming[key]);
    }
  }

  if (Array.isArray(existing.scrapbook) || Array.isArray(cleanIncoming.scrapbook)) {
    merged.scrapbook = mergeScrapbook(existing.scrapbook, cleanIncoming.scrapbook);
  }

  if (isPlainObject(existing.moods) || isPlainObject(cleanIncoming.moods)) {
    const nextMoods = isPlainObject(existing.moods) ? copySafeEntries({}, existing.moods) : {};
    if (isPlainObject(cleanIncoming.moods)) {
      for (const who of ["you", "her"]) {
        if (isPlainObject(cleanIncoming.moods[who])) {
          const prevMood = isPlainObject(nextMoods[who]) ? nextMoods[who] : {};
          const prevTs = Number.isFinite(prevMood.updatedAt) ? prevMood.updatedAt : 0;
          const nextTs = Number.isFinite(cleanIncoming.moods[who].updatedAt) ? cleanIncoming.moods[who].updatedAt : 0;
          nextMoods[who] = nextTs >= prevTs
            ? copySafeEntries(copySafeEntries({}, prevMood), cleanIncoming.moods[who])
            : copySafeEntries({}, prevMood);
        }
      }
    }
    merged.moods = nextMoods;
  }

  if (isPlainObject(existing.roleNames) || isPlainObject(cleanIncoming.roleNames)) {
    merged.roleNames = copySafeEntries(
      copySafeEntries({}, existing.roleNames),
      cleanIncoming.roleNames
    );
  }

  if (isPlainObject(existing.travel) || isPlainObject(cleanIncoming.travel)) {
    const prevT = isPlainObject(existing.travel) ? copySafeEntries({}, existing.travel) : {};
    const nextT = isPlainObject(cleanIncoming.travel) ? copySafeEntries({}, cleanIncoming.travel) : {};
    const numSafe = (v) => (Number.isFinite(Number(v)) ? Math.max(0, Number(v)) : 0);
    const visits = {};
    if (isPlainObject(prevT.visits)) {
      for (const [k, v] of Object.entries(prevT.visits)) {
        if (isSafeKey(k) && typeof v === "number" && Number.isFinite(v) && v >= 0) {
          visits[k] = Math.floor(v);
        }
      }
    }
    if (isPlainObject(nextT.visits)) {
      for (const [k, v] of Object.entries(nextT.visits)) {
        if (isSafeKey(k) && typeof v === "number" && Number.isFinite(v) && v >= 0) {
          const prevVal = Object.prototype.hasOwnProperty.call(visits, k) ? visits[k] : 0;
          visits[k] = Math.max(prevVal, Math.floor(v));
        }
      }
    }
    const prevUpd = numSafe(prevT.updatedAt);
    const nextUpd = numSafe(nextT.updatedAt);
    const prevExp = numSafe(prevT.expiresAt);
    const nextExp = numSafe(nextT.expiresAt);
    const isIncomingReturnHome =
      nextT.activeDestId === null &&
      nextExp === 0 &&
      prevT.activeDestId !== null &&
      prevT.activeDestId !== undefined;
    const useIncomingTrip =
      nextUpd > prevUpd ||
      (nextUpd === prevUpd &&
        ((nextUpd > 0 && isIncomingReturnHome) || nextExp >= prevExp));
    const tripWinner = useIncomingTrip ? nextT : prevT;
    merged.travel = {
      ...prevT,
      ...nextT,
      activeDestId: tripWinner.activeDestId ?? null,
      startedAt: tripWinner.startedAt ?? null,
      expiresAt: tripWinner.expiresAt ?? null,
      startedBy: tripWinner.startedBy ?? null,
      updatedAt: Math.max(prevUpd, nextUpd),
      stamps: unionStringIds(prevT.stamps, nextT.stamps),
      claimedBucket: unionStringIds(prevT.claimedBucket, nextT.claimedBucket),
      claimedCitySets: unionStringIds(prevT.claimedCitySets, nextT.claimedCitySets),
      visits,
      photoCount: Math.max(numSafe(prevT.photoCount), numSafe(nextT.photoCount)),
      tripCount: Math.max(numSafe(prevT.tripCount), numSafe(nextT.tripCount)),
    };
  }

  if (isPlainObject(existing.coupleRank) || isPlainObject(cleanIncoming.coupleRank)) {
    const prevR = isPlainObject(existing.coupleRank) ? copySafeEntries({}, existing.coupleRank) : {};
    const nextR = isPlainObject(cleanIncoming.coupleRank) ? copySafeEntries({}, cleanIncoming.coupleRank) : {};
    const safeLevelList = (arr) =>
      Array.isArray(arr)
        ? arr.filter((n) => typeof n === "number" && Number.isFinite(n) && n > 0).map((n) => Math.floor(n))
        : [];
    const claimedLevels = Array.from(new Set([
      ...safeLevelList(prevR.claimedLevels),
      ...safeLevelList(nextR.claimedLevels),
    ]));
    merged.coupleRank = {
      ...prevR,
      ...nextR,
      xp: Math.max(safeNonNegInt(prevR.xp, 0), safeNonNegInt(nextR.xp, 0)),
      claimedLevels,
    };
  }

  if (Array.isArray(cleanIncoming.favoriteGames)) {
    merged.favoriteGames = Array.from(
      new Set(cleanIncoming.favoriteGames.filter((id) => typeof id === "string" && id.trim().length > 0))
    ).slice(0, 12);
  }

  if (isPlainObject(existing.arcadeMeta) || isPlainObject(cleanIncoming.arcadeMeta)) {
    merged.arcadeMeta = mergeArcadeMeta(existing.arcadeMeta, cleanIncoming.arcadeMeta);
  }

  if (isPlainObject(existing.pets) || isPlainObject(cleanIncoming.pets)) {
    const prevPets = isPlainObject(existing.pets) ? copySafeEntries({}, existing.pets) : {};
    const nextPets = isPlainObject(cleanIncoming.pets) ? copySafeEntries({}, cleanIncoming.pets) : {};
    const owned = unionStringIds(prevPets.owned, nextPets.owned, merged.ownedPets);
    const ownedSet = new Set(owned);
    const rawActiveIds = Array.isArray(nextPets.activeIds)
      ? nextPets.activeIds
      : (Array.isArray(prevPets.activeIds) ? prevPets.activeIds : []);
    const activeIds = Array.from(new Set(
      rawActiveIds.filter((id) => typeof id === "string" && ownedSet.has(id))
    )).slice(0, 5);
    const activeId = typeof nextPets.activeId === "string" && ownedSet.has(nextPets.activeId)
      ? nextPets.activeId
      : (activeIds[0] || (typeof prevPets.activeId === "string" && ownedSet.has(prevPets.activeId) ? prevPets.activeId : "pet_cat"));
    if (activeIds.length === 0 && owned.length > 0) {
      activeIds.push(activeId);
    }
    merged.pets = {
      ...prevPets,
      ...nextPets,
      owned,
      activeId,
      activeIds,
      names: copySafeEntries(copySafeEntries({}, prevPets.names), nextPets.names),
      accessories: copySafeEntries(copySafeEntries({}, prevPets.accessories), nextPets.accessories),
    };
    merged.ownedPets = owned;
    merged.activePetId = activeId;
  }

  if (isPlainObject(existing.jukebox) || isPlainObject(cleanIncoming.jukebox)) {
    const prevJb = isPlainObject(existing.jukebox) ? copySafeEntries({}, existing.jukebox) : {};
    const nextJb = isPlainObject(cleanIncoming.jukebox) ? copySafeEntries({}, cleanIncoming.jukebox) : {};
    const unlockedTracks = unionStringIds(prevJb.unlockedTracks, nextJb.unlockedTracks, merged.ownedTracks);
    const nextActiveTrack =
      (typeof nextJb.activeTrackId === "string" && nextJb.activeTrackId)
        ? nextJb.activeTrackId
        : (typeof prevJb.activeTrackId === "string" && prevJb.activeTrackId
            ? prevJb.activeTrackId
            : (typeof merged.activeTrackId === "string" && merged.activeTrackId ? merged.activeTrackId : "track_lullaby"));
    merged.jukebox = {
      ...prevJb,
      ...nextJb,
      activeTrackId: nextActiveTrack,
      unlockedTracks,
    };
    merged.ownedTracks = unlockedTracks;
    merged.activeTrackId = merged.jukebox.activeTrackId;
  }

  if (Number.isFinite(existing.cozyDays) || Number.isFinite(cleanIncoming.cozyDays)) {
    merged.cozyDays = Math.max(
      safeMinOneInt(existing.cozyDays, 1),
      safeMinOneInt(cleanIncoming.cozyDays, 1)
    );
  }

  if (Array.isArray(existing.vouchers) || Array.isArray(cleanIncoming.vouchers)) {
    merged.vouchers = mergeVouchers(existing.vouchers, cleanIncoming.vouchers);
  }

  if (isPlainObject(existing.questionJar) || isPlainObject(cleanIncoming.questionJar)) {
    merged.questionJar = mergeQuestionJar(existing.questionJar, cleanIncoming.questionJar);
  }

  if (isPlainObject(existing.petCare) || isPlainObject(cleanIncoming.petCare)) {
    merged.petCare = mergePetCare(existing.petCare, cleanIncoming.petCare);
  }

  if (isPlainObject(existing.minigames) || isPlainObject(cleanIncoming.minigames)) {
    merged.minigames = mergeMinigames(existing.minigames, cleanIncoming.minigames);
  }

  if (isPlainObject(existing.calendar) || isPlainObject(cleanIncoming.calendar)) {
    merged.calendar = mergeCalendar(existing.calendar, cleanIncoming.calendar, isStaleRev);
  }

  if (isPlainObject(existing.house) || isPlainObject(cleanIncoming.house)) {
    merged.house = mergeHouseState(existing.house, cleanIncoming.house, { isStaleRev });
  }

  if (isPlainObject(existing.roomFx) || isPlainObject(cleanIncoming.roomFx)) {
    merged.roomFx = mergeRoomFxMap(existing.roomFx, cleanIncoming.roomFx);
  }

  if (isPlainObject(existing.livingHome) || isPlainObject(cleanIncoming.livingHome)) {
    merged.livingHome = mergeLivingHomeState(existing.livingHome, cleanIncoming.livingHome, { isStaleRev });
  }

  const shallowNestedKeys = [
    "partnerTrace",
    "pet",
    "petState",
    "petNames",
    "petAccessories",
    "positions",
    "coop",
    "spinner",
    "spinnerWheel",
  ];
  for (const key of shallowNestedKeys) {
    if (isPlainObject(existing[key]) && isPlainObject(cleanIncoming[key])) {
      merged[key] = copySafeEntries(copySafeEntries({}, existing[key]), cleanIncoming[key]);
    }
  }

  stripSecretKeys(merged);
  return merged;
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    if (request.method === "OPTIONS" && url.pathname.startsWith("/api/")) {
      return new Response(null, {
        status: 204,
        headers: CORS_NO_STORE_HEADERS,
      });
    }

    const bundleId = env?.APNS_BUNDLE_ID || "com.honeycrumb.secondhome";
    const teamId = env?.APPLE_TEAM_ID || env?.APNS_TEAM_ID || "TEAMID";

    if (url.pathname === "/.well-known/apple-app-site-association") {
      return Response.json(
        {
          applinks: {
            details: [
              {
                appIDs: [`${teamId}.${bundleId}`],
                components: [
                  { "/": "/", "?": { room: "?*" } },
                  { "/": "/ios" },
                  { "/": "/" },
                ],
              },
            ],
          },
        },
        {
          status: 200,
          headers: {
            "Content-Type": "application/json; charset=utf-8",
            "Cache-Control": "public, max-age=3600",
          },
        }
      );
    }

    if ((url.pathname === "/ios" || url.pathname === "/ios/") && env.ASSETS) {
      const targetUrl = new URL("/ios-download.html", request.url);
      return env.ASSETS.fetch(new Request(targetUrl.toString(), request));
    }

    if (url.pathname === "/api/ios/release") {
      if (request.method !== "GET" && request.method !== "HEAD") {
        return Response.json(
          { ok: false, error: "Method Not Allowed" },
          { status: 405, headers: CORS_NO_STORE_HEADERS }
        );
      }
      return Response.json(
        {
          ok: true,
          mode: "pwa",
          version: "5.15.0",
          minIosVersion: "16.0",
          bundleId,
          appStoreUrl: "",
          testFlightUrl: "",
          ipaUrl: "",
          altStoreFeedUrl: "",
          iosPageUrl: "https://honeycrumb-nook.honeycrumb.workers.dev/ios",
        },
        { status: 200, headers: CORS_NO_STORE_HEADERS }
      );
    }

    if (url.pathname === "/ios/altstore.json") {
      return Response.json(
        {
          ok: true,
          name: "Second Home",
          subtitle: "Our cozy place for two",
          note: "Install via Safari Add to Home Screen",
          apps: [
            {
              name: "Second Home",
              bundleIdentifier: bundleId,
              versions: [],
            },
          ],
        },
        {
          status: 200,
          headers: {
            "Content-Type": "application/json; charset=utf-8",
            "Cache-Control": "public, max-age=300",
            "Access-Control-Allow-Origin": "*",
          },
        }
      );
    }

    if (url.pathname === "/api/health") {
      if (request.method !== "GET" && request.method !== "HEAD") {
        return Response.json(
          { ok: false, error: "Method Not Allowed" },
          { status: 405, headers: CORS_NO_STORE_HEADERS }
        );
      }
      return Response.json(
        {
          ok: true,
          service: "second-home",
          version: "5.15.0",
          mode: "do-ws",
          ts: Date.now(),
        },
        {
          status: 200,
          headers: CORS_NO_STORE_HEADERS,
        }
      );
    }

    if (url.pathname === "/api/voice/ice") {
      if (request.method !== "GET" && request.method !== "HEAD") {
        return Response.json(
          { ok: false, error: "Method Not Allowed" },
          { status: 405, headers: CORS_NO_STORE_HEADERS }
        );
      }
      const defaultServers = [
        { urls: ["stun:stun.cloudflare.com:3478"] },
        { urls: ["stun:stun.l.google.com:19302", "stun:stun1.l.google.com:19302", "stun:stun2.l.google.com:19302"] },
        { urls: ["stun:global.stun.twilio.com:3478"] },
      ];
      if (env.CF_TURN_TOKEN_ID && env.CF_TURN_API_TOKEN) {
        try {
          const turnRes = await fetch(
            `https://rtc.live.cloudflare.com/v1/turn/keys/${encodeURIComponent(env.CF_TURN_TOKEN_ID)}/credentials/generate`,
            {
              method: "POST",
              headers: {
                Authorization: `Bearer ${env.CF_TURN_API_TOKEN}`,
                "Content-Type": "application/json",
              },
              body: JSON.stringify({ ttl: 3600 }),
            }
          );
          if (turnRes.ok) {
            const turnJson = await turnRes.json();
            if (turnJson?.iceServers) {
              const list = Array.isArray(turnJson.iceServers) ? turnJson.iceServers : [turnJson.iceServers];
              return Response.json(
                { ok: true, iceServers: [...list, ...defaultServers] },
                { status: 200, headers: CORS_NO_STORE_HEADERS }
              );
            }
          }
        } catch {
          // Fall back cleanly to default STUN list
        }
      }
      return Response.json(
        { ok: true, iceServers: defaultServers },
        { status: 200, headers: CORS_NO_STORE_HEADERS }
      );
    }

    if (url.pathname === "/api/youtube/search" || url.pathname === "/api/youtube/trending") {
      if (request.method !== "GET" && request.method !== "HEAD") {
        return Response.json(
          { ok: false, error: "Method Not Allowed" },
          { status: 405, headers: CORS_NO_STORE_HEADERS }
        );
      }
      return handleYouTubeSearchRequest(url, ctx);
    }

    if (url.pathname === "/api/weather") {
      if (request.method !== "GET" && request.method !== "HEAD") {
        return Response.json(
          { ok: false, error: "Method Not Allowed" },
          { status: 405, headers: CORS_NO_STORE_HEADERS }
        );
      }
      return handleWeatherRequest(url);
    }

    const identityMatch = url.pathname.match(ROOM_IDENTITY_ROUTE_RE);
    if (identityMatch) {
      if (request.method !== "GET" && request.method !== "HEAD") {
        return Response.json(
          { ok: false, error: "Method Not Allowed" },
          { status: 405, headers: CORS_NO_STORE_HEADERS }
        );
      }
      const roomCode = identityMatch[1].toUpperCase();
      const id = env.COUPLE_ROOMS.idFromName(roomCode);
      const stub = env.COUPLE_ROOMS.get(id);
      return stub.fetch(request);
    }

    const claimMatch = url.pathname.match(ROOM_CLAIM_ROUTE_RE);
    if (claimMatch) {
      if (request.method !== "POST") {
        return Response.json(
          { ok: false, error: "Method Not Allowed" },
          { status: 405, headers: CORS_NO_STORE_HEADERS }
        );
      }
      const roomCode = claimMatch[1].toUpperCase();
      const id = env.COUPLE_ROOMS.idFromName(roomCode);
      const stub = env.COUPLE_ROOMS.get(id);
      return stub.fetch(request);
    }

    const pinMatch = url.pathname.match(ROOM_PIN_ROUTE_RE);
    if (pinMatch) {
      if (request.method !== "POST") {
        return Response.json(
          { ok: false, error: "Method Not Allowed" },
          { status: 405, headers: CORS_NO_STORE_HEADERS }
        );
      }
      const roomCode = pinMatch[1].toUpperCase();
      const id = env.COUPLE_ROOMS.idFromName(roomCode);
      const stub = env.COUPLE_ROOMS.get(id);
      return stub.fetch(request);
    }

    const gameMatch = url.pathname.match(ROOM_GAME_ROUTE_RE);
    if (gameMatch) {
      if (request.method !== "GET" && request.method !== "HEAD") {
        return Response.json(
          { ok: false, error: "Method Not Allowed" },
          { status: 405, headers: CORS_NO_STORE_HEADERS }
        );
      }
      const roomCode = gameMatch[1].toUpperCase();
      const id = env.COUPLE_ROOMS.idFromName(roomCode);
      const stub = env.COUPLE_ROOMS.get(id);
      return stub.fetch(request);
    }

    const iosRegMatch = url.pathname.match(ROOM_IOS_REG_ROUTE_RE);
    if (iosRegMatch) {
      if (request.method !== "POST") {
        return Response.json(
          { ok: false, error: "Method Not Allowed" },
          { status: 405, headers: CORS_NO_STORE_HEADERS }
        );
      }
      const roomCode = iosRegMatch[1].toUpperCase();
      const id = env.COUPLE_ROOMS.idFromName(roomCode);
      const stub = env.COUPLE_ROOMS.get(id);
      return stub.fetch(request);
    }

    const nudgeMatch = url.pathname.match(ROOM_NUDGE_ROUTE_RE);
    if (nudgeMatch) {
      if (request.method !== "POST") {
        return Response.json(
          { ok: false, error: "Method Not Allowed" },
          { status: 405, headers: CORS_NO_STORE_HEADERS }
        );
      }
      const roomCode = nudgeMatch[1].toUpperCase();
      const id = env.COUPLE_ROOMS.idFromName(roomCode);
      const stub = env.COUPLE_ROOMS.get(id);
      return stub.fetch(request);
    }

    const pbMatch = url.pathname.match(ROOM_PHOTOBOOTH_ROUTE_RE);
    if (pbMatch) {
      const hasStripId = Boolean(pbMatch[2]);
      const allowed = hasStripId
        ? (request.method === "DELETE" || request.method === "GET")
        : (request.method === "GET" || request.method === "POST");
      if (!allowed) {
        return Response.json(
          { ok: false, error: "Method Not Allowed" },
          { status: 405, headers: CORS_NO_STORE_HEADERS }
        );
      }
      const roomCode = pbMatch[1].toUpperCase();
      const id = env.COUPLE_ROOMS.idFromName(roomCode);
      const stub = env.COUPLE_ROOMS.get(id);
      return stub.fetch(request);
    }

    const stateMatch = url.pathname.match(ROOM_STATE_ROUTE_RE);
    if (stateMatch) {
      if (request.method !== "GET" && request.method !== "HEAD") {
        return Response.json(
          { ok: false, error: "Method Not Allowed" },
          { status: 405, headers: CORS_NO_STORE_HEADERS }
        );
      }
      const roomCode = stateMatch[1].toUpperCase();
      const id = env.COUPLE_ROOMS.idFromName(roomCode);
      const stub = env.COUPLE_ROOMS.get(id);
      return stub.fetch(request);
    }

    const wsMatch = url.pathname.match(ROOM_WS_ROUTE_RE);
    if (wsMatch) {
      if (request.method !== "GET") {
        return Response.json(
          { ok: false, error: "Method Not Allowed" },
          { status: 405, headers: CORS_NO_STORE_HEADERS }
        );
      }
      const upgradeHeader = request.headers.get("Upgrade");
      if (!upgradeHeader || upgradeHeader.toLowerCase() !== "websocket") {
        return Response.json(
          { ok: false, error: "Expected Upgrade: websocket" },
          { status: 426, headers: CORS_NO_STORE_HEADERS }
        );
      }
      const roomCode = wsMatch[1].toUpperCase();
      const id = env.COUPLE_ROOMS.idFromName(roomCode);
      const stub = env.COUPLE_ROOMS.get(id);
      return stub.fetch(request);
    }

    if (ROOM_WS_PREFIX_RE.test(url.pathname)) {
      return Response.json(
        { ok: false, error: "Invalid room code; expected 4 to 8 alphanumeric characters" },
        { status: 400, headers: CORS_NO_STORE_HEADERS }
      );
    }

    if (url.pathname.startsWith("/api/")) {
      return Response.json(
        { ok: false, error: "Not Found" },
        { status: 404, headers: CORS_NO_STORE_HEADERS }
      );
    }

    if (env.ASSETS) {
      return env.ASSETS.fetch(request);
    }
    return new Response("Not Found", { status: 404 });
  },
};

export class CoupleRoomDO extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sessions = new Map();
    this.lastAttachmentSaveAt = new Map();
    this.lastLiveActivityPushAt = new Map();
    this.pinFailures = new Map();
    this.cachedRoomState = undefined;
    this.cachedRoomStateStr = "";
    this.cachedRoomMeta = undefined;
    this.cachedActiveGame = undefined;
    this.pendingHouseFlushTimer = null;
    this.pendingHouseDirty = false;
    this.lastGameSeqByMatch = new Map();
    this.pendingHelloPromises = new WeakMap();
    this.roomCode = "";
    this.lastPet = null;
    this.lastPetDoubleAt = undefined;

    this.ctx.setWebSocketAutoResponse(
      new WebSocketRequestResponsePair("ping", "pong")
    );

    this.ctx.blockConcurrencyWhile(async () => {
      this.ctx.storage.sql.exec(`
        CREATE TABLE IF NOT EXISTS room_kv (
          k TEXT PRIMARY KEY,
          v TEXT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS room_meta (
          id INTEGER PRIMARY KEY CHECK (id = 1),
          room_code TEXT NOT NULL,
          host_token_hashes TEXT NOT NULL DEFAULT '[]',
          host_pin TEXT NOT NULL DEFAULT '',
          host_name TEXT NOT NULL DEFAULT '',
          partner_name TEXT NOT NULL DEFAULT '',
          created_at INTEGER NOT NULL DEFAULT 0,
          updated_at INTEGER NOT NULL DEFAULT 0
        );
        CREATE TABLE IF NOT EXISTS chat_log (
          seq INTEGER PRIMARY KEY AUTOINCREMENT,
          msg_id TEXT UNIQUE,
          who TEXT,
          text TEXT,
          ts INTEGER
        );
        CREATE TABLE IF NOT EXISTS ios_devices (
          device_key TEXT PRIMARY KEY,
          role TEXT NOT NULL,
          client_id TEXT,
          apns_token TEXT,
          live_activity_token TEXT,
          bundle_id TEXT,
          sandbox INTEGER DEFAULT 0,
          updated_at INTEGER NOT NULL
        );
        CREATE TABLE IF NOT EXISTS photobooth_strips (
          id TEXT PRIMARY KEY,
          mode TEXT NOT NULL,
          status TEXT NOT NULL,
          frame_style TEXT NOT NULL DEFAULT 'cream_vintage',
          caption TEXT NOT NULL DEFAULT '',
          created_by TEXT NOT NULL,
          created_at INTEGER NOT NULL,
          updated_at INTEGER NOT NULL,
          payload_json TEXT NOT NULL
        );
      `);

      const savedRoomCode = this.getKV("room_code");
      if (typeof savedRoomCode === "string" && savedRoomCode) {
        this.roomCode = savedRoomCode;
      }

      if (!this.getKV("legacy_claim_reset_v18")) {
        const metaRow = this.ctx.storage.sql
          .exec("SELECT room_code FROM room_meta WHERE id = 1")
          .toArray()[0];
        const codeCheck = String(metaRow?.room_code || this.roomCode || "").trim().toUpperCase();
        if (codeCheck === "4VEDHF") {
          this.ctx.storage.sql.exec("DELETE FROM room_meta WHERE id = 1");
          this.cachedRoomMeta = undefined;
          this.setKV("legacy_claim_reset_v18", 1);
        }
      }

      const savedLastDoubleAt = this.getKV("last_pet_double_at");
      this.lastPetDoubleAt =
        typeof savedLastDoubleAt === "number" && Number.isFinite(savedLastDoubleAt)
          ? savedLastDoubleAt
          : 0;

      for (const ws of this.ctx.getWebSockets()) {
        const attachment = ws.deserializeAttachment();
        if (isPlainObject(attachment)) {
          this.sessions.set(ws, { ...attachment });
          if (!this.roomCode && typeof attachment.roomCode === "string" && attachment.roomCode) {
            this.roomCode = attachment.roomCode;
          }
        }
      }
    });
  }

  getKV(key) {
    const rows = this.ctx.storage.sql
      .exec("SELECT v FROM room_kv WHERE k = ?", key)
      .toArray();
    if (!rows.length) {
      return null;
    }
    try {
      return JSON.parse(rows[0].v);
    } catch {
      return null;
    }
  }

  setKV(key, value) {
    this.ctx.storage.sql.exec(
      "INSERT INTO room_kv (k, v) VALUES (?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v",
      key,
      JSON.stringify(value)
    );
  }

  getRoomState() {
    if (this.cachedRoomState !== undefined) {
      return this.cachedRoomState;
    }
    const rows = this.ctx.storage.sql
      .exec("SELECT v FROM room_kv WHERE k = ?", "room_state")
      .toArray();
    if (!rows.length) {
      this.cachedRoomState = null;
      this.cachedRoomStateStr = "";
      return null;
    }
    try {
      const parsed = JSON.parse(rows[0].v);
      this.cachedRoomState = isPlainObject(parsed) ? stripSecretKeys(parsed) : null;
      this.cachedRoomStateStr = this.cachedRoomState ? rows[0].v : "";
      return this.cachedRoomState;
    } catch {
      this.cachedRoomState = null;
      this.cachedRoomStateStr = "";
      return null;
    }
  }

  getRoomMeta() {
    if (this.cachedRoomMeta !== undefined) {
      return this.cachedRoomMeta;
    }
    const rows = this.ctx.storage.sql
      .exec(
        "SELECT room_code, host_token_hashes, host_pin, host_name, partner_name, created_at, updated_at FROM room_meta WHERE id = 1"
      )
      .toArray();
    if (!rows.length) {
      this.cachedRoomMeta = null;
      return null;
    }
    const row = rows[0];
    let parsedHashes = [];
    try {
      const raw = JSON.parse(row.host_token_hashes || "[]");
      if (Array.isArray(raw)) {
        parsedHashes = raw
          .filter((entry) => isPlainObject(entry) && typeof entry.hash === "string" && entry.hash.length === 64)
          .map((entry) => ({
            hash: entry.hash.toLowerCase(),
            deviceId: sanitizeString(entry.deviceId, 64),
            createdAt: safeNonNegInt(entry.createdAt, 0),
          }))
          .slice(-MAX_HOST_TOKENS);
      }
    } catch {
      parsedHashes = [];
    }
    this.cachedRoomMeta = {
      roomCode: sanitizeString(row.room_code, 8).toUpperCase() || this.roomCode,
      hostTokenHashes: parsedHashes,
      hostPin: typeof row.host_pin === "string" ? row.host_pin.trim() : "",
      hostName: sanitizeString(row.host_name, 24),
      partnerName: sanitizeString(row.partner_name, 24),
      createdAt: safeNonNegInt(row.created_at, 0),
      updatedAt: safeNonNegInt(row.updated_at, 0),
    };
    return this.cachedRoomMeta;
  }

  saveRoomMeta(meta) {
    const clean = {
      roomCode: sanitizeString(meta.roomCode || this.roomCode, 8).toUpperCase(),
      hostTokenHashes: Array.isArray(meta.hostTokenHashes)
        ? meta.hostTokenHashes
            .filter((e) => isPlainObject(e) && typeof e.hash === "string" && e.hash.length === 64)
            .slice(-MAX_HOST_TOKENS)
        : [],
      hostPin: HOST_PIN_RE.test(String(meta.hostPin || "").trim())
        ? String(meta.hostPin).trim()
        : "",
      hostName: sanitizeString(meta.hostName, 24),
      partnerName: sanitizeString(meta.partnerName, 24),
      createdAt: safeNonNegInt(meta.createdAt, Date.now()),
      updatedAt: safeNonNegInt(meta.updatedAt, Date.now()),
    };
    this.ctx.storage.sql.exec(
      `INSERT INTO room_meta (id, room_code, host_token_hashes, host_pin, host_name, partner_name, created_at, updated_at)
       VALUES (1, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET
         room_code = excluded.room_code,
         host_token_hashes = excluded.host_token_hashes,
         host_pin = excluded.host_pin,
         host_name = excluded.host_name,
         partner_name = excluded.partner_name,
         created_at = excluded.created_at,
         updated_at = excluded.updated_at`,
      clean.roomCode,
      JSON.stringify(clean.hostTokenHashes),
      clean.hostPin,
      clean.hostName,
      clean.partnerName,
      clean.createdAt,
      clean.updatedAt
    );
    this.cachedRoomMeta = clean;
    return clean;
  }

  hasClaimedHost(meta = this.getRoomMeta()) {
    return Boolean(meta && Array.isArray(meta.hostTokenHashes) && meta.hostTokenHashes.length > 0);
  }

  isLegacyUnclaimedRoom(meta = this.getRoomMeta(), roomState = this.getRoomState()) {
    return Boolean(roomState !== null && !this.hasClaimedHost(meta));
  }

  async verifyHostToken(meta, rawToken) {
    if (!this.hasClaimedHost(meta)) return false;
    if (typeof rawToken !== "string") return false;
    const token = rawToken.trim().toLowerCase();
    if (token.length < 16 || token.length > 128) return false;
    const digest = await sha256Hex(token);
    let matched = false;
    for (const entry of meta.hostTokenHashes) {
      if (timingSafeEqualStr(entry.hash, digest)) {
        matched = true;
      }
    }
    return matched;
  }

  async appendHostTokenEntry(entries, rawToken, deviceId, now) {
    const hash = await sha256Hex(rawToken.trim().toLowerCase());
    const cleanDeviceId = sanitizeString(deviceId, 64);
    const list = Array.isArray(entries) ? [...entries] : [];
    const filtered = list.filter((e) => {
      if (!e || typeof e.hash !== "string") return false;
      if (timingSafeEqualStr(e.hash, hash)) return false;
      if (cleanDeviceId && e.deviceId && e.deviceId === cleanDeviceId) return false;
      return true;
    });
    filtered.push({ hash, deviceId: cleanDeviceId, createdAt: now });
    return filtered.slice(-MAX_HOST_TOKENS);
  }

  checkPinRateLimit(deviceKey, now) {
    const key = sanitizeString(deviceKey, 64) || "anon";
    const cutoff = now - PIN_FAIL_WINDOW_MS;
    const existing = this.pinFailures.get(key);
    if (!existing || existing.length === 0) {
      return { limited: false, retryAfterSec: 0 };
    }
    const fresh = existing.filter((ts) => ts > cutoff);
    if (fresh.length === 0) {
      this.pinFailures.delete(key);
      return { limited: false, retryAfterSec: 0 };
    }
    this.pinFailures.set(key, fresh);
    if (fresh.length >= PIN_FAIL_MAX_ATTEMPTS) {
      const retryAfterSec = Math.max(1, Math.ceil((fresh[0] + PIN_FAIL_WINDOW_MS - now) / 1000));
      return { limited: true, retryAfterSec };
    }
    return { limited: false, retryAfterSec: 0 };
  }

  recordPinFailure(deviceKey, now) {
    const key = sanitizeString(deviceKey, 64) || "anon";
    const cutoff = now - PIN_FAIL_WINDOW_MS;
    const existing = (this.pinFailures.get(key) || []).filter((ts) => ts > cutoff);
    existing.push(now);
    this.pinFailures.delete(key);
    this.pinFailures.set(key, existing);
    while (this.pinFailures.size > MAX_PIN_FAILURE_DEVICES) {
      const oldest = this.pinFailures.keys().next().value;
      if (oldest === undefined) break;
      this.pinFailures.delete(oldest);
    }
    if (existing.length >= PIN_FAIL_MAX_ATTEMPTS) {
      return {
        limited: true,
        retryAfterSec: Math.max(1, Math.ceil((existing[0] + PIN_FAIL_WINDOW_MS - now) / 1000)),
      };
    }
    return { limited: false, retryAfterSec: 0 };
  }

  clearPinFailures(deviceKey) {
    const key = sanitizeString(deviceKey, 64) || "anon";
    this.pinFailures.delete(key);
  }

  syncMetaNamesFromRoomState(roomState, now) {
    if (!isPlainObject(roomState) || !isPlainObject(roomState.roleNames)) return;
    const meta = this.getRoomMeta();
    if (!meta) return;
    const nextHost = sanitizeString(roomState.roleNames.you, 24);
    const nextPartner = sanitizeString(roomState.roleNames.her, 24);
    let changed = false;
    const updated = { ...meta };
    if (nextHost && nextHost !== updated.hostName) {
      updated.hostName = nextHost;
      changed = true;
    }
    if (nextPartner && nextPartner !== updated.partnerName) {
      updated.partnerName = nextPartner;
      changed = true;
    }
    if (changed) {
      updated.updatedAt = now;
      this.saveRoomMeta(updated);
    }
  }

  closeOtherSocketsForRole(role, excludeDeviceId, excludeWs, code, reason) {
    for (const [sock, sess] of Array.from(this.sessions.entries())) {
      if (sock === excludeWs) continue;
      if (sess.role !== role) continue;
      if (excludeDeviceId && sess.deviceId && sess.deviceId === excludeDeviceId) continue;
      this.sessions.delete(sock);
      this.lastAttachmentSaveAt.delete(sock);
      try {
        sock.close(code, reason);
      } catch {
        // Ignore close error on stale socket
      }
    }
  }

  extractPublicRoomIdentity(roomCode) {
    const meta = this.getRoomMeta();
    const roomState = this.getRoomState();
    const hasHost = this.hasClaimedHost(meta);
    const exists = Boolean(roomState !== null || hasHost);
    const isLegacyUnclaimed = this.isLegacyUnclaimedRoom(meta, roomState);

    let sessionHostName = "";
    let sessionPartnerName = "";
    for (const sess of this.sessions.values()) {
      if (sess.pendingAuth) continue;
      if (sess.role === "you" && !sessionHostName && sess.name) sessionHostName = sess.name;
      if (sess.role === "her" && !sessionPartnerName && sess.name) sessionPartnerName = sess.name;
    }

    const hostName =
      meta?.hostName ||
      sanitizeString(roomState?.roleNames?.you, 24) ||
      sessionHostName ||
      "";
    const partnerName =
      meta?.partnerName ||
      sanitizeString(roomState?.roleNames?.her, 24) ||
      sessionPartnerName ||
      "";

    return {
      ok: true,
      exists,
      code: roomCode,
      roomCode,
      hostName,
      partnerName,
      hostOnline: this.isRoleOnline("you", true),
      partnerOnline: this.isRoleOnline("her", true),
      hasHostPin: Boolean(meta && HOST_PIN_RE.test(meta.hostPin || "")),
      isLegacyUnclaimed,
      hostAvatar: isPlainObject(roomState?.avatars?.you)
        ? copySafeEntries({}, roomState.avatars.you)
        : null,
      partnerAvatar: isPlainObject(roomState?.avatars?.her)
        ? copySafeEntries({}, roomState.avatars.her)
        : null,
      activeRoom: sanitizeString(roomState?.activeRoomId, 24) || "bakery",
      cozyDays: safeMinOneInt(roomState?.cozyDays, 1),
    };
  }

  handleRoomIdentity(roomCode) {
    if (!this.roomCode) {
      this.roomCode = roomCode;
    }
    this.syncSessions();
    return Response.json(this.extractPublicRoomIdentity(roomCode), {
      status: 200,
      headers: CORS_NO_STORE_HEADERS,
    });
  }

  async handleRoomClaim(request, roomCode) {
    let body = null;
    try {
      body = await request.json();
    } catch {
      return Response.json(
        { ok: false, error: "Invalid JSON" },
        { status: 400, headers: CORS_NO_STORE_HEADERS }
      );
    }
    if (!isPlainObject(body)) {
      return Response.json(
        { ok: false, error: "Invalid payload" },
        { status: 400, headers: CORS_NO_STORE_HEADERS }
      );
    }

    this.syncSessions();
    if (!this.roomCode) {
      this.roomCode = roomCode;
    }

    const now = Date.now();
    const action = sanitizeString(body.action, 16).toLowerCase() || "claim";
    const requestedRole = sanitizeRole(body.requestedRole ?? body.role) || "you";
    const deviceId = sanitizeString(body.deviceId, 64) || "anon";
    const displayName = sanitizeString(body.displayName ?? body.name, 24);
    const takeover = Boolean(body.takeover);
    const rawHostToken = typeof body.hostToken === "string" ? body.hostToken.trim().toLowerCase() : "";
    const rawHostPin = typeof body.hostPin === "string" ? body.hostPin.trim() : "";

    const meta = this.getRoomMeta();
    const roomState = this.getRoomState();
    const hasHost = this.hasClaimedHost(meta);
    const exists = Boolean(roomState !== null || hasHost);
    const isLegacyUnclaimed = this.isLegacyUnclaimedRoom(meta, roomState);
    const hostAlreadyOnline = this.isRoleOnline("you", true);
    const partnerAlreadyOnline = this.isRoleOnline("her", true);
    const resolvedHostName =
      meta?.hostName || sanitizeString(roomState?.roleNames?.you, 24) || "";
    const resolvedPartnerName =
      meta?.partnerName || sanitizeString(roomState?.roleNames?.her, 24) || "";

    // Brand new room (not yet created)
    if (!exists) {
      if (requestedRole === "her") {
        return Response.json(
          { ok: false, error: "room_not_found", code: roomCode },
          { status: 404, headers: CORS_NO_STORE_HEADERS }
        );
      }
      const newToken = generateHostToken();
      const newPin = HOST_PIN_RE.test(rawHostPin) ? rawHostPin : generateHostPin();
      const tokenEntries = await this.appendHostTokenEntry([], newToken, deviceId, now);
      this.roomCode = roomCode;
      this.setKV("room_code", roomCode);
      const saved = this.saveRoomMeta({
        roomCode,
        hostTokenHashes: tokenEntries,
        hostPin: newPin,
        hostName: displayName,
        partnerName: "",
        createdAt: now,
        updatedAt: now,
      });
      return Response.json(
        {
          ok: true,
          created: true,
          code: roomCode,
          roomCode,
          role: "you",
          hostVerified: true,
          hostToken: newToken,
          hostPin: saved.hostPin,
          hostName: saved.hostName,
          partnerName: saved.partnerName,
          hostAlreadyOnline: false,
        },
        { status: 200, headers: CORS_NO_STORE_HEADERS }
      );
    }

    // Existing room: claiming Host ('you')
    if (requestedRole === "you") {
      // 1. Valid trusted Host device token
      if (hasHost && rawHostToken && (await this.verifyHostToken(meta, rawHostToken))) {
        this.clearPinFailures(deviceId);
        let updatedMeta = meta;
        if (displayName && displayName !== meta.hostName) {
          updatedMeta = this.saveRoomMeta({
            ...meta,
            hostName: displayName,
            updatedAt: now,
          });
        }
        if (takeover) {
          this.closeOtherSocketsForRole("you", deviceId, null, 4001, "Host session moved");
        }
        return Response.json(
          {
            ok: true,
            created: false,
            code: roomCode,
            roomCode,
            role: "you",
            hostVerified: true,
            hostToken: rawHostToken,
            hostPin: updatedMeta.hostPin,
            hostName: updatedMeta.hostName || resolvedHostName,
            partnerName: updatedMeta.partnerName || resolvedPartnerName,
            hostAlreadyOnline,
          },
          { status: 200, headers: CORS_NO_STORE_HEADERS }
        );
      }

      // Guard against action === 'create' overwriting an already-claimed room
      if (action === "create" && hasHost) {
        return Response.json(
          {
            ok: false,
            error: "room_already_exists",
            code: roomCode,
            hostName: resolvedHostName,
            hasHostPin: Boolean(meta && HOST_PIN_RE.test(meta.hostPin || "")),
          },
          { status: 409, headers: CORS_NO_STORE_HEADERS }
        );
      }

      // 2. Clean migration for pre-v17.5 unclaimed rooms
      if (isLegacyUnclaimed) {
        const newToken = generateHostToken();
        const newPin = HOST_PIN_RE.test(rawHostPin) ? rawHostPin : generateHostPin();
        const tokenEntries = await this.appendHostTokenEntry([], newToken, deviceId, now);
        this.roomCode = roomCode;
        this.setKV("room_code", roomCode);
        const saved = this.saveRoomMeta({
          roomCode,
          hostTokenHashes: tokenEntries,
          hostPin: newPin,
          hostName: displayName || resolvedHostName,
          partnerName: resolvedPartnerName,
          createdAt: now,
          updatedAt: now,
        });
        return Response.json(
          {
            ok: true,
            created: false,
            migratedLegacy: true,
            code: roomCode,
            roomCode,
            role: "you",
            hostVerified: true,
            hostToken: newToken,
            hostPin: saved.hostPin,
            hostName: saved.hostName,
            partnerName: saved.partnerName,
            hostAlreadyOnline,
          },
          { status: 200, headers: CORS_NO_STORE_HEADERS }
        );
      }

      // 3. Missing PIN -> 403 host_pin_required (NEVER demote to 'her')
      if (!rawHostPin) {
        return Response.json(
          {
            ok: false,
            error: "host_pin_required",
            code: roomCode,
            hostName: resolvedHostName,
            partnerName: resolvedPartnerName,
            hasHostPin: Boolean(meta && HOST_PIN_RE.test(meta.hostPin || "")),
          },
          { status: 403, headers: CORS_NO_STORE_HEADERS }
        );
      }

      // 4. Rate limit check before PIN validation
      const limitCheck = this.checkPinRateLimit(deviceId, now);
      if (limitCheck.limited) {
        return Response.json(
          {
            ok: false,
            error: "pin_rate_limited",
            retryAfterSec: limitCheck.retryAfterSec,
            code: roomCode,
          },
          { status: 429, headers: CORS_NO_STORE_HEADERS }
        );
      }

      // 5. Constant-time 4-digit PIN comparison
      const pinMatches =
        Boolean(meta) &&
        HOST_PIN_RE.test(rawHostPin) &&
        HOST_PIN_RE.test(meta.hostPin || "") &&
        timingSafeEqualStr(rawHostPin, meta.hostPin);

      if (!pinMatches) {
        const failState = this.recordPinFailure(deviceId, now);
        if (failState.limited) {
          return Response.json(
            {
              ok: false,
              error: "pin_rate_limited",
              retryAfterSec: failState.retryAfterSec,
              code: roomCode,
            },
            { status: 429, headers: CORS_NO_STORE_HEADERS }
          );
        }
        return Response.json(
          {
            ok: false,
            error: "invalid_host_pin",
            code: roomCode,
            hostName: resolvedHostName,
            hasHostPin: true,
          },
          { status: 403, headers: CORS_NO_STORE_HEADERS }
        );
      }

      // Matching PIN -> mint new device hostToken and append hash (FIFO cap 8)
      this.clearPinFailures(deviceId);
      const newToken = generateHostToken();
      const nextEntries = await this.appendHostTokenEntry(
        meta.hostTokenHashes,
        newToken,
        deviceId,
        now
      );
      const saved = this.saveRoomMeta({
        ...meta,
        hostTokenHashes: nextEntries,
        hostName: displayName || meta.hostName || resolvedHostName,
        updatedAt: now,
      });
      if (takeover) {
        this.closeOtherSocketsForRole("you", deviceId, null, 4001, "Host session moved");
      }
      return Response.json(
        {
          ok: true,
          created: false,
          code: roomCode,
          roomCode,
          role: "you",
          hostVerified: true,
          hostToken: newToken,
          hostPin: saved.hostPin,
          hostName: saved.hostName || resolvedHostName,
          partnerName: saved.partnerName || resolvedPartnerName,
          hostAlreadyOnline,
        },
        { status: 200, headers: CORS_NO_STORE_HEADERS }
      );
    }

    // Existing room: claiming Partner ('her') - accepted immediately, ZERO secrets returned
    if (meta && displayName && displayName !== meta.partnerName) {
      this.saveRoomMeta({
        ...meta,
        partnerName: displayName,
        updatedAt: now,
      });
    }
    if (takeover) {
      this.closeOtherSocketsForRole("her", deviceId, null, 4001, "Partner session taken over");
    }
    return Response.json(
      {
        ok: true,
        code: roomCode,
        roomCode,
        role: "her",
        hostVerified: false,
        hostName: resolvedHostName,
        partnerName: displayName || resolvedPartnerName,
        partnerAlreadyOnline,
      },
      { status: 200, headers: CORS_NO_STORE_HEADERS }
    );
  }

  async handleRoomPinUpdate(request, roomCode) {
    let body = null;
    try {
      body = await request.json();
    } catch {
      return Response.json(
        { ok: false, error: "Invalid JSON" },
        { status: 400, headers: CORS_NO_STORE_HEADERS }
      );
    }
    if (!isPlainObject(body)) {
      return Response.json(
        { ok: false, error: "Invalid payload" },
        { status: 400, headers: CORS_NO_STORE_HEADERS }
      );
    }

    this.syncSessions();
    const meta = this.getRoomMeta();
    const rawToken = typeof body.hostToken === "string" ? body.hostToken.trim().toLowerCase() : "";
    const authorized = await this.verifyHostToken(meta, rawToken);
    if (!authorized) {
      return Response.json(
        { ok: false, error: "unauthorized_host" },
        { status: 403, headers: CORS_NO_STORE_HEADERS }
      );
    }

    let nextPin = meta.hostPin;
    if (body.newPin !== undefined && body.newPin !== null && body.newPin !== "") {
      const candidate = String(body.newPin).trim();
      if (!HOST_PIN_RE.test(candidate)) {
        return Response.json(
          { ok: false, error: "invalid_pin_format" },
          { status: 400, headers: CORS_NO_STORE_HEADERS }
        );
      }
      nextPin = candidate;
    }

    const now = Date.now();
    const callerDeviceId = sanitizeString(body.deviceId, 64);
    let nextHashes = meta.hostTokenHashes;
    if (body.revokeOtherDevices === true) {
      const callerHash = await sha256Hex(rawToken);
      const kept = meta.hostTokenHashes.filter((e) => timingSafeEqualStr(e.hash, callerHash));
      nextHashes = kept.length
        ? kept
        : [{ hash: callerHash, deviceId: callerDeviceId, createdAt: now }];
      if (callerDeviceId) {
        this.closeOtherSocketsForRole("you", callerDeviceId, null, 4003, "Host devices revoked");
      }
    }

    const saved = this.saveRoomMeta({
      ...meta,
      roomCode,
      hostPin: nextPin,
      hostTokenHashes: nextHashes,
      updatedAt: now,
    });

    return Response.json(
      {
        ok: true,
        code: roomCode,
        roomCode,
        hostPin: saved.hostPin,
        trustedDeviceCount: saved.hostTokenHashes.length,
      },
      { status: 200, headers: CORS_NO_STORE_HEADERS }
    );
  }

  persistHouseMutation(housePatch, updatedBy, now, immediate = false) {
    const existing = this.getRoomState();
    const prevRev = existing && Number.isInteger(existing.rev) ? existing.rev : 0;
    const baseState = isPlainObject(existing) ? existing : {};
    const nextHouse = mergeHouseState(baseState.house, housePatch, { isStaleRev: false });
    const merged = {
      ...baseState,
      house: nextHouse,
      rev: prevRev + 1,
      updatedAt: now,
      updatedBy,
    };
    stripSecretKeys(merged);
    this.cachedRoomState = merged;
    const flushNow = () => {
      if (this.pendingHouseFlushTimer) {
        clearTimeout(this.pendingHouseFlushTimer);
        this.pendingHouseFlushTimer = null;
      }
      this.pendingHouseDirty = false;
      const cur = this.cachedRoomState;
      if (!cur) return;
      const serialized = JSON.stringify(cur);
      if (exceedsUtf8ByteLimit(serialized, MAX_STATE_BYTES)) return;
      this.ctx.storage.sql.exec(
        "INSERT INTO room_kv (k, v) VALUES (?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v",
        "room_state",
        serialized
      );
      this.cachedRoomStateStr = serialized;
    };
    if (immediate) {
      flushNow();
    } else {
      this.pendingHouseDirty = true;
      if (!this.pendingHouseFlushTimer) {
        this.pendingHouseFlushTimer = setTimeout(flushNow, 380);
      }
    }
    return merged;
  }

  getActiveGame() {
    if (this.cachedActiveGame !== undefined) return this.cachedActiveGame;
    const rows = this.ctx.storage.sql
      .exec("SELECT v FROM room_kv WHERE k = ?", "active_game")
      .toArray();
    if (!rows.length) {
      this.cachedActiveGame = null;
      return null;
    }
    try {
      const parsed = JSON.parse(rows[0].v);
      this.cachedActiveGame = isPlainObject(parsed) ? parsed : null;
      return this.cachedActiveGame;
    } catch {
      this.cachedActiveGame = null;
      return null;
    }
  }

  saveActiveGame(snapshot) {
    if (!snapshot) {
      this.cachedActiveGame = null;
      this.ctx.storage.sql.exec("DELETE FROM room_kv WHERE k = ?", "active_game");
      return;
    }
    const serialized = JSON.stringify(snapshot);
    if (exceedsUtf8ByteLimit(serialized, 64000)) return;
    this.cachedActiveGame = snapshot;
    this.ctx.storage.sql.exec(
      "INSERT INTO room_kv (k, v) VALUES (?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v",
      "active_game",
      serialized
    );
  }

  getRecentChat(limit = MAX_CHAT_HISTORY) {
    const rows = this.ctx.storage.sql
      .exec(
        `SELECT seq, msg_id, who, text, ts
         FROM (
           SELECT seq, msg_id, who, text, ts
           FROM chat_log
           ORDER BY seq DESC
           LIMIT ?
         )
         ORDER BY seq ASC`,
        limit
      )
      .toArray();

    return rows.map((row) => ({
      seq: row.seq,
      id: row.msg_id,
      msgId: row.msg_id,
      msg_id: row.msg_id,
      who: row.who,
      from: row.who,
      role: row.who,
      text: row.text,
      ts: row.ts,
    }));
  }

  pruneAttachmentSaveCache(activeSockets = null) {
    for (const ws of Array.from(this.lastAttachmentSaveAt.keys())) {
      if ((activeSockets && !activeSockets.has(ws)) || !this.sessions.has(ws)) {
        this.lastAttachmentSaveAt.delete(ws);
      }
    }
    while (this.lastAttachmentSaveAt.size > MAX_ATTACHMENT_CACHE_ENTRIES) {
      const oldest = this.lastAttachmentSaveAt.keys().next().value;
      if (oldest === undefined) break;
      this.lastAttachmentSaveAt.delete(oldest);
    }
  }

  syncSessions() {
    const activeSockets = new Set(this.ctx.getWebSockets());

    for (const ws of Array.from(this.sessions.keys())) {
      if (!activeSockets.has(ws)) {
        this.sessions.delete(ws);
        this.lastAttachmentSaveAt.delete(ws);
      }
    }

    for (const ws of activeSockets) {
      if (!this.sessions.has(ws)) {
        const attachment = ws.deserializeAttachment();
        if (isPlainObject(attachment)) {
          this.sessions.set(ws, { ...attachment });
          if (!this.roomCode && typeof attachment.roomCode === "string" && attachment.roomCode) {
            this.roomCode = attachment.roomCode;
          }
        }
      }
    }

    this.pruneAttachmentSaveCache(activeSockets);
  }

  getSession(ws) {
    let session = this.sessions.get(ws);
    if (!session) {
      const attachment = ws.deserializeAttachment();
      if (isPlainObject(attachment)) {
        session = { ...attachment };
        this.sessions.set(ws, session);
      }
    }
    return session || null;
  }

  saveAttachment(ws, session) {
    try {
      ws.serializeAttachment({
        clientId: session.clientId,
        deviceId: session.deviceId || "",
        role: session.role,
        hostVerified: Boolean(session.hostVerified),
        pendingAuth: Boolean(session.pendingAuth),
        name: session.name || "",
        roomCode: session.roomCode || this.roomCode,
        connectedAt: session.connectedAt,
        lastSeen: session.lastSeen,
        x: session.x,
        y: session.y,
        roomId: session.roomId || "bakery",
        spotId: session.spotId ?? null,
        facing: session.facing || "right",
        pose: session.pose || "idle",
        seatId: session.seatId ?? null,
        seatSlot: Number.isInteger(session.seatSlot) ? session.seatSlot : null,
        status: session.status || "online",
        extra: session.extra && Object.keys(session.extra).length > 0 ? sanitizeExtra(session.extra) : {},
      });
    } catch {
      // Ignore attachment serialization errors on closing sockets
    }
  }

  serializePeer(session) {
    return {
      id: session.clientId,
      clientId: session.clientId,
      senderId: session.clientId,
      role: session.role,
      hostVerified: Boolean(session.hostVerified),
      name: session.name || "",
      online: true,
      status: session.status || "online",
      extra: isPlainObject(session.extra) ? { ...session.extra } : {},
      x: session.x,
      y: session.y,
      roomId: session.roomId || "bakery",
      spotId: session.spotId ?? null,
      facing: session.facing || "right",
      pose: session.pose || "idle",
      seatId: session.seatId ?? null,
      seatSlot: Number.isInteger(session.seatSlot) ? session.seatSlot : null,
      connectedAt: session.connectedAt,
      lastSeen: session.lastSeen,
    };
  }

  listPeers(excludeWs = null) {
    const peers = [];
    for (const [sock, sess] of this.sessions.entries()) {
      if (excludeWs && sock === excludeWs) {
        continue;
      }
      if (sess.pendingAuth) {
        continue;
      }
      peers.push(this.serializePeer(sess));
    }
    return peers;
  }

  countActiveSessions() {
    let count = 0;
    for (const sess of this.sessions.values()) {
      if (!sess.pendingAuth) count += 1;
    }
    return count;
  }

  makeEnvelope(type, senderId, role, data = {}, opts = {}) {
    const ts = typeof opts.ts === "number" && Number.isFinite(opts.ts) ? opts.ts : Date.now();
    const innerPayload = isPlainObject(data) ? { ...data } : {};
    delete innerPayload.payload;

    // Lean 1x envelope: body stays strictly inside payload (zero top-level duplication)
    const envelope = {
      v: PROTOCOL_VERSION,
      type,
      roomCode: this.roomCode,
      senderId,
      role,
      ts,
      payload: innerPayload,
    };

    if (typeof opts.msgId === "string" && opts.msgId) {
      envelope.msgId = opts.msgId;
    }

    return envelope;
  }

  safeSend(ws, data) {
    try {
      ws.send(data);
      return true;
    } catch {
      this.sessions.delete(ws);
      this.lastAttachmentSaveAt.delete(ws);
      return false;
    }
  }

  safeSendJson(ws, obj) {
    return this.safeSend(ws, JSON.stringify(obj));
  }

  broadcastToPeers(senderWs, envelope) {
    const encoded = JSON.stringify(envelope);
    for (const ws of this.ctx.getWebSockets()) {
      if (ws === senderWs) {
        continue;
      }
      const sess = this.sessions.get(ws);
      if (sess && sess.pendingAuth) {
        continue;
      }
      this.safeSend(ws, encoded);
    }
  }

  broadcastToAll(envelope) {
    const encoded = JSON.stringify(envelope);
    for (const ws of this.ctx.getWebSockets()) {
      const sess = this.sessions.get(ws);
      if (sess && sess.pendingAuth) {
        continue;
      }
      this.safeSend(ws, encoded);
    }
  }

  broadcastPresence(subjectSession, status, excludeWs = null, extraMsgId = "") {
    const now = Date.now();
    const isOnline = status !== "offline";
    const onlineCount = this.countActiveSessions();
    for (const ws of this.ctx.getWebSockets()) {
      if (excludeWs && ws === excludeWs) {
        continue;
      }
      const recipient = this.sessions.get(ws);
      if (recipient && recipient.pendingAuth) {
        continue;
      }
      const envelope = this.makeEnvelope(
        "presence",
        subjectSession.clientId,
        subjectSession.role,
        {
          status,
          online: isOnline,
          clientId: subjectSession.clientId,
          role: subjectSession.role,
          name: subjectSession.name || "",
          extra: isPlainObject(subjectSession.extra) ? { ...subjectSession.extra } : {},
          x: subjectSession.x,
          y: subjectSession.y,
          roomId: subjectSession.roomId || "bakery",
          spotId: subjectSession.spotId ?? null,
          facing: subjectSession.facing || "right",
          peers: this.listPeers(ws),
          onlineCount,
        },
        { ts: now, msgId: extraMsgId || undefined }
      );
      this.safeSendJson(ws, envelope);
    }
  }

  assignRole(requestedRole, isExplicit, previousRole) {
    if (isExplicit && requestedRole) {
      return requestedRole;
    }

    let youCount = 0;
    let herCount = 0;
    for (const sess of this.sessions.values()) {
      if (sess.pendingAuth) continue;
      if (sess.role === "you") {
        youCount += 1;
      } else if (sess.role === "her") {
        herCount += 1;
      }
    }

    const preferred = requestedRole || previousRole;
    if (preferred === "you" && youCount === 0) {
      return "you";
    }
    if (preferred === "her" && herCount === 0) {
      return "her";
    }
    if (youCount === 0) {
      return "you";
    }
    if (herCount === 0) {
      return "her";
    }
    if (preferred) {
      return preferred;
    }
    return youCount <= herCount ? "you" : "her";
  }

  isRoleOnline(role, excludePendingAuth = false) {
    for (const sess of this.sessions.values()) {
      if (excludePendingAuth && sess.pendingAuth) continue;
      if (sess.role === role) return true;
    }
    return false;
  }

  async handleIosRegister(request, roomCode) {
    let body = null;
    try {
      body = await request.json();
    } catch {
      return Response.json({ ok: false, error: "Invalid JSON" }, { status: 400, headers: CORS_NO_STORE_HEADERS });
    }
    if (!isPlainObject(body)) {
      return Response.json({ ok: false, error: "Invalid payload" }, { status: 400, headers: CORS_NO_STORE_HEADERS });
    }

    const role = sanitizeRole(body.role) || "you";
    const clientId = sanitizeString(body.clientId, 64) || role;
    const rawApns = typeof body.apnsToken === "string" ? body.apnsToken.trim() : "";
    const rawLa = typeof body.liveActivityToken === "string" ? body.liveActivityToken.trim() : "";
    const apnsToken = rawApns && HEX_TOKEN_RE.test(rawApns) ? rawApns.toLowerCase() : "";
    const liveActivityToken = rawLa && HEX_TOKEN_RE.test(rawLa) ? rawLa.toLowerCase() : "";
    const bundleId = sanitizeString(body.bundleId, 80) || this.env?.APNS_BUNDLE_ID || "com.honeycrumb.secondhome";
    const sandbox = body.sandbox ? 1 : 0;

    if (!apnsToken && !liveActivityToken) {
      return Response.json({ ok: false, error: "No valid token provided" }, { status: 400, headers: CORS_NO_STORE_HEADERS });
    }

    const deviceKey = `${role}:${clientId}`;
    const now = Date.now();
    this.ctx.storage.sql.exec(
      `INSERT INTO ios_devices (device_key, role, client_id, apns_token, live_activity_token, bundle_id, sandbox, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(device_key) DO UPDATE SET
         role = excluded.role,
         client_id = excluded.client_id,
         apns_token = CASE WHEN excluded.apns_token != '' THEN excluded.apns_token ELSE ios_devices.apns_token END,
         live_activity_token = CASE WHEN excluded.live_activity_token != '' THEN excluded.live_activity_token ELSE ios_devices.live_activity_token END,
         bundle_id = excluded.bundle_id,
         sandbox = excluded.sandbox,
         updated_at = excluded.updated_at`,
      deviceKey,
      role,
      clientId,
      apnsToken,
      liveActivityToken,
      bundleId,
      sandbox,
      now
    );

    // Keep room device registry bounded
    this.ctx.storage.sql.exec(
      `DELETE FROM ios_devices WHERE device_key NOT IN (
         SELECT device_key FROM ios_devices ORDER BY updated_at DESC LIMIT ?
       )`,
      MAX_IOS_DEVICES_PER_ROOM
    );

    return Response.json({ ok: true, roomCode, role }, { status: 200, headers: CORS_NO_STORE_HEADERS });
  }

  async handleIosUnregister(request) {
    let body = null;
    try {
      body = await request.json();
    } catch {
      return Response.json({ ok: false, error: "Invalid JSON" }, { status: 400, headers: CORS_NO_STORE_HEADERS });
    }
    const role = sanitizeRole(body?.role) || "you";
    const clientId = sanitizeString(body?.clientId, 64) || role;
    const deviceKey = `${role}:${clientId}`;
    this.ctx.storage.sql.exec("DELETE FROM ios_devices WHERE device_key = ?", deviceKey);
    return Response.json({ ok: true }, { status: 200, headers: CORS_NO_STORE_HEADERS });
  }

  async handleHttpNudge(request, roomCode) {
    let body = {};
    try {
      const parsed = await request.json();
      if (isPlainObject(parsed)) body = parsed;
    } catch {
      // Allow empty POST body
    }
    const senderRole = sanitizeRole(body.role) || "you";
    const targetRole = senderRole === "you" ? "her" : "you";
    const fromName = sanitizeString(body.fromName, 24) || (senderRole === "you" ? "Partner" : "Maya");
    const now = Date.now();

    this.syncSessions();
    const envelope = this.makeEnvelope(
      "nudge",
      sanitizeString(body.clientId, 64) || `ios_${senderRole}`,
      senderRole,
      { fromName, source: "ios-intent" },
      { ts: now }
    );
    this.broadcastToAll(envelope);

    this.ctx.waitUntil(
      this.dispatchApnsForRoomEvent(targetRole, {
        kind: "nudge",
        title: "Thinking of You",
        body: `${fromName} sent a cozy nudge from Second Home!`,
        fromName,
        roomCode,
      })
    );

    return Response.json(
      { ok: true, roomCode, deliveredLive: this.isRoleOnline(targetRole) },
      { status: 200, headers: CORS_NO_STORE_HEADERS }
    );
  }

  async dispatchApnsForRoomEvent(targetRole, event = {}) {
    try {
      if (!this.env?.APNS_KEY_ID || !this.env?.APNS_PRIVATE_KEY_P8 || !(this.env?.APNS_TEAM_ID || this.env?.APPLE_TEAM_ID)) {
        return;
      }

      const nowMs = Date.now();
      const targetOnline = this.isRoleOnline(targetRole);
      const lastLaAt = this.lastLiveActivityPushAt.get(targetRole) || 0;
      const wantLiveActivity =
        Boolean(event.liveActivityUpdate) &&
        !targetOnline &&
        nowMs - lastLaAt >= LIVE_ACTIVITY_MIN_INTERVAL_MS;
      const wantAlert = Boolean(event.title && event.body);
      if (!wantLiveActivity && !wantAlert) {
        return;
      }

      const rows = this.ctx.storage.sql
        .exec("SELECT device_key, apns_token, live_activity_token, bundle_id, sandbox FROM ios_devices WHERE role = ?", targetRole)
        .toArray();
      if (!rows.length) return;

      const jwt = await buildApnsJwt(this.env);
      if (!jwt) return;

      const roomCode = event.roomCode || this.roomCode || "COZY";
      const nowSec = Math.floor(nowMs / 1000);

      let liveActivityBody = "";
      if (wantLiveActivity && rows.some((r) => Boolean(r.live_activity_token))) {
        const rs = this.getRoomState() || {};
        const activeDest =
          rs.travel &&
          typeof rs.travel.activeDestId === "string" &&
          Number(rs.travel.expiresAt || 0) > nowMs
            ? rs.travel.activeDestId
            : "";
        const activeRoom = activeDest || rs.activeRoomId || "bakery";
        const roomLabel = ROOM_LABELS[activeRoom] || "Bakery Nook";
        const jarObj = isPlainObject(rs.dreamJar) ? rs.dreamJar : {};
        const rawCost = Number(jarObj.coinCost);
        const jarCost = Math.max(1, Number.isFinite(rawCost) && rawCost > 0 ? rawCost : 60);
        const hasSplitCoins = typeof jarObj.youCoins === "number" || typeof jarObj.herCoins === "number";
        const splitCoins =
          (Number.isFinite(jarObj.youCoins) ? Math.max(0, jarObj.youCoins) : 0) +
          (Number.isFinite(jarObj.herCoins) ? Math.max(0, jarObj.herCoins) : 0);
        const fallbackCoins = Number.isFinite(jarObj.totalCoins) ? Math.max(0, jarObj.totalCoins) : 0;
        const jarTotal = hasSplitCoins && (splitCoins > 0 || fallbackCoins === 0) ? splitCoins : fallbackCoins;
        const jarCur = Math.min(jarCost, Math.max(0, jarTotal));
        const activePetId = rs.pets?.activeId || rs.activePetId || "pet_cat";
        const activePetName = sanitizeString(rs.pets?.names?.[activePetId] || rs.petNames?.[activePetId] || "Miso", 20) || "Miso";
        const fullState = {
          partnerOnline: this.isRoleOnline(targetRole === "you" ? "her" : "you"),
          activeRoomLabel: roomLabel,
          statusText: `Cozy in ${roomLabel}`,
          activityKind: "cozy",
          cozyDays: Math.max(1, Math.floor(Number(rs.cozyDays || 1))),
          dreamJarCurrent: Math.floor(jarCur),
          dreamJarCost: Math.floor(jarCost),
          dreamJarPercent: Math.round((jarCur / jarCost) * 100),
          activePetName,
          ...event.liveActivityUpdate,
        };
        liveActivityBody = JSON.stringify({
          aps: {
            timestamp: nowSec,
            event: "update",
            "content-state": fullState,
          },
        });
        this.lastLiveActivityPushAt.set(targetRole, nowMs);
      }

      const alertBody = wantAlert
        ? JSON.stringify({
            aps: {
              alert: { title: event.title, body: event.body },
              sound: "default",
              category: event.kind === "nudge" ? "PARTNER_NUDGE" : "PARTNER_EVENT",
            },
            roomCode,
            action: event.kind || "nudge",
          })
        : "";

      const isStaleApnsResponse = async (res) => {
        if (!res) return false;
        if (res.status === 410) return true;
        if (res.status === 400) {
          try {
            const text = await res.text();
            if (text.includes("BadDeviceToken") || text.includes("Unregistered")) {
              return true;
            }
          } catch {
            // Ignore body read error
          }
        }
        return false;
      };

      const tasks = [];
      for (const row of rows) {
        const host = row.sandbox ? "https://api.sandbox.push.apple.com" : "https://api.push.apple.com";
        const bundleId = row.bundle_id || this.env?.APNS_BUNDLE_ID || "com.honeycrumb.secondhome";

        if (liveActivityBody && row.live_activity_token) {
          tasks.push(
            fetch(`${host}/3/device/${row.live_activity_token}`, {
              method: "POST",
              headers: {
                authorization: `bearer ${jwt}`,
                "apns-topic": `${bundleId}.push-type.liveactivity`,
                "apns-push-type": "liveactivity",
                "apns-priority": "5",
                "content-type": "application/json",
              },
              body: liveActivityBody,
            }).then(async (res) => ({
              deviceKey: row.device_key,
              column: "live_activity_token",
              stale: await isStaleApnsResponse(res),
            }))
          );
        }

        if (alertBody && row.apns_token) {
          tasks.push(
            fetch(`${host}/3/device/${row.apns_token}`, {
              method: "POST",
              headers: {
                authorization: `bearer ${jwt}`,
                "apns-topic": bundleId,
                "apns-push-type": "alert",
                "apns-priority": "10",
                "content-type": "application/json",
              },
              body: alertBody,
            }).then(async (res) => ({
              deviceKey: row.device_key,
              column: "apns_token",
              stale: await isStaleApnsResponse(res),
            }))
          );
        }
      }

      if (!tasks.length) return;
      const results = await Promise.allSettled(tasks);
      let prunedAny = false;
      for (const outcome of results) {
        if (outcome.status === "fulfilled" && outcome.value && outcome.value.stale) {
          const { deviceKey, column } = outcome.value;
          if (column === "live_activity_token") {
            this.ctx.storage.sql.exec(
              "UPDATE ios_devices SET live_activity_token = '' WHERE device_key = ?",
              deviceKey
            );
            prunedAny = true;
          } else if (column === "apns_token") {
            this.ctx.storage.sql.exec(
              "UPDATE ios_devices SET apns_token = '' WHERE device_key = ?",
              deviceKey
            );
            prunedAny = true;
          }
        }
      }
      if (prunedAny) {
        this.ctx.storage.sql.exec(
          "DELETE FROM ios_devices WHERE COALESCE(apns_token, '') = '' AND COALESCE(live_activity_token, '') = ''"
        );
      }
    } catch {
      // Never break room execution on optional APNs failures
    }
  }

  async fetch(request) {
    const url = new URL(request.url);

    if (url.pathname === "/api/voice/ice") {
      if (request.method !== "GET" && request.method !== "HEAD") {
        return Response.json(
          { ok: false, error: "Method Not Allowed" },
          { status: 405, headers: CORS_NO_STORE_HEADERS }
        );
      }
      const defaultServers = [
        { urls: ["stun:stun.cloudflare.com:3478"] },
        { urls: ["stun:stun.l.google.com:19302", "stun:stun1.l.google.com:19302", "stun:stun2.l.google.com:19302"] },
        { urls: ["stun:global.stun.twilio.com:3478"] },
      ];
      if (env.CF_TURN_TOKEN_ID && env.CF_TURN_API_TOKEN) {
        try {
          const turnRes = await fetch(
            `https://rtc.live.cloudflare.com/v1/turn/keys/${encodeURIComponent(env.CF_TURN_TOKEN_ID)}/credentials/generate`,
            {
              method: "POST",
              headers: {
                Authorization: `Bearer ${env.CF_TURN_API_TOKEN}`,
                "Content-Type": "application/json",
              },
              body: JSON.stringify({ ttl: 3600 }),
            }
          );
          if (turnRes.ok) {
            const turnJson = await turnRes.json();
            if (turnJson?.iceServers) {
              const list = Array.isArray(turnJson.iceServers) ? turnJson.iceServers : [turnJson.iceServers];
              return Response.json(
                { ok: true, iceServers: [...list, ...defaultServers] },
                { status: 200, headers: CORS_NO_STORE_HEADERS }
              );
            }
          }
        } catch {
          // Fall back cleanly to default STUN list
        }
      }
      return Response.json(
        { ok: true, iceServers: defaultServers },
        { status: 200, headers: CORS_NO_STORE_HEADERS }
      );
    }

    if (url.pathname === "/api/youtube/search" || url.pathname === "/api/youtube/trending") {
      if (request.method !== "GET" && request.method !== "HEAD") {
        return Response.json(
          { ok: false, error: "Method Not Allowed" },
          { status: 405, headers: CORS_NO_STORE_HEADERS }
        );
      }
      return handleYouTubeSearchRequest(url, ctx);
    }

    const identityMatch = url.pathname.match(ROOM_IDENTITY_ROUTE_RE);
    if (identityMatch) {
      const roomCode = identityMatch[1].toUpperCase();
      return this.handleRoomIdentity(roomCode);
    }

    const claimMatch = url.pathname.match(ROOM_CLAIM_ROUTE_RE);
    if (claimMatch) {
      const roomCode = claimMatch[1].toUpperCase();
      return this.handleRoomClaim(request, roomCode);
    }

    const pinMatch = url.pathname.match(ROOM_PIN_ROUTE_RE);
    if (pinMatch) {
      const roomCode = pinMatch[1].toUpperCase();
      return this.handleRoomPinUpdate(request, roomCode);
    }

    const gameMatch = url.pathname.match(ROOM_GAME_ROUTE_RE);
    if (gameMatch) {
      return Response.json(
        { ok: true, activeGame: this.getActiveGame() },
        { status: 200, headers: CORS_NO_STORE_HEADERS }
      );
    }

    const iosRegMatch = url.pathname.match(ROOM_IOS_REG_ROUTE_RE);
    if (iosRegMatch) {
      const roomCode = iosRegMatch[1].toUpperCase();
      if (!this.roomCode) {
        this.roomCode = roomCode;
        this.setKV("room_code", roomCode);
      }
      if (iosRegMatch[2] === "unregister") {
        return this.handleIosUnregister(request);
      }
      return this.handleIosRegister(request, roomCode);
    }

    const nudgeMatch = url.pathname.match(ROOM_NUDGE_ROUTE_RE);
    if (nudgeMatch) {
      const roomCode = nudgeMatch[1].toUpperCase();
      if (!this.roomCode) {
        this.roomCode = roomCode;
        this.setKV("room_code", roomCode);
      }
      return this.handleHttpNudge(request, roomCode);
    }

    const pbMatch = url.pathname.match(ROOM_PHOTOBOOTH_ROUTE_RE);
    if (pbMatch) {
      const roomCode = pbMatch[1].toUpperCase();
      if (!this.roomCode) {
        this.roomCode = roomCode;
        this.setKV("room_code", roomCode);
      }
      const stripId = pbMatch[2] || "";
      if (request.method === "GET") {
        return this.handlePhotoboothGet(stripId);
      }
      if (request.method === "POST") {
        return this.handlePhotoboothSave(request, roomCode);
      }
      if (request.method === "DELETE" && stripId) {
        return this.handlePhotoboothDelete(stripId);
      }
      return Response.json(
        { ok: false, error: "Method Not Allowed" },
        { status: 405, headers: CORS_NO_STORE_HEADERS }
      );
    }

    const stateMatch = url.pathname.match(ROOM_STATE_ROUTE_RE);
    if (stateMatch) {
      const roomCode = stateMatch[1].toUpperCase();
      if (!this.roomCode) {
        this.roomCode = roomCode;
      }
      this.syncSessions();
      const roomState = this.getRoomState();
      const recentChat = this.getRecentChat(MAX_CHAT_HISTORY);
      const rev = roomState && Number.isInteger(roomState.rev) ? roomState.rev : 0;
      return Response.json(
        {
          ok: true,
          roomCode,
          exists: Boolean(roomState !== null || this.hasClaimedHost()),
          roomState,
          recentChat,
          onlineCount: this.countActiveSessions(),
          rev,
        },
        { status: 200, headers: CORS_NO_STORE_HEADERS }
      );
    }

    const upgradeHeader = request.headers.get("Upgrade");
    if (!upgradeHeader || upgradeHeader.toLowerCase() !== "websocket") {
      return Response.json(
        { ok: false, error: "Expected Upgrade: websocket" },
        { status: 426, headers: CORS_NO_STORE_HEADERS }
      );
    }

    const match = url.pathname.match(ROOM_WS_ROUTE_RE);
    if (!match) {
      return Response.json(
        { ok: false, error: "Invalid room path" },
        { status: 400, headers: CORS_NO_STORE_HEADERS }
      );
    }

    const roomCode = match[1].toUpperCase();
    if (this.roomCode !== roomCode) {
      this.roomCode = roomCode;
      this.setKV("room_code", roomCode);
    }

    this.syncSessions();

    const rawClientId =
      sanitizeString(url.searchParams.get("clientId"), 64) ||
      sanitizeString(url.searchParams.get("senderId"), 64);
    const clientId = rawClientId || crypto.randomUUID();
    const deviceId = sanitizeString(url.searchParams.get("deviceId"), 64);
    const explicitParam = url.searchParams.get("explicit");
    const requestedRoleParam = sanitizeRole(url.searchParams.get("requestedRole"));
    const paramRole = sanitizeRole(url.searchParams.get("role"));
    const preferredRoleParam = sanitizeRole(url.searchParams.get("preferredRole"));
    const isExplicit =
      Boolean(requestedRoleParam) ||
      explicitParam === "1" ||
      explicitParam === "true" ||
      (explicitParam === null && Boolean(paramRole) && Boolean(preferredRoleParam));
    const requestedRole = requestedRoleParam || paramRole || preferredRoleParam;
    const displayName = sanitizeString(url.searchParams.get("name"), 24);

    // Replace any existing stale connection for the same clientId before computing open slots
    let previousRole = null;
    for (const [existingWs, existingSession] of Array.from(this.sessions.entries())) {
      if (existingSession.clientId === clientId) {
        previousRole = existingSession.role;
        this.sessions.delete(existingWs);
        this.lastAttachmentSaveAt.delete(existingWs);
        try {
          existingWs.close(4000, "Replaced by newer connection");
        } catch {
          // Ignore close error on stale socket
        }
      }
    }

    const meta = this.getRoomMeta();
    const roomState = this.getRoomState();
    const roomHasHost = this.hasClaimedHost(meta);
    const isLegacyUnclaimed = this.isLegacyUnclaimedRoom(meta, roomState);

    let assignedRole;
    let hostVerified = false;
    let pendingAuth = false;

    if (isExplicit && requestedRole === "you") {
      // NEVER silently flip a Host request to 'her' or silently auto-claim a legacy room
      assignedRole = "you";
      hostVerified = false;
      pendingAuth = roomHasHost || isLegacyUnclaimed;
    } else if (isExplicit && requestedRole === "her") {
      // Partner stays 'her' even if Host is offline
      assignedRole = "her";
      hostVerified = false;
      pendingAuth = false;
    } else {
      // Legacy cached client omitting both requestedRole and explicit
      assignedRole = this.assignRole(requestedRole, false, previousRole);
      hostVerified = false;
      pendingAuth = false;
    }

    const now = Date.now();
    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair);

    const session = {
      clientId,
      deviceId,
      role: assignedRole,
      hostVerified,
      pendingAuth,
      isExplicitClient: isExplicit,
      name: displayName,
      roomCode,
      connectedAt: now,
      lastSeen: now,
      x: assignedRole === "you" ? 38 : 62,
      y: 68,
      roomId: "bakery",
      spotId: null,
      facing: assignedRole === "you" ? "right" : "left",
      status: "online",
      extra: {},
      typing: false,
    };

    this.ctx.acceptWebSocket(server, [clientId, `role:${assignedRole}`]);
    this.sessions.set(server, session);
    this.saveAttachment(server, session);

    const recentChat = this.getRecentChat(MAX_CHAT_HISTORY);
    const peers = this.listPeers(server);
    const rev = roomState && Number.isInteger(roomState.rev) ? roomState.rev : 0;

    const snapshot = this.makeEnvelope(
      "snapshot",
      "server",
      assignedRole,
      {
        assignedRole,
        hostVerified,
        pendingAuth,
        roomState,
        recentChat,
        peers,
        onlineCount: this.countActiveSessions(),
        rev,
      },
      { ts: now }
    );
    this.safeSendJson(server, snapshot);

    if (!session.pendingAuth) {
      this.broadcastPresence(session, "online", server);
    }

    console.log(
      JSON.stringify({
        event: "ws_connect",
        roomCode,
        clientId,
        assignedRole,
        pendingAuth,
        onlineCount: this.countActiveSessions(),
      })
    );

    return new Response(null, {
      status: 101,
      webSocket: client,
    });
  }

  async webSocketMessage(ws, rawMessage) {
    if (typeof rawMessage !== "string") {
      return;
    }

    if (rawMessage === "ping") {
      this.safeSend(ws, "pong");
      return;
    }

    if (exceedsUtf8ByteLimit(rawMessage, MAX_MESSAGE_BYTES)) {
      this.safeSendJson(
        ws,
        this.makeEnvelope("error", "server", null, { error: "Payload too large" })
      );
      return;
    }

    let msg;
    try {
      msg = JSON.parse(rawMessage);
    } catch {
      return;
    }

    if (!isPlainObject(msg) || typeof msg.type !== "string") {
      return;
    }

    if (this.sessions.size === 0) {
      this.syncSessions();
    }

    let session = this.getSession(ws);
    const now = Date.now();
    if (!session) {
      session = {
        clientId: sanitizeString(msg.senderId, 64) || crypto.randomUUID(),
        deviceId: "",
        role: sanitizeRole(msg.role) || "you",
        hostVerified: false,
        pendingAuth: false,
        name: "",
        roomCode: this.roomCode || sanitizeString(msg.roomCode, 8).toUpperCase(),
        connectedAt: now,
        lastSeen: now,
        x: 50,
        y: 68,
        roomId: "bakery",
        spotId: null,
        facing: "right",
        status: "online",
        extra: {},
        typing: false,
      };
      this.sessions.set(ws, session);
      this.saveAttachment(ws, session);
    }
    session.lastSeen = now;

    const data = extractMessageData(msg);
    const inboundMsgId = sanitizeString(msg.msgId ?? data.msgId ?? data.msg_id, 64);
    const inboundTs =
      typeof msg.ts === "number" && Number.isFinite(msg.ts) ? msg.ts : now;

    // Wait for any in-flight hello auth verification on this socket before enforcing read-only gate
    if (session.pendingAuth && msg.type !== "ping" && msg.type !== "hello") {
      const inflightHello = this.pendingHelloPromises.get(ws);
      if (inflightHello) {
        try {
          await inflightHello;
        } catch {
          // Enforce pendingAuth check below
        }
      }
      if (session.pendingAuth) {
        return;
      }
    }

    switch (msg.type) {
      case "ping": {
        this.safeSendJson(
          ws,
          this.makeEnvelope("pong", "server", session.role, { ts: now, clientTs: inboundTs }, { ts: now })
        );
        return;
      }

      case "hello": {
        const helloPromise = this.handleHello(ws, session, data, inboundMsgId, now);
        this.pendingHelloPromises.set(ws, helloPromise);
        try {
          await helloPromise;
        } finally {
          if (this.pendingHelloPromises.get(ws) === helloPromise) {
            this.pendingHelloPromises.delete(ws);
          }
        }
        return;
      }

      case "presence": {
        this.handlePresence(ws, session, data, inboundMsgId, now);
        return;
      }

      case "move": {
        this.handleMove(ws, session, data, inboundMsgId, inboundTs);
        return;
      }

      case "emote": {
        this.broadcastToPeers(
          ws,
          this.makeEnvelope(
            "emote",
            session.clientId,
            session.role,
            { ...data, role: session.role },
            { ts: inboundTs, msgId: inboundMsgId }
          )
        );
        return;
      }

      case "typing": {
        const isTyping = Boolean(data.active ?? data.isTyping ?? data.typing);
        session.typing = isTyping;
        this.broadcastToPeers(
          ws,
          this.makeEnvelope(
            "typing",
            session.clientId,
            session.role,
            {
              ...data,
              active: isTyping,
              isTyping,
              typing: isTyping,
              role: session.role,
              name: session.name || "",
            },
            { ts: inboundTs, msgId: inboundMsgId }
          )
        );
        return;
      }

      case "chat": {
        this.handleChat(ws, session, msg, data, inboundMsgId, now);
        return;
      }

      case "coop_action": {
        this.broadcastToPeers(
          ws,
          this.makeEnvelope(
            "coop_action",
            session.clientId,
            session.role,
            { ...data, role: session.role, clientId: session.clientId },
            { ts: inboundTs, msgId: inboundMsgId }
          )
        );
        const targetRole = session.role === "you" ? "her" : "you";
        if (!this.isRoleOnline(targetRole, true)) {
          const fromName = session.name || "Your partner";
          this.ctx.waitUntil(
            this.dispatchApnsForRoomEvent(targetRole, {
              kind: "coop_action",
              roomCode: this.roomCode,
              liveActivityUpdate: {
                partnerOnline: true,
                statusText: `${fromName} shared a cozy moment!`,
                activityKind: sanitizeString(data.action || data.duetId, 20) || "cuddle",
              },
            })
          );
        }
        return;
      }

      case "pet_action": {
        this.handlePetAction(ws, session, data, inboundMsgId, now);
        return;
      }

      case "state_sync": {
        this.handleStateSync(ws, session, msg, data, inboundMsgId, now);
        return;
      }

      case "tv_sync": {
        this.handleTvSync(ws, session, data, inboundMsgId, inboundTs, now);
        return;
      }

      case "tv_react": {
        this.handleTvReact(ws, session, data, inboundMsgId, inboundTs);
        return;
      }

      case "focus_sync": {
        this.handleFocusSync(ws, session, data, inboundMsgId, inboundTs, now);
        return;
      }

      case "desk_sync": {
        this.handleDeskSync(ws, session, data, inboundMsgId, inboundTs, now);
        return;
      }

      case "garden_sync": {
        this.handleGardenSync(ws, session, data, inboundMsgId, inboundTs, now);
        return;
      }

      case "house_fx": {
        this.handleHouseFx(ws, session, data, inboundMsgId, inboundTs, now);
        return;
      }

      case "game_invite": {
        this.broadcastToPeers(
          ws,
          this.makeEnvelope(
            "game_invite",
            session.clientId,
            session.role,
            { ...data, role: session.role, clientId: session.clientId },
            { ts: inboundTs, msgId: inboundMsgId }
          )
        );
        if (data.action === "invite") {
          const targetRole = session.role === "you" ? "her" : "you";
          const fromName = sanitizeString(data.fromName, 24) || session.name || "Your partner";
          const gameName = sanitizeString(data.gameName, 32) || "a cozy mini-game";
          this.ctx.waitUntil(
            this.dispatchApnsForRoomEvent(targetRole, {
              kind: "play",
              title: "Mini-Game Invite",
              body: `${fromName} invited you to play ${gameName}!`,
              roomCode: this.roomCode,
            })
          );
        }
        return;
      }

      case "game_sync": {
        const tag = String(data.kind ?? data.type ?? "").toLowerCase();
        const isCursor =
          data.isCursor === true ||
          data.cursorOnly === true ||
          tag === "cursor" ||
          tag.endsWith("_cursor") ||
          tag.endsWith("_aim");

        if (!isCursor && (tag === "chess_move" || tag === "chess_state" || data.commitTurn === true)) {
          const matchKey = sanitizeString(data.sessionId || data.gameId || "active", 48);
          const turnSeq = Number.isFinite(Number(data.turnSeq)) ? Math.floor(Number(data.turnSeq)) : null;
          if (turnSeq !== null) {
            const lastSeq = this.lastGameSeqByMatch.get(matchKey) || 0;
            if (turnSeq <= lastSeq) {
              this.safeSendJson(
                ws,
                this.makeEnvelope("game_sync", "server", session.role, {
                  type: "turn_reject",
                  kind: "turn_reject",
                  gameId: data.gameId,
                  sessionId: matchKey,
                  expectedSeq: lastSeq,
                  snapshot: this.getActiveGame(),
                }, { ts: inboundTs })
              );
              return;
            }
            this.lastGameSeqByMatch.set(matchKey, turnSeq);
          }
          if (isPlainObject(data.snapshot)) {
            this.saveActiveGame({
              gameId: sanitizeString(data.gameId || "", 32),
              sessionId: matchKey,
              turnSeq: turnSeq ?? 0,
              updatedAt: inboundTs,
              updatedBy: session.role,
              state: data.snapshot,
            });
          } else if (tag === "chess_end" || data.ended === true) {
            this.saveActiveGame(null);
          }
        } else if (!isCursor && (tag === "match_end" || data.ended === true)) {
          this.saveActiveGame(null);
        }

        const outPayload = isCursor
          ? {
              type: data.type,
              kind: data.kind || tag || "cursor",
              x: data.x,
              y: data.y,
              active: Boolean(data.active),
              seq: data.seq,
              gameId: data.gameId,
              isCursor: true,
              cursorOnly: true,
              role: session.role,
              clientId: session.clientId,
            }
          : { ...data, role: session.role, clientId: session.clientId };

        this.broadcastToPeers(
          ws,
          this.makeEnvelope("game_sync", session.clientId, session.role, outPayload, {
            ts: inboundTs,
            msgId: inboundMsgId,
          })
        );
        return;
      }

      case "voice_signal": {
        const allowedKinds = new Set(["join", "leave", "offer", "answer", "ice", "mute", "speaking"]);
        const kind = sanitizeString(data.kind, 16).toLowerCase();
        if (!allowedKinds.has(kind)) {
          return;
        }
        const safePayload = {
          kind,
          roomCode: this.roomCode,
          role: session.role,
          clientId: session.clientId,
        };
        if (kind === "join" || kind === "mute") {
          safePayload.muted = Boolean(data.muted);
        }
        if (kind === "mute" && data.isAck === true) {
          safePayload.isAck = true;
        }
        if (kind === "speaking") {
          safePayload.active = Boolean(data.active);
        }
        if (kind === "offer" || kind === "answer") {
          if (isPlainObject(data.sdp) && typeof data.sdp.sdp === "string" && !exceedsUtf8ByteLimit(data.sdp.sdp, 24000)) {
            safePayload.sdp = {
              type: kind,
              sdp: data.sdp.sdp,
            };
          } else {
            return;
          }
        }
        if (kind === "ice") {
          if (isPlainObject(data.candidate) && !exceedsUtf8ByteLimit(JSON.stringify(data.candidate), 2000)) {
            safePayload.candidate = data.candidate;
          } else {
            return;
          }
        }
        if (kind === "join") {
          session.extra = { ...(isPlainObject(session.extra) ? session.extra : {}), inVoice: true };
          this.saveAttachment(ws, session);
        } else if (kind === "leave") {
          session.extra = { ...(isPlainObject(session.extra) ? session.extra : {}), inVoice: false };
          this.saveAttachment(ws, session);
        }
        // Strictly relay within THIS room's Durable Object only!
        this.broadcastToPeers(
          ws,
          this.makeEnvelope("voice_signal", session.clientId, session.role, safePayload, {
            ts: inboundTs,
            msgId: inboundMsgId,
          })
        );
        return;
      }

      case "photobooth_sync": {
        const kind = sanitizeString(data.kind, 24).toLowerCase();
        if (!PHOTOBOOTH_SYNC_KINDS.has(kind)) {
          return;
        }
        const safePayload = {
          kind,
          roomCode: this.roomCode,
          role: session.role,
          clientId: session.clientId,
          updatedAt: inboundTs,
        };
        if (typeof data.mode === "string" && PHOTOBOOTH_MODES.has(data.mode)) {
          safePayload.mode = data.mode;
        }
        if (typeof data.stripId === "string" && data.stripId.trim()) {
          safePayload.stripId = sanitizeString(data.stripId, 64);
        }
        if (typeof data.status === "string" && PHOTOBOOTH_STATUSES.has(data.status)) {
          safePayload.status = data.status;
        }
        if (typeof data.filterId === "string") {
          safePayload.filterId = sanitizeString(data.filterId, 24);
        }
        if (typeof data.frameStyle === "string") {
          safePayload.frameStyle = sanitizeString(data.frameStyle, 32);
        }
        if (Number.isFinite(Number(data.index))) {
          safePayload.index = Math.max(0, Math.min(3, Math.floor(Number(data.index))));
        }
        if (Number.isFinite(Number(data.startAt))) {
          safePayload.startAt = Math.floor(Number(data.startAt));
        }
        if (Array.isArray(data.prompts)) {
          safePayload.prompts = data.prompts.slice(0, 4).map((p) => sanitizeString(p, 40));
        }
        if (typeof data.ready === "boolean") {
          safePayload.ready = data.ready;
        }
        if (Number.isFinite(Number(data.pendingCount))) {
          safePayload.pendingCount = Math.max(0, Math.min(MAX_PHOTOBOOTH_STRIPS, Math.floor(Number(data.pendingCount))));
        }
        if (Number.isFinite(Number(data.totalStrips))) {
          safePayload.totalStrips = Math.max(0, Math.min(MAX_PHOTOBOOTH_STRIPS, Math.floor(Number(data.totalStrips))));
        }
        if ((kind === "frame_snap" || kind === "live_preview") && typeof data.dataUrl === "string") {
          const maxDataUrlChars = kind === "live_preview"
            ? MAX_PHOTOBOOTH_LIVE_PREVIEW_CHARS
            : MAX_PHOTOBOOTH_WS_FRAME_CHARS;
          if (data.dataUrl.length <= maxDataUrlChars && PHOTOBOOTH_FRAME_DATA_RE.test(data.dataUrl)) {
            safePayload.dataUrl = data.dataUrl;
          } else {
            return;
          }
        }
        this.broadcastToPeers(
          ws,
          this.makeEnvelope("photobooth_sync", session.clientId, session.role, safePayload, {
            ts: inboundTs,
            msgId: inboundMsgId,
          })
        );
        return;
      }

      case "nudge":
      case "face_react":
      case "mood_update":
      case "spinner_spin":
      case "room_interact":
      case "living_home_sync": {
        const safeRelay = msg.type === "living_home_sync"
          ? stripSecretKeys(copySafeEntries({}, data))
          : data;
        this.broadcastToPeers(
          ws,
          this.makeEnvelope(
            msg.type,
            session.clientId,
            session.role,
            { ...safeRelay, role: session.role, clientId: session.clientId },
            { ts: inboundTs, msgId: inboundMsgId }
          )
        );
        if (msg.type === "nudge") {
          const targetRole = session.role === "you" ? "her" : "you";
          const fromName = sanitizeString(data.fromName, 24) || session.name || "Your partner";
          this.ctx.waitUntil(
            this.dispatchApnsForRoomEvent(targetRole, {
              kind: "nudge",
              title: "Thinking of You",
              body: `${fromName} sent a cozy nudge from Second Home!`,
              roomCode: this.roomCode,
              liveActivityUpdate: {
                partnerOnline: true,
                statusText: `${fromName} sent a cozy nudge!`,
                activityKind: "nudge",
              },
            })
          );
        }
        return;
      }

      default:
        return;
    }
  }

  handleTvSync(ws, session, data, inboundMsgId, inboundTs, now) {
    const action = sanitizeString(data.action, 20).toLowerCase();
    if (!VALID_TV_ACTIONS.has(action)) {
      return;
    }

    const updatedAt = safeNonNegInt(data.updatedAt, now) || now;
    const outPayload = {
      action,
      updatedAt,
      updatedBy: session.role,
      role: session.role,
      clientId: session.clientId,
    };

    const existingHouse = isPlainObject(this.getRoomState()?.house) ? this.getRoomState().house : {};
    const existingLiving = isPlainObject(existingHouse.living) ? existingHouse.living : {};
    const existingTv = sanitizeTvState(existingLiving.tv);
    let livingPatch = null;

    if (action === "fireplace") {
      const fireplaceOn = Boolean(data.fireplaceOn);
      outPayload.fireplaceOn = fireplaceOn;
      livingPatch = {
        ...existingLiving,
        fireplaceOn,
        updatedAt,
      };
    } else if (action === "dim") {
      const cinemaDim = Boolean(data.cinemaDim);
      outPayload.cinemaDim = cinemaDim;
      livingPatch = {
        ...existingLiving,
        cinemaDim,
        updatedAt,
      };
    } else if (action === "blanket") {
      const color = sanitizeString(data.blanketColor, 20);
      if (!VALID_BLANKET_COLORS.has(color)) return;
      outPayload.blanketColor = color;
      livingPatch = {
        ...existingLiving,
        blanketColor: color,
        updatedAt,
      };
    } else {
      const videoId =
        data.videoId !== undefined ? sanitizeVideoId(data.videoId) : existingTv.videoId;
      const title =
        data.title !== undefined ? sanitizeString(data.title, 80) : existingTv.title;
      const rawPos = Number(data.positionSec);
      const positionSec =
        Number.isFinite(rawPos) && rawPos >= 0
          ? Math.min(86400, Math.round(rawPos * 100) / 100)
          : existingTv.positionSec;
      const playing =
        action === "pause"
          ? false
          : action === "play"
            ? Boolean(videoId)
            : data.playing !== undefined
              ? Boolean(videoId && data.playing)
              : existingTv.playing;
      const queue = Array.isArray(data.queue) ? sanitizeTvQueue(data.queue) : existingTv.queue;

      outPayload.videoId = videoId;
      outPayload.title = title;
      outPayload.playing = playing;
      outPayload.positionSec = positionSec;
      if (Array.isArray(data.queue)) {
        outPayload.queue = queue;
      }

      livingPatch = {
        ...existingLiving,
        tv: {
          videoId,
          title,
          playing,
          positionSec,
          updatedAt,
          updatedBy: session.role,
          queue,
        },
      };
    }

    if (livingPatch) {
      this.persistHouseMutation({ living: livingPatch }, session.role, now);
    }

    this.broadcastToPeers(
      ws,
      this.makeEnvelope("tv_sync", session.clientId, session.role, outPayload, {
        ts: inboundTs,
        msgId: inboundMsgId,
      })
    );
  }

  handleTvReact(ws, session, data, inboundMsgId, inboundTs) {
    const reactionId = sanitizeString(data.reactionId ?? data.reaction, 20).toLowerCase();
    if (!VALID_TV_REACTIONS.has(reactionId)) {
      return;
    }
    const rawX = Number(data.xPct);
    const xPct = Number.isFinite(rawX) ? Math.max(5, Math.min(95, Math.round(rawX))) : 50;

    this.broadcastToPeers(
      ws,
      this.makeEnvelope(
        "tv_react",
        session.clientId,
        session.role,
        {
          reactionId,
          xPct,
          role: session.role,
          clientId: session.clientId,
        },
        { ts: inboundTs, msgId: inboundMsgId }
      )
    );
  }

  handleFocusSync(ws, session, data, inboundMsgId, inboundTs, now) {
    const action = sanitizeString(data.action, 20).toLowerCase();
    if (!VALID_FOCUS_ACTIONS.has(action)) {
      return;
    }

    const updatedAt = safeNonNegInt(data.updatedAt, now) || now;
    const mode = sanitizeString(data.mode, 16) || "focus";
    const rawDur = safeNonNegInt(data.durationSec, 1500);
    const durationSec = Math.max(60, Math.min(7200, rawDur || 1500));
    const endsAt = action === "start" ? safeNonNegInt(data.endsAt, now + durationSec * 1000) : safeNonNegInt(data.endsAt, 0);
    const startedBy = sanitizeRole(data.startedBy) || session.role;
    const completedCount = safeNonNegInt(data.completedCount, 0);
    const active = action === "start" ? true : (action === "pause" || action === "reset" || action === "complete" ? false : Boolean(data.active));

    const timerState = {
      active,
      mode,
      durationSec,
      endsAt,
      startedBy,
      completedCount,
      updatedAt,
    };

    this.persistHouseMutation({ office: { focusTimer: timerState } }, session.role, now);

    this.broadcastToPeers(
      ws,
      this.makeEnvelope(
        "focus_sync",
        session.clientId,
        session.role,
        {
          action,
          ...timerState,
          role: session.role,
          clientId: session.clientId,
        },
        { ts: inboundTs, msgId: inboundMsgId }
      )
    );
  }

  handleDeskSync(ws, session, data, inboundMsgId, inboundTs, now) {
    const requestedOwner = sanitizeRole(data.ownerRole ?? data.owner);
    // Strict server enforcement: Host edits ONLY 'you', Partner edits ONLY 'her'
    if (requestedOwner && requestedOwner !== session.role) {
      this.safeSendJson(
        ws,
        this.makeEnvelope(
          "error",
          "server",
          session.role,
          { error: "desk_owner_mismatch", ownerRole: session.role },
          { ts: now }
        )
      );
      return;
    }

    const ownerRole = session.role;
    if (!isPlainObject(data.desk)) {
      return;
    }
    const cleanDesk = sanitizeOfficeDesk(data.desk, ownerRole);
    cleanDesk.updatedAt = safeNonNegInt(data.desk.updatedAt ?? data.updatedAt, now) || now;

    const officePatch = {
      desks: {
        [ownerRole]: cleanDesk,
      },
    };
    if (Array.isArray(data.ownedDeskItems)) {
      officePatch.ownedDeskItems = unionStringIds(data.ownedDeskItems);
    }

    this.persistHouseMutation({ office: officePatch }, session.role, now);

    const outPayload = {
      ownerRole,
      desk: cleanDesk,
      role: session.role,
      clientId: session.clientId,
    };
    if (officePatch.ownedDeskItems) {
      outPayload.ownedDeskItems = officePatch.ownedDeskItems;
    }

    this.broadcastToPeers(
      ws,
      this.makeEnvelope("desk_sync", session.clientId, session.role, outPayload, {
        ts: inboundTs,
        msgId: inboundMsgId,
      })
    );
  }

  handleGardenSync(ws, session, data, inboundMsgId, inboundTs, now) {
    const action = sanitizeString(data.action, 20).toLowerCase();
    if (!VALID_GARDEN_ACTIONS.has(action)) {
      return;
    }

    const outPayload = {
      action,
      role: session.role,
      clientId: session.clientId,
    };

    const gardenPatch = {};
    const plotId = sanitizeString(data.plotId, 16);
    if (GARDEN_PLOT_ID_RE.test(plotId)) {
      outPayload.plotId = plotId;
      if (isPlainObject(data.plot)) {
        const idx = Number(plotId.slice(5));
        const cleanPlot = sanitizeGardenPlot(data.plot, idx);
        cleanPlot.updatedAt = safeNonNegInt(data.plot.updatedAt ?? data.updatedAt, now) || now;
        outPayload.plot = cleanPlot;
        gardenPatch.plots = [cleanPlot];
      }
    }

    const bouquetRoomId = sanitizeString(data.bouquetRoomId, 24);
    const flowerId = sanitizeString(data.flowerId, 40);
    if (bouquetRoomId && VALID_HOUSE_ROOM_IDS.has(bouquetRoomId)) {
      outPayload.bouquetRoomId = bouquetRoomId;
      outPayload.flowerId = flowerId;
      gardenPatch.bouquets = { [bouquetRoomId]: flowerId || null };
    } else if (flowerId) {
      outPayload.flowerId = flowerId;
    }

    if (data.coopWaterBonus === true) {
      outPayload.coopWaterBonus = true;
    }
    if (Array.isArray(data.pressedFlowers)) {
      gardenPatch.pressedFlowers = unionStringIds(data.pressedFlowers);
    }
    if (typeof data.harvestedCount === "number" && Number.isFinite(data.harvestedCount) && data.harvestedCount >= 0) {
      gardenPatch.harvestedCount = Math.floor(data.harvestedCount);
    }

    if (Object.keys(gardenPatch).length > 0) {
      this.persistHouseMutation({ garden: gardenPatch }, session.role, now);
    }

    this.broadcastToPeers(
      ws,
      this.makeEnvelope("garden_sync", session.clientId, session.role, outPayload, {
        ts: inboundTs,
        msgId: inboundMsgId,
      })
    );
  }

  handleHouseFx(ws, session, data, inboundMsgId, inboundTs, now) {
    const roomId = sanitizeString(data.roomId, 24).toLowerCase();
    const action = sanitizeString(data.action, 24).toLowerCase();
    if (!VALID_HOUSE_FX_ROOMS.has(roomId) || !VALID_HOUSE_FX_ACTIONS.has(action)) {
      return;
    }

    let safeFxData = {};
    if (isPlainObject(data.data)) {
      const cleaned = stripSecretKeys(copySafeEntries({}, data.data));
      try {
        const encoded = JSON.stringify(cleaned);
        if (!exceedsUtf8ByteLimit(encoded, 4096)) {
          safeFxData = JSON.parse(encoded);
        }
      } catch {
        safeFxData = {};
      }
    }

    const updatedAt = safeNonNegInt(safeFxData.updatedAt ?? data.updatedAt, now) || now;
    if (roomId === "kitchen") {
      const kitchenPatch = {};
      if (Object.prototype.hasOwnProperty.call(safeFxData, "counterDish")) {
        kitchenPatch.counterDish = safeFxData.counterDish;
      }
      if (Array.isArray(safeFxData.fridgeNotes)) {
        kitchenPatch.fridgeNotes = safeFxData.fridgeNotes;
      }
      if (Array.isArray(safeFxData.cookedRecipes)) {
        kitchenPatch.cookedRecipes = safeFxData.cookedRecipes;
      }
      if (typeof safeFxData.mealsShared === "number" && Number.isFinite(safeFxData.mealsShared)) {
        kitchenPatch.mealsShared = safeNonNegInt(safeFxData.mealsShared, 0);
      }
      if (typeof safeFxData.buffUntil === "number" && Number.isFinite(safeFxData.buffUntil)) {
        kitchenPatch.buffUntil = safeNonNegInt(safeFxData.buffUntil, 0);
      }
      if (Object.keys(kitchenPatch).length > 0) {
        kitchenPatch.updatedAt = updatedAt;
        this.persistHouseMutation({ kitchen: kitchenPatch }, session.role, now);
      }
    } else if (roomId === "bath") {
      const bathPatch = {};
      if (typeof safeFxData.activeBombId === "string" && safeFxData.activeBombId.trim()) {
        bathPatch.activeBombId = sanitizeString(safeFxData.activeBombId, 40);
      }
      if (Array.isArray(safeFxData.ownedBombs)) {
        bathPatch.ownedBombs = safeFxData.ownedBombs;
      }
      if (typeof safeFxData.candlesOn === "boolean") {
        bathPatch.candlesOn = safeFxData.candlesOn;
      }
      if (typeof safeFxData.rubberDuckColor === "string" && safeFxData.rubberDuckColor.trim()) {
        bathPatch.rubberDuckColor = sanitizeString(safeFxData.rubberDuckColor, 20);
      }
      if (typeof safeFxData.spaBuffUntil === "number" && Number.isFinite(safeFxData.spaBuffUntil)) {
        bathPatch.spaBuffUntil = safeNonNegInt(safeFxData.spaBuffUntil, 0);
      }
      if (typeof safeFxData.soakCount === "number" && Number.isFinite(safeFxData.soakCount)) {
        bathPatch.soakCount = safeNonNegInt(safeFxData.soakCount, 0);
      }
      if (Object.keys(bathPatch).length > 0) {
        bathPatch.updatedAt = updatedAt;
        this.persistHouseMutation({ bath: bathPatch }, session.role, now);
      }
    }

    this.broadcastToPeers(
      ws,
      this.makeEnvelope(
        "house_fx",
        session.clientId,
        session.role,
        {
          roomId,
          action,
          data: safeFxData,
          role: session.role,
          clientId: session.clientId,
        },
        { ts: inboundTs, msgId: inboundMsgId }
      )
    );
  }

  async handleHello(ws, session, data, inboundMsgId, now) {
    let presenceChanged = false;
    const wasPendingAuth = Boolean(session.pendingAuth);

    const nextDeviceId = sanitizeString(data.deviceId, 64);
    if (nextDeviceId) {
      session.deviceId = nextDeviceId;
    }

    const nextName = sanitizeString(data.name ?? data.displayName, 24);
    if (nextName && nextName !== session.name) {
      session.name = nextName;
      presenceChanged = true;
    }

    const reqRole = sanitizeRole(data.requestedRole ?? data.explicitRole ?? data.role);
    const hasExplicitIntent =
      Boolean(sanitizeRole(data.requestedRole)) ||
      data.explicit === true ||
      data.switchRole === true ||
      Boolean(sanitizeRole(data.explicitRole)) ||
      Boolean(session.isExplicitClient);
    const rawHostToken = typeof data.hostToken === "string" ? data.hostToken.trim().toLowerCase() : "";
    const rawHostPin = typeof data.hostPin === "string" ? data.hostPin.trim() : "";
    const takeover = Boolean(data.takeover);

    const meta = this.getRoomMeta();
    const roomState = this.getRoomState();
    const roomHasHost = this.hasClaimedHost(meta);
    const isLegacyUnclaimed = this.isLegacyUnclaimedRoom(meta, roomState);
    const resolvedHostName =
      meta?.hostName || sanitizeString(roomState?.roleNames?.you, 24) || "";
    const resolvedPartnerName =
      meta?.partnerName || sanitizeString(roomState?.roleNames?.her, 24) || "";

    const wantsHost =
      (hasExplicitIntent && reqRole === "you") ||
      (session.pendingAuth && session.role === "you" && reqRole !== "her");
    const wantsPartner = hasExplicitIntent && reqRole === "her";

    if (wantsHost) {
      const rateKey = session.deviceId || session.clientId || "anon";
      if (roomHasHost) {
        // 1. Check trusted Host device token
        if (rawHostToken && (await this.verifyHostToken(meta, rawHostToken))) {
          this.clearPinFailures(rateKey);
          session.role = "you";
          session.hostVerified = true;
          session.pendingAuth = false;
          presenceChanged = true;
          if (takeover) {
            this.closeOtherSocketsForRole("you", session.deviceId, ws, 4001, "Host session moved");
          }
          if (session.name && session.name !== meta.hostName) {
            this.saveRoomMeta({ ...meta, hostName: session.name, updatedAt: now });
          }
          this.safeSendJson(
            ws,
            this.makeEnvelope(
              "auth_ok",
              "server",
              "you",
              {
                ok: true,
                role: "you",
                hostVerified: true,
                hostPin: meta.hostPin,
                hostName: session.name || resolvedHostName,
                partnerName: resolvedPartnerName,
              },
              { ts: now }
            )
          );
        } else if (rawHostPin) {
          // 2. Check 4-digit Host PIN with brute-force guard
          const limitCheck = this.checkPinRateLimit(rateKey, now);
          if (limitCheck.limited) {
            this.safeSendJson(
              ws,
              this.makeEnvelope(
                "auth_required",
                "server",
                "you",
                {
                  ok: false,
                  error: "pin_rate_limited",
                  retryAfterSec: limitCheck.retryAfterSec,
                  requestedRole: "you",
                  hostName: resolvedHostName,
                  partnerName: resolvedPartnerName,
                },
                { ts: now }
              )
            );
            this.sessions.delete(ws);
            this.lastAttachmentSaveAt.delete(ws);
            try {
              ws.close(4003, "pin_rate_limited");
            } catch {
              // Ignore close error
            }
            return;
          }

          const pinMatches =
            HOST_PIN_RE.test(rawHostPin) &&
            HOST_PIN_RE.test(meta.hostPin || "") &&
            timingSafeEqualStr(rawHostPin, meta.hostPin);

          if (!pinMatches) {
            const failState = this.recordPinFailure(rateKey, now);
            const errCode = failState.limited ? "pin_rate_limited" : "invalid_host_pin";
            this.safeSendJson(
              ws,
              this.makeEnvelope(
                "auth_required",
                "server",
                "you",
                {
                  ok: false,
                  error: errCode,
                  retryAfterSec: failState.retryAfterSec || 0,
                  requestedRole: "you",
                  hostName: resolvedHostName,
                  partnerName: resolvedPartnerName,
                },
                { ts: now }
              )
            );
            this.sessions.delete(ws);
            this.lastAttachmentSaveAt.delete(ws);
            try {
              ws.close(4003, errCode);
            } catch {
              // Ignore close error
            }
            return;
          }

          // PIN verified: mint new device token and store hash
          this.clearPinFailures(rateKey);
          const newToken = generateHostToken();
          const nextHashes = await this.appendHostTokenEntry(
            meta.hostTokenHashes,
            newToken,
            session.deviceId,
            now
          );
          const saved = this.saveRoomMeta({
            ...meta,
            hostTokenHashes: nextHashes,
            hostName: session.name || meta.hostName || resolvedHostName,
            updatedAt: now,
          });
          session.role = "you";
          session.hostVerified = true;
          session.pendingAuth = false;
          presenceChanged = true;
          if (takeover) {
            this.closeOtherSocketsForRole("you", session.deviceId, ws, 4001, "Host session moved");
          }
          this.safeSendJson(
            ws,
            this.makeEnvelope(
              "auth_ok",
              "server",
              "you",
              {
                ok: true,
                role: "you",
                hostVerified: true,
                hostPin: saved.hostPin,
                hostToken: newToken,
                hostName: saved.hostName || resolvedHostName,
                partnerName: saved.partnerName || resolvedPartnerName,
              },
              { ts: now }
            )
          );
        } else {
          // Missing/invalid credentials -> auth_required + close 4003 (NEVER demote to 'her'!)
          this.safeSendJson(
            ws,
            this.makeEnvelope(
              "auth_required",
              "server",
              "you",
              {
                ok: false,
                error: "host_pin_required",
                tokenInvalid: Boolean(rawHostToken),
                requestedRole: "you",
                hostName: resolvedHostName,
                partnerName: resolvedPartnerName,
              },
              { ts: now }
            )
          );
          this.sessions.delete(ws);
          this.lastAttachmentSaveAt.delete(ws);
          try {
            ws.close(4003, "host_pin_required");
          } catch {
            // Ignore close error
          }
          return;
        }
      } else {
        // Legacy pre-v17 rooms must go through the Role Picker instead of silently auto-claiming Host
        if (isLegacyUnclaimed && !rawHostPin) {
          this.safeSendJson(
            ws,
            this.makeEnvelope(
              "auth_required",
              "server",
              "you",
              {
                ok: false,
                error: "legacy_claim_required",
                tokenInvalid: Boolean(rawHostToken),
                requestedRole: "you",
                isLegacyUnclaimed: true,
                hostName: resolvedHostName,
                partnerName: resolvedPartnerName,
              },
              { ts: now }
            )
          );
          this.sessions.delete(ws);
          this.lastAttachmentSaveAt.delete(ws);
          try {
            ws.close(4003, "legacy_claim_required");
          } catch {
            // Ignore close error
          }
          return;
        }

        // Brand-new room or explicit legacy claim with PIN: mint host credentials cleanly
        const newToken = generateHostToken();
        const newPin = HOST_PIN_RE.test(rawHostPin) ? rawHostPin : generateHostPin();
        const nextHashes = await this.appendHostTokenEntry([], newToken, session.deviceId, now);
        const saved = this.saveRoomMeta({
          roomCode: this.roomCode,
          hostTokenHashes: nextHashes,
          hostPin: newPin,
          hostName: session.name || resolvedHostName,
          partnerName: resolvedPartnerName,
          createdAt: now,
          updatedAt: now,
        });
        session.role = "you";
        session.hostVerified = true;
        session.pendingAuth = false;
        presenceChanged = true;
        this.safeSendJson(
          ws,
          this.makeEnvelope(
            "auth_ok",
            "server",
            "you",
            {
              ok: true,
              role: "you",
              hostVerified: true,
              migratedLegacy: isLegacyUnclaimed,
              hostPin: saved.hostPin,
              hostToken: newToken,
              hostName: saved.hostName,
              partnerName: saved.partnerName,
            },
            { ts: now }
          )
        );
      }
    } else if (wantsPartner) {
      if (session.role !== "her" || wasPendingAuth) {
        session.role = "her";
        session.hostVerified = false;
        session.pendingAuth = false;
        presenceChanged = true;
      }
      if (takeover) {
        this.closeOtherSocketsForRole("her", session.deviceId, ws, 4001, "Partner session taken over");
      }
      if (meta && session.name && session.name !== meta.partnerName) {
        this.saveRoomMeta({ ...meta, partnerName: session.name, updatedAt: now });
      }
      this.safeSendJson(
        ws,
        this.makeEnvelope(
          "auth_ok",
          "server",
          "her",
          {
            ok: true,
            role: "her",
            hostVerified: false,
            hostName: resolvedHostName,
            partnerName: session.name || resolvedPartnerName,
          },
          { ts: now }
        )
      );
    }

    if (typeof data.status === "string" && data.status.trim()) {
      session.status = sanitizeString(data.status, 24);
    }
    if (isPlainObject(data.extra)) {
      const nextExtra = sanitizeExtra(data.extra);
      if (isPlainObject(session.extra) && typeof session.extra.inVoice === "boolean" && typeof nextExtra.inVoice !== "boolean") {
        nextExtra.inVoice = session.extra.inVoice;
      }
      session.extra = nextExtra;
    }

    if (typeof data.x === "number" && Number.isFinite(data.x)) {
      session.x = data.x;
    }
    if (typeof data.y === "number" && Number.isFinite(data.y)) {
      session.y = data.y;
    }
    const nextRoomId = sanitizeString(data.roomId ?? data.room, 24);
    if (nextRoomId) {
      session.roomId = nextRoomId;
    }
    if (typeof data.spotId === "string" || data.spotId === null) {
      session.spotId = data.spotId;
    }
    if (typeof data.facing === "string" && data.facing) {
      session.facing = sanitizeString(data.facing, 12);
    }

    this.saveAttachment(ws, session);

    // Seed initial room_state in SQLite if this room is brand new and hello carried a summary
    const seedCandidate = isPlainObject(data.roomState)
      ? data.roomState
      : (isPlainObject(data.roomStateSummary)
          ? data.roomStateSummary
          : (isPlainObject(data.state) ? data.state : null));
    if (seedCandidate && this.getRoomState() === null) {
      const seeded = mergeRoomState(null, seedCandidate, { replace: false });
      seeded.rev = 1;
      seeded.updatedAt = now;
      seeded.updatedBy = session.role;
      const encodedSeed = JSON.stringify(seeded);
      if (!exceedsUtf8ByteLimit(encodedSeed, MAX_STATE_BYTES)) {
        this.ctx.storage.sql.exec(
          "INSERT INTO room_kv (k, v) VALUES (?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v",
          "room_state",
          encodedSeed
        );
        this.cachedRoomState = seeded;
        this.cachedRoomStateStr = encodedSeed;
        this.syncMetaNamesFromRoomState(seeded, now);
      }
    }

    // Never leak hostToken / hostPin / newPin in relayed hello packets
    const safeBroadcastHello = stripSecretKeys(copySafeEntries({}, data));
    this.broadcastToPeers(
      ws,
      this.makeEnvelope(
        "hello",
        session.clientId,
        session.role,
        {
          ...safeBroadcastHello,
          clientId: session.clientId,
          role: session.role,
          hostVerified: Boolean(session.hostVerified),
          name: session.name || "",
          status: session.status || "online",
          extra: isPlainObject(session.extra) ? { ...session.extra } : {},
          x: session.x,
          y: session.y,
          roomId: session.roomId || "bakery",
          spotId: session.spotId,
          facing: session.facing,
        },
        { ts: now, msgId: inboundMsgId }
      )
    );

    if (presenceChanged || wasPendingAuth) {
      this.broadcastPresence(session, session.status || "online", ws);
    }
  }

  handlePresence(ws, session, data, inboundMsgId, now) {
    const status = sanitizeString(data.status, 24) || (data.online === false ? "offline" : "online");
    session.status = status;

    const nextName = sanitizeString(data.name ?? data.displayName, 24);
    if (nextName) {
      session.name = nextName;
    }
    if (isPlainObject(data.extra)) {
      const nextExtra = sanitizeExtra(data.extra);
      if (isPlainObject(session.extra) && typeof session.extra.inVoice === "boolean" && typeof nextExtra.inVoice !== "boolean") {
        nextExtra.inVoice = session.extra.inVoice;
      }
      session.extra = nextExtra;
    }

    this.saveAttachment(ws, session);

    this.broadcastToPeers(
      ws,
      this.makeEnvelope(
        "presence",
        session.clientId,
        session.role,
        {
          ...data,
          status,
          online: status !== "offline",
          clientId: session.clientId,
          role: session.role,
          name: session.name || "",
          extra: isPlainObject(session.extra) ? { ...session.extra } : {},
          onlineCount: this.sessions.size,
        },
        { ts: now, msgId: inboundMsgId }
      )
    );
  }

  handleMove(ws, session, data, inboundMsgId, inboundTs) {
    const poseObj = isPlainObject(data.pose) ? data.pose : {};
    const prevRoomId = session.roomId;
    const prevSeatId = session.seatId;
    session.x = sanitizeFiniteNumber(data.x ?? poseObj.x, session.x);
    session.y = sanitizeFiniteNumber(data.y ?? poseObj.y, session.y);

    const nextRoomId = sanitizeString(data.roomId ?? data.room ?? poseObj.roomId ?? poseObj.room, 24);
    if (nextRoomId) {
      session.roomId = nextRoomId;
    }
    const nextSpot = data.spotId !== undefined ? data.spotId : poseObj.spotId;
    if (typeof nextSpot === "string" || nextSpot === null) {
      session.spotId = nextSpot;
    }
    const nextFacing = sanitizeString(data.facing ?? poseObj.facing, 12);
    if (nextFacing) {
      session.facing = nextFacing;
    }
    const nextPose = sanitizeString(typeof data.pose === "string" ? data.pose : poseObj.pose, 24);
    if (nextPose) {
      session.pose = nextPose;
    }
    const nextSeatId = data.seatId !== undefined ? data.seatId : poseObj.seatId;
    if (typeof nextSeatId === "string" || nextSeatId === null) {
      session.seatId = nextSeatId ? sanitizeString(nextSeatId, 40) : null;
    }
    const rawSeatSlot = data.seatSlot !== undefined ? data.seatSlot : poseObj.seatSlot;
    if (rawSeatSlot === null) {
      session.seatSlot = null;
    } else if (Number.isInteger(rawSeatSlot) && rawSeatSlot >= 0 && rawSeatSlot <= 3) {
      session.seatSlot = rawSeatSlot;
    }

    // Hot-path optimization: avoid Durable Object attachment writes on 30Hz movement ticks,
    // while always persisting structural changes and the final stop position.
    const isMoving = Boolean(data.moving ?? poseObj.moving);
    const nowMs = Date.now();
    const lastSavedAt = this.lastAttachmentSaveAt.get(ws) || 0;
    const structuralChange = prevRoomId !== session.roomId || prevSeatId !== session.seatId;
    if (structuralChange || !isMoving || nowMs - lastSavedAt >= 1500) {
      this.saveAttachment(ws, session);
      this.lastAttachmentSaveAt.set(ws, nowMs);
      this.pruneAttachmentSaveCache();
    }

    const movePayload = {
      ...data,
      x: session.x,
      y: session.y,
      roomId: session.roomId || "bakery",
      spotId: session.spotId,
      facing: session.facing,
      pose: session.pose || "idle",
      seatId: session.seatId ?? null,
      seatSlot: Number.isInteger(session.seatSlot) ? session.seatSlot : null,
      moving: isMoving,
      role: session.role,
    };
    if (typeof data.vx === "number" && Number.isFinite(data.vx)) movePayload.vx = data.vx;
    if (typeof data.vy === "number" && Number.isFinite(data.vy)) movePayload.vy = data.vy;
    if (typeof data.tx === "number" && Number.isFinite(data.tx)) movePayload.tx = data.tx;
    if (typeof data.ty === "number" && Number.isFinite(data.ty)) movePayload.ty = data.ty;
    if (typeof data.seq === "number" && Number.isFinite(data.seq)) movePayload.seq = Math.floor(data.seq);

    this.broadcastToPeers(
      ws,
      this.makeEnvelope("move", session.clientId, session.role, movePayload, {
        ts: inboundTs,
        msgId: inboundMsgId,
      })
    );
  }

  handleChat(ws, session, msg, data, inboundMsgId, now) {
    const rawText = typeof data.text === "string"
      ? data.text
      : (typeof msg.text === "string" ? msg.text : "");
    const text = rawText.trim().slice(0, 400);
    if (!text) {
      return;
    }

    const who = session.role;
    const msgId =
      inboundMsgId ||
      sanitizeString(data.id, 64) ||
      `msg_${now}_${crypto.randomUUID().slice(0, 8)}`;
    const msgTs = Number.isFinite(data.ts)
      ? Math.floor(data.ts)
      : (Number.isFinite(msg.ts) ? Math.floor(msg.ts) : now);

    let insertedSeq = null;
    let isDuplicate = false;

    this.ctx.storage.transactionSync(() => {
      const inserted = this.ctx.storage.sql
        .exec(
          "INSERT INTO chat_log (msg_id, who, text, ts) VALUES (?, ?, ?, ?) ON CONFLICT(msg_id) DO NOTHING RETURNING seq",
          msgId,
          who,
          text,
          msgTs
        )
        .toArray();
      if (!inserted.length) {
        isDuplicate = true;
        return;
      }
      insertedSeq = inserted[0].seq;

      this.ctx.storage.sql.exec(
        `DELETE FROM chat_log
         WHERE seq <= (
           SELECT seq FROM chat_log ORDER BY seq DESC LIMIT 1 OFFSET ?
         )`,
        MAX_CHAT_HISTORY
      );
    });

    if (isDuplicate) {
      return;
    }

    session.typing = false;

    this.broadcastToPeers(
      ws,
      this.makeEnvelope(
        "chat",
        session.clientId,
        who,
        {
          ...data,
          seq: insertedSeq,
          id: msgId,
          msgId,
          msg_id: msgId,
          who,
          from: who,
          role: who,
          name: session.name || "",
          text,
          ts: msgTs,
        },
        { ts: msgTs, msgId }
      )
    );

    const targetRole = who === "you" ? "her" : "you";
    if (!this.isRoleOnline(targetRole)) {
      const fromName = session.name || "Your partner";
      this.ctx.waitUntil(
        this.dispatchApnsForRoomEvent(targetRole, {
          kind: "chat",
          title: fromName,
          body: text.slice(0, 120),
          roomCode: this.roomCode,
        })
      );
    }
  }

  handlePetAction(ws, session, data, inboundMsgId, now) {
    this.broadcastToPeers(
      ws,
      this.makeEnvelope(
        "pet_action",
        session.clientId,
        session.role,
        {
          ...data,
          role: session.role,
          clientId: session.clientId,
        },
        { ts: now, msgId: inboundMsgId }
      )
    );

    if (!isEligiblePetAction(data)) {
      return;
    }

    // Ephemeral 3.5s solo pet tap window stays strictly in DO memory (zero SQLite write on solo taps)
    const prev = this.lastPet;
    if (this.lastPetDoubleAt === undefined) {
      const savedDoubleAt = this.getKV("last_pet_double_at");
      this.lastPetDoubleAt =
        typeof savedDoubleAt === "number" && Number.isFinite(savedDoubleAt) ? savedDoubleAt : 0;
    }
    const lastDoubleAt = this.lastPetDoubleAt;
    const isPartnerWithinWindow =
      isPlainObject(prev) &&
      typeof prev.ts === "number" &&
      now - prev.ts >= 0 &&
      now - prev.ts <= DOUBLE_PET_WINDOW_MS &&
      now - lastDoubleAt >= DOUBLE_PET_COOLDOWN_MS &&
      prev.role !== session.role &&
      prev.clientId !== session.clientId;

    if (isPartnerWithinWindow) {
      const deltaMs = Math.max(0, now - prev.ts);
      const comboId = `pd_${now.toString(36)}_${crypto.randomUUID().slice(0, 6)}`;
      const action = sanitizeString(data.action ?? data.kind, 24) || prev.action || "pet";
      const petId = sanitizeString(data.petId, 32) || prev.petId || null;

      this.lastPet = null;
      this.lastPetDoubleAt = now;
      this.setKV("last_pet_double_at", now);

      const doubleEnvelope = this.makeEnvelope(
        "pet_double",
        "server",
        null,
        {
          comboId,
          deltaMs,
          windowMs: deltaMs,
          maxWindowMs: DOUBLE_PET_WINDOW_MS,
          action,
          petId,
          roles: [prev.role, session.role],
          clientIds: [prev.clientId, session.clientId],
          triggeredBy: session.role,
          partnerRole: prev.role,
          bonusCoins: 10,
          bonusHearts: 2,
          happinessBoost: 25,
          source: "cloud",
          ts: now,
        },
        { ts: now, msgId: comboId }
      );

      this.broadcastToAll(doubleEnvelope);

      console.log(
        JSON.stringify({
          event: "pet_double",
          roomCode: this.roomCode,
          comboId,
          deltaMs,
          roles: [prev.role, session.role],
        })
      );
      return;
    }

    this.lastPet = {
      clientId: session.clientId,
      role: session.role,
      petId: sanitizeString(data.petId, 32) || null,
      action: sanitizeString(data.action ?? data.kind, 24) || "pet",
      ts: now,
    };
  }

  handleStateSync(ws, session, msg, data, inboundMsgId, now) {
    let incoming = null;
    if (isPlainObject(data.roomState)) {
      incoming = data.roomState;
    } else if (isPlainObject(data.state)) {
      incoming = data.state;
    } else if (isPlainObject(data.patch)) {
      incoming = data.patch;
    } else if (isPlainObject(msg.roomState)) {
      incoming = msg.roomState;
    } else if (isPlainObject(msg.state)) {
      incoming = msg.state;
    } else if (isPlainObject(msg.patch)) {
      incoming = msg.patch;
    } else if (isPlainObject(data)) {
      const direct = copySafeEntries({}, data);
      delete direct.baseRev;
      delete direct.reset;
      delete direct.confirmReset;
      delete direct.replace;
      delete direct.force;
      delete direct.reason;
      if (Object.keys(direct).length > 0) {
        incoming = direct;
      }
    }

    if (!isPlainObject(incoming)) {
      return;
    }

    const existing = this.getRoomState();
    const prevRev = existing && Number.isInteger(existing.rev) ? existing.rev : 0;
    const rawBaseRev = data.baseRev ?? msg.baseRev;
    const baseRev = Number.isInteger(rawBaseRev) && rawBaseRev >= 0 ? rawBaseRev : null;
    const replace = data.reset === true && data.confirmReset === RESET_CONFIRM_TOKEN;
    const merged = mergeRoomState(existing, incoming, {
      replace,
      confirmReset: data.confirmReset,
      baseRev,
      existingRev: prevRev,
    });

    // Skip redundant SQLite writes and broadcasts when only metadata timestamps changed
    if (!replace && existing && this.cachedRoomStateStr) {
      const compareMerged = { ...merged };
      delete compareMerged.rev;
      delete compareMerged.updatedAt;
      delete compareMerged.updatedBy;
      const comparePrev = { ...existing };
      delete comparePrev.rev;
      delete comparePrev.updatedAt;
      delete comparePrev.updatedBy;
      if (stableStringify(compareMerged) === stableStringify(comparePrev)) {
        this.safeSendJson(
          ws,
          this.makeEnvelope("state_ack", "server", session.role, { rev: prevRev }, { ts: now })
        );
        return;
      }
    }

    const nextRev = prevRev + 1;
    merged.rev = nextRev;
    merged.updatedAt = now;
    merged.updatedBy = session.role;

    const serialized = JSON.stringify(merged);
    if (exceedsUtf8ByteLimit(serialized, MAX_STATE_BYTES)) {
      this.safeSendJson(
        ws,
        this.makeEnvelope(
          "error",
          "server",
          session.role,
          { error: "Room state too large" },
          { ts: now }
        )
      );
      return;
    }

    this.ctx.storage.sql.exec(
      "INSERT INTO room_kv (k, v) VALUES (?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v",
      "room_state",
      serialized
    );
    this.cachedRoomState = merged;
    this.cachedRoomStateStr = serialized;
    this.syncMetaNamesFromRoomState(merged, now);

    // Lightweight revision ack back to sender so client baseRev stays monotonic
    this.safeSendJson(
      ws,
      this.makeEnvelope("state_ack", "server", session.role, { rev: nextRev }, { ts: now })
    );

    const broadcastData = {
      rev: nextRev,
      roomState: merged,
    };
    if (typeof data.reason === "string" && data.reason.trim()) {
      broadcastData.reason = data.reason.trim().slice(0, 48);
    }

    this.broadcastToPeers(
      ws,
      this.makeEnvelope("state_sync", session.clientId, session.role, broadcastData, {
        ts: now,
        msgId: inboundMsgId,
      })
    );
  }

  handleDisconnect(ws, code, reason) {
    let trackedSession = this.sessions.get(ws) || null;
    if (!trackedSession) {
      try {
        const attachment = ws.deserializeAttachment();
        if (isPlainObject(attachment) && attachment.clientId) {
          trackedSession = { ...attachment };
        }
      } catch {
        // Ignore attachment read failure on closed socket
      }
    }
    this.sessions.delete(ws);
    this.lastAttachmentSaveAt.delete(ws);

    try {
      ws.close(sanitizeCloseCode(code), sanitizeString(reason, 120) || "Closed");
    } catch {
      // Ignore already-closed WebSocket errors
    }

    if (!trackedSession || trackedSession.pendingAuth) {
      return;
    }

    // Skip offline broadcast if the same clientId already reconnected on a newer socket
    let stillConnected = false;
    for (const activeSession of this.sessions.values()) {
      if (activeSession.clientId === trackedSession.clientId) {
        stillConnected = true;
        break;
      }
    }

    if (!stillConnected) {
      if (isPlainObject(trackedSession.extra) && trackedSession.extra.inVoice) {
        this.broadcastToPeers(
          ws,
          this.makeEnvelope(
            "voice_signal",
            trackedSession.clientId,
            trackedSession.role,
            {
              kind: "leave",
              roomCode: this.roomCode,
              role: trackedSession.role,
              clientId: trackedSession.clientId,
            },
            { ts: Date.now() }
          )
        );
      }
      this.broadcastPresence(trackedSession, "offline", ws);
    }

    console.log(
      JSON.stringify({
        event: "ws_disconnect",
        roomCode: this.roomCode,
        clientId: trackedSession.clientId,
        role: trackedSession.role,
        onlineCount: this.countActiveSessions(),
      })
    );
  }

  getPhotoboothCounts() {
    const rows = this.ctx.storage.sql
      .exec(
        "SELECT status, created_by FROM photobooth_strips ORDER BY updated_at DESC LIMIT ?",
        MAX_PHOTOBOOTH_STRIPS
      )
      .toArray();
    let pendingCount = 0;
    let pendingFrom = "";
    for (const r of rows) {
      if (r.status === "waiting_partner") {
        pendingCount += 1;
        if (!pendingFrom && (r.created_by === "you" || r.created_by === "her")) {
          pendingFrom = r.created_by;
        }
      }
    }
    return {
      totalStrips: rows.length,
      pendingCount,
      pendingFrom,
    };
  }

  formatPhotoboothRow(row) {
    if (!row) return null;
    let parsed = {};
    try {
      parsed = JSON.parse(row.payload_json || "{}");
    } catch {
      parsed = {};
    }
    return {
      id: row.id,
      mode: row.mode,
      status: row.status,
      frameStyle: row.frame_style,
      caption: row.caption,
      createdBy: row.created_by,
      createdAt: Number(row.created_at) || 0,
      updatedAt: Number(row.updated_at) || 0,
      filterId: typeof parsed.filterId === "string" ? parsed.filterId : "natural",
      stickers: Array.isArray(parsed.stickers) ? parsed.stickers : [],
      frames: Array.isArray(parsed.frames) ? parsed.frames : [],
      names: isPlainObject(parsed.names) ? parsed.names : { you: "Host", her: "Partner" },
      roomLabel: typeof parsed.roomLabel === "string" ? parsed.roomLabel : "Couple Studio",
      dateLabel: typeof parsed.dateLabel === "string" ? parsed.dateLabel : "",
    };
  }

  sanitizePhotoboothImageUrl(val) {
    if (typeof val !== "string" || !val) return "";
    if (val.length > MAX_PHOTOBOOTH_FRAME_CHARS) return "";
    return PHOTOBOOTH_FRAME_DATA_RE.test(val) ? val : "";
  }

  sanitizePhotoboothFrames(rawFrames) {
    const out = [];
    const src = Array.isArray(rawFrames) ? rawFrames : [];
    for (let i = 0; i < 4; i += 1) {
      const f = isPlainObject(src[i]) ? src[i] : {};
      const cell = {
        prompt: sanitizeString(f.prompt, 44),
      };
      const youUrl = this.sanitizePhotoboothImageUrl(f.you);
      const herUrl = this.sanitizePhotoboothImageUrl(f.her);
      const fullUrl = this.sanitizePhotoboothImageUrl(f.full);
      if (youUrl) cell.you = youUrl;
      if (herUrl) cell.her = herUrl;
      if (fullUrl) cell.full = fullUrl;
      out.push(cell);
    }
    return out;
  }

  handlePhotoboothGet(stripId = "") {
    if (stripId) {
      const row = this.ctx.storage.sql
        .exec("SELECT * FROM photobooth_strips WHERE id = ?", stripId)
        .toArray()[0];
      if (!row) {
        return Response.json(
          { ok: false, error: "Strip not found" },
          { status: 404, headers: CORS_NO_STORE_HEADERS }
        );
      }
      return Response.json(
        { ok: true, strip: this.formatPhotoboothRow(row), ...this.getPhotoboothCounts() },
        { status: 200, headers: CORS_NO_STORE_HEADERS }
      );
    }
    const rows = this.ctx.storage.sql
      .exec(
        "SELECT * FROM photobooth_strips ORDER BY updated_at DESC LIMIT ?",
        MAX_PHOTOBOOTH_STRIPS
      )
      .toArray();
    const strips = rows.map((r) => this.formatPhotoboothRow(r)).filter(Boolean);
    return Response.json(
      { ok: true, strips, ...this.getPhotoboothCounts() },
      { status: 200, headers: CORS_NO_STORE_HEADERS }
    );
  }

  async handlePhotoboothSave(request, roomCode) {
    let rawBody = "";
    try {
      rawBody = await request.text();
    } catch {
      return Response.json(
        { ok: false, error: "Could not read body" },
        { status: 400, headers: CORS_NO_STORE_HEADERS }
      );
    }
    if (exceedsUtf8ByteLimit(rawBody, MAX_PHOTOBOOTH_BODY_BYTES)) {
      return Response.json(
        { ok: false, error: "Photo strip payload too large" },
        { status: 413, headers: CORS_NO_STORE_HEADERS }
      );
    }
    let body;
    try {
      body = JSON.parse(rawBody);
    } catch {
      return Response.json(
        { ok: false, error: "Invalid JSON" },
        { status: 400, headers: CORS_NO_STORE_HEADERS }
      );
    }
    if (!isPlainObject(body)) {
      return Response.json(
        { ok: false, error: "Invalid strip payload" },
        { status: 400, headers: CORS_NO_STORE_HEADERS }
      );
    }

    const now = Date.now();
    const rawId = typeof body.id === "string" ? body.id.replace(/[^A-Za-z0-9_-]/g, "").slice(0, 64) : "";
    const stripId = rawId.length >= 4 ? rawId : `pb_${now.toString(36)}_${crypto.randomUUID().slice(0, 8)}`;
    let mode = PHOTOBOOTH_MODES.has(body.mode) ? body.mode : "duo";
    let status = PHOTOBOOTH_STATUSES.has(body.status) ? body.status : "complete";
    const role = body.role === "her" ? "her" : "you";
    const frameStyle = sanitizeString(body.frameStyle, 32) || "cream_vintage";
    const filterId = sanitizeString(body.filterId, 24) || "natural";
    const caption = sanitizeString(body.caption, 60);
    const roomLabel = sanitizeString(body.roomLabel, 32) || "Couple Studio";
    const dateLabel = sanitizeString(body.dateLabel, 24);
    const names = {
      you: sanitizeString(body.names?.you, 20) || "Host",
      her: sanitizeString(body.names?.her, 20) || "Partner",
    };
    const stickers = Array.isArray(body.stickers)
      ? body.stickers.slice(0, 16).map((s) => {
          if (typeof s === "string") return sanitizeString(s, 24);
          if (isPlainObject(s)) {
            return {
              id: sanitizeString(s.id, 24),
              x: Number.isFinite(Number(s.x)) ? Math.max(0, Math.min(1, Number(s.x))) : 0.5,
              y: Number.isFinite(Number(s.y)) ? Math.max(0, Math.min(1, Number(s.y))) : 0.5,
              size: Number.isFinite(Number(s.size)) ? Math.max(0.4, Math.min(2, Number(s.size))) : 1,
            };
          }
          return null;
        }).filter(Boolean)
      : [];
    let frames = this.sanitizePhotoboothFrames(body.frames);

    const existingRow = this.ctx.storage.sql
      .exec("SELECT * FROM photobooth_strips WHERE id = ?", stripId)
      .toArray()[0];

    let createdBy = role;
    let createdAt = now;
    if (existingRow) {
      createdBy = existingRow.created_by || role;
      createdAt = Number(existingRow.created_at) || now;
      if (!PHOTOBOOTH_MODES.has(body.mode) && PHOTOBOOTH_MODES.has(existingRow.mode)) {
        mode = existingRow.mode;
      }
      if (existingRow.status === "waiting_partner") {
        let prevPayload = {};
        try {
          prevPayload = JSON.parse(existingRow.payload_json || "{}");
        } catch {
          prevPayload = {};
        }
        const prevFrames = Array.isArray(prevPayload.frames) ? prevPayload.frames : [];
        frames = frames.map((cell, idx) => {
          const prevCell = isPlainObject(prevFrames[idx]) ? prevFrames[idx] : {};
          const merged = {
            prompt: cell.prompt || sanitizeString(prevCell.prompt, 44),
          };
          const youUrl = cell.you || this.sanitizePhotoboothImageUrl(prevCell.you);
          const herUrl = cell.her || this.sanitizePhotoboothImageUrl(prevCell.her);
          const fullUrl = cell.full || this.sanitizePhotoboothImageUrl(prevCell.full);
          if (youUrl) merged.you = youUrl;
          if (herUrl) merged.her = herUrl;
          if (fullUrl) merged.full = fullUrl;
          return merged;
        });
        const allBothSides = frames.every((c) => (c.you && c.her) || c.full);
        const alternatingComplete =
          mode === "alternating" &&
          Boolean(
            frames[0]?.you &&
            frames[1]?.her &&
            frames[2]?.you &&
            frames[2]?.her &&
            frames[3]?.you &&
            frames[3]?.her
          );
        if (allBothSides || alternatingComplete || status === "complete") {
          status = "complete";
        }
      }
    }

    const payloadJson = JSON.stringify({
      filterId,
      stickers,
      frames,
      names,
      roomLabel,
      dateLabel,
    });
    if (exceedsUtf8ByteLimit(payloadJson, MAX_PHOTOBOOTH_BODY_BYTES)) {
      return Response.json(
        { ok: false, error: "Encoded strip too large" },
        { status: 413, headers: CORS_NO_STORE_HEADERS }
      );
    }

    this.ctx.storage.sql.exec(
      `INSERT INTO photobooth_strips
        (id, mode, status, frame_style, caption, created_by, created_at, updated_at, payload_json)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET
        mode = excluded.mode,
        status = excluded.status,
        frame_style = excluded.frame_style,
        caption = excluded.caption,
        updated_at = excluded.updated_at,
        payload_json = excluded.payload_json`,
      stripId,
      mode,
      status,
      frameStyle,
      caption,
      createdBy,
      createdAt,
      now,
      payloadJson
    );

    const oldIds = this.ctx.storage.sql
      .exec(
        "SELECT id FROM photobooth_strips ORDER BY updated_at DESC LIMIT -1 OFFSET ?",
        MAX_PHOTOBOOTH_STRIPS
      )
      .toArray();
    for (const old of oldIds) {
      this.ctx.storage.sql.exec("DELETE FROM photobooth_strips WHERE id = ?", old.id);
    }

    const counts = this.getPhotoboothCounts();
    const strip = {
      id: stripId,
      mode,
      status,
      frameStyle,
      caption,
      createdBy,
      createdAt,
      updatedAt: now,
      filterId,
      stickers,
      frames,
      names,
      roomLabel,
      dateLabel,
    };

    this.broadcastToAll(
      this.makeEnvelope(
        "photobooth_sync",
        "server",
        role,
        {
          kind: "strip_saved",
          stripId,
          status,
          mode,
          updatedBy: role,
          roomCode,
          pendingCount: counts.pendingCount,
          pendingFrom: counts.pendingFrom,
          totalStrips: counts.totalStrips,
        },
        { ts: now }
      )
    );

    return Response.json(
      { ok: true, strip, ...counts },
      { status: 200, headers: CORS_NO_STORE_HEADERS }
    );
  }

  handlePhotoboothDelete(stripId) {
    const cleanId = String(stripId || "").replace(/[^A-Za-z0-9_-]/g, "").slice(0, 64);
    if (!cleanId) {
      return Response.json(
        { ok: false, error: "Invalid strip ID" },
        { status: 400, headers: CORS_NO_STORE_HEADERS }
      );
    }
    this.ctx.storage.sql.exec("DELETE FROM photobooth_strips WHERE id = ?", cleanId);
    const counts = this.getPhotoboothCounts();
    const now = Date.now();
    this.broadcastToAll(
      this.makeEnvelope(
        "photobooth_sync",
        "server",
        null,
        {
          kind: "strip_deleted",
          stripId: cleanId,
          pendingCount: counts.pendingCount,
          pendingFrom: counts.pendingFrom,
          totalStrips: counts.totalStrips,
        },
        { ts: now }
      )
    );
    return Response.json(
      { ok: true, deletedId: cleanId, ...counts },
      { status: 200, headers: CORS_NO_STORE_HEADERS }
    );
  }

  async webSocketClose(ws, code, reason, wasClean) {
    this.handleDisconnect(ws, code, reason);
  }

  async webSocketError(ws, error) {
    console.error(
      JSON.stringify({
        event: "ws_error",
        roomCode: this.roomCode,
        error: String(error),
      })
    );
    this.handleDisconnect(ws, 1011, "WebSocket error");
  }
}
