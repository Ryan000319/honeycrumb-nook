import { DurableObject } from "cloudflare:workers";

const PROTOCOL_VERSION = 1;
const ROOM_WS_ROUTE_RE = /^\/api\/room\/([A-Za-z0-9]{4,8})\/ws$/;
const ROOM_STATE_ROUTE_RE = /^\/api\/room\/([A-Za-z0-9]{4,8})\/state$/;
const ROOM_IOS_REG_ROUTE_RE = /^\/api\/room\/([A-Za-z0-9]{4,8})\/ios\/(register|unregister)$/;
const ROOM_NUDGE_ROUTE_RE = /^\/api\/room\/([A-Za-z0-9]{4,8})\/nudge$/;
const ROOM_WS_PREFIX_RE = /^\/api\/room\/[^/]+\/(?:ws|state)$/;
const HEX_TOKEN_RE = /^[0-9a-fA-F]{32,256}$/;
const MAX_CHAT_HISTORY = 40;
const MAX_MESSAGE_BYTES = 262144;
const MAX_STATE_BYTES = 204800;
const MAX_IOS_DEVICES_PER_ROOM = 6;
const DOUBLE_PET_WINDOW_MS = 3500;
const DOUBLE_PET_COOLDOWN_MS = 2000;

let cachedApnsJwt = { token: "", issuedAt: 0, keyId: "" };

function base64UrlEncode(input) {
  const bytes = input instanceof Uint8Array ? input : new TextEncoder().encode(String(input));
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

  const nowSec = Math.floor(Date.now() / 1000);
  if (
    cachedApnsJwt.token &&
    cachedApnsJwt.keyId === keyId &&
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
      new TextEncoder().encode(signingInput)
    )
  );
  const jwt = `${signingInput}.${base64UrlEncode(sig)}`;
  cachedApnsJwt = { token: jwt, issuedAt: nowSec, keyId };
  return jwt;
}

