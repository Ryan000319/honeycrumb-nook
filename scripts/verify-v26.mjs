#!/usr/bin/env node
// Honeycrumb Nook v26 regression verifier.
// Run with: node scripts/verify-v26.mjs (or agy-node scripts/verify-v26.mjs)

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const JS_DIR = path.join(ROOT, 'js');

const ROOMS = ['bakery', 'living', 'kitchen', 'office', 'garden', 'loft', 'bath'];
const LIGHTINGS = ['day', 'golden', 'dusk', 'night'];
const WEATHERS = ['clear', 'rain'];

const FORBIDDEN_EM = '\u2014';
const FORBIDDEN_EN = '\u2013';
const FORBIDDEN_MDASH = '&' + 'mdash;';
const FORBIDDEN_NDASH = '&' + 'ndash;';
const EMOJI_RE = /[\u{1F300}-\u{1FAFF}\u2600-\u27BF]/gu;

const results = [];
let failures = 0;

function record(name, ok, detail = '') {
  results.push({ name, ok, detail });
  if (!ok) {
    failures += 1;
    console.error(`[FAIL] ${name}${detail ? ': ' + detail : ''}`);
  } else {
    console.log(`[PASS] ${name}${detail ? ': ' + detail : ''}`);
  }
}

function readText(relPath) {
  return fs.readFileSync(path.join(ROOT, relPath), 'utf8');
}

function listJsFiles() {
  return fs
    .readdirSync(JS_DIR)
    .filter((f) => f.endsWith('.js'))
    .sort()
    .map((f) => path.join('js', f));
}

function findLineCol(text, index) {
  let line = 1;
  let col = 1;
  for (let i = 0; i < index; i += 1) {
    if (text.charCodeAt(i) === 10) {
      line += 1;
      col = 1;
    } else {
      col += 1;
    }
  }
  return `${line}:${col}`;
}

function rectsOverlap(a, b) {
  return a.x1 < b.x2 && a.x2 > b.x1 && a.y1 < b.y2 && a.y2 > b.y1;
}

function countCssBraces(css) {
  let opens = 0;
  let closes = 0;
  let inComment = false;
  let quote = null;
  for (let i = 0; i < css.length; i += 1) {
    const ch = css[i];
    const next = css[i + 1];
    if (inComment) {
      if (ch === '*' && next === '/') {
        inComment = false;
        i += 1;
      }
      continue;
    }
    if (quote) {
      if (ch === '\\') {
        i += 1;
      } else if (ch === quote) {
        quote = null;
      }
      continue;
    }
    if (ch === '/' && next === '*') {
      inComment = true;
      i += 1;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      continue;
    }
    if (ch === '{') opens += 1;
    else if (ch === '}') closes += 1;
  }
  return { opens, closes };
}

function checkSyntax(jsFiles) {
  const targets = [...jsFiles, 'sw.js', 'worker.js'];
  const bad = [];
  for (const rel of targets) {
    const full = path.join(ROOT, rel);
    try {
      execFileSync(process.execPath, ['--check', full], { stdio: 'pipe' });
    } catch (err) {
      const msg = String(err.stderr || err.message || 'syntax error').trim().split('\n')[0];
      bad.push(`${rel} (${msg})`);
    }
  }
  record(
    'Syntax check',
    bad.length === 0,
    bad.length === 0 ? `${targets.length} files clean` : bad.join('; ')
  );
}

