// Honeycrumb Nook: Second Home v3 - 6 Brand-New 1-Thumb Canvas Mini-Games
// Strict Rules: ZERO em-dashes, ZERO en-dashes, ZERO raw Unicode emojis anywhere.
// Palette: Warm espresso #4A352A outlines, whipped-cream #FFF9F0 surfaces, gouache pastels.
// Logical canvas: 340 x 400, HiDPI up to 3x, pointer + touch friendly, clean destroy().

import {
  createJuiceState,
  createFeverState,
  addFeverCharge,
  updateFeverState,
  getFeverMultiplier,
  drawFeverRim,
  triggerHitstop,
  consumeHitstop,
  playCozyHaptic,
  createParticlePool,
  spawnPopup,
  drawFloatingPopups,
} from './minigames-juice.js';

const LOGICAL_W = 340;
const LOGICAL_H = 400;
const INK = '#4A352A';
const INK_SOFT = '#6E5041';
const CREAM = '#FFF9F0';
const CREAM_PURE = '#FFFDF7';
const BUTTER = '#F7D560';
const BUTTER_LT = '#FFE899';
const HONEY = '#ECA744';
const HONEY_LT = '#FFD07B';
const TERRACOTTA = '#D97856';
const TERRACOTTA_LT = '#EDA082';
const SAGE = '#7FAF7B';
const SAGE_LT = '#B4DCAD';
const ROSE = '#E8909C';
const ROSE_LT = '#F8C4CC';
const BLUEBERRY = '#6E94C4';
const BLUEBERRY_LT = '#A8C4E8';
const LAVENDER = '#A68EC7';
const LAVENDER_LT = '#D4C3EA';
const FONT_STACK = "'Fredoka', 'Nunito', 'Quicksand', system-ui, sans-serif";