const CORS_NO_STORE_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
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
    const encoded = JSON.stringify(value);
    if (encoded.length <= 512) {
      return JSON.parse(encoded);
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
    if (!ENVELOPE_META_KEYS.has(key)) {
      data[key] = val;
    }
  }
  if (isPlainObject(msg.payload)) {
    Object.assign(data, msg.payload);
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

function mergeScrapbook(existingList, incomingList) {
  const seen = new Set();
  const merged = [];

  for (const list of [incomingList, existingList]) {
    if (!Array.isArray(list)) {
      continue;
    }
    for (const item of list) {
      if (!isPlainObject(item)) {
        continue;
      }
      const key = typeof item.id === "string" && item.id ? item.id : null;
      if (key) {
        if (seen.has(key)) {
          continue;
        }
        seen.add(key);
      }
      merged.push(item);
      if (merged.length >= 40) {
        return merged;
      }
    }
  }
  return merged;
}

function mergeRoomState(existing, incoming, options = {}) {
  const replace = Boolean(options.replace);
  const cleanIncoming = { ...incoming };
  delete cleanIncoming.ui;
  delete cleanIncoming.rev;
  delete cleanIncoming.updatedAt;
  delete cleanIncoming.updatedBy;

  if (replace || !isPlainObject(existing)) {
    const fresh = { ...cleanIncoming };
    delete fresh.ui;
    return fresh;
  }

  const merged = { ...existing, ...cleanIncoming };
  delete merged.ui;

  if (isPlainObject(existing.spots) || isPlainObject(cleanIncoming.spots)) {
    const nextSpots = isPlainObject(existing.spots) ? { ...existing.spots } : {};
    if (isPlainObject(cleanIncoming.spots)) {
      for (const [spotId, spotVal] of Object.entries(cleanIncoming.spots)) {
        if (!isPlainObject(spotVal)) {
          continue;
        }
        const prevSpot = isPlainObject(nextSpots[spotId]) ? nextSpots[spotId] : {};
        const prevUnlocked = Number.isInteger(prevSpot.unlockedTier) ? prevSpot.unlockedTier : 0;
        const incomingUnlocked = Number.isInteger(spotVal.unlockedTier)
          ? spotVal.unlockedTier
          : prevUnlocked;
        const unlockedTier = Math.max(prevUnlocked, incomingUnlocked);
        const activeTier = Number.isInteger(spotVal.activeTier)
          ? Math.max(0, Math.min(unlockedTier, spotVal.activeTier))
          : (Number.isInteger(prevSpot.activeTier) ? prevSpot.activeTier : unlockedTier);
        nextSpots[spotId] = {
          ...prevSpot,
          ...spotVal,
          unlockedTier,
          activeTier,
          tier: activeTier,
        };
      }
    }
    merged.spots = nextSpots;
  }

  if (isPlainObject(existing.roomStyles) || isPlainObject(cleanIncoming.roomStyles)) {
    const nextRoomStyles = isPlainObject(existing.roomStyles) ? { ...existing.roomStyles } : {};
    if (isPlainObject(cleanIncoming.roomStyles)) {
      for (const [roomId, styleVal] of Object.entries(cleanIncoming.roomStyles)) {
        if (!isPlainObject(styleVal)) {
          continue;
        }
        const prevStyle = isPlainObject(nextRoomStyles[roomId]) ? nextRoomStyles[roomId] : {};
        nextRoomStyles[roomId] = { ...prevStyle, ...styleVal };
      }
    }
    merged.roomStyles = nextRoomStyles;
  }

  if (isPlainObject(existing.avatars) || isPlainObject(cleanIncoming.avatars)) {
    const nextAvatars = isPlainObject(existing.avatars) ? { ...existing.avatars } : {};
    if (isPlainObject(cleanIncoming.avatars)) {
      for (const who of ["you", "her"]) {
        if (isPlainObject(cleanIncoming.avatars[who])) {
          const prevLook = isPlainObject(nextAvatars[who]) ? nextAvatars[who] : {};
          nextAvatars[who] = { ...prevLook, ...cleanIncoming.avatars[who] };
        }
      }
      for (const [key, val] of Object.entries(cleanIncoming.avatars)) {
        if (key !== "you" && key !== "her") {
          nextAvatars[key] = val;
        }
      }
    }
    merged.avatars = nextAvatars;
  }

  if (isPlainObject(existing.dreamJar) || isPlainObject(cleanIncoming.dreamJar)) {
    const prevJar = isPlainObject(existing.dreamJar) ? existing.dreamJar : {};
    const nextJar = isPlainObject(cleanIncoming.dreamJar) ? cleanIncoming.dreamJar : {};
    const mergedJar = { ...prevJar, ...nextJar };
    if (isPlainObject(prevJar.materialsAdded) || isPlainObject(nextJar.materialsAdded)) {
      mergedJar.materialsAdded = {
        ...(isPlainObject(prevJar.materialsAdded) ? prevJar.materialsAdded : {}),
        ...(isPlainObject(nextJar.materialsAdded) ? nextJar.materialsAdded : {}),
      };
    }
    merged.dreamJar = mergedJar;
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
    if (Array.isArray(existing[key]) && Array.isArray(cleanIncoming[key])) {
      const combined = new Set();
      for (const id of existing[key]) {
        if (typeof id === "string") {
          combined.add(id);
        }
      }
      for (const id of cleanIncoming[key]) {
        if (typeof id === "string") {
          combined.add(id);
        }
      }
      merged[key] = Array.from(combined);
    }
  }

  if (Array.isArray(existing.scrapbook) && Array.isArray(cleanIncoming.scrapbook)) {
    merged.scrapbook = mergeScrapbook(existing.scrapbook, cleanIncoming.scrapbook);
  }

  if (isPlainObject(existing.moods) || isPlainObject(cleanIncoming.moods)) {
    const nextMoods = isPlainObject(existing.moods) ? { ...existing.moods } : {};
    if (isPlainObject(cleanIncoming.moods)) {
      for (const who of ["you", "her"]) {
        if (isPlainObject(cleanIncoming.moods[who])) {
          const prevMood = isPlainObject(nextMoods[who]) ? nextMoods[who] : {};
          const prevTs = Number.isFinite(prevMood.updatedAt) ? prevMood.updatedAt : 0;
          const nextTs = Number.isFinite(cleanIncoming.moods[who].updatedAt) ? cleanIncoming.moods[who].updatedAt : 0;
          nextMoods[who] = nextTs >= prevTs ? { ...prevMood, ...cleanIncoming.moods[who] } : prevMood;
        }
      }
    }
    merged.moods = nextMoods;
  }

  if (isPlainObject(existing.roleNames) || isPlainObject(cleanIncoming.roleNames)) {
    merged.roleNames = {
      ...(isPlainObject(existing.roleNames) ? existing.roleNames : {}),
      ...(isPlainObject(cleanIncoming.roleNames) ? cleanIncoming.roleNames : {}),
    };
  }

  if (isPlainObject(existing.travel) || isPlainObject(cleanIncoming.travel)) {
    const prevT = isPlainObject(existing.travel) ? existing.travel : {};
    const nextT = isPlainObject(cleanIncoming.travel) ? cleanIncoming.travel : {};
    const numSafe = (v) => (Number.isFinite(Number(v)) ? Math.max(0, Number(v)) : 0);
    const stamps = new Set([
      ...(Array.isArray(prevT.stamps) ? prevT.stamps.filter((s) => typeof s === "string") : []),
      ...(Array.isArray(nextT.stamps) ? nextT.stamps.filter((s) => typeof s === "string") : []),
    ]);
    const claimedBucket = new Set([
      ...(Array.isArray(prevT.claimedBucket) ? prevT.claimedBucket.filter((s) => typeof s === "string") : []),
      ...(Array.isArray(nextT.claimedBucket) ? nextT.claimedBucket.filter((s) => typeof s === "string") : []),
    ]);
    const claimedCitySets = new Set([
      ...(Array.isArray(prevT.claimedCitySets) ? prevT.claimedCitySets.filter((s) => typeof s === "string") : []),
      ...(Array.isArray(nextT.claimedCitySets) ? nextT.claimedCitySets.filter((s) => typeof s === "string") : []),
    ]);
    const visits = { ...(isPlainObject(prevT.visits) ? prevT.visits : {}) };
    if (isPlainObject(nextT.visits)) {
      for (const [k, v] of Object.entries(nextT.visits)) {
        if (typeof v === "number" && Number.isFinite(v)) {
          visits[k] = Math.max(numSafe(visits[k]), Math.floor(v));
        }
      }
    }
    const prevUpd = numSafe(prevT.updatedAt);
    const nextUpd = numSafe(nextT.updatedAt);
    const prevExp = numSafe(prevT.expiresAt);
    const nextExp = numSafe(nextT.expiresAt);
    const useIncomingTrip = nextUpd > prevUpd || (nextUpd === prevUpd && nextExp >= prevExp);
    const tripWinner = useIncomingTrip ? nextT : prevT;
    merged.travel = {
      ...prevT,
      ...nextT,
      activeDestId: tripWinner.activeDestId ?? null,
      startedAt: tripWinner.startedAt ?? null,
      expiresAt: tripWinner.expiresAt ?? null,
      startedBy: tripWinner.startedBy ?? null,
      updatedAt: Math.max(prevUpd, nextUpd),
      stamps: Array.from(stamps),
      claimedBucket: Array.from(claimedBucket),
      claimedCitySets: Array.from(claimedCitySets),
      visits,
      photoCount: Math.max(numSafe(prevT.photoCount), numSafe(nextT.photoCount)),
      tripCount: Math.max(numSafe(prevT.tripCount), numSafe(nextT.tripCount)),
    };
  }

  if (isPlainObject(existing.coupleRank) || isPlainObject(cleanIncoming.coupleRank)) {
    const prevR = isPlainObject(existing.coupleRank) ? existing.coupleRank : {};
    const nextR = isPlainObject(cleanIncoming.coupleRank) ? cleanIncoming.coupleRank : {};
    const safeLevelList = (arr) =>
      Array.isArray(arr)
        ? arr.filter((n) => typeof n === "number" && Number.isFinite(n) && n > 0).map((n) => Math.floor(n))
        : [];
    const claimedLevels = Array.from(new Set([
      ...safeLevelList(prevR.claimedLevels),
      ...safeLevelList(nextR.claimedLevels),
    ]));
    const safeXp = (v) => (typeof v === "number" && Number.isFinite(v) ? Math.max(0, v) : 0);
    merged.coupleRank = {
      ...prevR,
      ...nextR,
      xp: Math.max(safeXp(prevR.xp), safeXp(nextR.xp)),
      claimedLevels,
    };
  }

  if (Array.isArray(cleanIncoming.favoriteGames)) {
    merged.favoriteGames = Array.from(
      new Set(cleanIncoming.favoriteGames.filter((id) => typeof id === "string" && id.trim().length > 0))
    ).slice(0, 12);
  }

  if (isPlainObject(existing.arcadeMeta) || isPlainObject(cleanIncoming.arcadeMeta)) {
    const prevMeta = isPlainObject(existing.arcadeMeta) ? existing.arcadeMeta : {};
    const nextMeta = isPlainObject(cleanIncoming.arcadeMeta) ? cleanIncoming.arcadeMeta : {};
    const mergedStars = { ...(isPlainObject(prevMeta.stars) ? prevMeta.stars : {}) };
    if (isPlainObject(nextMeta.stars)) {
      for (const [k, v] of Object.entries(nextMeta.stars)) {
        if (Number.isFinite(v)) {
          mergedStars[k] = Math.max(mergedStars[k] || 0, Math.min(3, Math.floor(v)));
        }
      }
    }
    const mergedBest = { ...(isPlainObject(prevMeta.bestScores) ? prevMeta.bestScores : {}) };
    if (isPlainObject(nextMeta.bestScores)) {
      for (const [k, v] of Object.entries(nextMeta.bestScores)) {
        if (Number.isFinite(v)) {
          mergedBest[k] = Math.max(mergedBest[k] || 0, Math.floor(v));
        }
      }
    }
    const unionIds = (a, b) => Array.from(new Set([...(Array.isArray(a) ? a : []), ...(Array.isArray(b) ? b : [])]));
    merged.arcadeMeta = {
      ...prevMeta,
      ...nextMeta,
      stars: mergedStars,
      bestScores: mergedBest,
      harmonyPoints: Math.max(
        Number.isFinite(prevMeta.harmonyPoints) ? prevMeta.harmonyPoints : 0,
        Number.isFinite(nextMeta.harmonyPoints) ? nextMeta.harmonyPoints : 0
      ),
      crumbStamps: Math.max(
        Number.isFinite(prevMeta.crumbStamps) ? prevMeta.crumbStamps : 0,
        Number.isFinite(nextMeta.crumbStamps) ? nextMeta.crumbStamps : 0
      ),
      pondLog: unionIds(prevMeta.pondLog, nextMeta.pondLog),
      latteStamps: unionIds(prevMeta.latteStamps, nextMeta.latteStamps),
      claimedStarMilestones: unionIds(prevMeta.claimedStarMilestones, nextMeta.claimedStarMilestones),
    };
  }

  if (isPlainObject(existing.pets) || isPlainObject(cleanIncoming.pets)) {
    const prevPets = isPlainObject(existing.pets) ? existing.pets : {};
    const nextPets = isPlainObject(cleanIncoming.pets) ? cleanIncoming.pets : {};
    const ownedSet = new Set([
      ...(Array.isArray(prevPets.owned) ? prevPets.owned : []),
      ...(Array.isArray(nextPets.owned) ? nextPets.owned : []),
      ...(Array.isArray(merged.ownedPets) ? merged.ownedPets : []),
    ].filter((id) => typeof id === "string" && id));
    const owned = Array.from(ownedSet);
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
      names: {
        ...(isPlainObject(prevPets.names) ? prevPets.names : {}),
        ...(isPlainObject(nextPets.names) ? nextPets.names : {}),
      },
      accessories: {
        ...(isPlainObject(prevPets.accessories) ? prevPets.accessories : {}),
        ...(isPlainObject(nextPets.accessories) ? nextPets.accessories : {}),
      },
    };
    merged.ownedPets = owned;
    merged.activePetId = activeId;
  }

  if (isPlainObject(existing.jukebox) || isPlainObject(cleanIncoming.jukebox)) {
    const prevJb = isPlainObject(existing.jukebox) ? existing.jukebox : {};
    const nextJb = isPlainObject(cleanIncoming.jukebox) ? cleanIncoming.jukebox : {};
    const unlockedTracks = Array.from(new Set([
      ...(Array.isArray(prevJb.unlockedTracks) ? prevJb.unlockedTracks : []),
      ...(Array.isArray(nextJb.unlockedTracks) ? nextJb.unlockedTracks : []),
      ...(Array.isArray(merged.ownedTracks) ? merged.ownedTracks : []),
    ].filter((id) => typeof id === "string" && id)));
    merged.jukebox = {
      ...prevJb,
      ...nextJb,
      unlockedTracks,
    };
    merged.ownedTracks = unlockedTracks;
  }

  if (Number.isFinite(existing.cozyDays) || Number.isFinite(cleanIncoming.cozyDays)) {
    merged.cozyDays = Math.max(
      Number.isFinite(existing.cozyDays) ? Math.floor(existing.cozyDays) : 1,
      Number.isFinite(cleanIncoming.cozyDays) ? Math.floor(cleanIncoming.cozyDays) : 1
    );
  }

  if (Array.isArray(cleanIncoming.vouchers)) {
    const seenV = new Set();
    const nextV = [];
    for (const v of cleanIncoming.vouchers) {
      if (!isPlainObject(v)) continue;
      const vid = typeof v.id === "string" && v.id ? v.id : null;
      if (vid) {
        if (seenV.has(vid)) continue;
        seenV.add(vid);
      }
      nextV.push(v);
      if (nextV.length >= 40) break;
    }
    merged.vouchers = nextV;
  }

  const shallowNestedKeys = [
    "materials",
    "minigames",
    "partnerTrace",
    "pet",
    "petState",
    "petNames",
    "petAccessories",
    "petCare",
    "positions",
    "coop",
    "questionJar",
    "calendar",
    "spinner",
    "spinnerWheel",
  ];
  for (const key of shallowNestedKeys) {
    if (isPlainObject(existing[key]) && isPlainObject(cleanIncoming[key])) {
      merged[key] = { ...existing[key], ...cleanIncoming[key] };
    }
  }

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
          version: "5.4.0",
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
          mode: "do-ws",
          ts: Date.now(),
        },
        {
          status: 200,
          headers: CORS_NO_STORE_HEADERS,
        }
      );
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
    this.cachedRoomState = undefined;
    this.cachedRoomStateStr = "";
    this.roomCode = "";
    this.lastPet = null;
    this.lastPetDoubleAt = 0;

    this.ctx.setWebSocketAutoResponse(
      new WebSocketRequestResponsePair("ping", "pong")
    );

    this.ctx.blockConcurrencyWhile(async () => {
      this.ctx.storage.sql.exec(`
        CREATE TABLE IF NOT EXISTS room_kv (
          k TEXT PRIMARY KEY,
          v TEXT NOT NULL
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
      `);

      const savedRoomCode = this.getKV("room_code");
      if (typeof savedRoomCode === "string" && savedRoomCode) {
        this.roomCode = savedRoomCode;
      }

      const savedLastPet = this.getKV("last_pet");
      if (isPlainObject(savedLastPet)) {
        this.lastPet = savedLastPet;
      }

      const savedLastDoubleAt = this.getKV("last_pet_double_at");
      if (typeof savedLastDoubleAt === "number" && Number.isFinite(savedLastDoubleAt)) {
        this.lastPetDoubleAt = savedLastDoubleAt;
      }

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
      this.cachedRoomState = isPlainObject(parsed) ? parsed : null;
      this.cachedRoomStateStr = this.cachedRoomState ? rows[0].v : "";
      return this.cachedRoomState;
    } catch {
      this.cachedRoomState = null;
      this.cachedRoomStateStr = "";
      return null;
    }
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

  syncSessions() {
    const activeSockets = new Set(this.ctx.getWebSockets());

    for (const ws of Array.from(this.sessions.keys())) {
      if (!activeSockets.has(ws)) {
        this.sessions.delete(ws);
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
        role: session.role,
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
        extra: sanitizeExtra(session.extra),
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
      peers.push(this.serializePeer(sess));
    }
    return peers;
  }

  makeEnvelope(type, senderId, role, data = {}, opts = {}) {
    const ts = typeof opts.ts === "number" && Number.isFinite(opts.ts) ? opts.ts : Date.now();
    const innerPayload = isPlainObject(data) ? { ...data } : {};
    delete innerPayload.payload;
    const topExtras = isPlainObject(opts.topLevel) ? opts.topLevel : {};

    const envelope = {
      ...innerPayload,
      ...topExtras,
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
      this.safeSend(ws, encoded);
    }
  }

  broadcastToAll(envelope) {
    const encoded = JSON.stringify(envelope);
    for (const ws of this.ctx.getWebSockets()) {
      this.safeSend(ws, encoded);
    }
  }

  broadcastPresence(subjectSession, status, excludeWs = null, extraMsgId = "") {
    const now = Date.now();
    const isOnline = status !== "offline";
    for (const ws of this.ctx.getWebSockets()) {
      if (excludeWs && ws === excludeWs) {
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
          onlineCount: this.sessions.size,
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

  isRoleOnline(role) {
    for (const sess of this.sessions.values()) {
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
      const rows = this.ctx.storage.sql
        .exec("SELECT apns_token, live_activity_token, bundle_id, sandbox FROM ios_devices WHERE role = ?", targetRole)
        .toArray();
      if (!rows.length) return;

      const jwt = await buildApnsJwt(this.env);
      if (!jwt) return;

      const roomCode = event.roomCode || this.roomCode || "COZY";
      const nowSec = Math.floor(Date.now() / 1000);

      for (const row of rows) {
        const host = row.sandbox ? "https://api.sandbox.push.apple.com" : "https://api.push.apple.com";
        const bundleId = row.bundle_id || this.env?.APNS_BUNDLE_ID || "com.honeycrumb.secondhome";

        if (event.liveActivityUpdate && row.live_activity_token) {
          const rs = this.getRoomState() || {};
          const activeRoom = rs.activeRoomId || "bakery";
          const roomLabel = activeRoom === "garden" ? "Garden" : activeRoom === "loft" ? "Loft" : "Bakery";
          const jarObj = isPlainObject(rs.dreamJar) ? rs.dreamJar : {};
          const jarCost = Math.max(1, Number(jarObj.coinCost || 60));
          const jarCur = Math.min(jarCost, Math.max(0, Number(jarObj.totalCoins || 0)));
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
          await fetch(`${host}/3/device/${row.live_activity_token}`, {
            method: "POST",
            headers: {
              authorization: `bearer ${jwt}`,
              "apns-topic": `${bundleId}.push-type.liveactivity`,
              "apns-push-type": "liveactivity",
              "apns-priority": "5",
              "content-type": "application/json",
            },
            body: JSON.stringify({
              aps: {
                timestamp: nowSec,
                event: "update",
                "content-state": fullState,
              },
            }),
          }).catch(() => undefined);
        }

        if (event.title && event.body && row.apns_token) {
          await fetch(`${host}/3/device/${row.apns_token}`, {
            method: "POST",
            headers: {
              authorization: `bearer ${jwt}`,
              "apns-topic": bundleId,
              "apns-push-type": "alert",
              "apns-priority": "10",
              "content-type": "application/json",
            },
            body: JSON.stringify({
              aps: {
                alert: { title: event.title, body: event.body },
                sound: "default",
                category: event.kind === "nudge" ? "PARTNER_NUDGE" : "PARTNER_EVENT",
              },
              roomCode,
              action: event.kind || "nudge",
            }),
          }).catch(() => undefined);
        }
      }
    } catch {
      // Never break room execution on optional APNs failures
    }
  }

  async fetch(request) {
    const url = new URL(request.url);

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
          exists: roomState !== null,
          roomState,
          recentChat,
          onlineCount: this.sessions.size,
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
    const explicitParam = url.searchParams.get("explicit");
    const paramRole = sanitizeRole(url.searchParams.get("role"));
    const preferredRoleParam = sanitizeRole(url.searchParams.get("preferredRole"));
    const isExplicit =
      explicitParam === "1" ||
      explicitParam === "true" ||
      (explicitParam === null && Boolean(paramRole) && Boolean(preferredRoleParam));
    const requestedRole = paramRole || preferredRoleParam;
    const displayName = sanitizeString(url.searchParams.get("name"), 24);

    // Replace any existing stale connection for the same clientId before computing open slots
    let previousRole = null;
    for (const [existingWs, existingSession] of Array.from(this.sessions.entries())) {
      if (existingSession.clientId === clientId) {
        previousRole = existingSession.role;
        this.sessions.delete(existingWs);
        try {
          existingWs.close(4000, "Replaced by newer connection");
        } catch {
          // Ignore close error on stale socket
        }
      }
    }

    const assignedRole = this.assignRole(requestedRole, isExplicit, previousRole);
    const now = Date.now();

    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair);

    const session = {
      clientId,
      role: assignedRole,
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

    const roomState = this.getRoomState();
    const recentChat = this.getRecentChat(MAX_CHAT_HISTORY);
    const peers = this.listPeers(server);
    const rev = roomState && Number.isInteger(roomState.rev) ? roomState.rev : 0;

    const snapshot = this.makeEnvelope(
      "snapshot",
      "server",
      assignedRole,
      {
        assignedRole,
        roomState,
        recentChat,
        peers,
        onlineCount: this.sessions.size,
        rev,
      },
      { ts: now, topLevel: { state: roomState } }
    );
    this.safeSendJson(server, snapshot);

    this.broadcastPresence(session, "online", server);

    console.log(
      JSON.stringify({
        event: "ws_connect",
        roomCode,
        clientId,
        assignedRole,
        onlineCount: this.sessions.size,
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

    if (rawMessage.length > MAX_MESSAGE_BYTES) {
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
        role: sanitizeRole(msg.role) || "you",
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

    switch (msg.type) {
      case "ping": {
        this.safeSendJson(
          ws,
          this.makeEnvelope("pong", "server", session.role, { ts: now, clientTs: inboundTs }, { ts: now })
        );
        return;
      }

      case "hello": {
        this.handleHello(ws, session, data, inboundMsgId, now);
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
        this.broadcastToPeers(
          ws,
          this.makeEnvelope(
            "game_sync",
            session.clientId,
            session.role,
            { ...data, role: session.role, clientId: session.clientId },
            { ts: inboundTs, msgId: inboundMsgId }
          )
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
        if (kind === "speaking") {
          safePayload.active = Boolean(data.active);
        }
        if (kind === "offer" || kind === "answer") {
          if (isPlainObject(data.sdp) && typeof data.sdp.sdp === "string" && data.sdp.sdp.length <= 24000) {
            safePayload.sdp = {
              type: kind,
              sdp: data.sdp.sdp,
            };
          } else {
            return;
          }
        }
        if (kind === "ice") {
          if (isPlainObject(data.candidate) && JSON.stringify(data.candidate).length <= 2000) {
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

      case "nudge":
      case "face_react":
      case "mood_update":
      case "spinner_spin":
      case "room_interact": {
        this.broadcastToPeers(
          ws,
          this.makeEnvelope(
            msg.type,
            session.clientId,
            session.role,
            { ...data, role: session.role, clientId: session.clientId },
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

  handleHello(ws, session, data, inboundMsgId, now) {
    let presenceChanged = false;

    const nextName = sanitizeString(data.name ?? data.displayName, 24);
    if (nextName && nextName !== session.name) {
      session.name = nextName;
      presenceChanged = true;
    }

    const reqRole = sanitizeRole(data.explicitRole ?? data.role);
    if (
      (data.explicit === true || data.switchRole === true || Boolean(sanitizeRole(data.explicitRole))) &&
      reqRole &&
      reqRole !== session.role
    ) {
      session.role = reqRole;
      presenceChanged = true;
    }

    if (typeof data.status === "string" && data.status.trim()) {
      session.status = sanitizeString(data.status, 24);
    }
    if (isPlainObject(data.extra)) {
      session.extra = sanitizeExtra(data.extra);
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
      const seeded = mergeRoomState(null, seedCandidate, { replace: true });
      seeded.rev = 1;
      seeded.updatedAt = now;
      seeded.updatedBy = session.role;
      const encodedSeed = JSON.stringify(seeded);
      if (encodedSeed.length <= MAX_STATE_BYTES) {
        this.ctx.storage.sql.exec(
          "INSERT INTO room_kv (k, v) VALUES (?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v",
          "room_state",
          encodedSeed
        );
        this.cachedRoomState = seeded;
        this.cachedRoomStateStr = encodedSeed;
      }
    }

    this.broadcastToPeers(
      ws,
      this.makeEnvelope(
        "hello",
        session.clientId,
        session.role,
        {
          ...data,
          clientId: session.clientId,
          role: session.role,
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

    if (presenceChanged) {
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
      session.extra = sanitizeExtra(data.extra);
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
      const existing = this.ctx.storage.sql
        .exec("SELECT seq FROM chat_log WHERE msg_id = ?", msgId)
        .toArray();
      if (existing.length) {
        isDuplicate = true;
        insertedSeq = existing[0].seq;
        return;
      }

      this.ctx.storage.sql.exec(
        "INSERT INTO chat_log (msg_id, who, text, ts) VALUES (?, ?, ?, ?)",
        msgId,
        who,
        text,
        msgTs
      );

      const created = this.ctx.storage.sql
        .exec("SELECT seq FROM chat_log WHERE msg_id = ?", msgId)
        .toArray();
      if (created.length) {
        insertedSeq = created[0].seq;
      }

      this.ctx.storage.sql.exec(
        `DELETE FROM chat_log
         WHERE seq NOT IN (
           SELECT seq FROM chat_log ORDER BY seq DESC LIMIT ?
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

    const prev = this.lastPet || this.getKV("last_pet");
    const lastDoubleAt = this.lastPetDoubleAt || Number(this.getKV("last_pet_double_at") || 0);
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
      this.setKV("last_pet", null);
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

    const nextPet = {
      clientId: session.clientId,
      role: session.role,
      petId: sanitizeString(data.petId, 32) || null,
      action: sanitizeString(data.action ?? data.kind, 24) || "pet",
      ts: now,
    };
    this.lastPet = nextPet;
    this.setKV("last_pet", nextPet);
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
      const direct = { ...data };
      delete direct.baseRev;
      delete direct.reset;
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
    const replace = Boolean(data.reset || data.replace || data.force);
    const merged = mergeRoomState(existing, incoming, { replace });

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
      if (JSON.stringify(compareMerged) === JSON.stringify(comparePrev)) {
        return;
      }
    }

    const prevRev = existing && Number.isInteger(existing.rev) ? existing.rev : 0;
    const nextRev = prevRev + 1;
    merged.rev = nextRev;
    merged.updatedAt = now;
    merged.updatedBy = session.role;

    const serialized = JSON.stringify(merged);
    if (serialized.length > MAX_STATE_BYTES) {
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
        topLevel: { state: merged, patch: merged },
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

    if (!trackedSession) {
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
        onlineCount: this.sessions.size,
      })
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
