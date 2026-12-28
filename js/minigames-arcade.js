// Second Home v16: 10 Brand-New Hand-Inked Gouache Canvas Mini-Games
// Strict Rules: ZERO em-dashes, ZERO en-dashes, ZERO raw Unicode emojis anywhere.
// Logical canvas: 340 x 400, powerGovernor DPR, dt <= 0.055, document.hidden pause, clean destroy().

import {
  playCozyHaptic,
  spawnPopup,
  drawFloatingPopups,
} from './minigames-juice.js';

const W = 340;
const H = 400;
const INK = '#3B2820';
const INK_SOFT = '#6E5041';
const CREAM = '#FFF9EE';
const CREAM_HI = '#FFFDF7';
const BUTTER = '#FCE08B';
const HONEY = '#ECA744';
const ROSE = '#F29EB0';
const ROSE_DEEP = '#D96E84';
const SAGE = '#8BBF78';
const SKY = '#8CCCE8';
const LAVENDER = '#BBA6DF';
const TERRACOTTA = '#DF805C';
const FONT = "'Fredoka', 'Nunito', system-ui, sans-serif";

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function getDpr() {
  const cap = typeof window !== 'undefined' ? (window.__shPower?.getCanvasDpr?.() || window.devicePixelRatio || 1) : 1;
  return clamp(Number(cap) || 1, 1, 2.5);
}

function setupCanvas(canvas) {
  const dpr = getDpr();
  canvas.width = Math.round(W * dpr);
  canvas.height = Math.round(H * dpr);
  canvas.style.touchAction = 'none';
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return ctx;
}

function toLogical(canvas, evt) {
  const r = canvas.getBoundingClientRect();
  return {
    x: ((evt.clientX - r.left) / Math.max(1, r.width)) * W,
    y: ((evt.clientY - r.top) / Math.max(1, r.height)) * H,
  };
}

function drawPaperBg(ctx, top = '#FFF9EE', bot = '#F4E6CE') {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, top);
  g.addColorStop(1, bot);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  // Subtle cream ruled speckle
  ctx.fillStyle = 'rgba(59,40,32,0.03)';
  for (let i = 0; i < 48; i += 1) {
    const px = (i * 73 + 17) % W;
    const py = (i * 41 + 29) % H;
    ctx.fillRect(px, py, 2, 2);
  }
}

function drawRoundRect(ctx, x, y, w, h, r, fill, stroke = INK, lw = 2) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke && lw > 0) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    ctx.stroke();
  }
}

function createLoopRunner(canvas, callbacks, { onUpdate, onDraw, onKey, onDown, onMove, onUp }) {
  const ctx = setupCanvas(canvas);
  let rafId = 0;
  let lastMs = 0;
  let stopped = false;

  function stop() {
    if (stopped) return;
    stopped = true;
    if (rafId) cancelAnimationFrame(rafId);
    rafId = 0;
    canvas.removeEventListener('pointerdown', handleDown);
    window.removeEventListener('pointermove', handleMove);
    window.removeEventListener('pointerup', handleUp);
    window.removeEventListener('pointercancel', handleUp);
    window.removeEventListener('keydown', handleKey);
    window.removeEventListener('keyup', handleKey);
    window.removeEventListener('blur', handleBlur);
    document.removeEventListener('visibilitychange', handleVis);
    if (canvas) {
      canvas.width = 0;
      canvas.height = 0;
    }
  }

  function handleDown(e) {
    if (stopped) return;
    e.preventDefault?.();
    const p = toLogical(canvas, e);
    onDown?.(p.x, p.y, e);
  }
  function handleMove(e) {
    if (stopped) return;
    const p = toLogical(canvas, e);
    onMove?.(p.x, p.y, e);
  }
  function handleUp(e) {
    if (stopped) return;
    const p = toLogical(canvas, e);
    onUp?.(p.x, p.y, e);
  }
  function handleKey(e) {
    if (stopped) return;
    onKey?.(e);
  }
  function handleBlur() {
    if (stopped) return;
    onUp?.(-999, -999, { type: 'blur' });
  }
  function handleVis() {
    if (document.hidden) {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = 0;
      lastMs = 0;
      onUp?.(-999, -999, { type: 'blur' });
    } else if (!stopped && !rafId) {
      rafId = requestAnimationFrame(tick);
    }
  }

  canvas.addEventListener('pointerdown', handleDown);
  window.addEventListener('pointermove', handleMove);
  window.addEventListener('pointerup', handleUp);
  window.addEventListener('pointercancel', handleUp);
  window.addEventListener('keydown', handleKey);
  window.addEventListener('keyup', handleKey);
  window.addEventListener('blur', handleBlur);
  document.addEventListener('visibilitychange', handleVis);

  function tick(now) {
    if (stopped) return;
    if (document.hidden) {
      rafId = 0;
      return;
    }
    const dt = lastMs ? Math.min(0.055, Math.max(0.001, (now - lastMs) / 1000)) : 0.016;
    lastMs = now;
    onUpdate?.(dt);
    if (stopped) return;
    if (!window.__shPower || window.__shPower.shouldRender?.(now) !== false) {
      onDraw?.(ctx, dt);
      window.__shPower?.markRendered?.(now);
    }
    if (!stopped) rafId = requestAnimationFrame(tick);
  }
  rafId = requestAnimationFrame(tick);

  return {
    stop,
    destroy: stop,
    finish(payload) {
      if (stopped) return;
      stop();
      callbacks?.onComplete?.(payload);
    },
  };
}

function finishReward(score, thresholds, materialKey, extra = {}) {
  const stars = score >= thresholds[2] ? 3 : score >= thresholds[1] ? 2 : score >= thresholds[0] ? 1 : 0;
  const coins = Math.max(12, Math.min(95, Math.round(14 + score * 0.08 + stars * 10)));
  const materials = { berries: 0, yarn: 0, oak: 0 };
  if (materialKey) materials[materialKey] = Math.max(1, stars);
  return {
    score: Math.round(score),
    stars,
    coins,
    materials,
    hadFever: Boolean(extra.hadFever),
    headline: extra.headline || (stars === 3 ? 'Three-Star Cozy Master!' : stars >= 1 ? 'Sweet Cozy Round!' : 'Warm Practice Run!'),
    ...extra,
  };
}

function drawHudBar(ctx, left, right, timePct = null) {
  drawRoundRect(ctx, 14, 10, W - 28, 30, 12, CREAM_HI, INK, 2);
  ctx.font = `700 13px ${FONT}`;
  ctx.fillStyle = INK;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(left, 24, 25);
  ctx.textAlign = 'right';
  ctx.fillText(right, W - 24, 25);
  if (timePct !== null) {
    drawRoundRect(ctx, 18, 46, W - 36, 7, 3.5, '#E9DAC4', INK, 1.5);
    const fillW = Math.max(0, (W - 38) * clamp(timePct, 0, 1));
    if (fillW > 2) {
      drawRoundRect(ctx, 19, 47, fillW, 5, 2.5, timePct < 0.2 ? ROSE_DEEP : SAGE, null, 0);
    }
  }
}

/* ============================================================================
   1. SUGARPLUM CANDY SWAP (Match-3 Macaron Grid)
   ============================================================================ */