function checkForbiddenChars(jsFiles) {
  const targets = [
    ...jsFiles,
    'styles.css',
    'index.html',
    'ios-download.html',
    'sw.js',
    'worker.js',
    'AGENTS.md',
    'steamdeck/electron/main.js',
    'steamdeck/electron/preload.js',
    'steamdeck/steam-input-secondhome.vdf',
    'steamdeck/sync-bundle.sh',
    'steamdeck/install-steamdeck.sh',
    'steamdeck/art/icon.svg',
    'steamdeck/art/grid.svg',
    'steamdeck/art/capsule.svg',
    'steamdeck/art/hero.svg',
    'steamdeck/art/logo.svg',
  ];
  const hits = [];
  for (const rel of targets) {
    const text = readText(rel);
    const checks = [
      ['U+2014', text.indexOf(FORBIDDEN_EM)],
      ['U+2013', text.indexOf(FORBIDDEN_EN)],
      ['mdash entity', text.indexOf(FORBIDDEN_MDASH)],
      ['ndash entity', text.indexOf(FORBIDDEN_NDASH)],
    ];
    for (const [label, idx] of checks) {
      if (idx !== -1) {
        hits.push(`${rel}@${findLineCol(text, idx)} (${label})`);
      }
    }
    EMOJI_RE.lastIndex = 0;
    const emojiMatch = EMOJI_RE.exec(text);
    if (emojiMatch) {
      const cp = emojiMatch[0].codePointAt(0).toString(16).toUpperCase();
      hits.push(`${rel}@${findLineCol(text, emojiMatch.index)} (emoji U+${cp})`);
    }
  }
  record(
    'Forbidden char scan',
    hits.length === 0,
    hits.length === 0 ? `${targets.length} files clean` : hits.slice(0, 12).join('; ') + (hits.length > 12 ? ` (+${hits.length - 12} more)` : '')
  );
}

function checkGpuAndCss(jsFiles) {
  const roomArtFiles = jsFiles.filter((rel) => {
    const base = path.basename(rel);
    return (base.startsWith('art-room') && base.endsWith('.js')) || base === 'art-house-rooms.js';
  });
  const gpuHits = [];
  for (const rel of roomArtFiles) {
    const text = readText(rel);
    const patterns = [
      ['<mask', /<mask\b/i],
      ['<filter', /<filter\b/i],
      ['mix-blend-mode', /mix-blend-mode/i],
    ];
    for (const [label, re] of patterns) {
      const m = re.exec(text);
      if (m) {
        gpuHits.push(`${rel}@${findLineCol(text, m.index)} (${label})`);
      }
    }
  }
  record(
    'GPU/Zero-Mask room art scan',
    gpuHits.length === 0,
    gpuHits.length === 0 ? `${roomArtFiles.length} art files clean` : gpuHits.join('; ')
  );

  const css = readText('styles.css');
  const blurRe = /backdrop-filter\s*:\s*[^;]*blur/gi;
  const blurHits = [];
  let bm;
  while ((bm = blurRe.exec(css)) !== null) {
    blurHits.push(`styles.css@${findLineCol(css, bm.index)}`);
  }
  record(
    'CSS no backdrop-filter blur',
    blurHits.length === 0,
    blurHits.length === 0 ? '0 hits' : blurHits.slice(0, 10).join('; ')
  );

  const { opens, closes } = countCssBraces(css);
  record(
    'CSS balanced braces',
    opens === closes,
    `open=${opens} close=${closes}`
  );
}