// ============================================================================
// Shared Math, RNG, Canvas & Hand-Inked Gouache Primitives
// ============================================================================

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function easeOutBack(t) {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

function createRng(seed) {
  let s = (Number(seed) || 0) >>> 0;
  if (!s) s = ((Date.now() ^ Math.floor(Math.random() * 0xffffffff)) >>> 0) || 1337;
  return function rng() {
    s |= 0;
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function rRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
  ctx.beginPath();
  if (typeof ctx.roundRect === 'function') {
    ctx.roundRect(x, y, w, h, rr);
  } else {
    ctx.moveTo(x + rr, y);
    ctx.lineTo(x + w - rr, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
    ctx.lineTo(x + w, y + h - rr);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
    ctx.lineTo(x + rr, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
    ctx.lineTo(x, y + rr);
    ctx.quadraticCurveTo(x, y, x + rr, y);
    ctx.closePath();
  }
}

function inkCard(ctx, x, y, w, h, r, fill, opts = {}) {
  const stroke = opts.stroke !== undefined ? opts.stroke : INK;
  const lw = opts.lw !== undefined ? opts.lw : 2.1;
  const shadowColor = opts.shadowColor || 'rgba(74, 53, 42, 0.16)';
  const shadowY = opts.shadowY !== undefined ? opts.shadowY : 3;
  if (shadowY > 0 && shadowColor) {
    rRect(ctx, x, y + shadowY, w, h, r);
    ctx.fillStyle = shadowColor;
    ctx.fill();
  }
  rRect(ctx, x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
  if (lw > 0 && stroke) {
    ctx.lineWidth = lw;
    ctx.strokeStyle = stroke;
    ctx.lineJoin = 'round';
    ctx.stroke();
  }
}

function drawPillButton(ctx, rect, label, opts = {}) {
  const { x, y, w, h } = rect;
  const bg = opts.disabled ? '#E7DDD0' : opts.bg || BUTTER_LT;
  const fg = opts.disabled ? '#9B8A7B' : opts.fg || INK;
  const pressed = Boolean(opts.pressed);
  const pulse = opts.pulse ? 0.5 + 0.5 * Math.sin(opts.pulse) : 0;
  const dy = pressed ? 1.5 : 0;

  ctx.save();
  if (pulse > 0 && !opts.disabled) {
    ctx.save();
    rRect(ctx, x - 3, y - 3 + dy, w + 6, h + 6, (h + 6) / 2);
    ctx.strokeStyle = `rgba(244, 180, 65, ${0.45 + pulse * 0.45})`;
    ctx.lineWidth = 2.6;
    ctx.stroke();
    ctx.restore();
  }
  inkCard(ctx, x, y + dy, w, h, h / 2, bg, {
    lw: opts.lw || 2,
    shadowY: pressed ? 0.5 : 2.5,
    shadowColor: opts.shadowColor || 'rgba(74, 53, 42, 0.22)',
  });
  // Gloss highlight strip
  if (!opts.disabled) {
    ctx.beginPath();
    ctx.roundRect(x + 8, y + 3 + dy, Math.max(8, w - 16), Math.max(4, h * 0.28), h / 4);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.fill();
  }
  ctx.font = `700 ${opts.fontSize || 11.5}px ${FONT_STACK}`;
  ctx.fillStyle = fg;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w / 2, y + h / 2 + 0.6 + dy);
  ctx.restore();
}

function drawWarmBg(ctx, cTop = '#FFF8EE', cMid = '#FBEBD6', cBot = '#F3DEC3', seedOffset = 0) {
  const g = ctx.createLinearGradient(0, 0, 0, LOGICAL_H);
  g.addColorStop(0, cTop);
  g.addColorStop(0.55, cMid);
  g.addColorStop(1, cBot);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

  // Subtle cozy paper grain dots
  ctx.fillStyle = 'rgba(74, 53, 42, 0.04)';
  for (let i = 0; i < 42; i++) {
    const px = ((i * 79 + seedOffset * 17) % 330) + 5;
    const py = ((i * 53 + seedOffset * 29) % 390) + 5;
    const pr = i % 3 === 0 ? 1.8 : 1.1;
    ctx.beginPath();
    ctx.arc(px, py, pr, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawStarPath(ctx, cx, cy, outerR, innerR, pts = 5, rot = -Math.PI / 2) {
  ctx.beginPath();
  for (let i = 0; i < pts * 2; i++) {
    const a = rot + (Math.PI * i) / pts;
    const rad = i % 2 === 0 ? outerR : innerR;
    const x = cx + Math.cos(a) * rad;
    const y = cy + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

function drawHeartPath(ctx, cx, cy, s) {
  ctx.beginPath();
  ctx.moveTo(cx, cy + s * 0.72);
  ctx.bezierCurveTo(cx - s * 1.15, cy + s * 0.05, cx - s * 1.05, cy - s * 0.9, cx, cy - s * 0.3);
  ctx.bezierCurveTo(cx + s * 1.05, cy - s * 0.9, cx + s * 1.15, cy + s * 0.05, cx, cy + s * 0.72);
  ctx.closePath();
}

function pointInRect(px, py, r) {
  return px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h;
}

function drawHeaderBar(ctx, title, rightText, opts = {}) {
  const pillColor = opts.titleBg || CREAM_PURE;
  const fg = opts.fg || INK;
  // Left title pill
  ctx.save();
  inkCard(ctx, 12, 11, opts.titleW || 132, 28, 14, pillColor, {
    lw: 1.9,
    shadowY: 2,
    stroke: opts.stroke || INK,
  });
  ctx.font = `700 12.5px ${FONT_STACK}`;
  ctx.fillStyle = fg;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, 12 + (opts.titleW || 132) / 2, 25.5);

  if (opts.centerText) {
    const cw = opts.centerW || 72;
    const cx = opts.centerX !== undefined ? opts.centerX : 150;
    inkCard(ctx, cx, 11, cw, 28, 14, opts.centerBg || '#FFF1D4', {
      lw: 1.9,
      shadowY: 2,
      stroke: opts.stroke || INK,
    });
    ctx.font = `700 11.5px ${FONT_STACK}`;
    ctx.fillStyle = opts.centerFg || INK;
    ctx.fillText(opts.centerText, cx + cw / 2, 25.5);
  }

  // Right score/counter pill
  const rw = opts.rightW || 88;
  const rx = LOGICAL_W - rw - 12;
  inkCard(ctx, rx, 11, rw, 28, 14, opts.rightBg || BUTTER_LT, {
    lw: 1.9,
    shadowY: 2,
    stroke: opts.stroke || INK,
  });
  ctx.font = `700 12px ${FONT_STACK}`;
  ctx.fillStyle = opts.rightFg || INK;
  ctx.fillText(rightText, rx + rw / 2, 25.5);
  ctx.restore();
}

function drawPartnerCursor(ctx, cursor, partnerName = 'Partner') {
  if (!cursor || cursor.alpha <= 0.02) return;
  ctx.save();
  ctx.globalAlpha = clamp(cursor.alpha, 0, 1);
  ctx.translate(cursor.x, cursor.y);
  drawHeartPath(ctx, 0, 0, 9.5);
  ctx.fillStyle = '#F7A8B6';
  ctx.fill();
  ctx.lineWidth = 1.8;
  ctx.strokeStyle = INK;
  ctx.stroke();

  const label = String(partnerName || 'Partner').slice(0, 10);
  ctx.font = `700 9px ${FONT_STACK}`;
  const tw = Math.max(28, ctx.measureText(label).width + 10);
  rRect(ctx, -tw / 2, 10, tw, 14, 7);
  ctx.fillStyle = CREAM_PURE;
  ctx.fill();
  ctx.lineWidth = 1.3;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.fillStyle = INK;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 0, 17.4);
  ctx.restore();
}

function setupGameCanvas(canvas) {
  const ctx = canvas.getContext('2d');
  const readDpr = () =>
    typeof window !== 'undefined' && typeof window.__shPower?.getCanvasDpr === 'function'
      ? window.__shPower.getCanvasDpr()
      : Math.min(window.devicePixelRatio || 1, 2);
  let dpr = readDpr();
  const prevTouchAction = canvas.style.touchAction;
  const prevUserSelect = canvas.style.userSelect;
  canvas.style.touchAction = 'none';
  canvas.style.userSelect = 'none';
  canvas.style.webkitUserSelect = 'none';
  let resizeRafId = 0;

  function applyResize() {
    dpr = readDpr();
    const targetW = Math.round(LOGICAL_W * dpr);
    const targetH = Math.round(LOGICAL_H * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
  }
  function resize() {
    if (resizeRafId) return;
    resizeRafId = requestAnimationFrame(() => {
      resizeRafId = 0;
      applyResize();
    });
  }
  applyResize();

  function toLogical(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const w = rect.width || LOGICAL_W;
    const h = rect.height || LOGICAL_H;
    return {
      x: ((clientX - rect.left) / w) * LOGICAL_W,
      y: ((clientY - rect.top) / h) * LOGICAL_H,
    };
  }

  return {
    ctx,
    resize,
    toLogical,
    cleanup() {
      if (resizeRafId) {
        cancelAnimationFrame(resizeRafId);
        resizeRafId = 0;
      }
      canvas.style.touchAction = prevTouchAction;
      canvas.style.userSelect = prevUserSelect;
      try {
        canvas.width = 0;
        canvas.height = 0;
      } catch {
        // Ignore teardown errors
      }
    },
  };
}

function createHostBridge(gameId, callbacks = {}, coopOpts = {}) {
  const cb = callbacks || {};
  const coop = coopOpts && Object.keys(coopOpts).length > 0 ? coopOpts : cb.coop || {};
  const enabled = Boolean(coop.enabled);
  const partnerName = coop.partnerName || 'Partner';
  const sendFn =
    typeof coop.sendPacket === 'function'
      ? coop.sendPacket
      : typeof cb.onCoopPacket === 'function'
        ? cb.onCoopPacket
        : null;
  let lastCursorSent = 0;

  return {
    enabled,
    role: coop.role || 'host',
    partnerName,
    seed: coop.seed,
    pondLog: Array.isArray(coop.pondLog) ? coop.pondLog : [],
    latteStamps: Array.isArray(coop.latteStamps) ? coop.latteStamps : [],
    sound(name, extra) {
      try {
        if (typeof cb.onSound === 'function') {
          cb.onSound(name, extra);
        } else if (cb.sound && typeof cb.sound[name] === 'function') {
          cb.sound[name](extra);
        }
      } catch {
        // ignore
      }
    },
    status(text) {
      try {
        cb.onStatus?.(String(text ?? '').replace(/[\u2013\u2014]/g, '-'));
      } catch {
        // ignore
      }
    },
    progress(payload) {
      try {
        cb.onProgress?.({ gameId, ...payload });
      } catch {
        // ignore
      }
    },
    fever(active, charge = 0) {
      try {
        cb.onFever?.({ gameId, active: Boolean(active), charge });
      } catch {
        // ignore
      }
    },
    complete(payload) {
      try {
        cb.onComplete?.({ gameId, ...payload });
      } catch {
        // ignore
      }
    },
    send(packet) {
      if (!enabled || !sendFn) return;
      try {
        sendFn({ ...packet, gameId });
      } catch {
        // ignore
      }
    },
    sendCursor(type, x, y, active) {
      if (!enabled || !sendFn) return;
      const now = performance.now();
      if (now - lastCursorSent < 75 && active) return;
      lastCursorSent = now;
      this.send({ type, x: Math.round(x), y: Math.round(y), active: Boolean(active) });
    },
  };
}

function makeStars(score, bronze, silver, gold) {
  if (score >= gold) return 3;
  if (score >= silver) return 2;
  if (score >= bronze) return 1;
  return 1;
}

// ============================================================================
// GAME 1: HONEYCOMB BLOCK BAKE (7x7 Pastry Polyomino Tray)
// ============================================================================

const PASTRY_COLORS = [
  { fill: '#F7D560', hi: '#FFF2B8', shade: '#DDA836' }, // Butter
  { fill: '#EDA082', hi: '#FAD0BE', shade: '#CC714E' }, // Terracotta
  { fill: '#9CCB93', hi: '#D4ECCE', shade: '#6B9F62' }, // Matcha
  { fill: '#F2A3AE', hi: '#FDD6DC', shade: '#D46E7D' }, // Rose
  { fill: '#8FB2DE', hi: '#CEE0F5', shade: '#5E84B5' }, // Blueberry
  { fill: '#C2A8DF', hi: '#E8DCF5', shade: '#8F70B5' }, // Lavender
  { fill: '#F2B85E', hi: '#FFE1A6', shade: '#C9892C' }, // Honey
];

const BLOCK_SHAPES = [
  { cells: [[0, 0]], tier: 1 },
  { cells: [[0, 0], [1, 0]], tier: 1 },
  { cells: [[0, 0], [0, 1]], tier: 1 },
  { cells: [[0, 0], [1, 0], [2, 0]], tier: 1 },
  { cells: [[0, 0], [0, 1], [0, 2]], tier: 1 },
  { cells: [[0, 0], [1, 0], [0, 1], [1, 1]], tier: 1 },
  { cells: [[0, 0], [1, 0], [0, 1]], tier: 1 },
  { cells: [[0, 0], [1, 0], [1, 1]], tier: 1 },
  { cells: [[0, 0], [0, 1], [1, 1]], tier: 1 },
  { cells: [[1, 0], [0, 1], [1, 1]], tier: 1 },
  { cells: [[0, 0], [1, 0], [2, 0], [1, 1]], tier: 2 },
  { cells: [[1, 0], [0, 1], [1, 1], [2, 1]], tier: 2 },
  { cells: [[0, 0], [1, 0], [2, 0], [0, 1]], tier: 2 },
  { cells: [[0, 0], [1, 0], [2, 0], [2, 1]], tier: 2 },
  { cells: [[0, 0], [1, 0], [2, 0], [3, 0]], tier: 2 },
  { cells: [[0, 0], [0, 1], [0, 2], [0, 3]], tier: 2 },
  { cells: [[0, 0], [1, 0], [1, 1], [2, 1]], tier: 2 },
  { cells: [[1, 0], [2, 0], [0, 1], [1, 1]], tier: 2 },
  { cells: [[0, 0], [1, 0], [2, 0], [0, 1], [0, 2]], tier: 3 },
];

export function startBlockBakeGame(canvas, callbacks = {}, coopOpts = {}) {
  const { ctx, resize, toLogical, cleanup } = setupGameCanvas(canvas);
  const host = createHostBridge('blockBake', callbacks, coopOpts);
  const rng = createRng(host.seed);
  const juice = createJuiceState();
  const fever = createFeverState();
  const pool = createParticlePool(180);
  const popups = [];

  const GRID = 7;
  const CELL = 36;
  const BOARD_X = 44;
  const BOARD_Y = 54;
  const BOARD_W = GRID * CELL;
  const BOARD_H = GRID * CELL;
  const LIFT_Y = 42;

  const SLOT_RECTS = [
    { x: 16, y: 320, w: 72, h: 66 },
    { x: 92, y: 320, w: 72, h: 66 },
    { x: 168, y: 320, w: 72, h: 66 },
  ];
  const REROLL_BTN = { x: 248, y: 322, w: 78, h: 30 };
  const BAKE_BTN = { x: 248, y: 356, w: 78, h: 30 };

  const grid = Array.from({ length: GRID }, () => Array(GRID).fill(null));
  const owners = Array.from({ length: GRID }, () => Array(GRID).fill(null));
  const flashRows = [];
  const flashCols = [];

  let tray = [null, null, null];
  let score = 0;
  let moves = 0;
  let combo = 0;
  let linesCleared = 0;
  let rerollsLeft = 1;
  let harmonyCount = 0;
  let hadFever = false;
  let finished = false;
  let destroyed = false;
  let autoEndTimer = -1;
  let elapsed = 0;

  let selectedSlot = -1;
  let drag = null; // { slot, pointerId, startX, startY, curX, curY, moved, snapR, snapC }
  let partnerCursor = { x: 170, y: 180, tx: 170, ty: 180, alpha: 0, active: false };

  function shapeDims(cells) {
    let maxX = 0;
    let maxY = 0;
    for (const [cx, cy] of cells) {
      if (cx > maxX) maxX = cx;
      if (cy > maxY) maxY = cy;
    }
    return { w: maxX + 1, h: maxY + 1 };
  }

  function makePiece(shapeIdx) {
    const def = BLOCK_SHAPES[shapeIdx];
    const colorIdx = Math.floor(rng() * PASTRY_COLORS.length);
    return {
      id: `${Date.now()}_${Math.floor(rng() * 99999)}`,
      cells: def.cells.map(([cx, cy]) => [cx, cy]),
      dims: shapeDims(def.cells),
      colorIdx,
      popAnim: 0,
    };
  }

  function canPlace(piece, r0, c0) {
    if (!piece) return false;
    for (const [cx, cy] of piece.cells) {
      const r = r0 + cy;
      const c = c0 + cx;
      if (r < 0 || r >= GRID || c < 0 || c >= GRID) return false;
      if (grid[r][c] !== null) return false;
    }
    return true;
  }

  function canPlaceAnywhere(piece) {
    if (!piece) return false;
    for (let r = 0; r < GRID; r++) {
      for (let c = 0; c < GRID; c++) {
        if (canPlace(piece, r, c)) return true;
      }
    }
    return false;
  }

  function anyTrayFits() {
    for (const p of tray) {
      if (p && canPlaceAnywhere(p)) return true;
    }
    return false;
  }

  function refillTray() {
    const maxTier = moves < 6 ? 1 : moves < 18 ? 2 : 3;
    const poolIdx = [];
    for (let i = 0; i < BLOCK_SHAPES.length; i++) {
      if (BLOCK_SHAPES[i].tier <= maxTier) poolIdx.push(i);
    }

    let chosen = null;
    for (let attempt = 0; attempt < 36; attempt++) {
      const candidate = [0, 1, 2].map(() => makePiece(poolIdx[Math.floor(rng() * poolIdx.length)]));
      const fitCount = candidate.filter((p) => canPlaceAnywhere(p)).length;
      if (fitCount >= 2 || (moves > 12 && fitCount >= 1)) {
        chosen = candidate;
        break;
      }
    }
    if (!chosen) {
      chosen = [makePiece(0), makePiece(Math.floor(rng() * 3)), makePiece(Math.floor(rng() * 5))];
    }
    tray = chosen;
    selectedSlot = -1;
    checkStuckState();
  }

  function computeClearsWithPiece(piece, r0, c0) {
    const fullRows = [];
    const fullCols = [];
    const occupied = new Set();
    if (piece && canPlace(piece, r0, c0)) {
      for (const [cx, cy] of piece.cells) {
        occupied.add(`${r0 + cy},${c0 + cx}`);
      }
    }
    for (let r = 0; r < GRID; r++) {
      let ok = true;
      for (let c = 0; c < GRID; c++) {
        if (grid[r][c] === null && !occupied.has(`${r},${c}`)) {
          ok = false;
          break;
        }
      }
      if (ok) fullRows.push(r);
    }
    for (let c = 0; c < GRID; c++) {
      let ok = true;
      for (let r = 0; r < GRID; r++) {
        if (grid[r][c] === null && !occupied.has(`${r},${c}`)) {
          ok = false;
          break;
        }
      }
      if (ok) fullCols.push(c);
    }
    return { fullRows, fullCols };
  }

  function checkStuckState() {
    if (finished) return;
    if (tray.every((p) => p === null)) return;
    if (!anyTrayFits()) {
      if (rerollsLeft > 0) {
        host.status('Board is cozy and tight! Tap Reroll!');
      } else if (autoEndTimer < 0) {
        autoEndTimer = 1.15;
        host.status('All baked! Tallying honey tray...');
      }
    } else {
      autoEndTimer = -1;
    }
  }

  function applyPlacement(piece, r0, c0, owner = 'me', fromNet = false) {
    for (const [cx, cy] of piece.cells) {
      grid[r0 + cy][c0 + cx] = piece.colorIdx;
      owners[r0 + cy][c0 + cx] = owner;
      const px = BOARD_X + (c0 + cx + 0.5) * CELL;
      const py = BOARD_Y + (r0 + cy + 0.5) * CELL;
      const col = PASTRY_COLORS[piece.colorIdx];
      pool.spawnBurst(px, py, 3, [col.hi, col.fill, CREAM_PURE], { speed: 34, size: 2.6, life: 0.34 });
    }

    const mult = getFeverMultiplier(fever);
    const placePts = Math.round(piece.cells.length * 4 * mult);
    if (!fromNet) {
      score += placePts;
      moves += 1;
      host.sound('woodClick');
      playCozyHaptic('soft');
    }

    // Check full rows and cols
    const { fullRows, fullCols } = computeClearsWithPiece(null, 0, 0);
    const totalLines = fullRows.length + fullCols.length;
    if (totalLines > 0) {
      combo += 1;
      linesCleared += totalLines;
      let partnerTouch = false;
      const clearedSet = new Set();

      for (const r of fullRows) {
        flashRows.push({ r, t: 0.42 });
        for (let c = 0; c < GRID; c++) {
          if (owners[r][c] && owners[r][c] !== owner) partnerTouch = true;
          clearedSet.add(`${r},${c}`);
        }
      }
      for (const c of fullCols) {
        flashCols.push({ c, t: 0.42 });
        for (let r = 0; r < GRID; r++) {
          if (owners[r][c] && owners[r][c] !== owner) partnerTouch = true;
          clearedSet.add(`${r},${c}`);
        }
      }

      for (const key of clearedSet) {
        const [rs, cs] = key.split(',');
        const r = Number(rs);
        const c = Number(cs);
        const col = PASTRY_COLORS[grid[r][c] ?? 0];
        pool.spawnBurst(
          BOARD_X + (c + 0.5) * CELL,
          BOARD_Y + (r + 0.5) * CELL,
          6,
          [BUTTER_LT, BUTTER, col.hi, '#FFFDF7'],
          { speed: 78, size: 3.4, life: 0.58 }
        );
        grid[r][c] = null;
        owners[r][c] = null;
      }

      const lineBonus = Math.round((totalLines * 35 + (totalLines > 1 ? totalLines * 18 : 0)) * (1 + (combo - 1) * 0.25) * getFeverMultiplier(fever));
      score += lineBonus;
      const feverTriggered = addFeverCharge(fever, 24 * totalLines + (combo > 1 ? 10 : 0));
      if (feverTriggered) {
        hadFever = true;
        host.fever(true, fever.charge);
        spawnPopup(popups, LOGICAL_W / 2, 118, 'GOLDEN OVEN x1.5!', INK, { bg: '#FFE885', fontSize: 12.5 });
      }
      if (partnerTouch && host.enabled) {
        harmonyCount += 1;
        score += 25;
        spawnPopup(popups, BOARD_X + BOARD_W / 2, BOARD_Y + BOARD_H / 2 - 22, '+1 Harmony Heart!', TERRACOTTA, { bg: ROSE_LT });
      }
      triggerHitstop(juice, 35);
      playCozyHaptic('pop');
      host.sound(totalLines >= 2 ? 'celebrate' : 'bell');
      spawnPopup(
        popups,
        BOARD_X + (c0 + piece.dims.w / 2) * CELL,
        BOARD_Y + r0 * CELL + 10,
        combo > 1 ? `+${lineBonus} x${combo}!` : `+${lineBonus}!`,
        INK,
        { bg: BUTTER_LT, fontSize: combo > 1 ? 13 : 11.5 }
      );
      host.status(combo > 1 ? `Crispy ${combo}x combo!` : 'Golden tray cleared!');
    } else if (!fromNet) {
      combo = 0;
    }

    host.progress({ score, linesCleared, moves, combo });
  }

  function snapFromPoint(piece, px, py) {
    const rawC = (px - BOARD_X) / CELL - piece.dims.w / 2;
    const rawR = (py - BOARD_Y) / CELL - piece.dims.h / 2;
    const bestC = Math.round(rawC);
    const bestR = Math.round(rawR);
    if (canPlace(piece, bestR, bestC)) return { r: bestR, c: bestC };
    // Try gentle 1-cell nearest neighbor fallback if center is very close
    let chosen = null;
    let bestDist = 0.72;
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        const rr = bestR + dr;
        const cc = bestC + dc;
        const d = Math.hypot(rr - rawR, cc - rawC);
        if (d < bestDist && canPlace(piece, rr, cc)) {
          bestDist = d;
          chosen = { r: rr, c: cc };
        }
      }
    }
    return chosen;
  }

  function finishGame(reason = 'bake') {
    if (finished || destroyed) return;
    finished = true;
    playCozyHaptic('win');
    host.sound('celebrate');
    const coins = Math.min(72, 16 + Math.floor(score / 18) + linesCleared * 3 + harmonyCount * 4);
    const oak = Math.min(4, 1 + Math.floor(linesCleared / 3));
    const berries = Math.min(4, 1 + Math.floor(score / 180));
    const yarn = Math.min(3, harmonyCount > 0 ? 2 : 1);
    const stars = makeStars(score, 80, 220, 420);
    host.complete({
      title: reason === 'auto' ? 'Cozy Tray Baked!' : 'Warm Biscuit Batch!',
      summary: `Score ${score} | ${linesCleared} lines cleared`,
      score,
      coins,
      stars,
      materials: { oak, berries, yarn },
      oak,
      berries,
      yarn,
      linesCleared,
      hadFever,
      harmonyBonus: harmonyCount * 4,
    });
  }

  function handlePointerDown(e) {
    if (finished || destroyed) return;
    const pt = toLogical(e.clientX, e.clientY);
    if (e.pointerId !== undefined && canvas.setPointerCapture) {
      try { canvas.setPointerCapture(e.pointerId); } catch { /* ignore */ }
    }

    if (pointInRect(pt.x, pt.y, REROLL_BTN) && rerollsLeft > 0) {
      rerollsLeft -= 1;
      refillTray();
      host.sound('paper');
      playCozyHaptic('soft');
      spawnPopup(popups, REROLL_BTN.x + REROLL_BTN.w / 2, REROLL_BTN.y - 6, 'Fresh Dough!', INK, { bg: '#FFF1D4' });
      return;
    }

    if (pointInRect(pt.x, pt.y, BAKE_BTN)) {
      finishGame('bake');
      return;
    }

    for (let i = 0; i < 3; i++) {
      if (tray[i] && pointInRect(pt.x, pt.y, SLOT_RECTS[i])) {
        drag = {
          slot: i,
          pointerId: e.pointerId,
          startX: pt.x,
          startY: pt.y,
          curX: pt.x,
          curY: pt.y,
          moved: false,
          snap: null,
        };
        host.sound('boop');
        return;
      }
    }

    // Tap-to-place accessible fallback when a piece is selected
    if (selectedSlot >= 0 && tray[selectedSlot]) {
      const piece = tray[selectedSlot];
      if (pt.x >= BOARD_X - 8 && pt.x <= BOARD_X + BOARD_W + 8 && pt.y >= BOARD_Y - 8 && pt.y <= BOARD_Y + BOARD_H + 8) {
        const snap = snapFromPoint(piece, pt.x, pt.y);
        if (snap) {
          tray[selectedSlot] = null;
          selectedSlot = -1;
          applyPlacement(piece, snap.r, snap.c, 'me', false);
          host.send({ type: 'block_place', cells: piece.cells, colorIdx: piece.colorIdx, r: snap.r, c: snap.c });
          if (tray.every((p) => p === null)) refillTray();
          else checkStuckState();
        } else {
          spawnPopup(popups, pt.x, pt.y - 10, 'Try another spot!', TERRACOTTA, { bg: CREAM_PURE, fontSize: 10 });
        }
      }
    }
  }

  function handlePointerMove(e) {
    if (finished || destroyed) return;
    const pt = toLogical(e.clientX, e.clientY);
    host.sendCursor('block_cursor', pt.x, pt.y, Boolean(drag));
    if (!drag || (e.pointerId !== undefined && drag.pointerId !== e.pointerId)) return;
    drag.curX = pt.x;
    drag.curY = pt.y;
    if (Math.hypot(pt.x - drag.startX, pt.y - drag.startY) >= 8) drag.moved = true;
    const piece = tray[drag.slot];
    if (piece && drag.moved) {
      drag.snap = snapFromPoint(piece, pt.x, pt.y - LIFT_Y);
    }
  }

  function handlePointerUp(e) {
    if (!drag) return;
    if (e.pointerId !== undefined && drag.pointerId !== e.pointerId) return;
    const d = drag;
    drag = null;
    host.sendCursor('block_cursor', d.curX, d.curY, false);

    const piece = tray[d.slot];
    if (!piece) return;

    if (!d.moved) {
      // Tap selects/deselects piece for tap-board placement fallback
      selectedSlot = selectedSlot === d.slot ? -1 : d.slot;
      host.status(selectedSlot >= 0 ? 'Tap a tray cell to place!' : 'Drag a pastry onto the tray');
      return;
    }

    const snap = d.snap || snapFromPoint(piece, d.curX, d.curY - LIFT_Y);
    if (snap) {
      tray[d.slot] = null;
      selectedSlot = -1;
      applyPlacement(piece, snap.r, snap.c, 'me', false);
      host.send({ type: 'block_place', cells: piece.cells, colorIdx: piece.colorIdx, r: snap.r, c: snap.c });
      if (tray.every((p) => p === null)) refillTray();
      else checkStuckState();
    } else {
      host.sound('paper');
    }
  }

  function drawPastryTile(x, y, size, colorIdx, alpha = 1, isPartner = false) {
    const col = PASTRY_COLORS[colorIdx % PASTRY_COLORS.length];
    ctx.save();
    ctx.globalAlpha = alpha;
    rRect(ctx, x + 1.5, y + 1.5, size - 3, size - 3, Math.max(5, size * 0.2));
    ctx.fillStyle = col.fill;
    ctx.fill();
    // Bottom biscuit shade
    rRect(ctx, x + 2.5, y + size - 8.5, size - 5, 6, 3);
    ctx.fillStyle = col.shade;
    ctx.fill();
    // Glossy cream highlight
    rRect(ctx, x + 5, y + 4.5, Math.max(6, size - 14), Math.max(4, size * 0.22), 3);
    ctx.fillStyle = col.hi;
    ctx.fill();
    // Outline
    rRect(ctx, x + 1.5, y + 1.5, size - 3, size - 3, Math.max(5, size * 0.2));
    ctx.lineWidth = 2;
    ctx.strokeStyle = INK;
    ctx.stroke();
    // Cute tiny dot crumb
    ctx.fillStyle = isPartner ? '#FFFDF7' : 'rgba(74, 53, 42, 0.22)';
    if (isPartner) {
      drawHeartPath(ctx, x + size * 0.72, y + size * 0.68, 4.2);
      ctx.fillStyle = '#FFE4EA';
      ctx.fill();
      ctx.lineWidth = 1;
      ctx.strokeStyle = INK;
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(x + size - 9, y + size - 9, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function render(dt) {
    drawWarmBg(ctx, '#FFF9F0', '#FDEBD2', '#F4D8B8', 3);

    drawHeaderBar(ctx, 'Block Bake', `${score}`, {
      titleW: 112,
      centerText: combo > 1 ? `${combo}x Combo` : `Lines ${linesCleared}`,
      centerX: 130,
      centerW: 94,
      centerBg: combo > 1 ? '#FFE482' : '#FFF1D8',
      rightW: 92,
    });

    // Outer scalloped caramel biscuit tray
    inkCard(ctx, BOARD_X - 10, BOARD_Y - 8, BOARD_W + 20, BOARD_H + 16, 18, '#C98A55', {
      lw: 2.5,
      shadowY: 5,
      shadowColor: 'rgba(74, 53, 42, 0.24)',
    });
    inkCard(ctx, BOARD_X - 4, BOARD_Y - 4, BOARD_W + 8, BOARD_H + 8, 12, '#DFBC94', {
      lw: 1.8,
      shadowY: 0,
    });

    // Empty honeycomb cells
    for (let r = 0; r < GRID; r++) {
      for (let c = 0; c < GRID; c++) {
        const cx = BOARD_X + c * CELL;
        const cy = BOARD_Y + r * CELL;
        rRect(ctx, cx + 1.5, cy + 1.5, CELL - 3, CELL - 3, 6);
        ctx.fillStyle = (r + c) % 2 === 0 ? '#F7EAD5' : '#F1DFC2';
        ctx.fill();
        ctx.lineWidth = 1;
        ctx.strokeStyle = 'rgba(110, 80, 65, 0.28)';
        ctx.stroke();

        // Subtle honeycomb dot imprint
        ctx.beginPath();
        ctx.arc(cx + CELL / 2, cy + CELL / 2, 2.2, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(201, 138, 85, 0.22)';
        ctx.fill();
      }
    }

    // Placed pastry tiles
    for (let r = 0; r < GRID; r++) {
      for (let c = 0; c < GRID; c++) {
        if (grid[r][c] !== null) {
          drawPastryTile(BOARD_X + c * CELL, BOARD_Y + r * CELL, CELL, grid[r][c], 1, owners[r][c] === 'partner');
        }
      }
    }

    // Active ghost preview & golden line-completion outline!
    if (drag && drag.moved && drag.snap) {
      const piece = tray[drag.slot];
      const { fullRows, fullCols } = computeClearsWithPiece(piece, drag.snap.r, drag.snap.c);
      for (const r of fullRows) {
        rRect(ctx, BOARD_X - 2, BOARD_Y + r * CELL - 1, BOARD_W + 4, CELL + 2, 8);
        ctx.fillStyle = 'rgba(255, 224, 110, 0.36)';
        ctx.fill();
        ctx.lineWidth = 2.6;
        ctx.strokeStyle = '#F5B02A';
        ctx.stroke();
      }
      for (const c of fullCols) {
        rRect(ctx, BOARD_X + c * CELL - 1, BOARD_Y - 2, CELL + 2, BOARD_H + 4, 8);
        ctx.fillStyle = 'rgba(255, 224, 110, 0.36)';
        ctx.fill();
        ctx.lineWidth = 2.6;
        ctx.strokeStyle = '#F5B02A';
        ctx.stroke();
      }
      for (const [dx, dy] of piece.cells) {
        drawPastryTile(
          BOARD_X + (drag.snap.c + dx) * CELL,
          BOARD_Y + (drag.snap.r + dy) * CELL,
          CELL,
          piece.colorIdx,
          0.46
        );
      }
    }

    // Golden clear sweep flashes
    for (let i = flashRows.length - 1; i >= 0; i--) {
      const f = flashRows[i];
      f.t -= dt;
      if (f.t <= 0) { flashRows.splice(i, 1); continue; }
      const u = f.t / 0.42;
      rRect(ctx, BOARD_X, BOARD_Y + f.r * CELL, BOARD_W, CELL, 8);
      ctx.fillStyle = `rgba(255, 236, 148, ${u * 0.85})`;
      ctx.fill();
    }
    for (let i = flashCols.length - 1; i >= 0; i--) {
      const f = flashCols[i];
      f.t -= dt;
      if (f.t <= 0) { flashCols.splice(i, 1); continue; }
      const u = f.t / 0.42;
      rRect(ctx, BOARD_X + f.c * CELL, BOARD_Y, CELL, BOARD_H, 8);
      ctx.fillStyle = `rgba(255, 236, 148, ${u * 0.85})`;
      ctx.fill();
    }

    // Bottom linen tray
    inkCard(ctx, 10, 316, 320, 76, 16, CREAM, { lw: 2, shadowY: 3 });

    for (let i = 0; i < 3; i++) {
      const sr = SLOT_RECTS[i];
      const isSel = selectedSlot === i;
      rRect(ctx, sr.x, sr.y, sr.w, sr.h, 12);
      ctx.fillStyle = isSel ? '#FFF2C2' : '#F4E8D6';
      ctx.fill();
      ctx.lineWidth = isSel ? 2.4 : 1.3;
      ctx.strokeStyle = isSel ? '#E5A030' : 'rgba(74, 53, 42, 0.25)';
      ctx.stroke();

      const piece = tray[i];
      if (!piece || (drag && drag.slot === i && drag.moved)) continue;
      const fits = canPlaceAnywhere(piece);
      const cellSize = Math.min(18, Math.floor((sr.w - 14) / piece.dims.w), Math.floor((sr.h - 14) / piece.dims.h));
      const ox = sr.x + (sr.w - piece.dims.w * cellSize) / 2;
      const oy = sr.y + (sr.h - piece.dims.h * cellSize) / 2;
      for (const [dx, dy] of piece.cells) {
        drawPastryTile(ox + dx * cellSize, oy + dy * cellSize, cellSize, piece.colorIdx, fits ? 1 : 0.42);
      }
    }

    const stuckNeedsReroll = !anyTrayFits() && rerollsLeft > 0;
    drawPillButton(ctx, REROLL_BTN, rerollsLeft > 0 ? 'Reroll x1' : 'Used', {
      bg: '#FFE2B3',
      disabled: rerollsLeft <= 0,
      fontSize: 10.5,
      pulse: stuckNeedsReroll ? elapsed * 7 : 0,
    });
    drawPillButton(ctx, BAKE_BTN, 'Bake & Go', {
      bg: score > 0 ? BUTTER_LT : '#EFE5D6',
      fontSize: 10.5,
    });

    // Draw dragged piece floating with 42px thumb lift
    if (drag && drag.moved && tray[drag.slot]) {
      const piece = tray[drag.slot];
      const lx = drag.curX;
      const ly = drag.curY - LIFT_Y;
      const ox = lx - (piece.dims.w * CELL) / 2;
      const oy = ly - (piece.dims.h * CELL) / 2;
      ctx.save();
      ctx.shadowColor = 'rgba(74, 53, 42, 0.25)';
      ctx.shadowBlur = 10;
      ctx.shadowOffsetY = 6;
      for (const [dx, dy] of piece.cells) {
        drawPastryTile(ox + dx * CELL, oy + dy * CELL, CELL, piece.colorIdx, 0.96);
      }
      ctx.restore();
    }

    pool.draw(ctx);
    drawFloatingPopups(ctx, popups, dt);
    drawPartnerCursor(ctx, partnerCursor, host.partnerName);
    drawFeverRim(ctx, fever, LOGICAL_W, LOGICAL_H);
  }

  let rafId = 0;
  let lastTs = performance.now();
  function loop(ts) {
    if (destroyed) return;
    const power = typeof window !== 'undefined' ? window.__shPower : null;
    if ((typeof document !== 'undefined' && document.hidden) || power?.getProfile?.().mode === 'paused') {
      lastTs = ts;
      rafId = requestAnimationFrame(loop);
      return;
    }
    if (lastTs && power && !power.shouldRenderFrame(ts, lastTs)) {
      rafId = requestAnimationFrame(loop);
      return;
    }
    const rawDt = Math.min(0.055, Math.max(0.001, (ts - lastTs) / 1000));
    lastTs = ts;
    elapsed += rawDt;

    if (!consumeHitstop(juice, rawDt)) {
      const prevFever = fever.active;
      updateFeverState(fever, rawDt);
      if (prevFever && !fever.active) host.fever(false, 0);
      pool.update(rawDt);

      if (partnerCursor.active) {
        partnerCursor.x = lerp(partnerCursor.x, partnerCursor.tx, 0.22);
        partnerCursor.y = lerp(partnerCursor.y, partnerCursor.ty, 0.22);
        partnerCursor.alpha = Math.min(1, partnerCursor.alpha + rawDt * 4);
      } else {
        partnerCursor.alpha = Math.max(0, partnerCursor.alpha - rawDt * 2.5);
      }

      if (autoEndTimer > 0) {
        autoEndTimer -= rawDt;
        if (autoEndTimer <= 0) finishGame('auto');
      }
    }

    render(rawDt);
    rafId = requestAnimationFrame(loop);
  }

  refillTray();
  host.status('Drag pastries into the 7x7 tray!');

  canvas.addEventListener('pointerdown', handlePointerDown);
  window.addEventListener('pointermove', handlePointerMove);
  window.addEventListener('pointerup', handlePointerUp);
  window.addEventListener('pointercancel', handlePointerUp);
  window.addEventListener('resize', resize);
  rafId = requestAnimationFrame(loop);

  return {
    destroy() {
      if (destroyed) return;
      destroyed = true;
      cancelAnimationFrame(rafId);
      canvas.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
      window.removeEventListener('resize', resize);
      cleanup();
    },
    handleNetPacket(packet) {
      if (!packet || destroyed || finished) return;
      if (packet.type === 'block_cursor') {
        partnerCursor.tx = clamp(Number(packet.x) || 170, 10, LOGICAL_W - 10);
        partnerCursor.ty = clamp(Number(packet.y) || 180, 10, LOGICAL_H - 10);
        partnerCursor.active = Boolean(packet.active);
      } else if (packet.type === 'block_place' && Array.isArray(packet.cells)) {
        const fakePiece = {
          cells: packet.cells,
          colorIdx: Number(packet.colorIdx) || 0,
          dims: shapeDims(packet.cells),
        };
        if (canPlace(fakePiece, Number(packet.r), Number(packet.c))) {
          applyPlacement(fakePiece, Number(packet.r), Number(packet.c), 'partner', true);
          checkStuckState();
        }
      }
    },
    getScore() {
      return score;
    },
    finishEarly() {
      finishGame('bake');
    },
  };
}

// ============================================================================
// GAME 2: BOBA PEARL POP (Frosted Glass Cup Hex Ricochet Shooter)
// ============================================================================

const BOBA_FLAVORS = [
  { name: 'Brown Sugar', fill: '#8B563A', hi: '#D49E76', rim: '#5B3420', mark: 'heart' },
  { name: 'Taro', fill: '#A98ECF', hi: '#E2D4F5', rim: '#74599A', mark: 'crescent' },
  { name: 'Strawberry', fill: '#EB7D94', hi: '#FFD1DC', rim: '#BD4B65', mark: 'dots' },
  { name: 'Matcha', fill: '#7DB673', hi: '#CBEBC4', rim: '#4E8245', mark: 'leaf' },
  { name: 'Mango', fill: '#F5B83E', hi: '#FFEBAA', rim: '#C28518', mark: 'star' },
  { name: 'Wildcard', fill: '#FFF4CE', hi: '#FFFFFF', rim: '#E0922B', mark: 'rainbow' },
];

export function startBobaPopGame(canvas, callbacks = {}, coopOpts = {}) {
  const { ctx, resize, toLogical, cleanup } = setupGameCanvas(canvas);
  const host = createHostBridge('bobaPop', callbacks, coopOpts);
  const rng = createRng(host.seed);
  const juice = createJuiceState();
  const fever = createFeverState();
  const pool = createParticlePool(200);
  const popups = [];

  const CUP_L = 36;
  const CUP_R = 304;
  const CUP_T = 56;
  const CUP_B = 336;
  const R = 18;
  const D = R * 2;
  const ROW_H = R * Math.sqrt(3);
  const MAX_ROWS = 8;
  const LAUNCH_X = 170;
  const LAUNCH_Y = 344;
  const NEXT_BUBBLE = { x: 56, y: 366, r: 21 };
  const FINISH_BTN = { x: 248, y: 350, w: 78, h: 32 };

  function rowCols(r) {
    return r % 2 === 0 ? 7 : 6;
  }

  function cellPos(r, c) {
    const startX = r % 2 === 0 ? CUP_L + 26 : CUP_L + 44;
    return { x: startX + c * D, y: CUP_T + 20 + r * ROW_H };
  }

  const grid = Array.from({ length: MAX_ROWS }, (_, r) => Array(rowCols(r)).fill(-1));
  const fallingPearls = [];

  function seedBoard() {
    for (let r = 0; r < 4; r++) {
      const cols = rowCols(r);
      for (let c = 0; c < cols; c++) {
        // Gentle clusters so first shots feel instantly rewarding
        let col = Math.floor(rng() * 5);
        if (c > 0 && grid[r][c - 1] >= 0 && rng() < 0.36) col = grid[r][c - 1];
        grid[r][c] = col;
      }
    }
  }

  function existingColors() {
    const set = new Set();
    for (let r = 0; r < MAX_ROWS; r++) {
      for (let c = 0; c < rowCols(r); c++) {
        if (grid[r][c] >= 0 && grid[r][c] < 5) set.add(grid[r][c]);
      }
    }
    return set.size > 0 ? Array.from(set) : [0, 1, 2, 3, 4];
  }

  function pickPearlColor() {
    const avail = existingColors();
    return avail[Math.floor(rng() * avail.length)];
  }

  seedBoard();
  let curColor = pickPearlColor();
  let nextColor = pickPearlColor();
  let movesLeft = 22;
  let score = 0;
  let poppedTotal = 0;
  let droppedTotal = 0;
  let hadFever = false;
  let finished = false;
  let destroyed = false;
  let elapsed = 0;
  let swapAnim = 0;
  let activeShot = null; // { x, y, vx, vy, color }
  let aiming = null; // { pointerId, dx, dy, cancelled, path }
  let partnerCursor = { x: 170, y: 200, tx: 170, ty: 200, alpha: 0, active: false };
  let giftQueued = false;

  function getNeighbors(r, c) {
    const res = [];
    const even = r % 2 === 0;
    const offsets = even
      ? [[0, -1], [0, 1], [-1, -1], [-1, 0], [1, -1], [1, 0]]
      : [[0, -1], [0, 1], [-1, 0], [-1, 1], [1, 0], [1, 1]];
    for (const [dr, dc] of offsets) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr >= 0 && nr < MAX_ROWS && nc >= 0 && nc < rowCols(nr)) res.push([nr, nc]);
    }
    return res;
  }

  function computeAimPath(dx, dy) {
    const len = Math.hypot(dx, dy) || 1;
    let vx = dx / len;
    let vy = dy / len;
    if (vy > -0.18) {
      vy = -0.18;
      const l2 = Math.hypot(vx, vy);
      vx /= l2;
      vy /= l2;
    }
    const pts = [{ x: LAUNCH_X, y: LAUNCH_Y }];
    let x = LAUNCH_X;
    let y = LAUNCH_Y;
    let bounces = 0;
    let hit = false;
    const step = 4;

    for (let i = 0; i < 160; i++) {
      x += vx * step;
      y += vy * step;
      if (x <= CUP_L + R) {
        x = CUP_L + R;
        if (bounces < 1) {
          pts.push({ x, y });
          vx = -vx;
          bounces += 1;
        } else {
          break;
        }
      } else if (x >= CUP_R - R) {
        x = CUP_R - R;
        if (bounces < 1) {
          pts.push({ x, y });
          vx = -vx;
          bounces += 1;
        } else {
          break;
        }
      }
      if (y <= CUP_T + 20) {
        y = CUP_T + 20;
        hit = true;
        break;
      }
      for (let r = 0; r < MAX_ROWS; r++) {
        for (let c = 0; c < rowCols(r); c++) {
          if (grid[r][c] < 0) continue;
          const p = cellPos(r, c);
          if (Math.hypot(x - p.x, y - p.y) <= D - 3) {
            hit = true;
            break;
          }
        }
        if (hit) break;
      }
      if (hit) break;
    }
    pts.push({ x, y });
    return pts;
  }

  function snapShotToGrid(x, y, color) {
    let best = null;
    let bestD = Infinity;
    for (let r = 0; r < MAX_ROWS; r++) {
      for (let c = 0; c < rowCols(r); c++) {
        if (grid[r][c] >= 0) continue;
        const p = cellPos(r, c);
        const d = Math.hypot(x - p.x, y - p.y);
        if (d < bestD) {
          bestD = d;
          best = { r, c };
        }
      }
    }
    if (!best) return;
    grid[best.r][best.c] = color;
    const pos = cellPos(best.r, best.c);
    resolveMatchAndDrops(best.r, best.c, color, pos);
  }

  function floodColor(sr, sc, targetColor) {
    const visited = new Set([`${sr},${sc}`]);
    const queue = [[sr, sc]];
    const group = [[sr, sc]];
    while (queue.length > 0) {
      const [r, c] = queue.shift();
      for (const [nr, nc] of getNeighbors(r, c)) {
        const key = `${nr},${nc}`;
        if (visited.has(key)) continue;
        if (grid[nr][nc] === targetColor) {
          visited.add(key);
          queue.push([nr, nc]);
          group.push([nr, nc]);
        }
      }
    }
    return group;
  }

  function dropOrphans() {
    const anchored = new Set();
    const q = [];
    for (let c = 0; c < rowCols(0); c++) {
      if (grid[0][c] >= 0) {
        anchored.add(`0,${c}`);
        q.push([0, c]);
      }
    }
    while (q.length > 0) {
      const [r, c] = q.shift();
      for (const [nr, nc] of getNeighbors(r, c)) {
        const key = `${nr},${nc}`;
        if (!anchored.has(key) && grid[nr][nc] >= 0) {
          anchored.add(key);
          q.push([nr, nc]);
        }
      }
    }

    let dropped = 0;
    for (let r = 0; r < MAX_ROWS; r++) {
      for (let c = 0; c < rowCols(r); c++) {
        if (grid[r][c] >= 0 && !anchored.has(`${r},${c}`)) {
          const p = cellPos(r, c);
          fallingPearls.push({
            x: p.x,
            y: p.y,
            vx: (rng() - 0.5) * 90,
            vy: -40 - rng() * 50,
            color: grid[r][c],
            splashed: false,
          });
          grid[r][c] = -1;
          dropped += 1;
        }
      }
    }
    return dropped;
  }

  function isBoardEmpty() {
    for (let r = 0; r < MAX_ROWS; r++) {
      for (let c = 0; c < rowCols(r); c++) {
        if (grid[r][c] >= 0) return false;
      }
    }
    return true;
  }

  function resolveMatchAndDrops(r, c, color, pos) {
    let toPop = new Set();
    if (color === 5) {
      // Rainbow Wildcard pops adjacent matching clusters of size >= 2 + itself!
      toPop.add(`${r},${c}`);
      for (const [nr, nc] of getNeighbors(r, c)) {
        if (grid[nr][nc] >= 0 && grid[nr][nc] < 5) {
          const g = floodColor(nr, nc, grid[nr][nc]);
          if (g.length >= 2) {
            for (const [gr, gc] of g) toPop.add(`${gr},${gc}`);
          } else {
            toPop.add(`${nr},${nc}`);
          }
        }
      }
    } else {
      const g = floodColor(r, c, color);
      if (g.length >= 3) {
        for (const [gr, gc] of g) toPop.add(`${gr},${gc}`);
      }
    }

    if (toPop.size > 0) {
      for (const key of toPop) {
        const [rs, cs] = key.split(',');
        const pr = Number(rs);
        const pc = Number(cs);
        const flav = BOBA_FLAVORS[grid[pr][pc] ?? 0];
        const pp = cellPos(pr, pc);
        pool.spawnBurst(pp.x, pp.y, 7, [flav.hi, flav.fill, CREAM_PURE], { speed: 78, size: 3.3, life: 0.5 });
        grid[pr][pc] = -1;
      }
      const popped = toPop.size;
      poppedTotal += popped;
      const dropped = dropOrphans();
      droppedTotal += dropped;

      const mult = getFeverMultiplier(fever);
      const pts = Math.round((popped * 18 + dropped * 26) * mult);
      score += pts;

      const triggered = addFeverCharge(fever, popped * 8 + dropped * 10);
      if (triggered) {
        hadFever = true;
        host.fever(true, fever.charge);
        spawnPopup(popups, LOGICAL_W / 2, 118, 'BOBA BLISS x1.5!', INK, { bg: '#FFE885', fontSize: 12 });
      }
      triggerHitstop(juice, 30);
      playCozyHaptic('pop');
      host.sound(dropped > 0 ? 'celebrate' : 'pop');
      spawnPopup(popups, pos.x, pos.y - 10, dropped > 0 ? `+${pts} Splash!` : `+${pts}!`, INK, {
        bg: dropped > 0 ? '#FFE885' : CREAM_PURE,
      });
      host.status(dropped > 0 ? `Avalanche! ${dropped} pearls splashed!` : `Popped ${popped} pearls!`);
    } else {
      host.sound('boop');
    }

    host.progress({ score, movesLeft, poppedTotal, droppedTotal });

    if (isBoardEmpty()) {
      score += 300;
      spawnPopup(popups, LOGICAL_W / 2, 160, 'CUP CLEAR +300!', INK, { bg: BUTTER_LT, fontSize: 13 });
      finishGame('clear');
      return;
    }

    // Ensure next colors exist if board thinned
    if (curColor < 5 && !existingColors().includes(curColor)) curColor = pickPearlColor();
    if (nextColor < 5 && !existingColors().includes(nextColor)) nextColor = pickPearlColor();

    if (movesLeft <= 0) {
      finishGame('moves');
    }
  }

  function finishGame(reason = 'done') {
    if (finished || destroyed) return;
    finished = true;
    playCozyHaptic('win');
    host.sound('celebrate');
    const coins = Math.min(72, 16 + Math.floor(score / 22) + droppedTotal * 2);
    const berries = Math.min(4, 1 + Math.floor(poppedTotal / 10));
    const oak = Math.min(3, 1 + Math.floor(score / 240));
    const yarn = Math.min(3, droppedTotal >= 4 ? 2 : 1);
    const stars = makeStars(score, 120, 280, 520);
    host.complete({
      title: reason === 'clear' ? 'Sparkling Empty Cup!' : 'Sweet Boba Sip!',
      summary: `Score ${score} | ${poppedTotal} popped, ${droppedTotal} splashed`,
      score,
      coins,
      stars,
      materials: { oak, berries, yarn },
      oak,
      berries,
      yarn,
      poppedTotal,
      droppedTotal,
      hadFever,
    });
  }

  function drawPearl(x, y, r, colorIdx, alpha = 1) {
    const flav = BOBA_FLAVORS[colorIdx % BOBA_FLAVORS.length];
    ctx.save();
    ctx.globalAlpha = alpha;
    if (colorIdx === 5) {
      const grad = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, 2, x, y, r);
      grad.addColorStop(0, '#FFFFFF');
      grad.addColorStop(0.35, '#FFE88A');
      grad.addColorStop(0.65, '#F8B4C6');
      grad.addColorStop(1, '#A4D4E8');
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.lineWidth = 2.2;
      ctx.strokeStyle = INK;
      ctx.stroke();
      drawStarPath(ctx, x, y, r * 0.45, r * 0.2, 4, elapsed * 2);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.restore();
      return;
    }

    const grad = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.15, x, y, r);
    grad.addColorStop(0, flav.hi);
    grad.addColorStop(0.55, flav.fill);
    grad.addColorStop(1, flav.rim);
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Specular pearl glint
    ctx.beginPath();
    ctx.ellipse(x - r * 0.32, y - r * 0.32, r * 0.26, r * 0.16, -0.7, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.fill();

    // Subtle flavor mark for colorblind clarity
    ctx.fillStyle = 'rgba(255, 253, 247, 0.55)';
    if (flav.mark === 'star') {
      drawStarPath(ctx, x + 2, y + 3, 4.2, 2, 5);
      ctx.fill();
    } else if (flav.mark === 'dots') {
      ctx.beginPath();
      ctx.arc(x - 2, y + 4, 1.5, 0, Math.PI * 2);
      ctx.arc(x + 4, y + 2, 1.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (flav.mark === 'leaf') {
      ctx.beginPath();
      ctx.ellipse(x + 2, y + 3, 4.5, 2.2, -0.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (flav.mark === 'crescent') {
      ctx.beginPath();
      ctx.arc(x + 2, y + 3, 3.8, 0.2, Math.PI * 1.4);
      ctx.strokeStyle = 'rgba(255, 253, 247, 0.7)';
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }
    ctx.restore();
  }

  function handlePointerDown(e) {
    if (finished || destroyed) return;
    const pt = toLogical(e.clientX, e.clientY);
    if (e.pointerId !== undefined && canvas.setPointerCapture) {
      try { canvas.setPointerCapture(e.pointerId); } catch { /* ignore */ }
    }

    if (pointInRect(pt.x, pt.y, FINISH_BTN)) {
      finishGame('done');
      return;
    }

    if (Math.hypot(pt.x - NEXT_BUBBLE.x, pt.y - NEXT_BUBBLE.y) <= NEXT_BUBBLE.r + 6 && !activeShot) {
      const tmp = curColor;
      curColor = nextColor;
      nextColor = tmp;
      swapAnim = 1;
      host.sound('boop');
      playCozyHaptic('soft');
      host.status('Swapped pearl flavor!');
      return;
    }

    if (activeShot || movesLeft <= 0) return;
    aiming = {
      pointerId: e.pointerId,
      x: pt.x,
      y: pt.y,
      cancelled: pt.y > 358,
      path: computeAimPath(pt.x - LAUNCH_X, pt.y - LAUNCH_Y),
    };
  }

  function handlePointerMove(e) {
    if (finished || destroyed) return;
    const pt = toLogical(e.clientX, e.clientY);
    host.sendCursor('boba_cursor', pt.x, pt.y, Boolean(aiming));
    if (!aiming || (e.pointerId !== undefined && aiming.pointerId !== e.pointerId)) return;
    aiming.x = pt.x;
    aiming.y = pt.y;
    aiming.cancelled = pt.y > 356;
    if (!aiming.cancelled) {
      aiming.path = computeAimPath(pt.x - LAUNCH_X, pt.y - LAUNCH_Y);
    }
  }

  function handlePointerUp(e) {
    if (!aiming) return;
    if (e.pointerId !== undefined && aiming.pointerId !== e.pointerId) return;
    const a = aiming;
    aiming = null;
    if (a.cancelled || activeShot) {
      host.status('Aim cancelled');
      return;
    }
    let dx = a.x - LAUNCH_X;
    let dy = a.y - LAUNCH_Y;
    if (dy > -24) dy = -48;
    const len = Math.hypot(dx, dy) || 1;
    const speed = 640;
    const firedColor = curColor;
    activeShot = {
      x: LAUNCH_X,
      y: LAUNCH_Y,
      vx: (dx / len) * speed,
      vy: (dy / len) * speed,
      color: firedColor,
    };
    movesLeft = Math.max(0, movesLeft - 1);
    curColor = nextColor;
    nextColor = giftQueued ? 5 : pickPearlColor();
    giftQueued = false;
    host.sound('pop');
    host.send({ type: 'boba_shot', color: firedColor });
  }

  function render(dt) {
    drawWarmBg(ctx, '#FFF8F0', '#FDEBD8', '#F2DAC2', 11);

    drawHeaderBar(ctx, 'Boba Pop', `${score}`, {
      titleW: 102,
      centerText: `${movesLeft} moves`,
      centerX: 122,
      centerW: 86,
      centerBg: movesLeft <= 4 ? ROSE_LT : '#FFF2D6',
      rightW: 96,
    });

    // Cute wide boba straw peeking from top-right behind cup
    ctx.save();
    ctx.translate(256, 48);
    ctx.rotate(0.18);
    inkCard(ctx, -10, 0, 20, 40, 6, ROSE_LT, { lw: 2, shadowY: 0 });
    ctx.restore();

    // Frosted glass cup body
    inkCard(ctx, CUP_L - 8, CUP_T - 4, CUP_R - CUP_L + 16, CUP_B - CUP_T + 14, 24, '#FFFDF9', {
      lw: 2.5,
      shadowY: 5,
    });

    // Cup milk-tea interior
    ctx.save();
    rRect(ctx, CUP_L, CUP_T, CUP_R - CUP_L, CUP_B - CUP_T, 18);
    ctx.clip();
    const teaGrad = ctx.createLinearGradient(0, CUP_T, 0, CUP_B);
    teaGrad.addColorStop(0, '#FDF6EC');
    teaGrad.addColorStop(0.75, '#F2DFC6');
    teaGrad.addColorStop(1, '#DFBE96');
    ctx.fillStyle = teaGrad;
    ctx.fillRect(CUP_L, CUP_T, CUP_R - CUP_L, CUP_B - CUP_T);

    // Wavy milk-tea surface at bottom
    ctx.beginPath();
    ctx.moveTo(CUP_L, CUP_B);
    for (let x = CUP_L; x <= CUP_R; x += 12) {
      const wy = 314 + Math.sin(x * 0.045 + elapsed * 2.8) * 3.5;
      ctx.lineTo(x, wy);
    }
    ctx.lineTo(CUP_R, CUP_B);
    ctx.closePath();
    ctx.fillStyle = 'rgba(182, 128, 78, 0.34)';
    ctx.fill();

    // Frosted glass left glare stripe
    ctx.fillStyle = 'rgba(255, 255, 255, 0.48)';
    ctx.fillRect(CUP_L + 7, CUP_T + 10, 12, CUP_B - CUP_T - 26);

    // Aim dotted ricochet ray
    if (aiming && !aiming.cancelled && aiming.path) {
      ctx.save();
      ctx.setLineDash([6, 7]);
      ctx.lineCap = 'round';
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(74, 53, 42, 0.52)';
      ctx.beginPath();
      ctx.moveTo(aiming.path[0].x, aiming.path[0].y);
      for (let i = 1; i < aiming.path.length; i++) {
        ctx.lineTo(aiming.path[i].x, aiming.path[i].y);
      }
      ctx.stroke();
      ctx.setLineDash([]);
      const tip = aiming.path[aiming.path.length - 1];
      ctx.beginPath();
      ctx.arc(tip.x, tip.y, R - 2, 0, Math.PI * 2);
      ctx.strokeStyle = BOBA_FLAVORS[curColor].rim;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    }

    // Grid pearls
    for (let r = 0; r < MAX_ROWS; r++) {
      for (let c = 0; c < rowCols(r); c++) {
        if (grid[r][c] >= 0) {
          const p = cellPos(r, c);
          drawPearl(p.x, p.y, R - 1, grid[r][c]);
        }
      }
    }

    // Falling orphan pearls
    for (const fp of fallingPearls) {
      drawPearl(fp.x, fp.y, R - 1, fp.color, 0.95);
    }

    // Active flying shot
    if (activeShot) {
      drawPearl(activeShot.x, activeShot.y, R - 1, activeShot.color);
    }

    ctx.restore();

    // Rim outline over cup clip
    rRect(ctx, CUP_L, CUP_T, CUP_R - CUP_L, CUP_B - CUP_T, 18);
    ctx.lineWidth = 2.2;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Launcher base & current pearl
    inkCard(ctx, LAUNCH_X - 30, LAUNCH_Y - 6, 60, 42, 18, CREAM, { lw: 2, shadowY: 2 });
    if (!activeShot && movesLeft > 0) {
      const hop = Math.sin(swapAnim * Math.PI) * 10;
      drawPearl(LAUNCH_X, LAUNCH_Y - hop, R, curColor);
    }

    // Bottom-left Next Pearl swap bubble
    ctx.save();
    ctx.beginPath();
    ctx.arc(NEXT_BUBBLE.x, NEXT_BUBBLE.y, NEXT_BUBBLE.r + 3, 0, Math.PI * 2);
    ctx.fillStyle = CREAM_PURE;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = INK;
    ctx.stroke();
    drawPearl(NEXT_BUBBLE.x, NEXT_BUBBLE.y - Math.sin(swapAnim * Math.PI) * 6, 13.5, nextColor);
    ctx.font = `700 8.5px ${FONT_STACK}`;
    ctx.fillStyle = INK;
    ctx.textAlign = 'center';
    ctx.fillText('SWAP', NEXT_BUBBLE.x, NEXT_BUBBLE.y + NEXT_BUBBLE.r + 12);
    ctx.restore();

    drawPillButton(ctx, FINISH_BTN, 'Finish', { bg: BUTTER_LT, fontSize: 11 });

    pool.draw(ctx);
    drawFloatingPopups(ctx, popups, dt);
    drawPartnerCursor(ctx, partnerCursor, host.partnerName);
    drawFeverRim(ctx, fever, LOGICAL_W, LOGICAL_H);
  }

  let rafId = 0;
  let lastTs = performance.now();
  function loop(ts) {
    if (destroyed) return;
    const power = typeof window !== 'undefined' ? window.__shPower : null;
    if ((typeof document !== 'undefined' && document.hidden) || power?.getProfile?.().mode === 'paused') {
      lastTs = ts;
      rafId = requestAnimationFrame(loop);
      return;
    }
    if (lastTs && power && !power.shouldRenderFrame(ts, lastTs)) {
      rafId = requestAnimationFrame(loop);
      return;
    }
    const rawDt = Math.min(0.055, Math.max(0.001, (ts - lastTs) / 1000));
    lastTs = ts;
    elapsed += rawDt;

    if (!consumeHitstop(juice, rawDt)) {
      const prevFever = fever.active;
      updateFeverState(fever, rawDt);
      if (prevFever && !fever.active) host.fever(false, 0);
      pool.update(rawDt);
      swapAnim = Math.max(0, swapAnim - rawDt * 4.5);

      if (activeShot) {
        const substeps = 4;
        const sdt = rawDt / substeps;
        let landed = false;
        for (let s = 0; s < substeps; s++) {
          activeShot.x += activeShot.vx * sdt;
          activeShot.y += activeShot.vy * sdt;
          if (activeShot.x <= CUP_L + R) {
            activeShot.x = CUP_L + R;
            activeShot.vx = Math.abs(activeShot.vx);
            host.sound('woodClick');
          } else if (activeShot.x >= CUP_R - R) {
            activeShot.x = CUP_R - R;
            activeShot.vx = -Math.abs(activeShot.vx);
            host.sound('woodClick');
          }
          if (activeShot.y <= CUP_T + 20) {
            activeShot.y = CUP_T + 20;
            landed = true;
            break;
          }
          for (let r = 0; r < MAX_ROWS; r++) {
            for (let c = 0; c < rowCols(r); c++) {
              if (grid[r][c] < 0) continue;
              const p = cellPos(r, c);
              if (Math.hypot(activeShot.x - p.x, activeShot.y - p.y) <= D - 3) {
                landed = true;
                break;
              }
            }
            if (landed) break;
          }
          if (landed) break;
        }
        if (landed) {
          const sh = activeShot;
          activeShot = null;
          snapShotToGrid(sh.x, sh.y, sh.color);
        }
      }

      for (let i = fallingPearls.length - 1; i >= 0; i--) {
        const fp = fallingPearls[i];
        fp.vy += 640 * rawDt;
        fp.x += fp.vx * rawDt;
        fp.y += fp.vy * rawDt;
        if (!fp.splashed && fp.y >= 314) {
          fp.splashed = true;
          pool.spawnBurst(fp.x, 316, 5, ['#FFFDF7', '#E6B980', BOBA_FLAVORS[fp.color].hi], {
            speed: 54,
            size: 2.5,
            life: 0.42,
          });
        }
        if (fp.y > CUP_B + 32) fallingPearls.splice(i, 1);
      }

      if (partnerCursor.active) {
        partnerCursor.x = lerp(partnerCursor.x, partnerCursor.tx, 0.22);
        partnerCursor.y = lerp(partnerCursor.y, partnerCursor.ty, 0.22);
        partnerCursor.alpha = Math.min(1, partnerCursor.alpha + rawDt * 4);
      } else {
        partnerCursor.alpha = Math.max(0, partnerCursor.alpha - rawDt * 2.5);
      }
    }

    render(rawDt);
    rafId = requestAnimationFrame(loop);
  }

  host.status('Drag to bounce a pearl, tap bubble to swap!');
  canvas.addEventListener('pointerdown', handlePointerDown);
  window.addEventListener('pointermove', handlePointerMove);
  window.addEventListener('pointerup', handlePointerUp);
  window.addEventListener('pointercancel', handlePointerUp);
  window.addEventListener('resize', resize);
  rafId = requestAnimationFrame(loop);

  return {
    destroy() {
      if (destroyed) return;
      destroyed = true;
      cancelAnimationFrame(rafId);
      canvas.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
      window.removeEventListener('resize', resize);
      cleanup();
    },
    handleNetPacket(packet) {
      if (!packet || destroyed || finished) return;
      if (packet.type === 'boba_cursor') {
        partnerCursor.tx = clamp(Number(packet.x) || 170, 10, LOGICAL_W - 10);
        partnerCursor.ty = clamp(Number(packet.y) || 200, 10, LOGICAL_H - 10);
        partnerCursor.active = Boolean(packet.active);
      } else if (packet.type === 'boba_wildcard') {
        curColor = 5;
        spawnPopup(popups, LAUNCH_X, LAUNCH_Y - 26, 'Partner Rainbow!', TERRACOTTA, { bg: '#FFE885' });
        host.sound('bell');
      }
    },
    getScore() {
      return score;
    },
    finishEarly() {
      finishGame('done');
    },
  };
}

// ============================================================================
// GAME 3: RIBBON-TIE BENTO PACK (12 Curated 5x4 Bento Puzzles)
// ============================================================================

const BENTO_FOODS = {
  o: { id: 'onigiri', name: 'Onigiri', fill: '#FFFDF7', hi: '#FFFFFF', edge: '#DFD2BE', buddy: ['c', 'e', 't'] },
  t: { id: 'tamago', name: 'Tamago', fill: '#F9DC6D', hi: '#FFF2B2', edge: '#D6A62F', buddy: ['e', 'o'] },
  c: { id: 'octo', name: 'Octo', fill: '#E47E66', hi: '#F8B8A8', edge: '#B64F38', buddy: ['o', 'b'] },
  e: { id: 'edamame', name: 'Edamame', fill: '#8CC47B', hi: '#CCEBC2', edge: '#5A924B', buddy: ['t', 'o'] },
  s: { id: 'sando', name: 'Sando', fill: '#F4A6B4', hi: '#FFDDE3', edge: '#CE6E82', buddy: ['m'] },
  m: { id: 'mochi', name: 'Mochi', fill: '#C8AEE3', hi: '#EFE3FA', edge: '#9170B5', buddy: ['s'] },
  b: { id: 'broccoli', name: 'Broccoli', fill: '#6CA667', hi: '#B0DAA9', edge: '#467441', buddy: ['c'] },
};

// 12 verified exact 5x4 = 20 cell bento puzzle layouts (7 connected pieces each!)
const BENTO_LAYOUTS = [
  ['oottt', 'oeees', 'ccmms', 'ccbbb'],
  ['ttoos', 'ttocs', 'eeecb', 'mmmbb'],
  ['cccss', 'oeess', 'ooomb', 'tttmb'],
  ['ooocc', 'toeee', 'tssbb', 'mmmbb'],
  ['ttees', 'tmess', 'omccb', 'ooocb'],
  ['oommb', 'ocmbb', 'tcees', 'ttess'],
  ['cccco', 'tteeo', 'tmmeb', 'sssbb'],
  ['sstto', 'sstoo', 'eeecc', 'mmbbb'],
  ['oottc', 'bootc', 'beemc', 'ssemm'],
  ['tooee', 'ttose', 'ccmsb', 'ccmbb'],
  ['bbbss', 'ottss', 'ootcc', 'eeemm'],
  ['mmooo', 'emtto', 'esstc', 'ebbcc'],
];

function extractBentoPieces(layout) {
  const map = new Map();
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 5; c++) {
      const ch = layout[r][c];
      if (!map.has(ch)) map.set(ch, []);
      map.get(ch).push([c, r]);
    }
  }
  const pieces = [];
  for (const [ch, rawCells] of map.entries()) {
    const minX = Math.min(...rawCells.map((p) => p[0]));
    const minY = Math.min(...rawCells.map((p) => p[1]));
    const norm = rawCells.map(([x, y]) => [x - minX, y - minY]);
    pieces.push({ key: ch, baseCells: norm, rot: 0, cells: norm, placed: null });
  }
  return pieces;
}

function rotateCells90(cells) {
  const rot = cells.map(([x, y]) => [-y, x]);
  const minX = Math.min(...rot.map((p) => p[0]));
  const minY = Math.min(...rot.map((p) => p[1]));
  return rot.map(([x, y]) => [x - minX, y - minY]);
}

function cellsDims(cells) {
  return {
    w: Math.max(...cells.map((p) => p[0])) + 1,
    h: Math.max(...cells.map((p) => p[1])) + 1,
  };
}

export function startBentoPackGame(canvas, callbacks = {}, coopOpts = {}) {
  const { ctx, resize, toLogical, cleanup } = setupGameCanvas(canvas);
  const host = createHostBridge('bentoPack', callbacks, coopOpts);
  const rng = createRng(host.seed);
  const juice = createJuiceState();
  const fever = createFeverState();
  const pool = createParticlePool(180);
  const popups = [];

  const COLS = 5;
  const ROWS = 4;
  const CELL = 46;
  const BOX_X = 55;
  const BOX_Y = 58;
  const BOX_W = COLS * CELL;
  const BOX_H = ROWS * CELL;
  const LIFT_Y = 36;
  const SERVE_BTN = { x: 252, y: 11, w: 76, h: 28 };

  let puzzleIdx = Math.floor(rng() * BENTO_LAYOUTS.length);
  let boxesPacked = 0;
  let score = 0;
  let buddySparkles = 0;
  let hadFever = false;
  let finished = false;
  let destroyed = false;
  let elapsed = 0;
  let wrapAnim = -1; // 0..1.75s ribbon bow wrap
  let pieces = [];
  let drag = null;
  let partnerCursor = { x: 170, y: 150, tx: 170, ty: 150, alpha: 0, active: false };

  const TRAY_SLOTS = [];
  for (let i = 0; i < 7; i++) {
    const col = i < 4 ? i : i - 4;
    const row = i < 4 ? 0 : 1;
    const w = i < 4 ? 76 : 102;
    const startX = i < 4 ? 14 : 16;
    TRAY_SLOTS.push({ x: startX + col * (w + 4), y: 282 + row * 54, w, h: 48 });
  }

  function loadBox() {
    const layout = BENTO_LAYOUTS[puzzleIdx % BENTO_LAYOUTS.length];
    pieces = extractBentoPieces(layout);
    for (const p of pieces) {
      const spins = 1 + Math.floor(rng() * 3);
      let cur = p.baseCells;
      for (let s = 0; s < spins; s++) cur = rotateCells90(cur);
      p.rot = spins % 4;
      p.cells = cur;
      p.placed = null;
    }
    wrapAnim = -1;
  }

  function buildGrid(excludePiece = null) {
    const g = Array.from({ length: ROWS }, () => Array(COLS).fill(null));
    for (const p of pieces) {
      if (p === excludePiece || !p.placed) continue;
      for (const [dx, dy] of p.cells) {
        const r = p.placed.r + dy;
        const c = p.placed.c + dx;
        if (r >= 0 && r < ROWS && c >= 0 && c < COLS) g[r][c] = p.key;
      }
    }
    return g;
  }

  function canPlaceBento(piece, r0, c0, exclude = piece) {
    const g = buildGrid(exclude);
    for (const [dx, dy] of piece.cells) {
      const r = r0 + dy;
      const c = c0 + dx;
      if (r < 0 || r >= ROWS || c < 0 || c >= COLS) return false;
      if (g[r][c] !== null) return false;
    }
    return true;
  }

  function countBuddyPairs(piece, r0, c0) {
    const g = buildGrid(piece);
    const meta = BENTO_FOODS[piece.key];
    const seen = new Set();
    let count = 0;
    for (const [dx, dy] of piece.cells) {
      const r = r0 + dy;
      const c = c0 + dx;
      for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nr = r + dr;
        const nc = c + dc;
        if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS) continue;
        const nb = g[nr][nc];
        if (nb && meta.buddy.includes(nb) && !seen.has(nb)) {
          seen.add(nb);
          count += 1;
        }
      }
    }
    return count;
  }

  function snapBento(piece, px, py) {
    const dims = cellsDims(piece.cells);
    const rawC = (px - BOX_X) / CELL - dims.w / 2;
    const rawR = (py - BOX_Y) / CELL - dims.h / 2;
    const bc = Math.round(rawC);
    const br = Math.round(rawR);
    if (canPlaceBento(piece, br, bc)) return { r: br, c: bc };
    let best = null;
    let bd = 0.85;
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        const rr = br + dr;
        const cc = bc + dc;
        const d = Math.hypot(rr - rawR, cc - rawC);
        if (d < bd && canPlaceBento(piece, rr, cc)) {
          bd = d;
          best = { r: rr, c: cc };
        }
      }
    }
    return best;
  }

  function checkBoxComplete() {
    if (pieces.every((p) => p.placed !== null) && wrapAnim < 0) {
      wrapAnim = 0;
      boxesPacked += 1;
      const bonus = Math.round(110 * getFeverMultiplier(fever));
      score += bonus;
      const trig = addFeverCharge(fever, 45);
      if (trig) {
        hadFever = true;
        host.fever(true, fever.charge);
      }
      playCozyHaptic('win');
      host.sound('celebrate');
      pool.spawnBurst(BOX_X + BOX_W / 2, BOX_Y + BOX_H / 2, 24, [ROSE_LT, BUTTER_LT, SAGE_LT, CREAM_PURE], {
        speed: 112,
        size: 4,
        life: 0.78,
      });
      spawnPopup(popups, BOX_X + BOX_W / 2, BOX_Y + 28, `BENTO WRAPPED +${bonus}!`, INK, {
        bg: ROSE_LT,
        fontSize: 12.5,
      });
      host.status('Tied with a satin bow! Next box coming!');
      host.progress({ score, boxesPacked, buddySparkles });
      host.send({ type: 'bento_wrap', box: boxesPacked });
    }
  }

  function finishGame() {
    if (finished || destroyed) return;
    finished = true;
    playCozyHaptic('win');
    host.sound('celebrate');
    const coins = Math.min(76, 14 + boxesPacked * 18 + Math.floor(score / 40));
    const oak = Math.min(4, 1 + boxesPacked);
    const berries = Math.min(4, 1 + Math.floor(buddySparkles / 2));
    const yarn = Math.min(3, 1 + Math.floor(boxesPacked / 2));
    const stars = makeStars(score, 80, 220, 380);
    host.complete({
      title: boxesPacked >= 2 ? 'Ribbon Bento Chef!' : 'Cozy Bento Served!',
      summary: `${boxesPacked} boxes tied | ${buddySparkles} buddy sparkles`,
      score,
      coins,
      stars,
      materials: { oak, berries, yarn },
      oak,
      berries,
      yarn,
      boxesPacked,
      hadFever,
    });
  }

  function drawFoodCell(x, y, size, key, isCenter = false) {
    const food = BENTO_FOODS[key];
    rRect(ctx, x + 2, y + 2, size - 4, size - 4, Math.max(6, size * 0.24));
    ctx.fillStyle = food.fill;
    ctx.fill();
    // Bottom shading
    rRect(ctx, x + 3, y + size - 9, size - 6, 6, 3);
    ctx.fillStyle = food.edge;
    ctx.fill();
    // Highlight
    rRect(ctx, x + 6, y + 5, Math.max(5, size - 14), Math.max(4, size * 0.2), 3);
    ctx.fillStyle = food.hi;
    ctx.fill();
    rRect(ctx, x + 2, y + 2, size - 4, size - 4, Math.max(6, size * 0.24));
    ctx.lineWidth = 1.9;
    ctx.strokeStyle = INK;
    ctx.stroke();

    if (isCenter && size >= 18) {
      const cx = x + size / 2;
      const cy = y + size / 2;
      if (key === 'o') {
        // Nori strip
        ctx.fillStyle = '#3B4539';
        ctx.fillRect(cx - 5, cy + 2, 10, 8);
      } else if (key === 's') {
        // Berry dot
        ctx.beginPath();
        ctx.arc(cx, cy, 4.5, 0, Math.PI * 2);
        ctx.fillStyle = '#DE4E64';
        ctx.fill();
      } else if (key === 't') {
        // Swirl line
        ctx.beginPath();
        ctx.arc(cx, cy, 5, 0.2, Math.PI * 1.6);
        ctx.strokeStyle = '#C98A22';
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }
      // Cute sleepy eyes
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.arc(cx - 4.5, cy - 1.5, 1.4, 0, Math.PI * 2);
      ctx.arc(cx + 4.5, cy - 1.5, 1.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(242, 130, 145, 0.65)';
      ctx.beginPath();
      ctx.arc(cx - 7.5, cy + 1.2, 2.1, 0, Math.PI * 2);
      ctx.arc(cx + 7.5, cy + 1.2, 2.1, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawPieceCells(piece, ox, oy, cellSize, alpha = 1) {
    ctx.save();
    ctx.globalAlpha = alpha;
    for (let i = 0; i < piece.cells.length; i++) {
      const [dx, dy] = piece.cells[i];
      drawFoodCell(ox + dx * cellSize, oy + dy * cellSize, cellSize, piece.key, i === 0);
    }
    ctx.restore();
  }

  function hitTestPlacedPiece(px, py) {
    for (let i = pieces.length - 1; i >= 0; i--) {
      const p = pieces[i];
      if (!p.placed) continue;
      for (const [dx, dy] of p.cells) {
        const cx = BOX_X + (p.placed.c + dx) * CELL;
        const cy = BOX_Y + (p.placed.r + dy) * CELL;
        if (px >= cx && px <= cx + CELL && py >= cy && py <= cy + CELL) return i;
      }
    }
    return -1;
  }

  function handlePointerDown(e) {
    if (finished || destroyed || wrapAnim >= 0) return;
    const pt = toLogical(e.clientX, e.clientY);
    if (e.pointerId !== undefined && canvas.setPointerCapture) {
      try { canvas.setPointerCapture(e.pointerId); } catch { /* ignore */ }
    }

    if (pointInRect(pt.x, pt.y, SERVE_BTN)) {
      finishGame();
      return;
    }

    // Check inside bento box first
    const hitIdx = hitTestPlacedPiece(pt.x, pt.y);
    if (hitIdx >= 0) {
      const p = pieces[hitIdx];
      drag = {
        idx: hitIdx,
        pointerId: e.pointerId,
        startX: pt.x,
        startY: pt.y,
        curX: pt.x,
        curY: pt.y,
        moved: false,
        prevPlaced: { ...p.placed },
        snap: null,
      };
      p.placed = null;
      host.sound('boop');
      return;
    }

    // Check tray slots
    for (let i = 0; i < pieces.length; i++) {
      if (pieces[i].placed) continue;
      if (pointInRect(pt.x, pt.y, TRAY_SLOTS[i])) {
        drag = {
          idx: i,
          pointerId: e.pointerId,
          startX: pt.x,
          startY: pt.y,
          curX: pt.x,
          curY: pt.y,
          moved: false,
          prevPlaced: null,
          snap: null,
        };
        host.sound('boop');
        return;
      }
    }
  }

  function handlePointerMove(e) {
    if (finished || destroyed) return;
    const pt = toLogical(e.clientX, e.clientY);
    host.sendCursor('bento_cursor', pt.x, pt.y, Boolean(drag));
    if (!drag || (e.pointerId !== undefined && drag.pointerId !== e.pointerId)) return;
    drag.curX = pt.x;
    drag.curY = pt.y;
    if (Math.hypot(pt.x - drag.startX, pt.y - drag.startY) >= 8) drag.moved = true;
    if (drag.moved) {
      drag.snap = snapBento(pieces[drag.idx], pt.x, pt.y - LIFT_Y);
    }
  }

  function handlePointerUp(e) {
    if (!drag) return;
    if (e.pointerId !== undefined && drag.pointerId !== e.pointerId) return;
    const d = drag;
    drag = null;
    const p = pieces[d.idx];
    if (!p) return;

    if (!d.moved) {
      // Tap to rotate 90deg!
      p.cells = rotateCells90(p.cells);
      p.rot = (p.rot + 1) % 4;
      host.sound('woodClick');
      playCozyHaptic('soft');
      if (d.prevPlaced && canPlaceBento(p, d.prevPlaced.r, d.prevPlaced.c)) {
        p.placed = d.prevPlaced;
      } else {
        spawnPopup(popups, d.curX, d.curY - 12, 'Rotated!', INK, { bg: CREAM_PURE, fontSize: 10 });
      }
      return;
    }

    const snap = d.snap || snapBento(p, d.curX, d.curY - LIFT_Y);
    if (snap) {
      p.placed = snap;
      const buddies = countBuddyPairs(p, snap.r, snap.c);
      const pts = Math.round((15 + buddies * 20) * getFeverMultiplier(fever));
      score += pts;
      host.sound(buddies > 0 ? 'bell' : 'woodClick');
      playCozyHaptic(buddies > 0 ? 'pop' : 'soft');
      if (buddies > 0) {
        buddySparkles += buddies;
        pool.spawnBurst(BOX_X + (snap.c + 0.5) * CELL, BOX_Y + (snap.r + 0.5) * CELL, 10, [BUTTER_LT, ROSE_LT, CREAM_PURE], {
          speed: 62,
          size: 3.4,
        });
        spawnPopup(popups, BOX_X + (snap.c + 0.5) * CELL, BOX_Y + snap.r * CELL + 12, `Buddy +${pts}!`, INK, {
          bg: BUTTER_LT,
          fontSize: 11,
        });
      }
      host.send({ type: 'bento_place', idx: d.idx, r: snap.r, c: snap.c, rot: p.rot });
      checkBoxComplete();
    } else {
      p.placed = null;
      host.sound('paper');
    }
  }

  function render(dt) {
    drawWarmBg(ctx, '#FFF8EE', '#FCEAD6', '#F4DCC2', 19);

    inkCard(ctx, 12, 11, 118, 28, 14, CREAM_PURE, { lw: 1.9, shadowY: 2 });
    ctx.font = `700 12px ${FONT_STACK}`;
    ctx.fillStyle = INK;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`Bento #${boxesPacked + 1}`, 71, 25.5);

    inkCard(ctx, 138, 11, 106, 28, 14, BUTTER_LT, { lw: 1.9, shadowY: 2 });
    ctx.fillText(`Score ${score}`, 191, 25.5);

    drawPillButton(ctx, SERVE_BTN, 'Serve', {
      bg: boxesPacked >= 1 ? ROSE_LT : '#F5E8D8',
      fontSize: 11,
      lw: 1.9,
    });

    // Wooden lacquer bento box
    inkCard(ctx, BOX_X - 12, BOX_Y - 10, BOX_W + 24, BOX_H + 20, 18, '#B85B43', {
      lw: 2.6,
      shadowY: 5,
    });
    inkCard(ctx, BOX_X - 4, BOX_Y - 4, BOX_W + 8, BOX_H + 8, 11, '#6E4735', {
      lw: 1.8,
      shadowY: 0,
    });

    // Inner parchment cells
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        rRect(ctx, BOX_X + c * CELL + 1, BOX_Y + r * CELL + 1, CELL - 2, CELL - 2, 6);
        ctx.fillStyle = (r + c) % 2 === 0 ? '#FFF7E8' : '#F8ECD6';
        ctx.fill();
        ctx.lineWidth = 1;
        ctx.strokeStyle = 'rgba(110, 71, 53, 0.28)';
        ctx.stroke();
      }
    }

    // Placed pieces
    for (let i = 0; i < pieces.length; i++) {
      const p = pieces[i];
      if (!p.placed) continue;
      drawPieceCells(p, BOX_X + p.placed.c * CELL, BOX_Y + p.placed.r * CELL, CELL, 1);
    }

    // Ghost preview
    if (drag && drag.moved && drag.snap) {
      drawPieceCells(pieces[drag.idx], BOX_X + drag.snap.c * CELL, BOX_Y + drag.snap.r * CELL, CELL, 0.45);
    }

    // Satin ribbon bow-tie wrap animation!
    if (wrapAnim >= 0) {
      const prog = clamp(wrapAnim / 0.65, 0, 1);
      const ease = easeOutCubic(prog);
      const cx = BOX_X + BOX_W / 2;
      const cy = BOX_Y + BOX_H / 2;
      ctx.save();
      ctx.fillStyle = '#F28DA1';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      // Horizontal ribbon
      const rw = (BOX_W + 24) * ease;
      rRect(ctx, cx - rw / 2, cy - 11, rw, 22, 4);
      ctx.fill();
      ctx.stroke();
      // Vertical ribbon
      const rh = (BOX_H + 20) * ease;
      rRect(ctx, cx - 11, cy - rh / 2, 22, rh, 4);
      ctx.fill();
      ctx.stroke();
      if (wrapAnim > 0.35) {
        const bs = easeOutBack(clamp((wrapAnim - 0.35) / 0.35, 0, 1));
        ctx.translate(cx, cy);
        ctx.scale(bs, bs);
        ctx.beginPath();
        ctx.ellipse(-20, -4, 20, 13, -0.35, 0, Math.PI * 2);
        ctx.ellipse(20, -4, 20, 13, 0.35, 0, Math.PI * 2);
        ctx.fillStyle = '#F7A8B8';
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 0, 10, 0, Math.PI * 2);
        ctx.fillStyle = '#E8708A';
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }

    // Buddy cue strip
    inkCard(ctx, 22, 250, 296, 22, 11, '#FFF5DC', { lw: 1.5, shadowY: 1 });
    ctx.font = `700 10px ${FONT_STACK}`;
    ctx.fillStyle = INK_SOFT;
    ctx.textAlign = 'center';
    ctx.fillText(`Tap food to rotate 90deg | Best Buddies: ${buddySparkles}`, 170, 261.5);

    // Bottom linen tray
    inkCard(ctx, 10, 276, 320, 116, 16, CREAM, { lw: 2, shadowY: 3 });

    for (let i = 0; i < pieces.length; i++) {
      const slot = TRAY_SLOTS[i];
      rRect(ctx, slot.x, slot.y, slot.w, slot.h, 10);
      ctx.fillStyle = '#F3E7D4';
      ctx.fill();
      ctx.lineWidth = 1.2;
      ctx.strokeStyle = 'rgba(74, 53, 42, 0.2)';
      ctx.stroke();

      const p = pieces[i];
      if (p.placed || (drag && drag.idx === i)) continue;
      const dims = cellsDims(p.cells);
      const cs = Math.min(18, Math.floor((slot.w - 12) / dims.w), Math.floor((slot.h - 10) / dims.h));
      const ox = slot.x + (slot.w - dims.w * cs) / 2;
      const oy = slot.y + (slot.h - dims.h * cs) / 2;
      drawPieceCells(p, ox, oy, cs, 1);
    }

    // Dragged piece with 36px thumb lift
    if (drag) {
      const p = pieces[drag.idx];
      const dims = cellsDims(p.cells);
      const ly = drag.moved ? drag.curY - LIFT_Y : drag.curY;
      ctx.save();
      ctx.shadowColor = 'rgba(74, 53, 42, 0.24)';
      ctx.shadowBlur = 10;
      ctx.shadowOffsetY = 6;
      drawPieceCells(p, drag.curX - (dims.w * CELL) / 2, ly - (dims.h * CELL) / 2, CELL, 0.96);
      ctx.restore();
    }

    pool.draw(ctx);
    drawFloatingPopups(ctx, popups, dt);
    drawPartnerCursor(ctx, partnerCursor, host.partnerName);
    drawFeverRim(ctx, fever, LOGICAL_W, LOGICAL_H);
  }

  let rafId = 0;
  let lastTs = performance.now();
  function loop(ts) {
    if (destroyed) return;
    const power = typeof window !== 'undefined' ? window.__shPower : null;
    if ((typeof document !== 'undefined' && document.hidden) || power?.getProfile?.().mode === 'paused') {
      lastTs = ts;
      rafId = requestAnimationFrame(loop);
      return;
    }
    if (lastTs && power && !power.shouldRenderFrame(ts, lastTs)) {
      rafId = requestAnimationFrame(loop);
      return;
    }
    const rawDt = Math.min(0.055, Math.max(0.001, (ts - lastTs) / 1000));
    lastTs = ts;
    elapsed += rawDt;

    if (!consumeHitstop(juice, rawDt)) {
      const prevFever = fever.active;
      updateFeverState(fever, rawDt);
      if (prevFever && !fever.active) host.fever(false, 0);
      pool.update(rawDt);

      if (wrapAnim >= 0) {
        wrapAnim += rawDt;
        if (wrapAnim >= 1.55) {
          puzzleIdx += 1;
          loadBox();
        }
      }

      if (partnerCursor.active) {
        partnerCursor.x = lerp(partnerCursor.x, partnerCursor.tx, 0.22);
        partnerCursor.y = lerp(partnerCursor.y, partnerCursor.ty, 0.22);
        partnerCursor.alpha = Math.min(1, partnerCursor.alpha + rawDt * 4);
      } else {
        partnerCursor.alpha = Math.max(0, partnerCursor.alpha - rawDt * 2.5);
      }
    }

    render(rawDt);
    rafId = requestAnimationFrame(loop);
  }

  loadBox();
  host.status('Drag foods to pack, tap a food to rotate!');
  canvas.addEventListener('pointerdown', handlePointerDown);
  window.addEventListener('pointermove', handlePointerMove);
  window.addEventListener('pointerup', handlePointerUp);
  window.addEventListener('pointercancel', handlePointerUp);
  window.addEventListener('resize', resize);
  rafId = requestAnimationFrame(loop);

  return {
    destroy() {
      if (destroyed) return;
      destroyed = true;
      cancelAnimationFrame(rafId);
      canvas.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
      window.removeEventListener('resize', resize);
      cleanup();
    },
    handleNetPacket(packet) {
      if (!packet || destroyed || finished) return;
      if (packet.type === 'bento_cursor') {
        partnerCursor.tx = clamp(Number(packet.x) || 170, 10, LOGICAL_W - 10);
        partnerCursor.ty = clamp(Number(packet.y) || 150, 10, LOGICAL_H - 10);
        partnerCursor.active = Boolean(packet.active);
      } else if (packet.type === 'bento_place' && pieces[packet.idx]) {
        const p = pieces[packet.idx];
        let cur = p.baseCells;
        const rot = ((Number(packet.rot) || 0) % 4 + 4) % 4;
        for (let s = 0; s < rot; s++) cur = rotateCells90(cur);
        p.rot = rot;
        p.cells = cur;
        if (canPlaceBento(p, Number(packet.r), Number(packet.c))) {
          p.placed = { r: Number(packet.r), c: Number(packet.c) };
          checkBoxComplete();
        }
      }
    },
    getScore() {
      return score;
    },
    finishEarly() {
      finishGame();
    },
  };
}

// ============================================================================
// GAME 4: KAYA TOAST FLIP & BUTTER (Hawker Cafe Griddle Rhythm)
// ============================================================================

export function startKayaToastGame(canvas, callbacks = {}, coopOpts = {}) {
  const { ctx, resize, toLogical, cleanup } = setupGameCanvas(canvas);
  const host = createHostBridge('kayaToast', callbacks, coopOpts);
  const rng = createRng(host.seed);
  const juice = createJuiceState();
  const fever = createFeverState();
  const pool = createParticlePool(180);
  const popups = [];

  const SLOTS = [
    { cx: 74, cy: 132, w: 74, h: 92 },
    { cx: 170, cy: 132, w: 74, h: 92 },
    { cx: 266, cy: 132, w: 74, h: 92 },
  ];
  const PLATE = { cx: 170, cy: 278, rx: 94, ry: 52 };
  const FINISH_BTN = { x: 222, y: 353, w: 104, h: 32 };
  const GOAL_ORDERS = 10;

  const toasts = SLOTS.map((_, i) => ({
    cook: i * 0.22,
    speed: 0.14 + rng() * 0.05,
    respawn: 0,
    steamPhase: rng() * Math.PI * 2,
  }));

  let flying = null; // { fromIdx, t, quality, cook }
  let plated = null; // { quality, butterProg, swipePoints, serveAnim, butterDone }
  let swipe = null; // { pointerId, startX, lastX, y, path }
  let timeLeft = 60;
  let ordersServed = 0;
  let perfectFlips = 0;
  let streak = 0;
  let score = 0;
  let hadFever = false;
  let finished = false;
  let destroyed = false;
  let elapsed = 0;
  let endDelayTimer = -1;
  let partnerCursor = { x: 170, y: 200, tx: 170, ty: 200, alpha: 0, active: false };
  let partnerHelped = false;

  function toastColor(cook) {
    if (cook < 0.34) return { fill: '#FFF4DA', crust: '#E3B67A' };
    if (cook < 0.52) return { fill: '#F6D4A0', crust: '#CA8E4C' };
    if (cook <= 0.8) return { fill: '#E39A44', crust: '#A86224' };
    return { fill: '#8B5432', crust: '#552E18' };
  }

  function flipQuality(cook) {
    if (cook >= 0.52 && cook <= 0.8) return 'perfect';
    if (cook >= 0.3 && cook < 0.52) return 'blush';
    if (cook > 0.8) return 'crisp';
    return 'pale';
  }

  function drawBreadSlice(cx, cy, w, h, cook, rot = 0, scale = 1, butterAmt = 0) {
    const col = toastColor(cook);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);
    ctx.scale(scale, scale);

    // Crust outer
    rRect(ctx, -w / 2, -h / 2, w, h, 14);
    ctx.fillStyle = col.crust;
    ctx.fill();
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Inner crumb
    rRect(ctx, -w / 2 + 6, -h / 2 + 6, w - 12, h - 12, 10);
    ctx.fillStyle = col.fill;
    ctx.fill();

    // Crosshatch toast marks when golden
    if (cook >= 0.45) {
      ctx.strokeStyle = cook > 0.8 ? 'rgba(60, 32, 16, 0.35)' : 'rgba(168, 98, 36, 0.25)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-w * 0.24, -h * 0.18);
      ctx.lineTo(w * 0.24, h * 0.18);
      ctx.moveTo(w * 0.24, -h * 0.18);
      ctx.lineTo(-w * 0.24, h * 0.18);
      ctx.stroke();
    }

    // Slathered green kaya jam ribbon
    if (butterAmt > 0.01) {
      const kw = (w - 22) * clamp(butterAmt, 0, 1);
      rRect(ctx, -w / 2 + 11, -18, kw, 36, 12);
      ctx.fillStyle = '#8BC46C';
      ctx.fill();
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = '#53823B';
      ctx.stroke();
      // Shine
      if (kw > 18) {
        rRect(ctx, -w / 2 + 16, -12, kw - 12, 7, 4);
        ctx.fillStyle = 'rgba(255, 255, 240, 0.52)';
        ctx.fill();
      }
      // Melting butter pat at center
      if (butterAmt >= 0.92) {
        rRect(ctx, -15, -13, 30, 26, 6);
        ctx.fillStyle = '#FFE478';
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = INK;
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function finishGame() {
    if (finished || destroyed) return;
    finished = true;
    playCozyHaptic('win');
    host.sound('celebrate');
    const coins = Math.min(76, 14 + ordersServed * 5 + perfectFlips * 3 + Math.floor(score / 40));
    const oak = Math.min(4, 1 + Math.floor(ordersServed / 3));
    const berries = Math.min(4, 1 + Math.floor(perfectFlips / 3));
    const yarn = Math.min(3, streak >= 3 ? 2 : 1);
    const stars = makeStars(score, 120, 280, 460);
    host.complete({
      title: ordersServed >= GOAL_ORDERS ? 'Hawker Toast Master!' : 'Warm Kaya Shift!',
      summary: `${ordersServed} orders | ${perfectFlips} golden flips`,
      score,
      coins,
      stars,
      materials: { oak, berries, yarn },
      oak,
      berries,
      yarn,
      toastServed: ordersServed,
      perfectFlips,
      hadFever,
    });
  }

  function completeButterServe() {
    if (!plated || plated.butterDone) return;
    plated.butterDone = true;
    plated.butterProg = 1;
    plated.serveAnim = 0;
    ordersServed += 1;
    streak += 1;
    const base = plated.quality === 'perfect' ? 40 : plated.quality === 'blush' ? 26 : 18;
    const bonus = partnerHelped ? 15 : 0;
    partnerHelped = false;
    const pts = Math.round((base + streak * 4 + bonus) * getFeverMultiplier(fever));
    score += pts;

    const trig = addFeverCharge(fever, plated.quality === 'perfect' ? 28 : 16);
    if (trig) {
      hadFever = true;
      host.fever(true, fever.charge);
      spawnPopup(popups, LOGICAL_W / 2, 198, 'GOLDEN HOUR x1.5!', INK, { bg: '#FFE885', fontSize: 12 });
    }
    triggerHitstop(juice, plated.quality === 'perfect' ? 32 : 20);
    playCozyHaptic('pop');
    host.sound('syrup');
    pool.spawnBurst(PLATE.cx, PLATE.cy, 14, ['#9ED87B', '#FFE885', CREAM_PURE], { speed: 78, size: 3.4 });
    spawnPopup(
      popups,
      PLATE.cx,
      PLATE.cy - 44,
      bonus > 0 ? `+${pts} Team Kaya!` : `+${pts} Served!`,
      INK,
      { bg: '#E3F5CE' }
    );
    host.progress({ score, ordersServed, streak });
    host.send({ type: 'kaya_butter', orders: ordersServed });

    if (ordersServed >= GOAL_ORDERS && endDelayTimer < 0) {
      endDelayTimer = 0.55;
    }
  }

  function handlePointerDown(e) {
    if (finished || destroyed) return;
    const pt = toLogical(e.clientX, e.clientY);
    if (e.pointerId !== undefined && canvas.setPointerCapture) {
      try { canvas.setPointerCapture(e.pointerId); } catch { /* ignore */ }
    }

    if (pointInRect(pt.x, pt.y, FINISH_BTN)) {
      finishGame();
      return;
    }

    // Beat 2: swipe horizontally across plated toast
    if (plated && !plated.butterDone && pt.y >= 205 && pt.y <= 345) {
      swipe = { pointerId: e.pointerId, startX: pt.x, lastX: pt.x, y: pt.y, span: 0 };
      return;
    }

    // Beat 1: tap a toast slice on the griddle to flip to plate
    if (pt.y >= 62 && pt.y <= 198) {
      for (let i = 0; i < 3; i++) {
        const s = SLOTS[i];
        if (Math.abs(pt.x - s.cx) <= s.w * 0.56 && Math.abs(pt.y - s.cy) <= s.h * 0.56) {
          const t = toasts[i];
          if (t.respawn > 0) return;
          if (plated || flying) {
            spawnPopup(popups, PLATE.cx, PLATE.cy - 48, 'Swipe kaya first!', TERRACOTTA, { bg: CREAM_PURE, fontSize: 10.5 });
            return;
          }
          const q = flipQuality(t.cook);
          if (q === 'perfect') {
            perfectFlips += 1;
            host.sound('bell');
            spawnPopup(popups, s.cx, s.cy - 42, 'PERFECT FLIP!', INK, { bg: BUTTER_LT });
          } else {
            host.sound('woodClick');
            spawnPopup(popups, s.cx, s.cy - 42, q === 'blush' ? 'Toasty!' : q === 'crisp' ? 'Crispy!' : 'Warm!', INK, {
              bg: CREAM_PURE,
              fontSize: 10.5,
            });
          }
          flying = { fromIdx: i, t: 0, quality: q, cook: t.cook };
          t.respawn = 1.1;
          t.cook = 0;
          t.speed = 0.14 + rng() * 0.06;
          playCozyHaptic(q === 'perfect' ? 'pop' : 'soft');
          host.send({ type: 'kaya_flip', idx: i, quality: q });
          return;
        }
      }
    }
  }

  function handlePointerMove(e) {
    if (finished || destroyed) return;
    const pt = toLogical(e.clientX, e.clientY);
    host.sendCursor('kaya_cursor', pt.x, pt.y, Boolean(swipe));
    if (!swipe || !plated || plated.butterDone) return;
    if (e.pointerId !== undefined && swipe.pointerId !== e.pointerId) return;
    swipe.span += Math.abs(pt.x - swipe.lastX);
    swipe.lastX = pt.x;
    plated.butterProg = clamp(swipe.span / 46, 0, 1);
    if (plated.butterProg >= 1) {
      swipe = null;
      completeButterServe();
    }
  }

  function handlePointerUp(e) {
    if (!swipe) return;
    if (e.pointerId !== undefined && swipe.pointerId !== e.pointerId) return;
    swipe = null;
  }

  function render(dt) {
    drawWarmBg(ctx, '#FFF7EA', '#FBE7CE', '#ECCDA8', 27);

    drawHeaderBar(ctx, 'Kaya Toast', `${score}`, {
      titleW: 112,
      centerText: `${ordersServed}/${GOAL_ORDERS} | ${Math.ceil(timeLeft)}s`,
      centerX: 128,
      centerW: 104,
      centerBg: timeLeft <= 10 ? ROSE_LT : '#FFF2D6',
      rightW: 84,
    });

    // Sunlit hawker griddle pan
    inkCard(ctx, 16, 62, 308, 138, 22, '#514039', { lw: 2.6, shadowY: 4 });
    inkCard(ctx, 24, 70, 292, 122, 16, '#624E46', { lw: 1.5, shadowY: 0 });

    // Subtle griddle grill ridges
    ctx.strokeStyle = 'rgba(255, 232, 198, 0.08)';
    ctx.lineWidth = 3;
    for (let x = 38; x < 304; x += 22) {
      ctx.beginPath();
      ctx.moveTo(x, 78);
      ctx.lineTo(x, 184);
      ctx.stroke();
    }

    for (let i = 0; i < 3; i++) {
      const s = SLOTS[i];
      const t = toasts[i];
      if (t.respawn > 0) {
        rRect(ctx, s.cx - 32, s.cy - 40, 64, 80, 12);
        ctx.strokeStyle = 'rgba(255, 240, 220, 0.2)';
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]);
        ctx.stroke();
        ctx.setLineDash([]);
        continue;
      }

      const q = flipQuality(t.cook);
      if (q === 'perfect') {
        const pulse = 0.5 + 0.5 * Math.sin(elapsed * 8);
        rRect(ctx, s.cx - 41 - pulse * 2, s.cy - 50 - pulse * 2, 82 + pulse * 4, 100 + pulse * 4, 18);
        ctx.strokeStyle = `rgba(255, 214, 78, ${0.7 + pulse * 0.3})`;
        ctx.lineWidth = 3.5;
        ctx.stroke();
      }
      drawBreadSlice(s.cx, s.cy, s.w, s.h, t.cook, 0, 1, 0);

      // Doneness halo bar underneath
      const bx = s.cx - 30;
      const by = s.cy + 50;
      rRect(ctx, bx, by, 60, 6, 3);
      ctx.fillStyle = '#3B2C26';
      ctx.fill();
      rRect(ctx, bx + 31, by, 17, 6, 2);
      ctx.fillStyle = 'rgba(255, 216, 92, 0.55)';
      ctx.fill();
      const fillW = Math.max(4, clamp(t.cook, 0, 1) * 60);
      rRect(ctx, bx, by, fillW, 6, 3);
      ctx.fillStyle = q === 'perfect' ? '#FFD452' : q === 'crisp' ? '#B86A38' : '#FFF1C8';
      ctx.fill();

      // Steam curls
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 250, 240, 0.45)';
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      const sy = s.cy - 34 - ((elapsed * 20 + t.steamPhase * 6) % 24);
      ctx.beginPath();
      ctx.moveTo(s.cx - 10, sy + 12);
      ctx.quadraticCurveTo(s.cx - 4, sy + 6, s.cx - 10, sy);
      ctx.moveTo(s.cx + 12, sy + 15);
      ctx.quadraticCurveTo(s.cx + 18, sy + 9, s.cx + 12, sy + 3);
      ctx.stroke();
      ctx.restore();

      if (q === 'perfect') {
        ctx.font = `700 10px ${FONT_STACK}`;
        ctx.fillStyle = '#FFE482';
        ctx.textAlign = 'center';
        ctx.fillText('FLIP!', s.cx, s.cy - 54);
      }
    }

    // Wooden serving counter & ceramic plate
    inkCard(ctx, 10, 214, 320, 128, 18, '#E6C29A', { lw: 2.2, shadowY: 3 });
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(PLATE.cx, PLATE.cy + 4, PLATE.rx, PLATE.ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(74, 53, 42, 0.16)';
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(PLATE.cx, PLATE.cy, PLATE.rx, PLATE.ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = CREAM_PURE;
    ctx.fill();
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = INK;
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(PLATE.cx, PLATE.cy, PLATE.rx - 14, PLATE.ry - 11, 0, 0, Math.PI * 2);
    ctx.strokeStyle = '#9BC294';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();

    // Plated toast awaiting kaya swipe!
    if (plated) {
      const offX = plated.butterDone ? easeOutCubic(clamp(plated.serveAnim / 0.36, 0, 1)) * 220 : 0;
      drawBreadSlice(PLATE.cx + offX, PLATE.cy - 6, 106, 78, plated.cook, 0, 1, plated.butterProg);
      if (!plated.butterDone) {
        // Horizontal swipe arrow cue
        const ax = Math.sin(elapsed * 5) * 16;
        ctx.save();
        ctx.strokeStyle = '#53823B';
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(PLATE.cx - 38 + ax * 0.4, PLATE.cy + 44);
        ctx.lineTo(PLATE.cx + 38 + ax * 0.4, PLATE.cy + 44);
        ctx.lineTo(PLATE.cx + 30 + ax * 0.4, PLATE.cy + 38);
        ctx.stroke();
        ctx.font = `700 10.5px ${FONT_STACK}`;
        ctx.fillStyle = INK;
        ctx.textAlign = 'center';
        ctx.fillText('SWIPE KAYA!', PLATE.cx, PLATE.cy + 46);
        ctx.restore();
      }
    } else if (!flying) {
      ctx.font = `700 11px ${FONT_STACK}`;
      ctx.fillStyle = INK_SOFT;
      ctx.textAlign = 'center';
      ctx.fillText('Tap glowing toast to plate', PLATE.cx, PLATE.cy + 3);
    }

    // Parabolic flip arc toast
    if (flying) {
      const s = SLOTS[flying.fromIdx];
      const u = clamp(flying.t / 0.32, 0, 1);
      const fx = lerp(s.cx, PLATE.cx, u);
      const fy = lerp(s.cy, PLATE.cy - 6, u) - Math.sin(u * Math.PI) * 58;
      drawBreadSlice(fx, fy, lerp(s.w, 106, u), lerp(s.h, 78, u), flying.cook, u * Math.PI * 2, 1 + Math.sin(u * Math.PI) * 0.14, 0);
    }

    // Bottom status bar
    inkCard(ctx, 14, 353, 198, 32, 16, CREAM, { lw: 1.9, shadowY: 2 });
    ctx.font = `700 11.5px ${FONT_STACK}`;
    ctx.fillStyle = INK;
    ctx.textAlign = 'center';
    ctx.fillText(streak > 1 ? `Streak x${streak} Sizzling!` : 'Golden ring = Sweet Spot', 113, 369.5);
    drawPillButton(ctx, FINISH_BTN, 'Finish Shift', { bg: BUTTER_LT, fontSize: 10.5 });

    pool.draw(ctx);
    drawFloatingPopups(ctx, popups, dt);
    drawPartnerCursor(ctx, partnerCursor, host.partnerName);
    drawFeverRim(ctx, fever, LOGICAL_W, LOGICAL_H);
  }

  let rafId = 0;
  let lastTs = performance.now();
  function loop(ts) {
    if (destroyed) return;
    const power = typeof window !== 'undefined' ? window.__shPower : null;
    if ((typeof document !== 'undefined' && document.hidden) || power?.getProfile?.().mode === 'paused') {
      lastTs = ts;
      rafId = requestAnimationFrame(loop);
      return;
    }
    if (lastTs && power && !power.shouldRenderFrame(ts, lastTs)) {
      rafId = requestAnimationFrame(loop);
      return;
    }
    const rawDt = Math.min(0.055, Math.max(0.001, (ts - lastTs) / 1000));
    lastTs = ts;
    elapsed += rawDt;

    if (!consumeHitstop(juice, rawDt) && !finished) {
      const prevFever = fever.active;
      updateFeverState(fever, rawDt);
      if (prevFever && !fever.active) host.fever(false, 0);
      pool.update(rawDt);

      timeLeft = Math.max(0, timeLeft - rawDt);
      if (timeLeft <= 0) finishGame();
      if (endDelayTimer > 0) {
        endDelayTimer -= rawDt;
        if (endDelayTimer <= 0) finishGame();
      }

      for (const t of toasts) {
        if (t.respawn > 0) {
          t.respawn = Math.max(0, t.respawn - rawDt);
        } else {
          t.cook = Math.min(1, t.cook + t.speed * rawDt);
        }
      }

      if (flying) {
        flying.t += rawDt;
        if (flying.t >= 0.32) {
          plated = {
            quality: flying.quality,
            cook: flying.cook,
            butterProg: 0,
            butterDone: false,
            serveAnim: 0,
          };
          flying = null;
        }
      }

      if (plated && plated.butterDone) {
        plated.serveAnim += rawDt;
        if (plated.serveAnim >= 0.38) plated = null;
      }

      if (partnerCursor.active) {
        partnerCursor.x = lerp(partnerCursor.x, partnerCursor.tx, 0.22);
        partnerCursor.y = lerp(partnerCursor.y, partnerCursor.ty, 0.22);
        partnerCursor.alpha = Math.min(1, partnerCursor.alpha + rawDt * 4);
      } else {
        partnerCursor.alpha = Math.max(0, partnerCursor.alpha - rawDt * 2.5);
      }
    }

    render(rawDt);
    rafId = requestAnimationFrame(loop);
  }

  host.status('Flip glowing toast, then swipe green kaya!');
  canvas.addEventListener('pointerdown', handlePointerDown);
  window.addEventListener('pointermove', handlePointerMove);
  window.addEventListener('pointerup', handlePointerUp);
  window.addEventListener('pointercancel', handlePointerUp);
  window.addEventListener('resize', resize);
  rafId = requestAnimationFrame(loop);

  return {
    destroy() {
      if (destroyed) return;
      destroyed = true;
      cancelAnimationFrame(rafId);
      canvas.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
      window.removeEventListener('resize', resize);
      cleanup();
    },
    handleNetPacket(packet) {
      if (!packet || destroyed || finished) return;
      if (packet.type === 'kaya_cursor') {
        partnerCursor.tx = clamp(Number(packet.x) || 170, 10, LOGICAL_W - 10);
        partnerCursor.ty = clamp(Number(packet.y) || 200, 10, LOGICAL_H - 10);
        partnerCursor.active = Boolean(packet.active);
      } else if (packet.type === 'kaya_flip' || packet.type === 'kaya_butter') {
        partnerHelped = true;
      }
    },
    getScore() {
      return score;
    },
    finishEarly() {
      finishGame();
    },
  };
}

// ============================================================================
// GAME 5: MATCHA POUR & SWIRL (5-Cup Barista Set + 5 Latte Art Stamps)
// ============================================================================

const LATTE_DESIGNS = [
  { id: 'heart', name: 'Cozy Heart' },
  { id: 'tulip', name: 'Barista Tulip' },
  { id: 'leaf', name: 'Fern Leaf' },
  { id: 'star', name: 'Sleepy Star' },
  { id: 'cat', name: 'Cafe Kitty' },
];

function getStencilPoints(id, cx, cy, r) {
  const pts = [];
  if (id === 'heart') {
    for (let i = 0; i <= 20; i++) {
      const t = (Math.PI * 2 * i) / 20;
      const hx = 16 * Math.pow(Math.sin(t), 3);
      const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
      pts.push({ x: cx + hx * (r * 0.032), y: cy + hy * (r * 0.032) - 2 });
    }
  } else if (id === 'tulip') {
    for (let tier = 0; tier < 3; tier++) {
      const ty = cy + 28 - tier * 24;
      const w = 34 - tier * 6;
      for (let i = 0; i <= 6; i++) {
        const u = i / 6;
        pts.push({ x: cx - w + u * w * 2, y: ty + Math.sin(u * Math.PI) * 14 });
      }
    }
  } else if (id === 'leaf') {
    for (let i = 0; i <= 18; i++) {
      const u = i / 18;
      const y = cy + 44 - u * 88;
      const sway = Math.sin(u * Math.PI * 6) * (28 * Math.sin(u * Math.PI));
      pts.push({ x: cx + sway, y });
    }
  } else if (id === 'star') {
    const verts = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (Math.PI * i) / 5;
      const rad = i % 2 === 0 ? r * 0.56 : r * 0.25;
      verts.push({ x: cx + Math.cos(a) * rad, y: cy + Math.sin(a) * rad });
    }
    for (let i = 0; i < 10; i++) {
      const a = verts[i];
      const b = verts[(i + 1) % 10];
      pts.push({ x: a.x, y: a.y });
      pts.push({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
    }
  } else {
    // Cat face + ears
    for (let i = 0; i <= 14; i++) {
      const a = (Math.PI * 2 * i) / 14;
      pts.push({ x: cx + Math.cos(a) * 34, y: cy + 8 + Math.sin(a) * 28 });
    }
    pts.push({ x: cx - 30, y: cy - 8 }, { x: cx - 28, y: cy - 34 }, { x: cx - 10, y: cy - 18 });
    pts.push({ x: cx + 10, y: cy - 18 }, { x: cx + 28, y: cy - 34 }, { x: cx + 30, y: cy - 8 });
  }
  return pts;
}

export function startMatchaPourGame(canvas, callbacks = {}, coopOpts = {}) {
  const { ctx, resize, toLogical, cleanup } = setupGameCanvas(canvas);
  const host = createHostBridge('matchaPour', callbacks, coopOpts);
  const juice = createJuiceState();
  const fever = createFeverState();
  const pool = createParticlePool(180);
  const popups = [];

  const PACK_BTN = { x: 244, y: 353, w: 82, h: 32 };
  const ownedSet = new Set(host.latteStamps || []);
  const collectedStamps = [];

  let cupIdx = 0;
  let phase = 'pour'; // 'pour' | 'swirl' | 'reveal'
  let pourLevel = 0;
  let pouring = false;
  let kettleAngle = 0;
  let pourQuality = 'perfect';
  let stencilPts = [];
  let traced = [];
  let traceTrail = [];
  let revealTimer = 0;
  let score = 0;
  let perfectPours = 0;
  let hadFever = false;
  let finished = false;
  let destroyed = false;
  let elapsed = 0;
  let isTracing = false;
  let partnerCursor = { x: 170, y: 200, tx: 170, ty: 200, alpha: 0, active: false };

  function currentDesign() {
    return LATTE_DESIGNS[cupIdx % LATTE_DESIGNS.length];
  }

  function startSwirlPhase() {
    phase = 'swirl';
    const d = currentDesign();
    stencilPts = getStencilPoints(d.id, 170, 212, 92);
    traced = stencilPts.map(() => false);
    traceTrail = [];
    host.status(`Trace the ${d.name} foam stencil!`);
  }

  function finishPourBeat() {
    pouring = false;
    if (pourLevel >= 0.7 && pourLevel <= 0.85) {
      pourQuality = 'perfect';
      perfectPours += 1;
      const pts = Math.round(60 * getFeverMultiplier(fever));
      score += pts;
      const trig = addFeverCharge(fever, 32);
      if (trig) {
        hadFever = true;
        host.fever(true, fever.charge);
      }
      triggerHitstop(juice, 30);
      playCozyHaptic('pop');
      host.sound('bell');
      pool.spawnBurst(158, 224, 14, [SAGE_LT, BUTTER_LT, CREAM_PURE], { speed: 70 });
      spawnPopup(popups, 158, 176, `PERFECT POUR +${pts}!`, INK, { bg: SAGE_LT });
    } else {
      pourQuality = pourLevel < 0.7 ? 'light' : 'full';
      const pts = Math.round(30 * getFeverMultiplier(fever));
      score += pts;
      host.sound('syrup');
      spawnPopup(popups, 158, 176, pourLevel < 0.7 ? `Cozy Pour +${pts}` : `Brimming +${pts}`, INK, { bg: CREAM_PURE });
    }
    host.send({ type: 'matcha_pour', cupIdx, quality: pourQuality });
    host.progress({ score, cupIdx: cupIdx + 1 });
    startSwirlPhase();
  }

  function finishSwirlBeat() {
    const d = currentDesign();
    if (!collectedStamps.includes(d.id)) collectedStamps.push(d.id);
    const pts = Math.round(50 * getFeverMultiplier(fever));
    score += pts;
    addFeverCharge(fever, 24);
    playCozyHaptic('merge');
    host.sound('celebrate');
    pool.spawnBurst(170, 212, 18, [CREAM_PURE, SAGE_LT, BUTTER_LT], { speed: 84, size: 3.6 });
    spawnPopup(popups, 170, 146, `${d.name} +${pts}!`, INK, { bg: BUTTER_LT });
    host.send({ type: 'matcha_swirl', cupIdx, stamp: d.id });
    phase = 'reveal';
    revealTimer = 1.05;
  }

  function finishGame() {
    if (finished || destroyed) return;
    finished = true;
    playCozyHaptic('win');
    host.sound('celebrate');
    const coins = Math.min(78, 18 + collectedStamps.length * 10 + perfectPours * 4);
    const berries = Math.min(4, 1 + Math.floor(perfectPours / 2));
    const oak = Math.min(4, 1 + Math.floor(collectedStamps.length / 2));
    const yarn = Math.min(3, collectedStamps.length >= 4 ? 2 : 1);
    const stars = makeStars(score, 150, 320, 500);
    const lastStamp = collectedStamps[collectedStamps.length - 1] || LATTE_DESIGNS[0].id;
    host.complete({
      title: collectedStamps.length >= 5 ? 'Master Matcha Barista!' : 'Warm Matcha Set!',
      summary: `${collectedStamps.length}/5 latte stamps | ${perfectPours} perfect pours`,
      score,
      coins,
      stars,
      materials: { oak, berries, yarn },
      oak,
      berries,
      yarn,
      latteStamp: lastStamp,
      latteStamps: [...collectedStamps],
      hadFever,
    });
  }

  function markStencilNear(px, py) {
    let litNow = 0;
    for (let i = 0; i < stencilPts.length; i++) {
      if (!traced[i] && Math.hypot(px - stencilPts[i].x, py - stencilPts[i].y) <= 34) {
        traced[i] = true;
        pool.spawn(stencilPts[i].x, stencilPts[i].y, { color: CREAM_PURE, speed: 24, size: 2.6, life: 0.3 });
      }
      if (traced[i]) litNow += 1;
    }
    if (stencilPts.length > 0 && litNow / stencilPts.length >= 0.72) {
      for (let i = 0; i < traced.length; i++) traced[i] = true;
      finishSwirlBeat();
    }
  }

  function handlePointerDown(e) {
    if (finished || destroyed) return;
    const pt = toLogical(e.clientX, e.clientY);
    if (e.pointerId !== undefined && canvas.setPointerCapture) {
      try { canvas.setPointerCapture(e.pointerId); } catch { /* ignore */ }
    }

    if (pointInRect(pt.x, pt.y, PACK_BTN) && collectedStamps.length >= 1) {
      finishGame();
      return;
    }

    if (phase === 'pour') {
      pouring = true;
      host.sound('syrup');
    } else if (phase === 'swirl') {
      isTracing = true;
      traceTrail.push({ x: pt.x, y: pt.y });
      markStencilNear(pt.x, pt.y);
    }
  }

  function handlePointerMove(e) {
    if (finished || destroyed) return;
    const pt = toLogical(e.clientX, e.clientY);
    host.sendCursor('matcha_cursor', pt.x, pt.y, pouring || isTracing);
    if (phase === 'swirl' && isTracing) {
      traceTrail.push({ x: pt.x, y: pt.y });
      if (traceTrail.length > 90) traceTrail.shift();
      markStencilNear(pt.x, pt.y);
    }
  }

  function handlePointerUp() {
    if (phase === 'pour' && pouring) {
      finishPourBeat();
    }
    if (phase === 'swirl') {
      isTracing = false;
      traceTrail = [];
    }
  }

  function render(dt) {
    drawWarmBg(ctx, '#F8FBF2', '#EEF5E4', '#E0ECD2', 33);

    drawHeaderBar(ctx, 'Matcha Pour', `${score}`, {
      titleW: 112,
      centerText: `Cup ${Math.min(5, cupIdx + 1)}/5`,
      centerX: 132,
      centerW: 84,
      centerBg: SAGE_LT,
      rightW: 86,
    });

    const d = currentDesign();
    const isNew = !ownedSet.has(d.id);
    inkCard(ctx, 56, 48, 228, 24, 12, CREAM_PURE, { lw: 1.6, shadowY: 1.5 });
    ctx.font = `700 10.5px ${FONT_STACK}`;
    ctx.fillStyle = INK;
    ctx.textAlign = 'center';
    ctx.fillText(isNew ? `NEW Stamp: ${d.name}` : `Stamp: ${d.name}`, 170, 60.5);

    if (phase === 'pour') {
      const mx = 158;
      const my = 256;
      const mw = 148;
      const mh = 136;

      // Saucer
      ctx.beginPath();
      ctx.ellipse(mx, my + mh / 2 + 6, 98, 22, 0, 0, Math.PI * 2);
      ctx.fillStyle = CREAM_PURE;
      ctx.fill();
      ctx.lineWidth = 2.2;
      ctx.strokeStyle = INK;
      ctx.stroke();

      // Mug handle
      ctx.beginPath();
      ctx.arc(mx + mw / 2 + 4, my, 28, -Math.PI / 2, Math.PI / 2);
      ctx.lineWidth = 14;
      ctx.strokeStyle = INK;
      ctx.stroke();
      ctx.lineWidth = 9;
      ctx.strokeStyle = CREAM_PURE;
      ctx.stroke();

      // Mug body & liquid meniscus
      inkCard(ctx, mx - mw / 2, my - mh / 2, mw, mh, 24, CREAM_PURE, { lw: 2.5, shadowY: 4 });
      ctx.save();
      rRect(ctx, mx - mw / 2 + 6, my - mh / 2 + 6, mw - 12, mh - 12, 18);
      ctx.clip();

      const liqH = pourLevel * (mh - 16);
      const liqY = my + mh / 2 - 8 - liqH;
      if (liqH > 2) {
        ctx.beginPath();
        ctx.moveTo(mx - mw / 2, my + mh / 2);
        for (let x = mx - mw / 2; x <= mx + mw / 2; x += 8) {
          const wave = Math.sin(x * 0.08 + elapsed * (pouring ? 11 : 3.2)) * (pouring ? 4.2 : 1.8);
          ctx.lineTo(x, liqY + wave);
        }
        ctx.lineTo(mx + mw / 2, my + mh / 2);
        ctx.closePath();
        const lg = ctx.createLinearGradient(0, liqY, 0, my + mh / 2);
        lg.addColorStop(0, '#B9DFAA');
        lg.addColorStop(0.28, '#8EC27C');
        lg.addColorStop(1, '#5F9352');
        ctx.fillStyle = lg;
        ctx.fill();
      }
      ctx.restore();

      // Target golden band on front of mug (70% - 85%)
      const bandTop = my + mh / 2 - 8 - 0.85 * (mh - 16);
      const bandBot = my + mh / 2 - 8 - 0.7 * (mh - 16);
      rRect(ctx, mx - mw / 2 + 12, bandTop, mw - 24, bandBot - bandTop, 6);
      ctx.fillStyle = 'rgba(255, 224, 108, 0.34)';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 4]);
      ctx.strokeStyle = '#D99322';
      ctx.stroke();
      ctx.setLineDash([]);

      // Pour stream from kettle spout
      if (pouring) {
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(192, 134);
        ctx.quadraticCurveTo(166, 150, 158, Math.max(my - mh / 2 + 12, liqY + 6));
        ctx.lineWidth = 8;
        ctx.lineCap = 'round';
        ctx.strokeStyle = '#B8DEAA';
        ctx.stroke();
        ctx.lineWidth = 3;
        ctx.strokeStyle = CREAM_PURE;
        ctx.stroke();
        ctx.restore();
      }

      // Graceful brass gooseneck kettle
      ctx.save();
      ctx.translate(254, 118);
      ctx.rotate(kettleAngle);
      // Curved spout
      ctx.beginPath();
      ctx.moveTo(-22, 6);
      ctx.quadraticCurveTo(-48, 22, -62, -6);
      ctx.lineWidth = 9;
      ctx.lineCap = 'round';
      ctx.strokeStyle = INK;
      ctx.stroke();
      ctx.lineWidth = 5;
      ctx.strokeStyle = '#E5B454';
      ctx.stroke();
      // Kettle pot
      inkCard(ctx, -26, -24, 52, 48, 18, '#E7B452', { lw: 2.3, shadowY: 2 });
      inkCard(ctx, -10, -32, 20, 10, 5, '#D49A3A', { lw: 2, shadowY: 0 });
      ctx.restore();
    } else {
      // Top-down cream latte cup for stencil tracing / reveal!
      const cx = 170;
      const cy = 212;
      const r = 98;
      // Handle
      ctx.beginPath();
      ctx.arc(cx + r - 2, cy, 24, -Math.PI / 2, Math.PI / 2);
      ctx.lineWidth = 16;
      ctx.strokeStyle = INK;
      ctx.stroke();
      ctx.lineWidth = 10;
      ctx.strokeStyle = CREAM_PURE;
      ctx.stroke();

      // Ceramic rim
      ctx.beginPath();
      ctx.arc(cx, cy, r + 10, 0, Math.PI * 2);
      ctx.fillStyle = CREAM_PURE;
      ctx.fill();
      ctx.lineWidth = 2.6;
      ctx.strokeStyle = INK;
      ctx.stroke();

      // Velvety jade matcha foam
      ctx.beginPath();
      ctx.arc(cx, cy, r - 4, 0, Math.PI * 2);
      const fg = ctx.createRadialGradient(cx - 24, cy - 24, 10, cx, cy, r);
      fg.addColorStop(0, '#9CD088');
      fg.addColorStop(1, '#619356');
      ctx.fillStyle = fg;
      ctx.fill();
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = INK;
      ctx.stroke();

      // Dotted stencil guide + lit foam dots
      ctx.save();
      for (let i = 0; i < stencilPts.length; i++) {
        const sp = stencilPts[i];
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, traced[i] ? 8.5 : 4.2, 0, Math.PI * 2);
        ctx.fillStyle = traced[i] ? CREAM_PURE : 'rgba(255, 253, 247, 0.42)';
        ctx.fill();
      }
      if (traceTrail.length > 1) {
        ctx.beginPath();
        ctx.moveTo(traceTrail[0].x, traceTrail[0].y);
        for (let i = 1; i < traceTrail.length; i++) ctx.lineTo(traceTrail[i].x, traceTrail[i].y);
        ctx.lineWidth = 11;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.strokeStyle = 'rgba(255, 253, 247, 0.85)';
        ctx.stroke();
      }
      ctx.restore();
    }

    // Bottom bar
    inkCard(ctx, 14, 353, 222, 32, 16, CREAM, { lw: 1.9, shadowY: 2 });
    ctx.font = `700 11px ${FONT_STACK}`;
    ctx.fillStyle = INK;
    ctx.textAlign = 'center';
    ctx.fillText(
      phase === 'pour' ? 'Hold anywhere to pour matcha' : phase === 'swirl' ? 'Trace the dotted cream art!' : 'Latte stamp collected!',
      125,
      369.5
    );
    drawPillButton(ctx, PACK_BTN, 'Pack Set', {
      bg: collectedStamps.length >= 1 ? BUTTER_LT : '#EFE5D6',
      disabled: collectedStamps.length < 1,
      fontSize: 10.5,
    });

    pool.draw(ctx);
    drawFloatingPopups(ctx, popups, dt);
    drawPartnerCursor(ctx, partnerCursor, host.partnerName);
    drawFeverRim(ctx, fever, LOGICAL_W, LOGICAL_H);
  }

  let rafId = 0;
  let lastTs = performance.now();
  function loop(ts) {
    if (destroyed) return;
    const power = typeof window !== 'undefined' ? window.__shPower : null;
    if ((typeof document !== 'undefined' && document.hidden) || power?.getProfile?.().mode === 'paused') {
      lastTs = ts;
      rafId = requestAnimationFrame(loop);
      return;
    }
    if (lastTs && power && !power.shouldRenderFrame(ts, lastTs)) {
      rafId = requestAnimationFrame(loop);
      return;
    }
    const rawDt = Math.min(0.055, Math.max(0.001, (ts - lastTs) / 1000));
    lastTs = ts;
    elapsed += rawDt;

    if (!consumeHitstop(juice, rawDt) && !finished) {
      const prevFever = fever.active;
      updateFeverState(fever, rawDt);
      if (prevFever && !fever.active) host.fever(false, 0);
      pool.update(rawDt);

      const targetAngle = pouring ? -0.64 : 0;
      kettleAngle = lerp(kettleAngle, targetAngle, Math.min(1, rawDt * 9));

      if (phase === 'pour' && pouring) {
        pourLevel = clamp(pourLevel + rawDt * 0.34, 0, 1);
        if (pourLevel >= 0.99) finishPourBeat();
      } else if (phase === 'reveal') {
        revealTimer -= rawDt;
        if (revealTimer <= 0) {
          cupIdx += 1;
          if (cupIdx >= 5) {
            finishGame();
          } else {
            pourLevel = 0;
            phase = 'pour';
            host.status(`Pour cup ${cupIdx + 1}/5 to the golden band!`);
          }
        }
      }

      if (partnerCursor.active) {
        partnerCursor.x = lerp(partnerCursor.x, partnerCursor.tx, 0.22);
        partnerCursor.y = lerp(partnerCursor.y, partnerCursor.ty, 0.22);
        partnerCursor.alpha = Math.min(1, partnerCursor.alpha + rawDt * 4);
      } else {
        partnerCursor.alpha = Math.max(0, partnerCursor.alpha - rawDt * 2.5);
      }
    }

    render(rawDt);
    rafId = requestAnimationFrame(loop);
  }

  host.status('Hold to pour silky matcha to the golden band!');
  canvas.addEventListener('pointerdown', handlePointerDown);
  window.addEventListener('pointermove', handlePointerMove);
  window.addEventListener('pointerup', handlePointerUp);
  window.addEventListener('pointercancel', handlePointerUp);
  window.addEventListener('resize', resize);
  rafId = requestAnimationFrame(loop);

  return {
    destroy() {
      if (destroyed) return;
      destroyed = true;
      cancelAnimationFrame(rafId);
      canvas.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
      window.removeEventListener('resize', resize);
      cleanup();
    },
    handleNetPacket(packet) {
      if (!packet || destroyed || finished) return;
      if (packet.type === 'matcha_cursor') {
        partnerCursor.tx = clamp(Number(packet.x) || 170, 10, LOGICAL_W - 10);
        partnerCursor.ty = clamp(Number(packet.y) || 200, 10, LOGICAL_H - 10);
        partnerCursor.active = Boolean(packet.active);
      } else if (packet.type === 'matcha_pour' || packet.type === 'matcha_swirl') {
        pool.spawnBurst(170, 180, 8, [ROSE_LT, BUTTER_LT], { speed: 55 });
      }
    },
    getScore() {
      return score;
    },
    finishEarly() {
      finishGame();
    },
  };
}

// ============================================================================
// GAME 6: LANTERN POND RIPPLE FISHING (12 Collectible Pond Treasures)
// ============================================================================

const POND_TREASURES = [
  { id: 'calico_koi', name: 'Calico Koi', rarity: 'common', color: '#F59E70', accent: '#FFFDF7', pts: 40, weight: 14 },
  { id: 'sleepy_turtle', name: 'Sleepy Turtle', rarity: 'common', color: '#7BAF74', accent: '#CBE4BE', pts: 35, weight: 14 },
  { id: 'origami_boat', name: 'Origami Boat', rarity: 'common', color: '#FFF6E2', accent: '#F2C06E', pts: 35, weight: 14 },
  { id: 'tea_pearl', name: 'Tea Pearl', rarity: 'common', color: '#D7B9E8', accent: '#FFFFFF', pts: 40, weight: 12 },
  { id: 'lotus_frog', name: 'Lotus Frog', rarity: 'common', color: '#8CC47B', accent: '#F4A6B8', pts: 45, weight: 12 },
  { id: 'gold_tadpole', name: 'Golden Tadpole', rarity: 'common', color: '#F7D25C', accent: '#FFF4C2', pts: 45, weight: 10 },
  { id: 'love_note', name: 'Bottled Love Note', rarity: 'rare', color: '#9CCCE6', accent: '#F29CA8', pts: 80, weight: 7 },
  { id: 'paper_lantern', name: 'Paper Lantern', rarity: 'rare', color: '#F58A6E', accent: '#FFE69C', pts: 85, weight: 6 },
  { id: 'ribbon_shell', name: 'Ribbon Shell', rarity: 'rare', color: '#F2A3B8', accent: '#FFE2EA', pts: 80, weight: 5 },
  { id: 'jade_carp', name: 'Jade Carp', rarity: 'rare', color: '#6BB8A2', accent: '#C6EFE2', pts: 90, weight: 4 },
  { id: 'peach_koi', name: 'Peach Koi', rarity: 'rare', color: '#F7B49A', accent: '#FFF1E8', pts: 95, weight: 3 },
  { id: 'giant_star_koi', name: 'Giant Star Koi', rarity: 'legendary', color: '#FFE06B', accent: '#FFFDF7', pts: 180, weight: 2 },
];

export function startLanternFishGame(canvas, callbacks = {}, coopOpts = {}) {
  const { ctx, resize, toLogical, cleanup } = setupGameCanvas(canvas);
  const host = createHostBridge('lanternFish', callbacks, coopOpts);
  const rng = createRng(host.seed);
  const juice = createJuiceState();
  const fever = createFeverState();
  const pool = createParticlePool(180);
  const popups = [];

  const BASKET_GOAL = 5;
  const PACK_BTN = { x: 230, y: 353, w: 96, h: 32 };
  const CARD_KEEP_BTN = { x: 64, y: 274, w: 100, h: 34 };
  const CARD_PACK_BTN = { x: 176, y: 274, w: 100, h: 34 };

  const ownedSet = new Set(host.pondLog || []);
  const caughtIds = [];
  let lastCatch = null;
  let score = 0;
  let hadFever = false;
  let harmonyCount = 0;
  let finished = false;
  let destroyed = false;
  let elapsed = 0;

  let state = 'idle'; // 'idle' | 'casting' | 'waiting' | 'bite' | 'card'
  let bobber = { x: 170, y: 185, targetX: 170, targetY: 185, castT: 0 };
  let waitTimer = 0;
  let biteRipple = 60;
  let biteHits = 0;
  let biteNeeded = 1;
  let targetCatch = null;
  let ripples = [];
  let partnerCursor = { x: 112, y: 156, tx: 112, ty: 156, alpha: 0, active: false };

  const lilyPads = [
    { x: 54, y: 108, r: 24, flower: true, rot: 0.4 },
    { x: 288, y: 132, r: 26, flower: true, rot: 2.1 },
    { x: 62, y: 288, r: 28, flower: false, rot: 1.2 },
    { x: 280, y: 276, r: 22, flower: true, rot: 3.8 },
  ];

  const fireflies = Array.from({ length: 14 }, () => ({
    x: rng() * LOGICAL_W,
    y: 48 + rng() * 270,
    phase: rng() * Math.PI * 2,
    spd: 0.6 + rng() * 0.9,
  }));

  const fishList = Array.from({ length: 5 }, (_, i) => ({
    x: 40 + rng() * 260,
    y: 90 + i * 44,
    ang: rng() * Math.PI * 2,
    spd: 18 + rng() * 14,
    size: 16 + rng() * 9,
    turnT: 1 + rng() * 2,
  }));

  function pickTreasure() {
    const total = POND_TREASURES.reduce((s, t) => s + t.weight, 0);
    let roll = rng() * total;
    for (const t of POND_TREASURES) {
      roll -= t.weight;
      if (roll <= 0) return t;
    }
    return POND_TREASURES[0];
  }

  function addRipple(x, y, maxR = 44) {
    ripples.push({ x, y, r: 6, maxR, alpha: 0.9 });
  }

  function drawTreasureIcon(cx, cy, t, s = 1) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(s, s);
    ctx.lineWidth = 2.2;
    ctx.strokeStyle = INK;

    if (t.id.includes('koi') || t.id.includes('carp')) {
      ctx.beginPath();
      ctx.ellipse(-4, 0, 22, 12, 0, 0, Math.PI * 2);
      ctx.fillStyle = t.color;
      ctx.fill();
      ctx.stroke();
      // Tail
      ctx.beginPath();
      ctx.moveTo(15, 0);
      ctx.lineTo(29, -10);
      ctx.lineTo(29, 10);
      ctx.closePath();
      ctx.fillStyle = t.accent;
      ctx.fill();
      ctx.stroke();
      // Eye
      ctx.beginPath();
      ctx.arc(-14, -2, 2.5, 0, Math.PI * 2);
      ctx.fillStyle = INK;
      ctx.fill();
      if (t.id === 'giant_star_koi') {
        drawStarPath(ctx, -2, 0, 6.5, 3, 5);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
      }
    } else if (t.id === 'paper_lantern') {
      rRect(ctx, -15, -18, 30, 34, 12);
      ctx.fillStyle = t.color;
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, -1, 7, 0, Math.PI * 2);
      ctx.fillStyle = t.accent;
      ctx.fill();
    } else if (t.id === 'origami_boat') {
      ctx.beginPath();
      ctx.moveTo(-24, 2);
      ctx.lineTo(24, 2);
      ctx.lineTo(14, 14);
      ctx.lineTo(-14, 14);
      ctx.closePath();
      ctx.fillStyle = t.color;
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, -16);
      ctx.lineTo(10, 2);
      ctx.lineTo(-10, 2);
      ctx.closePath();
      ctx.fillStyle = t.accent;
      ctx.fill();
      ctx.stroke();
    } else if (t.id === 'sleepy_turtle') {
      ctx.fillStyle = t.accent;
      ctx.beginPath();
      ctx.arc(-20, 0, 7, 0, Math.PI * 2);
      ctx.arc(8, -14, 5, 0, Math.PI * 2);
      ctx.arc(8, 14, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(2, 0, 17, 13, 0, 0, Math.PI * 2);
      ctx.fillStyle = t.color;
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(-22, -1.5, 1.8, 0, Math.PI * 2);
      ctx.fillStyle = INK;
      ctx.fill();
    } else if (t.id === 'lotus_frog') {
      ctx.beginPath();
      ctx.arc(-11, -13, 7, 0, Math.PI * 2);
      ctx.arc(11, -13, 7, 0, Math.PI * 2);
      ctx.fillStyle = t.color;
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(0, 2, 20, 15, 0, 0, Math.PI * 2);
      ctx.fillStyle = t.color;
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(-11, -13, 2.2, 0, Math.PI * 2);
      ctx.arc(11, -13, 2.2, 0, Math.PI * 2);
      ctx.fillStyle = INK;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0, -14, 6, 0, Math.PI * 2);
      ctx.fillStyle = t.accent;
      ctx.fill();
    } else if (t.id === 'gold_tadpole') {
      ctx.beginPath();
      ctx.moveTo(4, 0);
      ctx.quadraticCurveTo(22, -10, 30, 4);
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.strokeStyle = t.color;
      ctx.stroke();
      ctx.lineWidth = 2.2;
      ctx.strokeStyle = INK;
      ctx.beginPath();
      ctx.ellipse(-6, 0, 14, 11, 0, 0, Math.PI * 2);
      ctx.fillStyle = t.color;
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(-12, -2, 2.2, 0, Math.PI * 2);
      ctx.fillStyle = INK;
      ctx.fill();
    } else if (t.id === 'ribbon_shell') {
      ctx.beginPath();
      ctx.moveTo(-20, 10);
      ctx.quadraticCurveTo(-24, -18, 0, -20);
      ctx.quadraticCurveTo(24, -18, 20, 10);
      ctx.quadraticCurveTo(0, 18, -20, 10);
      ctx.closePath();
      ctx.fillStyle = t.color;
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, -18);
      ctx.lineTo(0, 14);
      ctx.moveTo(-10, -14);
      ctx.lineTo(-6, 12);
      ctx.moveTo(10, -14);
      ctx.lineTo(6, 12);
      ctx.strokeStyle = t.accent;
      ctx.stroke();
    } else if (t.id === 'love_note') {
      rRect(ctx, -12, -16, 24, 34, 8);
      ctx.fillStyle = t.color;
      ctx.fill();
      ctx.stroke();
      drawHeartPath(ctx, 0, 2, 7.5);
      ctx.fillStyle = t.accent;
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.arc(0, 0, 18, 0, Math.PI * 2);
      ctx.fillStyle = t.color;
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(-5, -5, 5, 0, Math.PI * 2);
      ctx.fillStyle = t.accent;
      ctx.fill();
    }
    ctx.restore();
  }

  function finishGame() {
    if (finished || destroyed) return;
    finished = true;
    playCozyHaptic('win');
    host.sound('celebrate');
    const coins = Math.min(84, 16 + caughtIds.length * 10 + Math.floor(score / 36) + harmonyCount * 4);
    const oak = Math.min(4, 1 + Math.floor(caughtIds.length / 2));
    const berries = Math.min(4, 1 + Math.floor(score / 180));
    const yarn = Math.min(3, caughtIds.length >= 4 ? 2 : 1);
    const stars = makeStars(score, 100, 220, 380);
    const latestId = lastCatch ? lastCatch.id : caughtIds[caughtIds.length - 1] || POND_TREASURES[0].id;
    host.complete({
      title: caughtIds.length >= BASKET_GOAL ? 'Full Lantern Basket!' : 'Twilight Pond Catch!',
      summary: `${caughtIds.length} pond treasures | Score ${score}`,
      score,
      coins,
      stars,
      materials: { oak, berries, yarn },
      oak,
      berries,
      yarn,
      pondItem: latestId,
      pondItems: [...caughtIds],
      hadFever,
      harmonyBonus: harmonyCount * 4,
    });
  }

  function completeCatch() {
    const t = targetCatch || pickTreasure();
    lastCatch = t;
    const isNew = !ownedSet.has(t.id);
    caughtIds.push(t.id);
    const pts = Math.round(t.pts * getFeverMultiplier(fever));
    score += pts;
    const trig = addFeverCharge(fever, t.rarity === 'legendary' ? 50 : t.rarity === 'rare' ? 34 : 22);
    if (trig) {
      hadFever = true;
      host.fever(true, fever.charge);
    }
    if (host.enabled && partnerCursor.active) {
      harmonyCount += 1;
      score += 20;
    }
    playCozyHaptic('merge');
    host.sound('celebrate');
    pool.spawnBurst(bobber.x, bobber.y, 18, [BUTTER_LT, t.color, CREAM_PURE], { speed: 88, size: 3.6 });
    state = 'card';
    host.progress({ score, caughtCount: caughtIds.length, latest: t.id });
    host.send({ type: 'pond_catch', id: t.id });
  }

  function handlePointerDown(e) {
    if (finished || destroyed) return;
    const pt = toLogical(e.clientX, e.clientY);

    if (state === 'card') {
      if (pointInRect(pt.x, pt.y, CARD_KEEP_BTN)) {
        state = 'idle';
        host.status('Tap pond water to cast again!');
        return;
      }
      if (pointInRect(pt.x, pt.y, CARD_PACK_BTN)) {
        finishGame();
        return;
      }
      return;
    }

    if (pointInRect(pt.x, pt.y, PACK_BTN) && caughtIds.length >= 1) {
      finishGame();
      return;
    }

    if (state === 'idle' && pt.y >= 62 && pt.y <= 326) {
      bobber.targetX = clamp(pt.x, 42, LOGICAL_W - 42);
      bobber.targetY = clamp(pt.y, 82, 300);
      bobber.castT = 0;
      state = 'casting';
      host.sound('pop');
      playCozyHaptic('soft');
      host.send({ type: 'pond_cast', x: bobber.targetX, y: bobber.targetY });
      return;
    }

    if (state === 'bite') {
      const diff = Math.abs(biteRipple - 26);
      if (diff <= 19) {
        biteHits += 1;
        addRipple(bobber.x, bobber.y, 52);
        host.sound('bell');
        playCozyHaptic('pop');
        if (biteHits >= biteNeeded) {
          completeCatch();
        } else {
          biteRipple = 62;
          spawnPopup(popups, bobber.x, bobber.y - 24, `Nice! ${biteHits}/${biteNeeded}`, INK, { bg: BUTTER_LT });
        }
      } else {
        // Polite retry, never punishes!
        state = 'waiting';
        waitTimer = 1.3;
        spawnPopup(popups, bobber.x, bobber.y - 22, 'Shy ripple! Wait...', CREAM_PURE, { bg: '#3B5C6E', fontSize: 10 });
      }
    }
  }

  function handlePointerMove(e) {
    if (finished || destroyed) return;
    const pt = toLogical(e.clientX, e.clientY);
    host.sendCursor('pond_cursor', pt.x, pt.y, state !== 'idle');
  }

  function render(dt) {
    // Deep dreamy evening lotus pond
    const bg = ctx.createLinearGradient(0, 0, 0, LOGICAL_H);
    bg.addColorStop(0, '#203847');
    bg.addColorStop(0.5, '#2E5366');
    bg.addColorStop(1, '#1E3442');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

    // Warm golden lantern reflections on water
    const lg = ctx.createRadialGradient(84, 72, 6, 84, 72, 86);
    lg.addColorStop(0, 'rgba(255, 224, 128, 0.25)');
    lg.addColorStop(1, 'rgba(255, 224, 128, 0)');
    ctx.fillStyle = lg;
    ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

    // Swimming kawaii silhouettes
    for (const f of fishList) {
      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.rotate(f.ang);
      ctx.fillStyle = 'rgba(18, 30, 38, 0.48)';
      ctx.beginPath();
      ctx.ellipse(0, 0, f.size, f.size * 0.48, 0, 0, Math.PI * 2);
      ctx.fill();
      const wag = Math.sin(elapsed * 6 + f.size) * 4;
      ctx.beginPath();
      ctx.moveTo(-f.size + 2, 0);
      ctx.lineTo(-f.size - 10, -7 + wag);
      ctx.lineTo(-f.size - 10, 7 + wag);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Lily pads & blossoms
    for (const lp of lilyPads) {
      ctx.save();
      ctx.translate(lp.x, lp.y);
      ctx.rotate(lp.rot + Math.sin(elapsed * 1.1 + lp.x) * 0.05);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, lp.r, 0.25, Math.PI * 2 - 0.25);
      ctx.closePath();
      ctx.fillStyle = '#568B64';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = INK;
      ctx.stroke();
      if (lp.flower) {
        for (let k = 0; k < 5; k++) {
          ctx.save();
          ctx.rotate((Math.PI * 2 * k) / 5);
          ctx.beginPath();
          ctx.ellipse(0, -6, 4.5, 8, 0, 0, Math.PI * 2);
          ctx.fillStyle = ROSE_LT;
          ctx.fill();
          ctx.restore();
        }
        ctx.beginPath();
        ctx.arc(0, 0, 3.5, 0, Math.PI * 2);
        ctx.fillStyle = BUTTER;
        ctx.fill();
      }
      ctx.restore();
    }

    // Concentric ambient & cast ripples
    for (const rip of ripples) {
      ctx.beginPath();
      ctx.arc(rip.x, rip.y, rip.r, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(220, 244, 248, ${rip.alpha})`;
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // Partner twin lantern bobber in Co-Op!
    if (host.enabled) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(partnerCursor.x, partnerCursor.y, 8, 0, Math.PI * 2);
      ctx.fillStyle = '#F7A8B8';
      ctx.fill();
      ctx.lineWidth = 1.8;
      ctx.strokeStyle = '#FFFDF7';
      ctx.stroke();
      ctx.restore();
    }

    // Fishing rod & Bezier line + glowing lotus bobber
    if (state !== 'idle' && state !== 'card') {
      const bx = bobber.x;
      const by = bobber.y + (state === 'bite' ? Math.sin(elapsed * 18) * 3 : Math.sin(elapsed * 3) * 1.5);
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(170, 398);
      ctx.quadraticCurveTo((170 + bx) / 2, by - 42, bx, by);
      ctx.strokeStyle = 'rgba(255, 248, 224, 0.78)';
      ctx.lineWidth = 1.8;
      ctx.stroke();

      // Golden target lotus ring on bite!
      if (state === 'bite') {
        ctx.beginPath();
        ctx.arc(bx, by, 26, 0, Math.PI * 2);
        ctx.strokeStyle = '#FFE482';
        ctx.lineWidth = 3.2;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(bx, by, biteRipple, 0, Math.PI * 2);
        ctx.strokeStyle = Math.abs(biteRipple - 26) <= 16 ? '#9EF2A2' : '#FFFDF7';
        ctx.lineWidth = 3;
        ctx.stroke();
      }

      // Lotus lantern bobber
      const glow = ctx.createRadialGradient(bx, by, 2, bx, by, 22);
      glow.addColorStop(0, 'rgba(255, 228, 128, 0.75)');
      glow.addColorStop(1, 'rgba(255, 228, 128, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(bx, by, 22, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.arc(bx, by, 9, 0, Math.PI * 2);
      ctx.fillStyle = ROSE_LT;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = INK;
      ctx.stroke();
      ctx.restore();

      if (state === 'bite' && biteNeeded > 1) {
        ctx.font = `700 11px ${FONT_STACK}`;
        ctx.fillStyle = '#FFE482';
        ctx.textAlign = 'center';
        ctx.fillText(`TAP! ${biteHits}/${biteNeeded}`, bx, by - 36);
      }
    }

    // Bamboo rod butt peeking at bottom
    ctx.save();
    ctx.translate(170, 404);
    ctx.rotate(-0.12);
    inkCard(ctx, -6, -54, 12, 60, 6, '#C49A5E', { lw: 2, shadowY: 0 });
    ctx.restore();

    // Drifting fireflies
    for (const ff of fireflies) {
      const a = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(elapsed * 2.4 * ff.spd + ff.phase));
      ctx.beginPath();
      ctx.arc(ff.x + Math.sin(elapsed + ff.phase) * 8, ff.y + Math.cos(elapsed * 0.8 + ff.phase) * 6, 2.5, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 238, 148, ${a})`;
      ctx.fill();
    }

    // Top HUD
    drawHeaderBar(ctx, 'Lantern Pond', `${score}`, {
      titleW: 118,
      centerText: `Basket ${caughtIds.length}/${BASKET_GOAL}`,
      centerX: 136,
      centerW: 96,
      centerBg: '#FFF1D4',
      rightW: 86,
    });

    // Bottom bar
    inkCard(ctx, 14, 353, 208, 32, 16, 'rgba(255, 249, 240, 0.92)', { lw: 1.9, shadowY: 2 });
    ctx.font = `700 11px ${FONT_STACK}`;
    ctx.fillStyle = INK;
    ctx.textAlign = 'center';
    ctx.fillText(
      state === 'idle'
        ? 'Tap pond to cast lantern bobber'
        : state === 'waiting'
          ? 'Watching the gentle ripples...'
          : state === 'bite'
            ? 'TAP when rings align!'
            : 'Nice catch!',
      118,
      369.5
    );
    drawPillButton(ctx, PACK_BTN, 'Pack Basket', {
      bg: caughtIds.length >= 1 ? BUTTER_LT : '#DED8CE',
      disabled: caughtIds.length < 1,
      fontSize: 10.5,
    });

    // Catch Card popup
    if (state === 'card' && lastCatch) {
      ctx.fillStyle = 'rgba(20, 32, 40, 0.56)';
      ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
      inkCard(ctx, 44, 88, 252, 238, 22, CREAM_PURE, { lw: 2.8, shadowY: 6 });
      const isNew = !ownedSet.has(lastCatch.id);
      if (isNew) {
        inkCard(ctx, 56, 98, 52, 22, 11, BUTTER_LT, { lw: 1.8, shadowY: 1 });
        ctx.font = `700 10px ${FONT_STACK}`;
        ctx.fillStyle = INK;
        ctx.textAlign = 'center';
        ctx.fillText('NEW!', 82, 109.5);
      }
      const rarBg = lastCatch.rarity === 'legendary' ? '#FFE06B' : lastCatch.rarity === 'rare' ? LAVENDER_LT : SAGE_LT;
      inkCard(ctx, 206, 98, 78, 22, 11, rarBg, { lw: 1.8, shadowY: 1 });
      ctx.font = `700 9.5px ${FONT_STACK}`;
      ctx.fillStyle = INK;
      ctx.textAlign = 'center';
      ctx.fillText(lastCatch.rarity.toUpperCase(), 245, 109.5);

      drawTreasureIcon(170, 174, lastCatch, 1.45);
      ctx.font = `700 16px ${FONT_STACK}`;
      ctx.fillStyle = INK;
      ctx.fillText(lastCatch.name, 170, 228);
      ctx.font = `700 12px ${FONT_STACK}`;
      ctx.fillStyle = INK_SOFT;
      ctx.fillText(`+${lastCatch.pts} pts | Basket ${caughtIds.length}/${BASKET_GOAL}`, 170, 250);

      drawPillButton(ctx, CARD_KEEP_BTN, 'Keep Fishing', { bg: SAGE_LT, fontSize: 10.5 });
      drawPillButton(ctx, CARD_PACK_BTN, 'Pack Basket', { bg: BUTTER_LT, fontSize: 10.5 });
    }

    pool.draw(ctx);
    drawFloatingPopups(ctx, popups, dt);
    drawFeverRim(ctx, fever, LOGICAL_W, LOGICAL_H);
  }

  let rafId = 0;
  let lastTs = performance.now();
  function loop(ts) {
    if (destroyed) return;
    const power = typeof window !== 'undefined' ? window.__shPower : null;
    if ((typeof document !== 'undefined' && document.hidden) || power?.getProfile?.().mode === 'paused') {
      lastTs = ts;
      rafId = requestAnimationFrame(loop);
      return;
    }
    if (lastTs && power && !power.shouldRenderFrame(ts, lastTs)) {
      rafId = requestAnimationFrame(loop);
      return;
    }
    const rawDt = Math.min(0.055, Math.max(0.001, (ts - lastTs) / 1000));
    lastTs = ts;
    elapsed += rawDt;

    if (!consumeHitstop(juice, rawDt) && !finished) {
      const prevFever = fever.active;
      updateFeverState(fever, rawDt);
      if (prevFever && !fever.active) host.fever(false, 0);
      pool.update(rawDt);

      for (const f of fishList) {
        f.turnT -= rawDt;
        if (f.turnT <= 0) {
          f.turnT = 1.5 + rng() * 2.5;
          f.ang += (rng() - 0.5) * 1.4;
        }
        f.x += Math.cos(f.ang) * f.spd * rawDt;
        f.y += Math.sin(f.ang) * f.spd * rawDt;
        if (f.x < 32 || f.x > LOGICAL_W - 32) f.ang = Math.PI - f.ang;
        if (f.y < 76 || f.y > 314) f.ang = -f.ang;
      }

      for (let i = ripples.length - 1; i >= 0; i--) {
        const rip = ripples[i];
        rip.r += 34 * rawDt;
        rip.alpha = Math.max(0, 1 - rip.r / rip.maxR);
        if (rip.r >= rip.maxR) ripples.splice(i, 1);
      }

      if (state === 'casting') {
        bobber.castT += rawDt;
        const u = clamp(bobber.castT / 0.34, 0, 1);
        bobber.x = lerp(170, bobber.targetX, u);
        bobber.y = lerp(340, bobber.targetY, u) - Math.sin(u * Math.PI) * 32;
        if (u >= 1) {
          bobber.x = bobber.targetX;
          bobber.y = bobber.targetY;
          addRipple(bobber.x, bobber.y, 46);
          state = 'waiting';
          waitTimer = 1.4 + rng() * 1.8;
        }
      } else if (state === 'waiting') {
        waitTimer -= rawDt;
        if (waitTimer <= 0) {
          targetCatch = pickTreasure();
          biteNeeded = targetCatch.rarity === 'common' ? 1 : 2;
          biteHits = 0;
          biteRipple = 62;
          state = 'bite';
          addRipple(bobber.x, bobber.y, 50);
          host.sound('boop');
        }
      } else if (state === 'bite') {
        biteRipple -= rawDt * 42;
        if (biteRipple < 8) {
          // Gentle second wave cycle so player never feels rushed
          biteRipple = 62;
        }
      }

      if (partnerCursor.active) {
        partnerCursor.x = lerp(partnerCursor.x, partnerCursor.tx, 0.22);
        partnerCursor.y = lerp(partnerCursor.y, partnerCursor.ty, 0.22);
      }
    }

    render(rawDt);
    rafId = requestAnimationFrame(loop);
  }

  host.status('Tap anywhere in the evening pond to cast!');
  canvas.addEventListener('pointerdown', handlePointerDown);
  window.addEventListener('pointermove', handlePointerMove);
  window.addEventListener('resize', resize);
  rafId = requestAnimationFrame(loop);

  return {
    destroy() {
      if (destroyed) return;
      destroyed = true;
      cancelAnimationFrame(rafId);
      canvas.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('resize', resize);
      cleanup();
    },
    handleNetPacket(packet) {
      if (!packet || destroyed || finished) return;
      if (packet.type === 'pond_cursor') {
        partnerCursor.tx = clamp(Number(packet.x) || 112, 20, LOGICAL_W - 20);
        partnerCursor.ty = clamp(Number(packet.y) || 156, 70, 310);
        partnerCursor.active = true;
      } else if (packet.type === 'pond_cast') {
        addRipple(Number(packet.x) || 170, Number(packet.y) || 180, 42);
      } else if (packet.type === 'pond_catch') {
        harmonyCount += 1;
        pool.spawnBurst(partnerCursor.x, partnerCursor.y, 10, [ROSE_LT, BUTTER_LT], { speed: 58 });
      }
    },
    getScore() {
      return score;
    },
    finishEarly() {
      finishGame();
    },
  };
}