export function startCandySwapGame(canvas, callbacks) {
  const N = 7;
  const CELL = 42;
  const OX = (W - N * CELL) / 2;
  const OY = 76;
  const COLORS = [ROSE, BUTTER, SKY, SAGE, LAVENDER, TERRACOTTA];
  const SHAPES = ['circle', 'square', 'diamond', 'heart', 'star', 'drop'];

  let grid = [];
  let special = [];
  let selected = null;
  let dragStart = null;
  let score = 0;
  let timeLeft = 60;
  let combo = 0;
  let popups = [];
  let done = false;
  let hadFever = false;
  let cascadeCd = 0;

  function randType() { return Math.floor(Math.random() * COLORS.length); }
  function initGrid() {
    grid = Array.from({ length: N }, () => Array(N).fill(0));
    special = Array.from({ length: N }, () => Array(N).fill(0));
    for (let r = 0; r < N; r += 1) {
      for (let c = 0; c < N; c += 1) {
        let t = randType();
        while ((c >= 2 && grid[r][c - 1] === t && grid[r][c - 2] === t) ||
               (r >= 2 && grid[r - 1][c] === t && grid[r - 2][c] === t)) {
          t = randType();
        }
        grid[r][c] = t;
      }
    }
  }
  initGrid();

  function findMatches() {
    const matched = new Set();
    const specials = [];
    for (let r = 0; r < N; r += 1) {
      let run = 1;
      for (let c = 1; c <= N; c += 1) {
        if (c < N && grid[r][c] === grid[r][c - 1] && grid[r][c] >= 0) run += 1;
        else {
          if (run >= 3) {
            for (let k = c - run; k < c; k += 1) matched.add(`${r},${k}`);
            if (run >= 4) specials.push({ r, c: c - 2, kind: 1 });
          }
          run = 1;
        }
      }
    }
    for (let c = 0; c < N; c += 1) {
      let run = 1;
      for (let r = 1; r <= N; r += 1) {
        if (r < N && grid[r][c] === grid[r - 1][c] && grid[r][c] >= 0) run += 1;
        else {
          if (run >= 3) {
            for (let k = r - run; k < r; k += 1) matched.add(`${k},${c}`);
            if (run >= 4) specials.push({ r: r - 2, c, kind: 2 });
          }
          run = 1;
        }
      }
    }
    return { matched, specials };
  }

  function applyClear(matched, specials) {
    const expanded = new Set(matched);
    for (const key of matched) {
      const [r, c] = key.split(',').map(Number);
      if (special[r][c] === 1) {
        for (let cc = 0; cc < N; cc += 1) expanded.add(`${r},${cc}`);
      } else if (special[r][c] === 2) {
        for (let rr = 0; rr < N; rr += 1) expanded.add(`${rr},${c}`);
      }
    }
    combo += 1;
    if (combo >= 3) hadFever = true;
    const pts = expanded.size * 10 * Math.min(4, combo);
    score += pts;
    spawnPopup(popups, W / 2, OY + 120, combo >= 2 ? `+${pts} x${combo}` : `+${pts}`, combo >= 2 ? HONEY : ROSE_DEEP);
    playCozyHaptic('light');
    for (const key of expanded) {
      const [r, c] = key.split(',').map(Number);
      grid[r][c] = -1;
      special[r][c] = 0;
    }
    for (const sp of specials) {
      grid[sp.r][sp.c] = randType();
      special[sp.r][sp.c] = sp.kind;
    }
    // Gravity refill
    for (let c = 0; c < N; c += 1) {
      let write = N - 1;
      for (let r = N - 1; r >= 0; r -= 1) {
        if (grid[r][c] >= 0) {
          grid[write][c] = grid[r][c];
          special[write][c] = special[r][c];
          write -= 1;
        }
      }
      while (write >= 0) {
        grid[write][c] = randType();
        special[write][c] = 0;
        write -= 1;
      }
    }
    callbacks?.onStatus?.({ score, canCollectEarly: score >= 80, hintText: combo >= 2 ? `Sweet x${combo} cascade!` : 'Swap twins to blast rows!' });
    cascadeCd = 0.22;
  }

  function trySwap(r1, c1, r2, c2) {
    if (r2 < 0 || r2 >= N || c2 < 0 || c2 >= N) return;
    if (Math.abs(r1 - r2) + Math.abs(c1 - c2) !== 1) return;
    [grid[r1][c1], grid[r2][c2]] = [grid[r2][c2], grid[r1][c1]];
    [special[r1][c1], special[r2][c2]] = [special[r2][c2], special[r1][c1]];
    const { matched, specials } = findMatches();
    if (matched.size > 0) {
      combo = 0;
      applyClear(matched, specials);
    } else {
      [grid[r1][c1], grid[r2][c2]] = [grid[r2][c2], grid[r1][c1]];
      [special[r1][c1], special[r2][c2]] = [special[r2][c2], special[r1][c1]];
    }
    selected = null;
  }

  function cellAt(x, y) {
    const c = Math.floor((x - OX) / CELL);
    const r = Math.floor((y - OY) / CELL);
    if (r < 0 || r >= N || c < 0 || c >= N) return null;
    return { r, c };
  }

  function drawCandy(ctx, cx, cy, t, sp) {
    const fill = COLORS[t];
    ctx.save();
    ctx.translate(cx, cy);
    ctx.fillStyle = fill;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    const sh = SHAPES[t];
    if (sh === 'square') {
      drawRoundRect(ctx, -14, -14, 28, 28, 8, fill, INK, 2);
    } else if (sh === 'diamond') {
      ctx.beginPath();
      ctx.moveTo(0, -15); ctx.lineTo(15, 0); ctx.lineTo(0, 15); ctx.lineTo(-15, 0); ctx.closePath();
      ctx.fill(); ctx.stroke();
    } else if (sh === 'heart') {
      ctx.beginPath();
      ctx.moveTo(0, 13);
      ctx.bezierCurveTo(-17, 2, -16, -13, -6, -12);
      ctx.bezierCurveTo(-1, -12, 0, -6, 0, -6);
      ctx.bezierCurveTo(0, -6, 1, -12, 6, -12);
      ctx.bezierCurveTo(16, -13, 17, 2, 0, 13);
      ctx.fill(); ctx.stroke();
    } else if (sh === 'star') {
      ctx.beginPath();
      for (let i = 0; i < 10; i += 1) {
        const a = (Math.PI / 5) * i - Math.PI / 2;
        const rr = i % 2 === 0 ? 15 : 7.5;
        if (i === 0) ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
        else ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
      }
      ctx.closePath(); ctx.fill(); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.arc(0, 0, 14, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255,253,247,0.7)';
    ctx.beginPath(); ctx.ellipse(-4, -5, 4, 2.5, -0.5, 0, Math.PI * 2); ctx.fill();
    if (sp > 0) {
      ctx.strokeStyle = '#FFFDF7';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      if (sp === 1) { ctx.moveTo(-10, 0); ctx.lineTo(10, 0); }
      else { ctx.moveTo(0, -10); ctx.lineTo(0, 10); }
      ctx.stroke();
    }
    ctx.restore();
  }

  const runner = createLoopRunner(canvas, callbacks, {
    onDown(x, y) {
      const cell = cellAt(x, y);
      if (!cell) { selected = null; return; }
      dragStart = { ...cell, x, y };
      if (selected && Math.abs(selected.r - cell.r) + Math.abs(selected.c - cell.c) === 1) {
        trySwap(selected.r, selected.c, cell.r, cell.c);
        dragStart = null;
      } else {
        selected = cell;
      }
    },
    onMove(x, y) {
      if (!dragStart) return;
      const dx = x - dragStart.x;
      const dy = y - dragStart.y;
      if (Math.hypot(dx, dy) >= 18) {
        const tr = dragStart.r + (Math.abs(dy) > Math.abs(dx) ? Math.sign(dy) : 0);
        const tc = dragStart.c + (Math.abs(dx) >= Math.abs(dy) ? Math.sign(dx) : 0);
        trySwap(dragStart.r, dragStart.c, tr, tc);
        dragStart = null;
      }
    },
    onUp() { dragStart = null; },
    onUpdate(dt) {
      if (done) return;
      timeLeft -= dt;
      if (cascadeCd > 0) {
        cascadeCd -= dt;
        if (cascadeCd <= 0) {
          const { matched, specials } = findMatches();
          if (matched.size > 0) applyClear(matched, specials);
        }
      }
      if (timeLeft <= 0) {
        done = true;
        runner.finish(finishReward(score, [180, 420, 760], 'berries', { hadFever }));
      }
    },
    onDraw(ctx, _dt) {
      drawPaperBg(ctx, '#FFF4F7', '#F8E3D8');
      drawHudBar(ctx, `Score: ${score}`, `${Math.max(0, Math.ceil(timeLeft))}s`, timeLeft / 60);
      drawRoundRect(ctx, OX - 8, OY - 8, N * CELL + 16, N * CELL + 16, 16, '#E8CEB0', INK, 2.5);
      for (let r = 0; r < N; r += 1) {
        for (let c = 0; c < N; c += 1) {
          const x = OX + c * CELL;
          const y = OY + r * CELL;
          drawRoundRect(ctx, x + 2, y + 2, CELL - 4, CELL - 4, 8, (r + c) % 2 === 0 ? '#FFF8EC' : '#F4E8D4', 'rgba(59,40,32,0.14)', 1);
          if (selected && selected.r === r && selected.c === c) {
            drawRoundRect(ctx, x + 1, y + 1, CELL - 2, CELL - 2, 9, null, ROSE_DEEP, 3);
          }
          if (grid[r][c] >= 0) drawCandy(ctx, x + CELL / 2, y + CELL / 2, grid[r][c], special[r][c]);
        }
      }
      drawFloatingPopups(ctx, popups, _dt || 0.016);
    },
  });
  return { destroy: runner.destroy, finishNow: () => runner.finish(finishReward(score, [180, 420, 760], 'berries', { hadFever })) };
}

/* ============================================================================
   2. PAPER PLANE BREEZE (Flappy Glide)
   ============================================================================ */
export function startPaperGlideGame(canvas, callbacks) {
  let py = 180;
  let vy = 0;
  let pipes = [];
  let stars = [];
  let score = 0;
  let spawnT = 0;
  let started = false;
  let popups = [];
  let done = false;

  function flap() {
    if (done) return;
    started = true;
    vy = -255;
    playCozyHaptic('light');
  }

  function spawnPipe() {
    const gapH = 112;
    const gapY = 92 + Math.random() * 170;
    pipes.push({ x: W + 40, gapY, gapH, passed: false });
    stars.push({ x: W + 60, y: gapY + gapH / 2, got: false });
  }

  const runner = createLoopRunner(canvas, callbacks, {
    onDown: flap,
    onKey(e) {
      if (e.type !== 'keydown' || e.repeat) return;
      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        e.preventDefault();
        flap();
      }
    },
    onUpdate(dt) {
      if (done || !started) return;
      vy += 640 * dt;
      py += vy * dt;
      spawnT -= dt;
      if (spawnT <= 0) { spawnPipe(); spawnT = 1.65; }
      for (const p of pipes) {
        p.x -= 126 * dt;
        if (!p.passed && p.x + 36 < 86) {
          p.passed = true;
          score += 1;
          spawnPopup(popups, 86, py - 24, '+1', HONEY);
          callbacks?.onStatus?.({ score, canCollectEarly: score >= 3, hintText: 'Keep tapping gently!' });
        }
        // Hitbox check (forgiving)
        if (86 + 10 > p.x && 86 - 10 < p.x + 38) {
          if (py - 8 < p.gapY || py + 8 > p.gapY + p.gapH) {
            done = true;
            runner.finish(finishReward(score * 20, [100, 240, 440], 'yarn', { rawCount: score, score }));
            return;
          }
        }
      }
      for (const s of stars) {
        s.x -= 126 * dt;
        if (!s.got && Math.hypot(s.x - 86, s.y - py) < 22) {
          s.got = true;
          score += 1;
          spawnPopup(popups, s.x, s.y - 12, 'STAR!', BUTTER);
        }
      }
      pipes = pipes.filter((p) => p.x > -60);
      stars = stars.filter((s) => s.x > -40 && !s.got);
      if (py > H - 28 || py < 46) {
        done = true;
        runner.finish(finishReward(score * 20, [100, 240, 440], 'yarn', { rawCount: score, score }));
      }
    },
    onDraw(ctx, _dt) {
      drawPaperBg(ctx, '#D8EEFA', '#FFF5E2');
      // Soft clouds
      ctx.fillStyle = '#FFFDF7';
      ctx.beginPath(); ctx.arc(80, 120, 24, 0, Math.PI * 2); ctx.arc(106, 118, 18, 0, Math.PI * 2); ctx.arc(250, 96, 26, 0, Math.PI * 2); ctx.fill();
      for (const p of pipes) {
        drawRoundRect(ctx, p.x, 0, 38, p.gapY, 6, '#F4A6B4', INK, 2);
        drawRoundRect(ctx, p.x - 4, p.gapY - 14, 46, 14, 5, '#FFF5E0', INK, 2);
        drawRoundRect(ctx, p.x, p.gapY + p.gapH, 38, H, 6, '#9EC88C', INK, 2);
        drawRoundRect(ctx, p.x - 4, p.gapY + p.gapH, 46, 14, 5, '#E8CEB0', INK, 2);
      }
      for (const s of stars) {
        ctx.fillStyle = BUTTER; ctx.strokeStyle = INK; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.arc(s.x, s.y, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
      // Ground strip
      ctx.fillStyle = '#C9E2A8'; ctx.fillRect(0, H - 22, W, 22);
      ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, H - 22); ctx.lineTo(W, H - 22); ctx.stroke();
      // Folded Love-Note Paper Plane
      ctx.save();
      ctx.translate(86, py);
      ctx.rotate(clamp(vy / 520, -0.45, 0.55));
      ctx.fillStyle = CREAM_HI; ctx.strokeStyle = INK; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(18, 0); ctx.lineTo(-14, -10); ctx.lineTo(-8, 0); ctx.lineTo(-14, 10); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = ROSE; ctx.beginPath(); ctx.arc(-4, 0, 3, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      drawHudBar(ctx, `Gates: ${score}`, started ? 'Tap / Space' : 'Tap to fly!');
      if (!started) {
        drawRoundRect(ctx, 74, 240, W - 148, 40, 14, CREAM_HI, INK, 2);
        ctx.fillStyle = INK; ctx.font = `700 13px ${FONT}`; ctx.textAlign = 'center';
        ctx.fillText('Tap to lift off!', W / 2, 260);
      }
      drawFloatingPopups(ctx, popups, _dt || 0.016);
    },
  });
  return { destroy: runner.destroy, finishNow: () => runner.finish(finishReward(score * 20, [100, 240, 440], 'yarn', { rawCount: score, score })) };
}

/* ============================================================================
   3. ACORN SLINGSHOT PICNIC (Angry Birds Physics)
   ============================================================================ */
export function startAcornSlingGame(canvas, callbacks) {
  const SLING = { x: 70, y: 274 };
  let stage = 0;
  let score = 0;
  let shotsLeft = 3;
  let dragging = false;
  let dragPos = { x: SLING.x, y: SLING.y };
  let proj = null;
  let blocks = [];
  let crows = [];
  let popups = [];
  let settleT = 0;
  let done = false;

  function loadStage(n) {
    blocks = [];
    crows = [];
    shotsLeft = 3;
    proj = null;
    const base = 342;
    const tx = 225 + (n % 2) * 18;
    // Biscuit tin tower
    blocks.push({ x: tx - 26, y: base - 46, w: 18, h: 46, hp: 2, vx: 0, vy: 0 });
    blocks.push({ x: tx + 26, y: base - 46, w: 18, h: 46, hp: 2, vx: 0, vy: 0 });
    blocks.push({ x: tx - 32, y: base - 62, w: 82, h: 16, hp: 2, vx: 0, vy: 0 });
    crows.push({ x: tx + 9, y: base - 20, r: 13, alive: true });
    crows.push({ x: tx + 9, y: base - 78, r: 13, alive: true });
    if (n >= 1) {
      blocks.push({ x: tx - 14, y: base - 108, w: 16, h: 46, hp: 2, vx: 0, vy: 0 });
      blocks.push({ x: tx + 18, y: base - 108, w: 16, h: 46, hp: 2, vx: 0, vy: 0 });
      crows.push({ x: tx + 10, y: base - 122, r: 12, alive: true });
    }
  }
  loadStage(0);

  function finishAll() {
    if (done) return;
    done = true;
    runner.finish(finishReward(score, [120, 260, 440], 'oak', { headline: `Stage ${stage + 1} Picnic Defended!` }));
  }

  const runner = createLoopRunner(canvas, callbacks, {
    onDown(x, y) {
      if (done || proj || shotsLeft <= 0) return;
      if (Math.hypot(x - SLING.x, y - SLING.y) < 56) {
        dragging = true;
        dragPos = { x, y };
      }
    },
    onMove(x, y) {
      if (!dragging) return;
      const dx = x - SLING.x;
      const dy = y - SLING.y;
      const d = Math.hypot(dx, dy);
      const maxD = 66;
      if (d > maxD) {
        dragPos = { x: SLING.x + (dx / d) * maxD, y: SLING.y + (dy / d) * maxD };
      } else {
        dragPos = { x, y };
      }
    },
    onUp() {
      if (!dragging) return;
      dragging = false;
      const vx = (SLING.x - dragPos.x) * 7.8;
      const vy = (SLING.y - dragPos.y) * 7.8;
      if (Math.hypot(vx, vy) > 95) {
        proj = { x: SLING.x, y: SLING.y, vx, vy, r: 10, life: 3.4 };
        shotsLeft -= 1;
        settleT = 0;
        playCozyHaptic('medium');
      }
      dragPos = { x: SLING.x, y: SLING.y };
    },
    onUpdate(dt) {
      if (done) return;
      if (proj) {
        proj.vy += 460 * dt;
        proj.x += proj.vx * dt;
        proj.y += proj.vy * dt;
        proj.life -= dt;
        if (proj.y > 334) {
          proj.y = 334;
          proj.vy = -proj.vy * 0.42;
          proj.vx *= 0.72;
        }
        for (const b of blocks) {
          if (b.hp <= 0 || (b._hitCd && b._hitCd > 0)) continue;
          if (proj.x + proj.r > b.x && proj.x - proj.r < b.x + b.w && proj.y + proj.r > b.y && proj.y - proj.r < b.y + b.h) {
            b.hp -= 1;
            b._hitCd = 0.28;
            score += 30;
            proj.vx *= 0.62;
            proj.vy = -Math.abs(proj.vy) * 0.35;
            spawnPopup(popups, b.x + b.w / 2, b.y, '+30', HONEY);
            playCozyHaptic('light');
          }
        }
        for (const cr of crows) {
          if (!cr.alive) continue;
          if (Math.hypot(proj.x - cr.x, proj.y - cr.y) < proj.r + cr.r + 5) {
            cr.alive = false;
            score += 75;
            spawnPopup(popups, cr.x, cr.y - 12, 'POOF! +75', ROSE_DEEP);
            playCozyHaptic('heavy');
          }
        }
        if (proj.x > W + 30 || proj.life <= 0) {
          proj = null;
          settleT = 0.5;
        }
      }
      for (const b of blocks) {
        if (b._hitCd > 0) b._hitCd -= dt;
      }
      for (const cr of crows) {
        if (!cr.alive) continue;
        const supported = blocks.some((b) => b.hp > 0 && cr.x > b.x - 10 && cr.x < b.x + b.w + 10 && Math.abs((b.y) - (cr.y + cr.r)) < 16);
        if (!supported && cr.y + cr.r < 342) {
          cr.vy = (cr.vy || 0) + 420 * dt;
          cr.y = Math.min(342 - cr.r, cr.y + cr.vy * dt);
        } else {
          cr.vy = 0;
        }
      }
      if (!proj && settleT >= 0) {
        settleT -= dt;
        if (settleT <= 0) {
          const alive = crows.filter((c) => c.alive).length;
          callbacks?.onStatus?.({ score, canCollectEarly: score >= 75, hintText: alive === 0 ? 'Cleared!' : `${shotsLeft} acorns left` });
          if (alive === 0) {
            score += shotsLeft * 40;
            stage += 1;
            if (stage >= 4) finishAll();
            else loadStage(stage);
          } else if (shotsLeft <= 0) {
            finishAll();
          }
          settleT = -1;
        }
      }
    },
    onDraw(ctx, _dt) {
      drawPaperBg(ctx, '#CDE8F8', '#FDF3DF');
      ctx.fillStyle = '#9ED082'; ctx.fillRect(0, 342, W, 60);
      ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, 342); ctx.lineTo(W, 342); ctx.stroke();
      // Sling fork
      ctx.strokeStyle = '#7E5238'; ctx.lineWidth = 7; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(SLING.x, 342); ctx.lineTo(SLING.x, SLING.y + 18); ctx.lineTo(SLING.x - 12, SLING.y); ctx.moveTo(SLING.x, SLING.y + 18); ctx.lineTo(SLING.x + 12, SLING.y); ctx.stroke();
      if (dragging) {
        ctx.strokeStyle = ROSE_DEEP; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(SLING.x - 12, SLING.y); ctx.lineTo(dragPos.x, dragPos.y); ctx.lineTo(SLING.x + 12, SLING.y); ctx.stroke();
        // Dotted preview arc
        const pvx = (SLING.x - dragPos.x) * 7.8;
        const pvy = (SLING.y - dragPos.y) * 7.8;
        ctx.fillStyle = INK_SOFT;
        for (let i = 1; i <= 8; i += 1) {
          const t = i * 0.08;
          ctx.beginPath(); ctx.arc(SLING.x + pvx * t, SLING.y + pvy * t + 0.5 * 460 * t * t, 2.5, 0, Math.PI * 2); ctx.fill();
        }
      }
      for (const b of blocks) {
        if (b.hp <= 0) continue;
        drawRoundRect(ctx, b.x, b.y, b.w, b.h, 4, b.hp === 2 ? '#E8BD8A' : '#D49A6A', INK, 2);
      }
      for (const cr of crows) {
        if (!cr.alive) continue;
        ctx.fillStyle = '#534A5E'; ctx.strokeStyle = INK; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(cr.x, cr.y, cr.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = BUTTER; ctx.beginPath(); ctx.moveTo(cr.x - cr.r, cr.y); ctx.lineTo(cr.x - cr.r - 6, cr.y - 3); ctx.lineTo(cr.x - cr.r - 6, cr.y + 3); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#FFFDF7'; ctx.beginPath(); ctx.arc(cr.x - 4, cr.y - 3, 2.5, 0, Math.PI * 2); ctx.fill();
      }
      const acorn = proj || (dragging ? { x: dragPos.x, y: dragPos.y, r: 10 } : (shotsLeft > 0 ? { x: SLING.x, y: SLING.y, r: 10 } : null));
      if (acorn) {
        ctx.fillStyle = '#D99556'; ctx.strokeStyle = INK; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(acorn.x, acorn.y, acorn.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#855234'; ctx.beginPath(); ctx.arc(acorn.x, acorn.y - 4, acorn.r * 0.9, Math.PI, 0); ctx.fill(); ctx.stroke();
      }
      drawHudBar(ctx, `Score: ${score}`, `Lv ${stage + 1} | ${shotsLeft} left`);
      drawFloatingPopups(ctx, popups, _dt || 0.016);
    },
  });
  return { destroy: runner.destroy, finishNow: finishAll };
}

/* ============================================================================
   4. YUZU CITRUS SLICE (Swipe Fruit Slice)
   ============================================================================ */
export function startCitrusSliceGame(canvas, callbacks) {
  let fruits = [];
  let trail = [];
  let slicing = false;
  let score = 0;
  let timeLeft = 45;
  let spawnT = 0.2;
  let popups = [];
  let done = false;
  const KINDS = [
    { color: '#FCE06C', name: 'yuzu' },
    { color: '#F59CB0', name: 'peach' },
    { color: '#9FD48E', name: 'lime' },
    { color: '#D8A2DC', name: 'fig' },
  ];

  function spawnWave() {
    const cnt = 2 + Math.floor(Math.random() * 2);
    for (let i = 0; i < cnt; i += 1) {
      const isFlour = Math.random() < 0.18;
      const k = KINDS[Math.floor(Math.random() * KINDS.length)];
      fruits.push({
        x: 50 + Math.random() * 240,
        y: H + 20,
        vx: (Math.random() - 0.5) * 110,
        vy: -(410 + Math.random() * 90),
        r: isFlour ? 19 : 21,
        color: isFlour ? '#E6E0D6' : k.color,
        isFlour,
        sliced: false,
      });
    }
  }

  function checkSlice(x, y) {
    for (const f of fruits) {
      if (f.sliced) continue;
      if (Math.hypot(x - f.x, y - f.y) < f.r + 14) {
        f.sliced = true;
        if (f.isFlour) {
          score = Math.max(0, score - 25);
          spawnPopup(popups, f.x, f.y, 'POOF! -25', INK_SOFT);
          playCozyHaptic('heavy');
        } else {
          score += 20;
          spawnPopup(popups, f.x, f.y, '+20', HONEY);
          playCozyHaptic('light');
        }
        callbacks?.onStatus?.({ score, canCollectEarly: score >= 60, hintText: 'Dodge dusty flour jars!' });
      }
    }
  }

  const runner = createLoopRunner(canvas, callbacks, {
    onDown(x, y) { slicing = true; trail = [{ x, y, life: 0.2 }]; checkSlice(x, y); },
    onMove(x, y) { if (!slicing) return; trail.push({ x, y, life: 0.2 }); checkSlice(x, y); },
    onUp() { slicing = false; },
    onUpdate(dt) {
      if (done) return;
      timeLeft -= dt;
      spawnT -= dt;
      if (spawnT <= 0) { spawnWave(); spawnT = 1.35; }
      for (const f of fruits) {
        f.vy += 430 * dt;
        f.x += f.vx * dt;
        f.y += f.vy * dt;
      }
      fruits = fruits.filter((f) => f.y < H + 60 && !f.sliced);
      for (const t of trail) t.life -= dt;
      trail = trail.filter((t) => t.life > 0);
      if (timeLeft <= 0) {
        done = true;
        runner.finish(finishReward(score, [120, 280, 500], 'berries'));
      }
    },
    onDraw(ctx, _dt) {
      drawPaperBg(ctx, '#FFF4DC', '#F5DEC0');
      for (const f of fruits) {
        ctx.save();
        ctx.fillStyle = f.color; ctx.strokeStyle = INK; ctx.lineWidth = 2.2;
        if (f.isFlour) {
          drawRoundRect(ctx, f.x - 14, f.y - 18, 28, 36, 6, f.color, INK, 2.2);
          ctx.fillStyle = INK; ctx.font = `700 10px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText('FLOUR', f.x, f.y + 4);
        } else {
          ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = 'rgba(255,253,247,0.65)'; ctx.beginPath(); ctx.arc(f.x - 6, f.y - 7, 5, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      }
      if (trail.length > 1) {
        ctx.strokeStyle = ROSE_DEEP; ctx.lineWidth = 4; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(trail[0].x, trail[0].y);
        for (let i = 1; i < trail.length; i += 1) ctx.lineTo(trail[i].x, trail[i].y);
        ctx.stroke();
      }
      drawHudBar(ctx, `Score: ${score}`, `${Math.max(0, Math.ceil(timeLeft))}s`, timeLeft / 45);
      drawFloatingPopups(ctx, popups, _dt || 0.016);
    },
  });
  return { destroy: runner.destroy, finishNow: () => runner.finish(finishReward(score, [120, 280, 500], 'berries')) };
}

/* ============================================================================
   5. CLOUD CUSHION HOP (Vertical Bunny Bounce)
   ============================================================================ */
export function startCloudHopGame(canvas, callbacks) {
  let bx = W / 2;
  let by = 300;
  let vy = -380;
  let targetX = W / 2;
  let plats = [];
  let camY = 0;
  let maxClimb = 0;
  let popups = [];
  let done = false;
  let keys = { l: false, r: false };

  for (let i = 0; i < 9; i += 1) {
    plats.push({ x: i === 0 ? W / 2 - 40 : 28 + Math.random() * (W - 116), y: 350 - i * 52, w: 68, spring: i > 1 && Math.random() < 0.22 });
  }

  let pointerActive = false;
  const runner = createLoopRunner(canvas, callbacks, {
    onDown(x) { pointerActive = true; targetX = x; },
    onMove(x) { if (pointerActive) targetX = x; },
    onUp(_x, _y, e) {
      pointerActive = false;
      if (e && e.type === 'blur') { keys.l = false; keys.r = false; }
    },
    onKey(e) {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') keys.l = e.type === 'keydown';
      if (e.code === 'ArrowRight' || e.code === 'KeyD') keys.r = e.type === 'keydown';
    },
    onUpdate(dt) {
      if (done) return;
      if (keys.l) targetX -= 220 * dt;
      if (keys.r) targetX += 220 * dt;
      bx += (targetX - bx) * Math.min(1, 10 * dt);
      if (bx < 0) { bx += W; targetX = bx; }
      if (bx > W) { bx -= W; targetX = bx; }
      vy += 680 * dt;
      const prevY = by;
      by += vy * dt;
      if (vy > 0) {
        for (const p of plats) {
          if (prevY + 14 <= p.y + 8 && by + 14 >= p.y && bx >= p.x - 10 && bx <= p.x + p.w + 10) {
            vy = p.spring ? -540 : -385;
            if (p.spring) spawnPopup(popups, bx, by - 12, 'BOING!', BUTTER);
            playCozyHaptic('light');
            break;
          }
        }
      }
      if (by < camY + 170) {
        const diff = camY + 170 - by;
        camY -= diff;
        maxClimb = Math.max(maxClimb, Math.round(-camY * 0.8));
        callbacks?.onStatus?.({ score: maxClimb, canCollectEarly: maxClimb >= 80, hintText: 'Bounce on croissants!' });
      }
      for (const p of plats) {
        if (p.y - camY > H + 18) {
          p.y = camY - 18;
          p.x = 24 + Math.random() * (W - 110);
          p.spring = Math.random() < 0.24;
        }
      }
      if (by - camY > H + 36) {
        done = true;
        runner.finish(finishReward(maxClimb, [180, 420, 750], 'yarn'));
      }
    },
    onDraw(ctx, _dt) {
      drawPaperBg(ctx, '#D4E4FC', '#F8EBF4');
      for (const p of plats) {
        const sy = p.y - camY;
        drawRoundRect(ctx, p.x, sy, p.w, 16, 8, p.spring ? BUTTER : CREAM_HI, INK, 2);
      }
      const sy = by - camY;
      ctx.fillStyle = CREAM_HI; ctx.strokeStyle = INK; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.ellipse(bx - 6, sy - 16, 5, 11, -0.1, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(bx + 6, sy - 16, 5, 11, 0.1, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(bx, sy, 14, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = ROSE; ctx.beginPath(); ctx.arc(bx - 6, sy + 2, 3, 0, Math.PI * 2); ctx.arc(bx + 6, sy + 2, 3, 0, Math.PI * 2); ctx.fill();
      drawHudBar(ctx, `Height: ${maxClimb}`, 'Slide or A/D');
      drawFloatingPopups(ctx, popups, _dt || 0.016);
    },
  });
  return { destroy: runner.destroy, finishNow: () => runner.finish(finishReward(maxClimb, [180, 420, 750], 'yarn')) };
}

/* ============================================================================
   6. PANTRY MOUSE BOOP (9-Tin Whack-a-Mole)
   ============================================================================ */
export function startMouseBoopGame(canvas, callbacks) {
  const holes = [];
  for (let r = 0; r < 3; r += 1) {
    for (let c = 0; c < 3; c += 1) {
      holes.push({ x: 76 + c * 94, y: 128 + r * 92, kind: null, timer: 0 });
    }
  }
  let score = 0;
  let timeLeft = 40;
  let spawnT = 0.2;
  let popups = [];
  let done = false;

  const runner = createLoopRunner(canvas, callbacks, {
    onDown(x, y) {
      if (done) return;
      for (const h of holes) {
        if (!h.kind) continue;
        if (Math.hypot(x - h.x, y - (h.y - 12)) < 36) {
          if (h.kind === 'cat') {
            score = Math.max(0, score - 15);
            spawnPopup(popups, h.x, h.y - 24, 'SHHH!', ROSE_DEEP);
          } else {
            const pts = h.kind === 'crown' ? 40 : 20;
            score += pts;
            spawnPopup(popups, h.x, h.y - 24, `+${pts}`, h.kind === 'crown' ? HONEY : SAGE);
          }
          h.kind = null; h.timer = 0;
          playCozyHaptic('light');
          callbacks?.onStatus?.({ score, canCollectEarly: score >= 60, hintText: 'Spare the sleepy kittens!' });
          break;
        }
      }
    },
    onUpdate(dt) {
      if (done) return;
      timeLeft -= dt;
      spawnT -= dt;
      if (spawnT <= 0) {
        const empty = holes.filter((h) => !h.kind);
        if (empty.length > 0) {
          const pick = empty[Math.floor(Math.random() * empty.length)];
          const r = Math.random();
          pick.kind = r < 0.2 ? 'cat' : r < 0.35 ? 'crown' : 'mouse';
          pick.timer = 0.95 + Math.random() * 0.65;
        }
        spawnT = Math.max(0.32, 0.72 - (40 - timeLeft) * 0.008);
      }
      for (const h of holes) {
        if (h.kind) {
          h.timer -= dt;
          if (h.timer <= 0) h.kind = null;
        }
      }
      if (timeLeft <= 0) {
        done = true;
        runner.finish(finishReward(score, [80, 180, 320], 'oak'));
      }
    },
    onDraw(ctx, _dt) {
      drawPaperBg(ctx, '#FFF4E8', '#EBD7BE');
      drawHudBar(ctx, `Score: ${score}`, `${Math.max(0, Math.ceil(timeLeft))}s`, timeLeft / 40);
      for (const h of holes) {
        drawRoundRect(ctx, h.x - 32, h.y, 64, 34, 10, '#C7D6DC', INK, 2.2);
        ctx.fillStyle = '#5D4438'; ctx.beginPath(); ctx.ellipse(h.x, h.y + 4, 26, 8, 0, 0, Math.PI * 2); ctx.fill();
        if (h.kind) {
          const col = h.kind === 'cat' ? '#F8E3C8' : h.kind === 'crown' ? BUTTER : '#DEC4B0';
          ctx.fillStyle = col; ctx.strokeStyle = INK; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(h.x - 12, h.y - 26, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.beginPath(); ctx.arc(h.x + 12, h.y - 26, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.beginPath(); ctx.arc(h.x, h.y - 12, 18, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(h.x - 6, h.y - 14, 2.2, 0, Math.PI * 2); ctx.arc(h.x + 6, h.y - 14, 2.2, 0, Math.PI * 2); ctx.fill();
          if (h.kind === 'crown') {
            ctx.fillStyle = '#FFE066'; ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.moveTo(h.x - 10, h.y - 26); ctx.lineTo(h.x - 12, h.y - 38); ctx.lineTo(h.x - 4, h.y - 32);
            ctx.lineTo(h.x, h.y - 40); ctx.lineTo(h.x + 4, h.y - 32); ctx.lineTo(h.x + 12, h.y - 38); ctx.lineTo(h.x + 10, h.y - 26);
            ctx.closePath(); ctx.fill(); ctx.stroke();
          } else if (h.kind === 'cat') {
            ctx.fillStyle = INK; ctx.font = `700 10px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText('ZZZ', h.x, h.y - 34);
          }
        }
      }
      drawFloatingPopups(ctx, popups, _dt || 0.016);
    },
  });
  return { destroy: runner.destroy, finishNow: () => runner.finish(finishReward(score, [80, 180, 320], 'oak')) };
}

/* ============================================================================
   7. POSTCARD MEMORY PAIR (4x4 Stamp Flip)
   ============================================================================ */
export function startMemoryPairGame(canvas, callbacks) {
  const ICONS = [ROSE, BUTTER, SKY, SAGE, LAVENDER, TERRACOTTA, '#7AC8B8', '#E9B278'];
  let deck = [];
  for (let i = 0; i < 8; i += 1) { deck.push({ id: i, open: false, matched: false }); deck.push({ id: i, open: false, matched: false }); }
  for (let i = deck.length - 1; i > 0; i -= 1) { const j = Math.floor(Math.random() * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]]; }
  let openIdx = [];
  let lockT = 0;
  let pairs = 0;
  let moves = 0;
  let popups = [];
  let done = false;
  const CW = 66, CH = 70, GAP = 10, OX = (W - (4 * CW + 3 * GAP)) / 2, OY = 76;

  function drawStamp(ctx, cx, cy, id) {
    ctx.fillStyle = ICONS[id]; ctx.strokeStyle = INK; ctx.lineWidth = 2;
    const shape = id % 4;
    ctx.beginPath();
    if (shape === 0) ctx.arc(cx, cy, 15, 0, Math.PI * 2);
    else if (shape === 1) { ctx.moveTo(cx, cy - 16); ctx.lineTo(cx + 16, cy); ctx.lineTo(cx, cy + 16); ctx.lineTo(cx - 16, cy); ctx.closePath(); }
    else if (shape === 2) ctx.rect(cx - 13, cy - 13, 26, 26);
    else { ctx.moveTo(cx, cy - 16); ctx.lineTo(cx + 15, cy + 12); ctx.lineTo(cx - 15, cy + 12); ctx.closePath(); }
    ctx.fill(); ctx.stroke();
  }

  const runner = createLoopRunner(canvas, callbacks, {
    onDown(x, y) {
      if (done || lockT > 0) return;
      for (let i = 0; i < deck.length; i += 1) {
        const r = Math.floor(i / 4), c = i % 4;
        const cx = OX + c * (CW + GAP), cy = OY + r * (CH + GAP);
        if (x >= cx && x <= cx + CW && y >= cy && y <= cy + CH) {
          if (deck[i].open || deck[i].matched) return;
          deck[i].open = true;
          openIdx.push(i);
          playCozyHaptic('light');
          if (openIdx.length === 2) {
            moves += 1;
            const [a, b] = openIdx;
            if (deck[a].id === deck[b].id) {
              deck[a].matched = true; deck[b].matched = true;
              pairs += 1;
              openIdx = [];
              spawnPopup(popups, cx + CW / 2, cy, 'MATCH!', SAGE);
              callbacks?.onStatus?.({ score: pairs, canCollectEarly: pairs >= 4, hintText: `${pairs}/8 pairs matched!` });
              if (pairs >= 8) {
                done = true;
                const sc = Math.max(6, 22 - Math.max(0, moves - 8));
                runner.finish(finishReward(sc * 15, [90, 180, 270], 'yarn', { rawCount: sc, score: sc }));
              }
            } else {
              lockT = 0.65;
            }
          }
          break;
        }
      }
    },
    onUpdate(dt) {
      if (lockT > 0) {
        lockT -= dt;
        if (lockT <= 0 && openIdx.length === 2) {
          deck[openIdx[0]].open = false;
          deck[openIdx[1]].open = false;
          openIdx = [];
        }
      }
    },
    onDraw(ctx, _dt) {
      drawPaperBg(ctx, '#F9F2E4', '#EFE1CC');
      drawHudBar(ctx, `Pairs: ${pairs}/8`, `Moves: ${moves}`);
      for (let i = 0; i < deck.length; i += 1) {
        const r = Math.floor(i / 4), c = i % 4;
        const x = OX + c * (CW + GAP), y = OY + r * (CH + GAP);
        const card = deck[i];
        if (card.open || card.matched) {
          drawRoundRect(ctx, x, y, CW, CH, 10, card.matched ? '#E9F6E0' : CREAM_HI, INK, 2);
          drawStamp(ctx, x + CW / 2, y + CH / 2, card.id);
        } else {
          drawRoundRect(ctx, x, y, CW, CH, 10, '#E8CEB0', INK, 2);
          ctx.fillStyle = ROSE; ctx.beginPath(); ctx.arc(x + CW / 2, y + CH / 2, 10, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = INK; ctx.lineWidth = 1.5; ctx.stroke();
        }
      }
      drawFloatingPopups(ctx, popups, _dt || 0.016);
    },
  });
  return { destroy: runner.destroy, finishNow: () => runner.finish(finishReward(pairs * 30, [90, 180, 270], 'yarn', { score: pairs })) };
}

/* ============================================================================
   8. STEPPING-STONE CREEK (Crossy Lily-Pad Hopper)
   ============================================================================ */
export function startCreekHopGame(canvas, callbacks) {
  let row = 0;
  let col = 2; // 0..4
  let score = 0;
  let lanes = [];
  let popups = [];
  let done = false;
  for (let i = 0; i < 9; i += 1) {
    lanes.push({
      id: i,
      type: i < 2 ? 'grass' : (i % 3 === 0 ? 'grass' : 'water'),
      speed: (i % 2 === 0 ? 1 : -1) * (46 + (i % 4) * 14),
      offset: Math.random() * 200,
    });
  }

  function hop(dc, dr) {
    if (done) return;
    col = clamp(col + dc, 0, 4);
    if (dr > 0) {
      row += 1;
      score = Math.max(score, row);
      lanes.push({ id: lanes.length, type: lanes.length % 3 === 0 ? 'grass' : 'water', speed: (lanes.length % 2 === 0 ? 1 : -1) * (52 + Math.random() * 28), offset: Math.random() * 200 });
      playCozyHaptic('light');
      callbacks?.onStatus?.({ score, canCollectEarly: score >= 5, hintText: 'Keep socks dry!' });
      if (score >= 30) {
        done = true;
        runner.finish(finishReward(score * 15, [120, 270, 450], 'oak', { score }));
      }
    }
  }

  const runner = createLoopRunner(canvas, callbacks, {
    onDown(x, y) {
      if (y > 300) {
        if (x < W * 0.33) hop(-1, 0);
        else if (x > W * 0.67) hop(1, 0);
        else hop(0, 1);
      } else {
        hop(0, 1);
      }
    },
    onKey(e) {
      if (e.type !== 'keydown' || e.repeat) return;
      if (e.code === 'ArrowUp' || e.code === 'KeyW' || e.code === 'Space') { e.preventDefault(); hop(0, 1); }
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') hop(-1, 0);
      if (e.code === 'ArrowRight' || e.code === 'KeyD') hop(1, 0);
    },
    onUpdate(dt) {
      if (done) return;
      for (const l of lanes) l.offset += l.speed * dt;
      const curLane = lanes[row];
      if (curLane && curLane.type === 'water') {
        const px = 38 + col * 66;
        let onPad = false;
        const PERIOD = 580;
        for (let k = 0; k < 5; k += 1) {
          const padX = ((k * 116 + curLane.offset) % PERIOD + PERIOD) % PERIOD - 70;
          if (Math.abs(px - padX) < 42) { onPad = true; break; }
        }
        if (!onPad) {
          done = true;
          spawnPopup(popups, px, 290, 'SPLASH!', SKY);
          runner.finish(finishReward(score * 15, [120, 270, 450], 'oak', { score }));
        }
      }
    },
    onDraw(ctx, _dt) {
      drawPaperBg(ctx, '#C8ECEE', '#A8DCE4');
      for (let i = 0; i < 8; i += 1) {
        const laneIdx = row - 1 + i;
        const lane = lanes[laneIdx];
        if (!lane) continue;
        const y = 310 - i * 42;
        ctx.fillStyle = lane.type === 'grass' ? '#B6DF9C' : '#7EC8DC';
        ctx.fillRect(0, y, W, 40);
        if (lane.type === 'water') {
          const PERIOD = 580;
          for (let k = 0; k < 5; k += 1) {
            const padX = ((k * 116 + lane.offset) % PERIOD + PERIOD) % PERIOD - 70;
            ctx.fillStyle = '#92C97E'; ctx.strokeStyle = INK; ctx.lineWidth = 1.8;
            ctx.beginPath(); ctx.ellipse(padX, y + 20, 32, 13, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          }
        }
      }
      const px = 38 + col * 66;
      const py = 286;
      ctx.fillStyle = CREAM_HI; ctx.strokeStyle = INK; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(px, py, 14, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = ROSE; ctx.beginPath(); ctx.arc(px - 5, py + 2, 2.8, 0, Math.PI * 2); ctx.arc(px + 5, py + 2, 2.8, 0, Math.PI * 2); ctx.fill();
      drawHudBar(ctx, `Stones: ${score}/30`, 'L / Hop / R');
      drawFloatingPopups(ctx, popups, _dt || 0.016);
    },
  });
  return { destroy: runner.destroy, finishNow: () => runner.finish(finishReward(score * 15, [120, 270, 450], 'oak', { score })) };
}

/* ============================================================================
   9. HONEYBEE PEG DROP (Cozy Pachinko)
   ============================================================================ */
export function startPegDropGame(canvas, callbacks) {
  let aimX = W / 2;
  let ballsLeft = 8;
  let ball = null;
  let score = 0;
  let pegs = [];
  let popups = [];
  let done = false;
  for (let r = 0; r < 5; r += 1) {
    const cols = r % 2 === 0 ? 7 : 6;
    for (let c = 0; c < cols; c += 1) {
      pegs.push({ x: (r % 2 === 0 ? 44 : 68) + c * 42, y: 120 + r * 44, hit: 0 });
    }
  }
  const BINS = [15, 30, 60, 100, 60, 30, 15];

  function drop() {
    if (done || ball || ballsLeft <= 0) return;
    ball = { x: aimX, y: 74, vx: (Math.random() - 0.5) * 18, vy: 20, r: 9 };
    ballsLeft -= 1;
    playCozyHaptic('light');
  }

  let pegDragging = false;
  const runner = createLoopRunner(canvas, callbacks, {
    onDown(x) { pegDragging = true; aimX = clamp(x, 38, W - 38); drop(); },
    onMove(x) { if (pegDragging) aimX = clamp(x, 38, W - 38); },
    onUp() { pegDragging = false; },
    onUpdate(dt) {
      if (done) return;
      for (const p of pegs) if (p.hit > 0) p.hit -= dt;
      if (ball) {
        ball.vy += 420 * dt;
        ball.x += ball.vx * dt;
        ball.y += ball.vy * dt;
        if (ball.x < 22) { ball.x = 22; ball.vx = Math.abs(ball.vx) * 0.72; }
        if (ball.x > W - 22) { ball.x = W - 22; ball.vx = -Math.abs(ball.vx) * 0.72; }
        for (const p of pegs) {
          const dx = ball.x - p.x, dy = ball.y - p.y;
          const dist = Math.hypot(dx, dy);
          if (dist < ball.r + 6.5 && dist > 0.01) {
            const nx = dx / dist, ny = dy / dist;
            ball.x = p.x + nx * (ball.r + 7);
            ball.y = p.y + ny * (ball.r + 7);
            const dot = ball.vx * nx + ball.vy * ny;
            ball.vx = (ball.vx - 1.65 * dot * nx) * 0.8 + (Math.random() - 0.5) * 18;
            ball.vy = (ball.vy - 1.65 * dot * ny) * 0.8;
            p.hit = 0.25;
            score += 5;
            playCozyHaptic('light');
          }
        }
        if (ball.y > 356) {
          const idx = clamp(Math.floor((ball.x - 16) / ((W - 32) / BINS.length)), 0, BINS.length - 1);
          const pts = BINS[idx];
          score += pts;
          spawnPopup(popups, ball.x, 336, `+${pts}`, HONEY);
          ball = null;
          callbacks?.onStatus?.({ score, canCollectEarly: score >= 80, hintText: `${ballsLeft} marbles left` });
          if (ballsLeft <= 0) {
            done = true;
            runner.finish(finishReward(score, [120, 260, 460], 'berries'));
          }
        }
      }
    },
    onDraw(ctx, _dt) {
      drawPaperBg(ctx, '#FFF8E2', '#F4E0BE');
      drawHudBar(ctx, `Score: ${score}`, `${ballsLeft} left`);
      if (!ball && ballsLeft > 0) {
        ctx.fillStyle = BUTTER; ctx.strokeStyle = INK; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(aimX, 74, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
      for (const p of pegs) {
        ctx.fillStyle = p.hit > 0 ? BUTTER : '#B88258'; ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.arc(p.x, p.y, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
      const bw = (W - 32) / BINS.length;
      for (let i = 0; i < BINS.length; i += 1) {
        drawRoundRect(ctx, 16 + i * bw + 2, 354, bw - 4, 34, 8, i === 3 ? BUTTER : '#F6D8BE', INK, 1.8);
        ctx.fillStyle = INK; ctx.font = `700 11px ${FONT}`; ctx.textAlign = 'center';
        ctx.fillText(`${BINS[i]}`, 16 + i * bw + bw / 2, 372);
      }
      if (ball) {
        ctx.fillStyle = HONEY; ctx.strokeStyle = INK; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
      drawFloatingPopups(ctx, popups, _dt || 0.016);
    },
  });
  return { destroy: runner.destroy, finishNow: () => runner.finish(finishReward(score, [120, 260, 460], 'berries')) };
}

/* ============================================================================
   10. TEACUP CHIME DUET (3-Lane Cafe Rhythm Tap)
   ============================================================================ */
export function startTeacupChimeGame(canvas, callbacks) {
  const LANES = [80, 170, 260];
  const LANE_COLORS = [ROSE, BUTTER, SKY];
  const HIT_Y = 326;
  let notes = [];
  let score = 0;
  let combo = 0;
  let timeLeft = 40;
  let spawnT = 0.25;
  let flash = [0, 0, 0];
  let popups = [];
  let done = false;

  function tapLane(li) {
    if (done) return;
    flash[li] = 0.2;
    let best = null;
    let bestD = 999;
    for (const n of notes) {
      if (n.lane !== li || n.hit) continue;
      const d = Math.abs(n.y - HIT_Y);
      if (d < bestD) { bestD = d; best = n; }
    }
    if (best && bestD <= 44) {
      best.hit = true;
      combo += 1;
      const perfect = bestD <= 18;
      const pts = (perfect ? 30 : 15) * (combo >= 5 ? 2 : 1);
      score += pts;
      spawnPopup(popups, LANES[li], HIT_Y - 26, perfect ? `PERFECT +${pts}` : `NICE +${pts}`, perfect ? HONEY : SAGE);
      playCozyHaptic('light');
      callbacks?.onStatus?.({ score, canCollectEarly: score >= 60, hintText: `Combo x${combo}!` });
    } else {
      combo = 0;
    }
  }

  const runner = createLoopRunner(canvas, callbacks, {
    onDown(x) {
      const li = x < 126 ? 0 : x < 214 ? 1 : 2;
      tapLane(li);
    },
    onKey(e) {
      if (e.type !== 'keydown' || e.repeat) return;
      if (e.code === 'Digit1' || e.code === 'KeyA') tapLane(0);
      if (e.code === 'Digit2' || e.code === 'KeyS') tapLane(1);
      if (e.code === 'Digit3' || e.code === 'KeyD') tapLane(2);
    },
    onUpdate(dt) {
      if (done) return;
      timeLeft -= dt;
      spawnT -= dt;
      if (spawnT <= 0) {
        notes.push({ lane: Math.floor(Math.random() * 3), y: 66, hit: false });
        spawnT = Math.max(0.42, 0.72 - (40 - timeLeft) * 0.006);
      }
      for (let i = 0; i < 3; i += 1) if (flash[i] > 0) flash[i] -= dt;
      for (const n of notes) n.y += 175 * dt;
      notes = notes.filter((n) => !n.hit && n.y < H + 20);
      if (timeLeft <= 0) {
        done = true;
        runner.finish(finishReward(score, [100, 240, 420], 'yarn', { hadFever: combo >= 5 }));
      }
    },
    onDraw(ctx, _dt) {
      drawPaperBg(ctx, '#F0F4FC', '#FCEBE8');
      drawHudBar(ctx, `Score: ${score}`, `${Math.max(0, Math.ceil(timeLeft))}s`, timeLeft / 40);
      for (let i = 0; i < 3; i += 1) {
        ctx.strokeStyle = 'rgba(59,40,32,0.18)'; ctx.lineWidth = 2; ctx.setLineDash([6, 6]);
        ctx.beginPath(); ctx.moveTo(LANES[i], 64); ctx.lineTo(LANES[i], HIT_Y); ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = flash[i] > 0 ? LANE_COLORS[i] : CREAM_HI;
        ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.ellipse(LANES[i], HIT_Y + 8, 30, 12, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(LANES[i], HIT_Y - 2, 18, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = INK_SOFT; ctx.font = `700 11px ${FONT}`; ctx.textAlign = 'center';
        ctx.fillText(['1 / A', '2 / S', '3 / D'][i], LANES[i], HIT_Y + 34);
      }
      for (const n of notes) {
        drawRoundRect(ctx, LANES[n.lane] - 15, n.y - 12, 30, 24, 8, LANE_COLORS[n.lane], INK, 2);
      }
      drawFloatingPopups(ctx, popups, _dt || 0.016);
    },
  });
  return { destroy: runner.destroy, finishNow: () => runner.finish(finishReward(score, [100, 240, 420], 'yarn', { hadFever: combo >= 5 })) };
}