function extractLivingSpawnsFromCoop() {
  const coopSrc = readText('js/coop.js');
  const blockMatch = /const\s+ROOM_SPAWNS\s*=\s*\{[\s\S]*?\bliving\s*:\s*\{([\s\S]*?)\n\s*\},/.exec(coopSrc);
  if (!blockMatch) return null;
  const livingBlock = blockMatch[1];
  const youM = /\byou\s*:\s*\{\s*x\s*:\s*(-?\d+)\s*,\s*y\s*:\s*(-?\d+)/.exec(livingBlock);
  const herM = /\bher\s*:\s*\{\s*x\s*:\s*(-?\d+)\s*,\s*y\s*:\s*(-?\d+)/.exec(livingBlock);
  if (!youM || !herM) return null;
  return {
    you: { x: Number(youM[1]), y: Number(youM[2]) },
    her: { x: Number(herM[1]), y: Number(herM[2]) },
  };
}

function findHitBox(layout, id) {
  for (const prop of layout?.props || []) {
    for (const hb of prop?.hitBoxes || []) {
      if (hb.id === id) return hb;
    }
  }
  return null;
}

function ensureDomStubs() {
  if (typeof globalThis.localStorage === 'undefined') {
    const store = new Map();
    globalThis.localStorage = {
      getItem: (k) => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => { store.set(k, String(v)); },
      removeItem: (k) => { store.delete(k); },
      clear: () => { store.clear(); },
    };
  }
  if (typeof globalThis.document === 'undefined') {
    const dummyEl = () => ({
      id: '',
      textContent: '',
      innerHTML: '',
      style: {},
      dataset: {},
      setAttribute() {},
      getAttribute() { return null; },
      appendChild() {},
      remove() {},
      classList: { add() {}, remove() {}, toggle() {}, contains() { return false; } },
    });
    globalThis.document = {
      getElementById: () => null,
      querySelector: () => null,
      querySelectorAll: () => [],
      createElement: dummyEl,
      head: { appendChild() {} },
      body: { appendChild() {}, dataset: {} },
    };
  }
}

async function importMod(rel) {
  return import(pathToFileURL(path.join(ROOT, rel)).href);
}

async function checkStateInvariants(stateMod) {
  const {
    LIGHTING_CYCLE,
    resolveAutoLighting,
    createDefaultState,
    extractSyncSnapshot,
    applySyncSnapshot,
    computeHouseCozyLevel,
  } = stateMod;

  record(
    'state LIGHTING_CYCLE includes night',
    Array.isArray(LIGHTING_CYCLE) && LIGHTING_CYCLE.includes('night'),
    JSON.stringify(LIGHTING_CYCLE)
  );

  const hourCases = [
    [10, 'day'],
    [17, 'golden'],
    [19, 'dusk'],
    [22, 'night'],
    [2, 'night'],
  ];
  const hourErrors = [];
  for (const [hour, expected] of hourCases) {
    const d = new Date(2027, 0, 1, hour, 0, 0);
    const actual = resolveAutoLighting(d);
    if (actual !== expected) {
      hourErrors.push(`${hour}->${actual} (expected ${expected})`);
    }
  }
  record(
    'state resolveAutoLighting hour map',
    hourErrors.length === 0,
    hourErrors.length === 0 ? hourCases.map(([h, e]) => `${h}->${e}`).join(', ') : hourErrors.join('; ')
  );

  const source = createDefaultState();
  source.activeRoomId = 'loft';
  source.autoLighting = false;
  source.roomDim = true;
  source.roomFx = {
    ...(source.roomFx || {}),
    bakery: { ...(source.roomFx?.bakery || {}), windowOpen: true, lampOn: false },
    living: { ...(source.roomFx?.living || {}), floorLampOn: false, vinylCrateFlip: true },
  };
  source.livingHome = {
    ...(source.livingHome || {}),
    weather: {
      ...(source.livingHome?.weather || {}),
      mode: 'manual',
      manual: 'rain',
      cities: { you: 'Toronto', her: 'Vancouver' },
    },
    loft: {
      ...(source.livingHome?.loft || {}),
      bedMadeDate: '2027-01-01',
      sleeping: { you: true, her: false },
    },
    pets: {
      ...(source.livingHome?.pets || {}),
      bowlFood: 88,
      bowlWater: 77,
      bowlUpdatedAt: 1700000000000,
    },
  };

  const snap = extractSyncSnapshot(source);
  const omitsActiveRoom = !Object.prototype.hasOwnProperty.call(snap, 'activeRoomId');

  const target = createDefaultState();
  target.activeRoomId = 'garden';
  applySyncSnapshot(target, snap);

  const preservesLocalRoom = target.activeRoomId === 'garden';
  record(
    'state sync omits & preserves activeRoomId',
    omitsActiveRoom && preservesLocalRoom,
    `omits=${omitsActiveRoom} localRoomAfter=${target.activeRoomId}`
  );

  const roundTripIssues = [];
  if (target.autoLighting !== false) roundTripIssues.push(`autoLighting=${target.autoLighting}`);
  if (target.roomDim !== true) roundTripIssues.push(`roomDim=${target.roomDim}`);
  if (target.roomFx?.bakery?.windowOpen !== true) roundTripIssues.push(`roomFx.bakery.windowOpen=${target.roomFx?.bakery?.windowOpen}`);
  if (target.roomFx?.living?.floorLampOn !== false) roundTripIssues.push(`roomFx.living.floorLampOn=${target.roomFx?.living?.floorLampOn}`);
  if (target.livingHome?.weather?.manual !== 'rain') roundTripIssues.push(`livingHome.weather.manual=${target.livingHome?.weather?.manual}`);
  if (target.livingHome?.weather?.cities?.you !== 'Toronto') roundTripIssues.push(`livingHome.weather.cities.you=${target.livingHome?.weather?.cities?.you}`);
  if (target.livingHome?.loft?.bedMadeDate !== '2027-01-01') roundTripIssues.push(`livingHome.loft.bedMadeDate=${target.livingHome?.loft?.bedMadeDate}`);
  if (target.livingHome?.loft?.sleeping?.you !== true) roundTripIssues.push(`livingHome.loft.sleeping.you=${target.livingHome?.loft?.sleeping?.you}`);
  if (target.livingHome?.pets?.bowlFood !== 88) roundTripIssues.push(`livingHome.pets.bowlFood=${target.livingHome?.pets?.bowlFood}`);
  if (target.livingHome?.pets?.bowlWater !== 77) roundTripIssues.push(`livingHome.pets.bowlWater=${target.livingHome?.pets?.bowlWater}`);
  record(
    'state sync round-trips roomFx/roomDim/autoLighting/livingHome',
    roundTripIssues.length === 0,
    roundTripIssues.length === 0 ? 'all fields preserved' : roundTripIssues.join('; ')
  );

  const cozy = computeHouseCozyLevel(target);
  const cozyValid =
    cozy &&
    typeof cozy.level === 'number' &&
    Number.isFinite(cozy.level) &&
    typeof cozy.title === 'string' &&
    cozy.title.length > 0 &&
    typeof cozy.xp === 'number' &&
    Number.isFinite(cozy.xp) &&
    typeof cozy.nextXp === 'number' &&
    Number.isFinite(cozy.nextXp) &&
    typeof cozy.pct === 'number' &&
    Number.isFinite(cozy.pct) &&
    cozy.pct >= 0 &&
    cozy.pct <= 100;
  record(
    'state computeHouseCozyLevel shape',
    Boolean(cozyValid),
    JSON.stringify(cozy)
  );
}

function checkCatalogAndArcadeInvariants(coupleMod, catalogMod) {
  const { ALL_MINIGAME_IDS } = coupleMod;
  const { STAR_MILESTONES, COOP_LIVE_GAME_IDS } = catalogMod;

  const requiredIds = ['cozyWordle', 'wordLinks', 'honeyHive', 'codeBrew'];
  const missingIds = requiredIds.filter((id) => !ALL_MINIGAME_IDS.includes(id));
  record(
    'couple-qol ALL_MINIGAME_IDS === 27 + required IDs',
    Array.isArray(ALL_MINIGAME_IDS) && ALL_MINIGAME_IDS.length === 27 && missingIds.length === 0,
    `length=${ALL_MINIGAME_IDS?.length} missing=${missingIds.length ? missingIds.join(',') : 'none'}`
  );

  const maxStars = Array.isArray(STAR_MILESTONES)
    ? Math.max(...STAR_MILESTONES.map((m) => Number(m?.stars || 0)))
    : 0;
  record(
    'catalog STAR_MILESTONES max reaches 81',
    maxStars >= 81,
    `max=${maxStars} count=${STAR_MILESTONES?.length}`
  );

  record(
    'catalog COOP_LIVE_GAME_IDS === 27',
    Array.isArray(COOP_LIVE_GAME_IDS) && COOP_LIVE_GAME_IDS.length === 27,
    `length=${COOP_LIVE_GAME_IDS?.length}`
  );
}

function checkRoomLayoutAndCoopInvariants(roomLayoutMod) {
  const { ROOM_LAYOUTS, validateRoomLayouts } = roomLayoutMod;
  const validation = validateRoomLayouts();
  record(
    'room-layout validateRoomLayouts()',
    Boolean(validation && validation.ok === true && Array.isArray(validation.issues) && validation.issues.length === 0),
    validation?.ok ? 'ok: true, issues: []' : JSON.stringify(validation?.issues)
  );

  const missingWideBounds = ROOMS.filter((r) => {
    const b = ROOM_LAYOUTS?.[r]?.wideWalkBounds;
    return !b || typeof b.minX !== 'number' || typeof b.maxX !== 'number' || typeof b.minY !== 'number' || typeof b.maxY !== 'number';
  });
  const livingLayout = ROOM_LAYOUTS?.living;
  const sofaBack = (livingLayout?.props || []).find((p) => p.id === 'living_sofa_back');
  const sofaSeat = livingLayout?.seats?.seat_living_sofa;
  const sofaDepthOk =
    Number.isFinite(sofaBack?.depthY) &&
    Number.isFinite(sofaSeat?.depthY) &&
    sofaBack.depthY > sofaSeat.depthY;

  record(
    'room-layout wideWalkBounds & sofa depth z-order',
    missingWideBounds.length === 0 && sofaDepthOk,
    `missingWideBounds=${missingWideBounds.length ? missingWideBounds.join(',') : 'none'} sofaBack=${sofaBack?.depthY} seat=${sofaSeat?.depthY}`
  );

  const livingSpawns = extractLivingSpawnsFromCoop();
  const popcornHb = findHitBox(livingLayout, 'living_popcorn');
  const wordleHb = findHitBox(livingLayout, 'living_wordle');

  const boxFromHb = (hb) => ({ x1: hb.x, x2: hb.x + hb.w, y1: hb.y, y2: hb.y + hb.h });
  const boxFromSpawn = (pt) => ({ x1: pt.x - 20, x2: pt.x + 20, y1: pt.y - 70, y2: pt.y + 2 });

  const spawnErrors = [];
  if (!livingSpawns) {
    spawnErrors.push('could not locate ROOM_SPAWNS.living in js/coop.js');
  } else {
    if (livingSpawns.you.x !== 168 || livingSpawns.you.y !== 426) {
      spawnErrors.push(`you spawn changed to (${livingSpawns.you.x},${livingSpawns.you.y})`);
    }
    if (livingSpawns.her.x !== 232 || livingSpawns.her.y !== 426) {
      spawnErrors.push(`her spawn changed to (${livingSpawns.her.x},${livingSpawns.her.y})`);
    }
  }
  if (!popcornHb || !wordleHb) {
    spawnErrors.push(`missing hitboxes popcorn=${Boolean(popcornHb)} wordle=${Boolean(wordleHb)}`);
  } else if (livingSpawns) {
    const pBox = boxFromHb(popcornHb);
    const wBox = boxFromHb(wordleHb);
    for (const role of ['you', 'her']) {
      const sBox = boxFromSpawn(livingSpawns[role]);
      if (rectsOverlap(sBox, pBox)) {
        spawnErrors.push(`${role} spawn overlaps living_popcorn`);
      }
      if (rectsOverlap(sBox, wBox)) {
        spawnErrors.push(`${role} spawn overlaps living_wordle`);
      }
    }
  }

  record(
    'coop living spawn hitboxes clear popcorn & wordle',
    spawnErrors.length === 0,
    spawnErrors.length === 0
      ? `you=(${livingSpawns.you.x},${livingSpawns.you.y}) her=(${livingSpawns.her.x},${livingSpawns.her.y}) popcorn=(${popcornHb.x}..${popcornHb.x + popcornHb.w},${popcornHb.y}..${popcornHb.y + popcornHb.h}) wordle=(${wordleHb.x}..${wordleHb.x + wordleHb.w},${wordleHb.y}..${wordleHb.y + wordleHb.h})`
      : spawnErrors.join('; ')
  );
}

function checkRenderMatrix(stateMod, artRoomMod) {
  const { createDefaultState } = stateMod;
  const { renderRoomDiorama } = artRoomMod;

  let combos = 0;
  const issues = [];

  for (const roomId of ROOMS) {
    for (const lighting of LIGHTINGS) {
      for (const weather of WEATHERS) {
        combos += 1;
        const label = `${roomId}/${lighting}/${weather}`;
        const st = createDefaultState();
        st.activeRoomId = roomId;
        st.lighting = lighting;
        st.autoLighting = false;
        st.livingHome = {
          ...(st.livingHome || {}),
          weather: { ...(st.livingHome?.weather || {}), mode: 'manual', manual: weather },
        };

        let svg = '';
        try {
          svg = renderRoomDiorama(st, '<g class="test-avatar"></g>', '<g class="test-pet"></g>');
        } catch (err) {
          issues.push(`${label}: threw ${err?.message || err}`);
          continue;
        }

        if (typeof svg !== 'string' || !svg.includes('<svg')) {
          issues.push(`${label}: invalid SVG output`);
          continue;
        }
        if (/<mask\b/i.test(svg)) issues.push(`${label}: contains <mask`);
        if (/<filter\b/i.test(svg)) issues.push(`${label}: contains <filter`);
        if (/\bNaN\b/.test(svg)) issues.push(`${label}: contains NaN`);
        if (/\bundefined\b/.test(svg)) issues.push(`${label}: contains undefined`);

        const idCounts = new Map();
        const idRe = /(?<![-\w])id="([^"]+)"/g;
        let idm;
        while ((idm = idRe.exec(svg)) !== null) {
          idCounts.set(idm[1], (idCounts.get(idm[1]) || 0) + 1);
        }
        const dups = [...idCounts.entries()].filter(([, c]) => c > 1).map(([id, c]) => `${id}x${c}`);
        if (dups.length > 0) {
          issues.push(`${label}: duplicate SVG ids [${dups.slice(0, 5).join(', ')}]`);
        }

        if (!new RegExp(`data-weather="${weather}"`).test(svg)) {
          issues.push(`${label}: missing data-weather="${weather}"`);
        }

        const furnIdx = svg.indexOf('id="room-furniture-stage"');
        const depthIdx = svg.indexOf('id="room-depth-stage"');
        if (furnIdx === -1 || depthIdx === -1 || furnIdx >= depthIdx) {
          issues.push(`${label}: bad stage order furniture=${furnIdx} depth=${depthIdx}`);
        }

        if (roomId === 'office') {
          const pbHits = (svg.match(/data-action="open-photo-booth"/g) || []).length;
          if (pbHits < 1) {
            issues.push(`${label}: expected office_photo_booth open-photo-booth hitbox, got ${pbHits}`);
          }
        }

        if (roomId === 'bakery') {
          const oldPbHits = (svg.match(/bakery_photo_booth/g) || []).length;
          if (oldPbHits !== 0) {
            issues.push(`${label}: expected 0 occurrences of bakery_photo_booth, got ${oldPbHits}`);
          }
          if (/fg-prop-bakery-chess[^>]*>\s*<g[^>]*translate\(104,\s*22\)/.test(svg)) {
            issues.push(`${label}: fg-prop-bakery-chess still has translate(104, 22)`);
          }
        }

        if (roomId === 'living') {
          const popcornHits = (svg.match(/data-prop-id="living_popcorn"/g) || []).length;
          const wordleHits = (svg.match(/data-prop-id="living_wordle"/g) || []).length;
          if (popcornHits !== 1 || wordleHits !== 1) {
            issues.push(`${label}: expected 1x living_popcorn & 1x living_wordle, got popcorn=${popcornHits} wordle=${wordleHits}`);
          }
        }
      }
    }
  }

  record(
    '56-render diorama matrix',
    issues.length === 0,
    issues.length === 0
      ? `${combos} renders clean (7 rooms x 4 lightings x 2 weathers)`
      : issues.slice(0, 12).join('; ') + (issues.length > 12 ? ` (+${issues.length - 12} more)` : '')
  );
}

async function main() {
  const jsFiles = listJsFiles();
  checkSyntax(jsFiles);
  checkForbiddenChars(jsFiles);
  checkGpuAndCss(jsFiles);

  ensureDomStubs();
  const [stateMod, coupleMod, catalogMod, roomLayoutMod, artRoomMod] = await Promise.all([
    importMod('js/state.js'),
    importMod('js/couple-qol.js'),
    importMod('js/catalog.js'),
    importMod('js/room-layout.js'),
    importMod('js/art-room.js'),
  ]);

  await checkStateInvariants(stateMod);
  checkCatalogAndArcadeInvariants(coupleMod, catalogMod);
  checkRoomLayoutAndCoopInvariants(roomLayoutMod);
  checkRenderMatrix(stateMod, artRoomMod);

  const passed = results.filter((r) => r.ok).length;
  console.log(`\nSummary: ${passed}/${results.length} checks passed, ${failures} failed.`);
  if (failures > 0) {
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error('[FATAL] verify-v26 failed:', err);
  process.exitCode = 1;
});
