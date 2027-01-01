// Second Home v17: Overhauled Hand-Inked Comic Arcade Mini-Games (Games 1-5 + Re-Exports 6-10)
// Strict Rules: ZERO em-dashes, ZERO en-dashes, ZERO raw Unicode emojis anywhere.
// Built on createArcadeRunner: DPR <= 2, offscreen cached backdrops, zero shadowBlur,
// Escalating Fever, Core Haptics, procedural SFX, and live Co-Op Race/Cheer sync.

import {
  buildArcadeReward,
  INK,
  CREAM,
} from './minigames-juice.js';
import { createArcadeRunner } from './minigames-arcade-b.js';

const W = 340;
const H = 400;
const INK_SOFT = '#6E5041';
const CREAM_WARM = '#FFF8EA';
const BUTTER = '#FCE078';
const HONEY = '#F2A83B';
const ROSE = '#F492A8';
const ROSE_DEEP = '#D85E78';
const SAGE = '#87C474';
const SAGE_DEEP = '#5C9B4D';
const SKY = '#7CC2E8';
const SKY_PALE = '#CBEAFB';
const LAVENDER = '#B696E4';
const PEACH = '#F79D7E';
const TERRACOTTA = '#DF7B56';
const FONT = "'Fredoka', 'Nunito', 'Quicksand', system-ui, sans-serif";

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function wrapRunnerHandle(runner) {
  return {
    destroy: runner.destroy,
    pause: runner.pause,
    resume: runner.resume,
    finishEarly: runner.finishEarly,
    finishNow: runner.finishNow,
    setPartnerCursor: runner.setPartnerCursor,
    triggerPartnerAssist: runner.triggerPartnerAssist,
    getCoopAssistBonus: runner.getCoopAssistBonus,
  };
}

function roundedPath(ctx, x, y, w, h, r) {
  const rr = Math.max(0, Math.min(r, Math.abs(w) * 0.5, Math.abs(h) * 0.5));
  ctx.beginPath();
  if (typeof ctx.roundRect === 'function') {
    ctx.roundRect(x, y, w, h, rr);
    return;
  }
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function drawRoundRect(ctx, x, y, w, h, r, fill, stroke = INK, lw = 2) {
  roundedPath(ctx, x, y, w, h, r);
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

function drawComicPanel(ctx, x, y, w, h, r, fill = CREAM, shadowDx = 2, shadowDy = 2.5, lw = 2) {
  if (shadowDx !== 0 || shadowDy !== 0) {
    roundedPath(ctx, x + shadowDx, y + shadowDy, w, h, r);
    ctx.fillStyle = INK;
    ctx.fill();
  }
  roundedPath(ctx, x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
  if (h >= 16 && w >= 24) {
    roundedPath(ctx, x + 5, y + 2.2, Math.max(6, w - 10), Math.min(4.5, h * 0.2), 2.2);
    ctx.fillStyle = 'rgba(255, 253, 247, 0.62)';
    ctx.fill();
  }
  roundedPath(ctx, x, y, w, h, r);
  ctx.lineWidth = lw;
  ctx.strokeStyle = INK;
  ctx.stroke();
}

function paintHalftoneDots(ctx, x, y, w, h, step = 18, radius = 1.3, color = 'rgba(59, 40, 32, 0.045)') {
  ctx.fillStyle = color;
  let row = 0;
  for (let py = y; py <= y + h; py += step) {
    const offset = (row % 2) * (step * 0.5);
    for (let px = x + offset; px <= x + w; px += step) {
      ctx.beginPath();
      ctx.arc(px, py, radius, 0, Math.PI * 2);
      ctx.fill();
    }
    row += 1;
  }
}

function drawArcadeHud(ctx, leftText, midText, rightText, timeRatio = null) {
  drawComicPanel(ctx, 10, 10, W - 20, 30, 12, CREAM, 2, 2.5, 2);
  ctx.font = `800 12px ${FONT}`;
  ctx.fillStyle = INK;
  ctx.textBaseline = 'middle';

  if (midText) {
    ctx.strokeStyle = 'rgba(59, 40, 32, 0.16)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(116, 16);
    ctx.lineTo(116, 34);
    ctx.moveTo(224, 16);
    ctx.lineTo(224, 34);
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillText(leftText, 19, 25.5);
    ctx.textAlign = 'center';
    ctx.fillText(midText, W * 0.5, 25.5);
    ctx.textAlign = 'right';
    ctx.fillText(rightText, W - 19, 25.5);
  } else {
    ctx.textAlign = 'left';
    ctx.fillText(leftText, 20, 25.5);
    ctx.textAlign = 'right';
    ctx.fillText(rightText, W - 20, 25.5);
  }

  if (timeRatio !== null && Number.isFinite(timeRatio)) {
    const pct = clamp(timeRatio, 0, 1);
    drawRoundRect(ctx, 14, 44, W - 28, 7, 3.5, '#EADAC3', INK, 1.5);
    const fillW = Math.max(0, (W - 31) * pct);
    if (fillW > 2) {
      const barCol = pct < 0.2 ? ROSE_DEEP : pct < 0.45 ? HONEY : SAGE;
      drawRoundRect(ctx, 15.5, 45.2, fillW, 4.6, 2.3, barCol, null, 0);
      if (fillW > 8) {
        drawRoundRect(ctx, 17.5, 45.8, fillW - 4, 1.7, 1, 'rgba(255,253,247,0.55)', null, 0);
      }
    }
  }
}

function drawStarBadge(ctx, cx, cy, outerR, innerR, fill, stroke = INK, lw = 1.8, rot = -Math.PI / 2) {
  ctx.beginPath();
  for (let i = 0; i < 10; i += 1) {
    const a = rot + (Math.PI / 5) * i;
    const rad = i % 2 === 0 ? outerR : innerR;
    const px = cx + Math.cos(a) * rad;
    const py = cy + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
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

function drawHeartBadge(ctx, cx, cy, size, fill, stroke = INK, lw = 1.8) {
  ctx.save();
  ctx.translate(cx, cy);
  const s = size;
  ctx.beginPath();
  ctx.moveTo(0, s * 0.82);
  ctx.bezierCurveTo(-s * 1.25, s * 0.1, -s * 1.15, -s * 0.86, -s * 0.35, -s * 0.82);
  ctx.bezierCurveTo(-s * 0.04, -s * 0.8, 0, -s * 0.42, 0, -s * 0.42);
  ctx.bezierCurveTo(0, -s * 0.42, s * 0.04, -s * 0.8, s * 0.35, -s * 0.82);
  ctx.bezierCurveTo(s * 1.15, -s * 0.86, s * 1.25, s * 0.1, 0, s * 0.82);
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
  ctx.restore();
}

/* ============================================================================
   1. SUGARPLUM CANDY SWAP (Match-3 Patisserie Jewel Grid)
   ============================================================================ */
export function startCandySwapGame(canvas, callbacks = {}, coopOption = null) {
  const THRESHOLDS = [280, 620, 1050];
  const ROUND_DURATION = 60;
  const N = 7;
  const CELL = 41;
  const OX = (W - N * CELL) * 0.5;
  const OY = 84;
  const NUM_TYPES = 6;
  const RAINBOW_TYPE = 6;

  // 0: Strawberry Tart, 1: Honey Lemon Drop, 2: Matcha Square,
  // 3: Blueberry Star, 4: Peach Heart, 5: Lavender Glazed Teardrop
  const CANDY_META = [
    { fill: '#F47E98', hi: '#FFD6E0', shade: '#CF5672', name: 'tart' },
    { fill: '#FCD64E', hi: '#FFF6B6', shade: '#DFA226', name: 'lemon' },
    { fill: '#82C670', hi: '#D7F4CC', shade: '#549644', name: 'matcha' },
    { fill: '#6FB8EB', hi: '#CEECFF', shade: '#4589BD', name: 'star' },
    { fill: '#F79878', hi: '#FFD8CA', shade: '#D46B4B', name: 'heart' },
    { fill: '#B590E6', hi: '#EADDFB', shade: '#8560BA', name: 'teardrop' },
  ];

  // special[r][c]: 0 = none, 1 = H-Stripe, 2 = V-Stripe, 3 = Marmalade Bomb (3x3), 4 = Rainbow Macaron
  const grid = Array.from({ length: N }, () => Array(N).fill(0));
  const special = Array.from({ length: N }, () => Array(N).fill(0));
  const dropOffset = Array.from({ length: N }, () => Array(N).fill(0));
  const dropVel = Array.from({ length: N }, () => Array(N).fill(0));
  const landSquash = Array.from({ length: N }, () => Array(N).fill(0));

  let backdrop = null;
  let score = 0;
  let timeLeft = ROUND_DURATION;
  let chain = 0;
  let bestCombo = 0;
  let specialsTriggeredTotal = 0;
  let firstFeverBonusGiven = false;

  // 'idle' | 'swapping' | 'reverting' | 'popping' | 'falling' | 'shuffling'
  let phase = 'idle';
  let selected = null;
  let dragStart = null;
  let swapState = null; // { r1, c1, r2, c2, t, dur }
  let popState = null; // { cells: Set<'r,c'>, spawns: Array, t, dur }
  let beams = []; // visual line/bomb/rainbow effects
  let shuffleT = 0;
  let idleTimer = 0;
  let hintMove = null;
  let animClock = 0;

  function randType() {
    return Math.floor(Math.random() * NUM_TYPES);
  }

  function cellCenter(r, c) {
    return {
      x: OX + c * CELL + CELL * 0.5,
      y: OY + r * CELL + CELL * 0.5,
    };
  }

  function cellAt(x, y) {
    const c = Math.floor((x - OX) / CELL);
    const r = Math.floor((y - OY) / CELL);
    if (r < 0 || r >= N || c < 0 || c >= N) return null;
    return { r, c };
  }

  function hasImmediateThreeAt(r, c) {
    const t = grid[r][c];
    if (t < 0 || t >= NUM_TYPES) return false;
    let hCount = 1;
    for (let cc = c - 1; cc >= 0 && grid[r][cc] === t; cc -= 1) hCount += 1;
    for (let cc = c + 1; cc < N && grid[r][cc] === t; cc += 1) hCount += 1;
    if (hCount >= 3) return true;

    let vCount = 1;
    for (let rr = r - 1; rr >= 0 && grid[rr][c] === t; rr -= 1) vCount += 1;
    for (let rr = r + 1; rr < N && grid[rr][c] === t; rr += 1) vCount += 1;
    return vCount >= 3;
  }

  function findValidMove() {
    for (let r = 0; r < N; r += 1) {
      for (let c = 0; c < N; c += 1) {
        if (c + 1 < N) {
          if (
            special[r][c] === 4 ||
            special[r][c + 1] === 4 ||
            (special[r][c] > 0 && special[r][c + 1] > 0)
          ) {
            return { r1: r, c1: c, r2: r, c2: c + 1 };
          }
          const a = grid[r][c];
          const b = grid[r][c + 1];
          if (a !== b && a >= 0 && b >= 0) {
            grid[r][c] = b;
            grid[r][c + 1] = a;
            const ok = hasImmediateThreeAt(r, c) || hasImmediateThreeAt(r, c + 1);
            grid[r][c] = a;
            grid[r][c + 1] = b;
            if (ok) return { r1: r, c1: c, r2: r, c2: c + 1 };
          }
        }
        if (r + 1 < N) {
          if (
            special[r][c] === 4 ||
            special[r + 1][c] === 4 ||
            (special[r][c] > 0 && special[r + 1][c] > 0)
          ) {
            return { r1: r, c1: c, r2: r + 1, c2: c };
          }
          const a = grid[r][c];
          const b = grid[r + 1][c];
          if (a !== b && a >= 0 && b >= 0) {
            grid[r][c] = b;
            grid[r + 1][c] = a;
            const ok = hasImmediateThreeAt(r, c) || hasImmediateThreeAt(r + 1, c);
            grid[r][c] = a;
            grid[r + 1][c] = b;
            if (ok) return { r1: r, c1: c, r2: r + 1, c2: c };
          }
        }
      }
    }
    return null;
  }

  function initGrid() {
    for (let attempt = 0; attempt < 24; attempt += 1) {
      for (let r = 0; r < N; r += 1) {
        for (let c = 0; c < N; c += 1) {
          special[r][c] = 0;
          dropOffset[r][c] = 0;
          dropVel[r][c] = 0;
          landSquash[r][c] = 0;
          let t = randType();
          while (
            (c >= 2 && grid[r][c - 1] === t && grid[r][c - 2] === t) ||
            (r >= 2 && grid[r - 1][c] === t && grid[r - 2][c] === t)
          ) {
            t = randType();
          }
          grid[r][c] = t;
        }
      }
      hintMove = findValidMove();
      if (hintMove) break;
    }
  }

  function shuffleDeadlockedBoard() {
    const items = [];
    for (let r = 0; r < N; r += 1) {
      for (let c = 0; c < N; c += 1) {
        items.push({ t: grid[r][c], sp: special[r][c] });
      }
    }

    for (let attempt = 0; attempt < 36; attempt += 1) {
      for (let i = items.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = items[i];
        items[i] = items[j];
        items[j] = tmp;
      }
      let idx = 0;
      let hasAutoMatch = false;
      for (let r = 0; r < N; r += 1) {
        for (let c = 0; c < N; c += 1) {
          grid[r][c] = items[idx].t;
          special[r][c] = items[idx].sp;
          idx += 1;
          if (
            grid[r][c] < NUM_TYPES &&
            ((c >= 2 && grid[r][c - 1] === grid[r][c] && grid[r][c - 2] === grid[r][c]) ||
              (r >= 2 && grid[r - 1][c] === grid[r][c] && grid[r - 2][c] === grid[r][c]))
          ) {
            hasAutoMatch = true;
          }
        }
      }
      if (!hasAutoMatch) {
        hintMove = findValidMove();
        if (hintMove) return;
      }
    }

    // Fallback fresh non-matching board preserving specials in top slots
    const keptSpecials = items.filter((it) => it.sp > 0);
    initGrid();
    for (let i = 0; i < keptSpecials.length && i < N; i += 1) {
      special[0][i] = keptSpecials[i].sp;
      if (keptSpecials[i].sp === 4) {
        grid[0][i] = RAINBOW_TYPE;
      }
    }
    hintMove = findValidMove();
  }

  function analyzeMatches(focusList = null) {
    const hRunId = Array.from({ length: N }, () => Array(N).fill(-1));
    const vRunId = Array.from({ length: N }, () => Array(N).fill(-1));
    const runs = [];

    for (let r = 0; r < N; r += 1) {
      let len = 1;
      for (let c = 1; c <= N; c += 1) {
        const cur = c < N ? grid[r][c] : -99;
        const prev = grid[r][c - 1];
        if (c < N && cur === prev && cur >= 0 && cur < NUM_TYPES) {
          len += 1;
        } else {
          if (len >= 3 && prev >= 0 && prev < NUM_TYPES) {
            const id = runs.length;
            const cells = [];
            for (let k = c - len; k < c; k += 1) {
              hRunId[r][k] = id;
              cells.push({ r, c: k });
            }
            runs.push({ id, dir: 'h', len, color: prev, cells });
          }
          len = 1;
        }
      }
    }

    for (let c = 0; c < N; c += 1) {
      let len = 1;
      for (let r = 1; r <= N; r += 1) {
        const cur = r < N ? grid[r][c] : -99;
        const prev = grid[r - 1][c];
        if (r < N && cur === prev && cur >= 0 && cur < NUM_TYPES) {
          len += 1;
        } else {
          if (len >= 3 && prev >= 0 && prev < NUM_TYPES) {
            const id = runs.length;
            const cells = [];
            for (let k = r - len; k < r; k += 1) {
              vRunId[k][c] = id;
              cells.push({ r: k, c });
            }
            runs.push({ id, dir: 'v', len, color: prev, cells });
          }
          len = 1;
        }
      }
    }

    const matched = new Set();
    const spawns = [];
    if (runs.length === 0) return { matched, spawns };

    const visitedRun = new Uint8Array(runs.length);
    for (let i = 0; i < runs.length; i += 1) {
      if (visitedRun[i]) continue;
      visitedRun[i] = 1;
      const compRuns = [runs[i]];
      const compCellsMap = new Map();

      for (let q = 0; q < compRuns.length; q += 1) {
        const run = compRuns[q];
        for (let k = 0; k < run.cells.length; k += 1) {
          const cell = run.cells[k];
          const key = `${cell.r},${cell.c}`;
          compCellsMap.set(key, cell);
          matched.add(key);

          const hid = hRunId[cell.r][cell.c];
          if (hid >= 0 && !visitedRun[hid] && runs[hid].color === run.color) {
            visitedRun[hid] = 1;
            compRuns.push(runs[hid]);
          }
          const vid = vRunId[cell.r][cell.c];
          if (vid >= 0 && !visitedRun[vid] && runs[vid].color === run.color) {
            visitedRun[vid] = 1;
            compRuns.push(runs[vid]);
          }
        }
      }

      let maxH = 0;
      let maxV = 0;
      for (let q = 0; q < compRuns.length; q += 1) {
        if (compRuns[q].dir === 'h') maxH = Math.max(maxH, compRuns[q].len);
        else maxV = Math.max(maxV, compRuns[q].len);
      }

      let spawnKind = 0;
      if (maxH >= 5 || maxV >= 5) {
        spawnKind = 4; // Rainbow Macaron
      } else if (maxH >= 3 && maxV >= 3) {
        spawnKind = 3; // L/T/+ Marmalade Jam Bomb
      } else if (maxH === 4) {
        spawnKind = 1; // Horizontal Line Blast
      } else if (maxV === 4) {
        spawnKind = 2; // Vertical Line Blast
      }

      if (spawnKind > 0) {
        let anchor = null;
        if (Array.isArray(focusList)) {
          for (let f = 0; f < focusList.length; f += 1) {
            const fc = focusList[f];
            const fk = `${fc.r},${fc.c}`;
            if (compCellsMap.has(fk)) {
              anchor = fc;
              break;
            }
          }
        }
        if (!anchor) {
          for (const cell of compCellsMap.values()) {
            if (hRunId[cell.r][cell.c] >= 0 && vRunId[cell.r][cell.c] >= 0) {
              anchor = cell;
              break;
            }
          }
        }
        if (!anchor) {
          const arr = Array.from(compCellsMap.values());
          anchor = arr[Math.floor(arr.length * 0.5)];
        }
        spawns.push({
          r: anchor.r,
          c: anchor.c,
          kind: spawnKind,
          color: spawnKind === 4 ? RAINBOW_TYPE : runs[i].color,
        });
      }
    }

    return { matched, spawns };
  }

  function mostFrequentBoardColor() {
    const counts = [0, 0, 0, 0, 0, 0];
    for (let r = 0; r < N; r += 1) {
      for (let c = 0; c < N; c += 1) {
        const t = grid[r][c];
        if (t >= 0 && t < NUM_TYPES) counts[t] += 1;
      }
    }
    let bestT = 0;
    for (let t = 1; t < NUM_TYPES; t += 1) {
      if (counts[t] > counts[bestT]) bestT = t;
    }
    return bestT;
  }

  function triggerPopWave(initialSet, spawns, api, bannerLabel = '') {
    const expanded = new Set();
    const queue = [];
    const firedSpecial = new Set();

    function enqueue(r, c) {
      if (r < 0 || r >= N || c < 0 || c >= N) return;
      if (grid[r][c] < 0) return;
      const key = `${r},${c}`;
      if (!expanded.has(key)) {
        expanded.add(key);
        queue.push({ r, c, key });
      }
    }

    for (const key of initialSet) {
      const parts = key.split(',');
      enqueue(Number(parts[0]), Number(parts[1]));
    }

    let specialsFiredThisWave = 0;

    while (queue.length > 0) {
      const cur = queue.shift();
      const sp = special[cur.r][cur.c];
      if (sp > 0 && !firedSpecial.has(cur.key)) {
        firedSpecial.add(cur.key);
        specialsFiredThisWave += 1;
        const pos = cellCenter(cur.r, cur.c);
        const colIdx = clamp(grid[cur.r][cur.c], 0, NUM_TYPES - 1);
        const fxCol = sp === 4 ? BUTTER : CANDY_META[colIdx].fill;

        if (sp === 1) {
          beams.push({ kind: 'row', r: cur.r, life: 0.24, maxLife: 0.24, color: fxCol });
          for (let cc = 0; cc < N; cc += 1) enqueue(cur.r, cc);
        } else if (sp === 2) {
          beams.push({ kind: 'col', c: cur.c, life: 0.24, maxLife: 0.24, color: fxCol });
          for (let rr = 0; rr < N; rr += 1) enqueue(rr, cur.c);
        } else if (sp === 3) {
          beams.push({ kind: 'bomb', x: pos.x, y: pos.y, life: 0.28, maxLife: 0.28, color: HONEY });
          for (let dr = -1; dr <= 1; dr += 1) {
            for (let dc = -1; dc <= 1; dc += 1) {
              enqueue(cur.r + dr, cur.c + dc);
            }
          }
        } else if (sp === 4) {
          const targetCol = mostFrequentBoardColor();
          for (let rr = 0; rr < N; rr += 1) {
            for (let cc = 0; cc < N; cc += 1) {
              if (grid[rr][cc] === targetCol) {
                const tp = cellCenter(rr, cc);
                beams.push({
                  kind: 'ray',
                  x1: pos.x,
                  y1: pos.y,
                  x2: tp.x,
                  y2: tp.y,
                  life: 0.26,
                  maxLife: 0.26,
                  color: CANDY_META[targetCol].fill,
                });
                enqueue(rr, cc);
              }
            }
          }
        }
      }
    }

    specialsTriggeredTotal += specialsFiredThisWave;
    chain += 1;
    bestCombo = Math.max(bestCombo, chain);

    const feverMult = api.feverMult();
    const chainMult = 1 + (chain - 1) * 0.35;
    const rawPts = expanded.size * 12 + specialsFiredThisWave * 30 + (spawns.length > 0 ? 18 : 0);
    const pts = Math.round(rawPts * chainMult * feverMult);
    score += pts;

    let sumX = 0;
    let sumY = 0;
    let countPos = 0;
    const clearList = Array.from(expanded);
    const particleStep = Math.max(1, Math.ceil(clearList.length / 10));

    for (let i = 0; i < clearList.length; i += 1) {
      const parts = clearList[i].split(',');
      const r = Number(parts[0]);
      const c = Number(parts[1]);
      const p = cellCenter(r, c);
      sumX += p.x;
      sumY += p.y;
      countPos += 1;
      if (i % particleStep === 0) {
        const t = grid[r][c];
        const pal =
          t >= 0 && t < NUM_TYPES
            ? [CANDY_META[t].fill, CANDY_META[t].hi, CREAM]
            : [ROSE, BUTTER, SKY, LAVENDER];
        api.burst(p.x, p.y, specialsFiredThisWave > 0 ? 5 : 3, pal, {
          shapes: ['star', 'crumb', 'dot'],
          speed: 74,
          size: 3.2,
          life: 0.44,
        });
      }
    }

    const popX = countPos > 0 ? sumX / countPos : W * 0.5;
    const popY = countPos > 0 ? sumY / countPos : OY + 140;

    api.sfx('comboStep', Math.min(14, chain));
    if (specialsFiredThisWave > 0 || spawns.some((s) => s.kind >= 3) || expanded.size >= 6) {
      api.sfx(specialsFiredThisWave > 0 ? 'perfectHit' : 'pop');
      api.haptic('merge');
      api.hitstop(specialsFiredThisWave >= 2 ? 36 : 24);
      api.shake(specialsFiredThisWave >= 2 ? 6 : 3.8, 0.2);
    } else {
      api.haptic('pop');
    }

    const label = bannerLabel
      ? `${bannerLabel} +${pts}`
      : specialsFiredThisWave > 0
        ? `BLAST! +${pts}`
        : chain >= 2
          ? `CASCADE x${chain}! +${pts}`
          : `+${pts}`;
    api.popup(popX, popY - 6, label, chain >= 2 || specialsFiredThisWave > 0 ? INK : ROSE_DEEP, {
      bg: specialsFiredThisWave > 0 || chain >= 3 ? '#FFE482' : '#FFF7E4',
      fontSize: specialsFiredThisWave > 0 || chain >= 3 ? 12.5 : 11.5,
    });

    const enteredFever = api.addFever(10 + expanded.size * 2.4 + (chain - 1) * 6);
    if (enteredFever && !firstFeverBonusGiven) {
      firstFeverBonusGiven = true;
      timeLeft = Math.min(ROUND_DURATION + 5, timeLeft + 5);
      api.popup(W * 0.5, OY - 8, 'OVEN GLOW! +5s RUSH!', INK, {
        bg: '#FFE482',
        fontSize: 12.5,
        life: 1.15,
      });
    }

    api.emitProgress({
      score,
      combo: chain,
      canCollectEarly: score >= THRESHOLDS[0],
      statusText: `Score ${score}`,
      hintText:
        chain >= 2
          ? `Sweet x${chain} cascade!`
          : spawns.some((s) => s.kind === 4)
            ? 'Rainbow Macaron baked! Swap it with any color!'
            : spawns.some((s) => s.kind === 3)
              ? 'Marmalade Jam Bomb ready!'
              : 'Match 4 or 5 for pastry blasts!',
    });

    popState = {
      cells: expanded,
      spawns,
      t: 0,
      dur: 0.17,
    };
    phase = 'popping';
  }

  function applyGravityAfterPop() {
    if (!popState) return;
    for (const key of popState.cells) {
      const parts = key.split(',');
      const r = Number(parts[0]);
      const c = Number(parts[1]);
      grid[r][c] = -1;
      special[r][c] = 0;
    }

    for (let i = 0; i < popState.spawns.length; i += 1) {
      const sp = popState.spawns[i];
      grid[sp.r][sp.c] = sp.color;
      special[sp.r][sp.c] = sp.kind;
      landSquash[sp.r][sp.c] = 0.28;
    }
    popState = null;

    let anyFalling = false;
    for (let c = 0; c < N; c += 1) {
      let write = N - 1;
      for (let r = N - 1; r >= 0; r -= 1) {
        if (grid[r][c] >= 0) {
          if (write !== r) {
            grid[write][c] = grid[r][c];
            special[write][c] = special[r][c];
            dropOffset[write][c] = (r - write) * CELL;
            dropVel[write][c] = 45;
            anyFalling = true;
          }
          write -= 1;
        }
      }
      let spawnRow = -1;
      while (write >= 0) {
        grid[write][c] = randType();
        special[write][c] = 0;
        dropOffset[write][c] = (spawnRow - write) * CELL;
        dropVel[write][c] = 30;
        spawnRow -= 1;
        write -= 1;
        anyFalling = true;
      }
    }

    phase = anyFalling ? 'falling' : 'idle';
  }

  function resolveCommittedSwap(r1, c1, r2, c2, api) {
    const sp1 = special[r1][c1];
    const sp2 = special[r2][c2];
    const t1 = grid[r1][c1];
    const t2 = grid[r2][c2];

    // 1. Rainbow Macaron + Rainbow Macaron -> Full Board Bakery Jackpot!
    if (sp1 === 4 && sp2 === 4) {
      chain = 0;
      const all = new Set();
      const p1 = cellCenter(r1, c1);
      for (let r = 0; r < N; r += 1) {
        for (let c = 0; c < N; c += 1) {
          all.add(`${r},${c}`);
          if ((r + c) % 3 === 0) {
            const tp = cellCenter(r, c);
            beams.push({ kind: 'ray', x1: p1.x, y1: p1.y, x2: tp.x, y2: tp.y, life: 0.3, maxLife: 0.3, color: BUTTER });
          }
        }
      }
      triggerPopWave(all, [], api, 'MACARON PARTY!');
      return true;
    }

    // 2. Rainbow Macaron + Any Candy -> Clear all candies of that color (and upgrade if partner is special!)
    if (sp1 === 4 || sp2 === 4) {
      chain = 0;
      const macR = sp1 === 4 ? r1 : r2;
      const macC = sp1 === 4 ? c1 : c2;
      const othR = sp1 === 4 ? r2 : r1;
      const othC = sp1 === 4 ? c2 : c1;
      const targetColor = grid[othR][othC] >= 0 && grid[othR][othC] < NUM_TYPES
        ? grid[othR][othC]
        : mostFrequentBoardColor();
      const inheritSpecial = special[othR][othC];

      const macPos = cellCenter(macR, macC);
      const hitSet = new Set([`${macR},${macC}`, `${othR},${othC}`]);
      special[macR][macC] = 0; // consumed directly

      for (let r = 0; r < N; r += 1) {
        for (let c = 0; c < N; c += 1) {
          if (grid[r][c] === targetColor) {
            if (inheritSpecial >= 1 && inheritSpecial <= 3 && special[r][c] === 0) {
              special[r][c] = inheritSpecial === 1 ? ((r + c) % 2 === 0 ? 1 : 2) : inheritSpecial;
            }
            const tp = cellCenter(r, c);
            beams.push({
              kind: 'ray',
              x1: macPos.x,
              y1: macPos.y,
              x2: tp.x,
              y2: tp.y,
              life: 0.26,
              maxLife: 0.26,
              color: CANDY_META[targetColor].fill,
            });
            hitSet.add(`${r},${c}`);
          }
        }
      }
      triggerPopWave(hitSet, [], api, 'RAINBOW SWEEP!');
      return true;
    }

    // 3. Special + Special Combo (Cross Blast / Mega Jam Blast)
    if (sp1 > 0 && sp2 > 0) {
      chain = 0;
      const hitSet = new Set([`${r1},${c1}`, `${r2},${c2}`]);
      special[r1][c1] = 0;
      special[r2][c2] = 0;
      const pos = cellCenter(r2, c2);

      if (sp1 === 3 && sp2 === 3) {
        beams.push({ kind: 'bomb', x: pos.x, y: pos.y, life: 0.32, maxLife: 0.32, color: ROSE });
        for (let dr = -2; dr <= 2; dr += 1) {
          for (let dc = -2; dc <= 2; dc += 1) {
            if (r2 + dr >= 0 && r2 + dr < N && c2 + dc >= 0 && c2 + dc < N) {
              hitSet.add(`${r2 + dr},${c2 + dc}`);
            }
          }
        }
        triggerPopWave(hitSet, [], api, 'MEGA JAM BOMB!');
      } else if (sp1 === 3 || sp2 === 3) {
        for (let d = -1; d <= 1; d += 1) {
          if (r2 + d >= 0 && r2 + d < N) {
            beams.push({ kind: 'row', r: r2 + d, life: 0.26, maxLife: 0.26, color: HONEY });
            for (let cc = 0; cc < N; cc += 1) hitSet.add(`${r2 + d},${cc}`);
          }
          if (c2 + d >= 0 && c2 + d < N) {
            beams.push({ kind: 'col', c: c2 + d, life: 0.26, maxLife: 0.26, color: HONEY });
            for (let rr = 0; rr < N; rr += 1) hitSet.add(`${rr},${c2 + d}`);
          }
        }
        triggerPopWave(hitSet, [], api, 'JAM CROSS BLAST!');
      } else {
        beams.push({ kind: 'row', r: r2, life: 0.25, maxLife: 0.25, color: CANDY_META[clamp(t1, 0, 5)].fill });
        beams.push({ kind: 'col', c: c2, life: 0.25, maxLife: 0.25, color: CANDY_META[clamp(t2, 0, 5)].fill });
        for (let k = 0; k < N; k += 1) {
          hitSet.add(`${r2},${k}`);
          hitSet.add(`${k},${c2}`);
        }
        triggerPopWave(hitSet, [], api, 'CROSS BLAST!');
      }
      return true;
    }

    // 4. Standard Match Check
    const { matched, spawns } = analyzeMatches([
      { r: r2, c: c2 },
      { r: r1, c: c1 },
    ]);
    if (matched.size > 0) {
      chain = 0;
      triggerPopWave(matched, spawns, api);
      return true;
    }
    return false;
  }

  function startPlayerSwap(r1, c1, r2, c2, api) {
    if (phase !== 'idle' || api.isFinishing()) return;
    if (r2 < 0 || r2 >= N || c2 < 0 || c2 >= N) return;
    if (Math.abs(r1 - r2) + Math.abs(c1 - c2) !== 1) return;

    idleTimer = 0;
    selected = null;
    dragStart = null;
    api.sfx('woodClick');
    api.haptic('tap');
    swapState = { r1, c1, r2, c2, t: 0, dur: 0.14 };
    phase = 'swapping';
  }

  function drawCandyPiece(ctx, cx, cy, type, sp, scaleX = 1, scaleY = 1, alpha = 1) {
    if (type < 0 || alpha <= 0.02) return;
    ctx.save();
    ctx.globalAlpha = clamp(alpha, 0, 1);
    ctx.translate(cx, cy);
    ctx.scale(scaleX, scaleY);

    // Subtle candy drop shadow on tile
    ctx.beginPath();
    ctx.ellipse(1.2, 2.6, 13.5, 11.5, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(59, 40, 32, 0.16)';
    ctx.fill();

    if (sp === 4 || type === RAINBOW_TYPE) {
      // Rainbow French Macaron
      const pulse = 1 + Math.sin(animClock * 6) * 0.04;
      ctx.scale(pulse, pulse);

      // Golden aura ring
      ctx.beginPath();
      ctx.arc(0, 0, 16.2, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 226, 122, 0.45)';
      ctx.fill();

      // Top dome, pastel rainbow cream filling, bottom shell
      drawRoundRect(ctx, -14, -11, 28, 9, 4.5, '#F698B0', INK, 1.9);
      drawRoundRect(ctx, -15, -3.5, 30, 7, 3.2, '#FFE37A', INK, 1.7);
      ctx.fillStyle = '#82D195';
      ctx.fillRect(-5, -2.3, 10, 4.6);
      ctx.fillStyle = '#7DC4F0';
      ctx.fillRect(5, -2.3, 8, 4.6);
      drawRoundRect(ctx, -14, 2, 28, 8.5, 4.2, '#B998EA', INK, 1.9);

      // Sparkle star crown on top
      drawStarBadge(ctx, 0, -6.2, 5.2, 2.4, CREAM, INK, 1.2);
      ctx.restore();
      return;
    }

    const meta = CANDY_META[type] || CANDY_META[0];

    // Marmalade Jam Bomb outer golden seal halo
    if (sp === 3) {
      const halo = 15.8 + Math.sin(animClock * 7) * 1.1;
      ctx.beginPath();
      ctx.arc(0, 0, halo, 0, Math.PI * 2);
      ctx.fillStyle = '#FFE278';
      ctx.fill();
      ctx.lineWidth = 1.8;
      ctx.strokeStyle = INK;
      ctx.stroke();
    }

    ctx.fillStyle = meta.fill;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;

    if (type === 0) {
      // 0: Strawberry Tart (scalloped berry medallion)
      ctx.beginPath();
      for (let i = 0; i < 16; i += 1) {
        const a = (Math.PI * 2 * i) / 16;
        const rad = i % 2 === 0 ? 14.4 : 12.6;
        const px = Math.cos(a) * rad;
        const py = Math.sin(a) * rad;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(0, 0, 7.6, 0, Math.PI * 2);
      ctx.fillStyle = meta.hi;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0, 0, 3.8, 0, Math.PI * 2);
      ctx.fillStyle = '#D94364';
      ctx.fill();
    } else if (type === 1) {
      // 1: Honey Lemon Drop (plump citrus lozenge with pointed tips)
      ctx.beginPath();
      ctx.moveTo(-15.5, 0);
      ctx.quadraticCurveTo(-8, -13.5, 0, -13.5);
      ctx.quadraticCurveTo(8, -13.5, 15.5, 0);
      ctx.quadraticCurveTo(8, 13.5, 0, 13.5);
      ctx.quadraticCurveTo(-8, 13.5, -15.5, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.ellipse(-3, -4.5, 5.5, 2.6, -0.35, 0, Math.PI * 2);
      ctx.fillStyle = meta.hi;
      ctx.fill();
    } else if (type === 2) {
      // 2: Matcha Square (pillowy biscuit fudge square with piped leaf dot)
      drawRoundRect(ctx, -13.5, -13.5, 27, 27, 7.5, meta.fill, INK, 2);
      drawRoundRect(ctx, -9.2, -9.2, 18.4, 18.4, 4.5, null, meta.hi, 1.5);
      ctx.beginPath();
      ctx.ellipse(-4.5, -5, 3.4, 2.1, -0.5, 0, Math.PI * 2);
      ctx.fillStyle = CREAM;
      ctx.fill();
    } else if (type === 3) {
      // 3: Blueberry Star (plump 5-point sugar star)
      drawStarBadge(ctx, 0, 0.5, 15.2, 8.2, meta.fill, INK, 2);
      ctx.beginPath();
      ctx.arc(-3.2, -3.6, 3.1, 0, Math.PI * 2);
      ctx.fillStyle = meta.hi;
      ctx.fill();
    } else if (type === 4) {
      // 4: Peach Heart (plump pastel heart gummy)
      drawHeartBadge(ctx, 0, 1, 15.2, meta.fill, INK, 2);
      ctx.beginPath();
      ctx.ellipse(-5.2, -4.6, 3.6, 2.1, -0.55, 0, Math.PI * 2);
      ctx.fillStyle = CREAM;
      ctx.fill();
    } else {
      // 5: Lavender Glazed Teardrop (pointed top jewel drop - distinct silhouette!)
      ctx.beginPath();
      ctx.moveTo(0, -15.5);
      ctx.bezierCurveTo(10.5, -6.5, 13.8, 1.5, 11.8, 8.2);
      ctx.bezierCurveTo(9.8, 13.8, 4.5, 15, 0, 15);
      ctx.bezierCurveTo(-4.5, 15, -9.8, 13.8, -11.8, 8.2);
      ctx.bezierCurveTo(-13.8, 1.5, -10.5, -6.5, 0, -15.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.ellipse(-3.6, 2.2, 2.8, 5.2, -0.25, 0, Math.PI * 2);
      ctx.fillStyle = meta.hi;
      ctx.fill();
    }

    // Special candy icing markings
    if (sp === 1) {
      // Horizontal Striped Line Blast
      drawRoundRect(ctx, -12, -5.2, 24, 3.4, 1.7, CREAM, INK, 1.1);
      drawRoundRect(ctx, -12, 1.8, 24, 3.4, 1.7, '#FFE37A', INK, 1.1);
    } else if (sp === 2) {
      // Vertical Striped Line Blast
      drawRoundRect(ctx, -5.2, -12, 3.4, 24, 1.7, CREAM, INK, 1.1);
      drawRoundRect(ctx, 1.8, -12, 3.4, 24, 1.7, '#FFE37A', INK, 1.1);
    } else if (sp === 3) {
      // Marmalade Jam Bomb star badge center
      drawStarBadge(ctx, 0, 0, 6.8, 3.3, CREAM, INK, 1.3, animClock * 1.8);
    }

    ctx.restore();
  }

  function buildCandyReward(api) {
    return api.buildReward({
      score,
      thresholds: THRESHOLDS,
      materialKey: 'berries',
      bestCombo,
      headline:
        score >= THRESHOLDS[2]
          ? 'Master Confectioner!'
          : score >= THRESHOLDS[1]
            ? 'Sweet Sugarplum Cascade!'
            : score >= THRESHOLDS[0]
              ? 'Cozy Candy Batch!'
              : 'Warm Patisserie Practice!',
      summary: `Best cascade x${Math.max(1, bestCombo)} | ${specialsTriggeredTotal} pastry blasts`,
    });
  }

  const runner = createArcadeRunner(
    canvas,
    callbacks,
    {
      gameId: 'candySwap',
      width: W,
      height: H,
      feverRimOpts: { pillX: 224, pillY: 54, pillW: 104 },
      coopBannerOpts: { x: 12, y: 54 },
      buildReward: buildCandyReward,
      onInit(api) {
        initGrid();
        backdrop = api.backdrop((bctx, bw, bh) => {
          const g = bctx.createLinearGradient(0, 0, 0, bh);
          g.addColorStop(0, '#FFF1F5');
          g.addColorStop(0.55, '#FDE9DC');
          g.addColorStop(1, '#F6DAC6');
          bctx.fillStyle = g;
          bctx.fillRect(0, 0, bw, bh);

          paintHalftoneDots(bctx, 8, 8, bw - 16, bh - 16, 20, 1.4, 'rgba(216, 94, 120, 0.08)');

          // Wooden patisserie tray frame + checkerboard cells baked into offscreen backdrop!
          const trayX = OX - 8;
          const trayY = OY - 8;
          const trayS = N * CELL + 16;
          drawComicPanel(bctx, trayX, trayY, trayS, trayS, 16, '#E7C59E', 3, 4, 2.5);
          drawRoundRect(bctx, trayX + 4, trayY + 4, trayS - 8, trayS - 8, 12, '#D8B188', 'rgba(59,40,32,0.22)', 1.2);

          for (let r = 0; r < N; r += 1) {
            for (let c = 0; c < N; c += 1) {
              const tx = OX + c * CELL;
              const ty = OY + r * CELL;
              const even = (r + c) % 2 === 0;
              drawRoundRect(
                bctx,
                tx + 1.5,
                ty + 1.5,
                CELL - 3,
                CELL - 3,
                7.5,
                even ? '#FFFBF2' : '#F3E5D0',
                'rgba(59, 40, 32, 0.13)',
                1
              );
            }
          }
        });

        api.emitProgress({
          score: 0,
          combo: 0,
          canCollectEarly: false,
          statusText: 'Score 0',
          hintText: 'Swap fruit drops to chain 4 & 5-match blasts!',
        });
      },
      onDown(x, y, _e, api) {
        idleTimer = 0;
        if (phase !== 'idle' || api.isFinishing()) return;
        const cell = cellAt(x, y);
        if (!cell) {
          selected = null;
          dragStart = null;
          return;
        }
        dragStart = { r: cell.r, c: cell.c, x, y };
        if (selected && Math.abs(selected.r - cell.r) + Math.abs(selected.c - cell.c) === 1) {
          startPlayerSwap(selected.r, selected.c, cell.r, cell.c, api);
        } else {
          selected = cell;
          api.haptic('soft');
        }
      },
      onMove(x, y, _e, api) {
        if (!dragStart || phase !== 'idle' || api.isFinishing()) return;
        const dx = x - dragStart.x;
        const dy = y - dragStart.y;
        if (Math.hypot(dx, dy) >= 15) {
          const tr = dragStart.r + (Math.abs(dy) > Math.abs(dx) ? Math.sign(dy) : 0);
          const tc = dragStart.c + (Math.abs(dx) >= Math.abs(dy) ? Math.sign(dx) : 0);
          const sr = dragStart.r;
          const sc = dragStart.c;
          dragStart = null;
          startPlayerSwap(sr, sc, tr, tc, api);
        }
      },
      onUp() {
        dragStart = null;
      },
      onUpdate(dt, api) {
        animClock += dt;

        for (let i = beams.length - 1; i >= 0; i -= 1) {
          beams[i].life -= dt;
          if (beams[i].life <= 0) {
            beams[i] = beams[beams.length - 1];
            beams.pop();
          }
        }

        for (let r = 0; r < N; r += 1) {
          for (let c = 0; c < N; c += 1) {
            if (landSquash[r][c] > 0) {
              landSquash[r][c] = Math.max(0, landSquash[r][c] - dt * 1.9);
            }
          }
        }

        timeLeft = Math.max(0, timeLeft - dt);
        if (timeLeft <= 0 && phase === 'idle') {
          api.sfx('bell');
          api.finishAfter(0.35, () => buildCandyReward(api));
          return;
        }

        if (phase === 'idle') {
          idleTimer += dt;
          if (!hintMove) {
            hintMove = findValidMove();
          }
          if (!hintMove) {
            phase = 'shuffling';
            shuffleT = 0;
            shuffleDeadlockedBoard();
            api.sfx('dice');
            api.popup(W * 0.5, OY + N * CELL * 0.5, 'SHUFFLE!', INK, {
              bg: '#FFE482',
              fontSize: 13,
            });
          }
          return;
        }

        if (phase === 'swapping' && swapState) {
          swapState.t += dt / swapState.dur;
          if (swapState.t >= 1) {
            const { r1, c1, r2, c2 } = swapState;
            const tmpT = grid[r1][c1];
            grid[r1][c1] = grid[r2][c2];
            grid[r2][c2] = tmpT;

            const tmpS = special[r1][c1];
            special[r1][c1] = special[r2][c2];
            special[r2][c2] = tmpS;

            const matched = resolveCommittedSwap(r1, c1, r2, c2, api);
            if (matched) {
              swapState = null;
              hintMove = null;
            } else {
              // Revert invalid swap cleanly
              grid[r2][c2] = grid[r1][c1];
              grid[r1][c1] = tmpT;
              special[r2][c2] = special[r1][c1];
              special[r1][c1] = tmpS;
              api.sfx('softBonk');
              api.haptic('warn');
              swapState = { r1, c1, r2, c2, t: 0, dur: 0.13 };
              phase = 'reverting';
            }
          }
          return;
        }

        if (phase === 'reverting' && swapState) {
          swapState.t += dt / swapState.dur;
          if (swapState.t >= 1) {
            swapState = null;
            phase = 'idle';
          }
          return;
        }

        if (phase === 'popping' && popState) {
          popState.t += dt / popState.dur;
          if (popState.t >= 1) {
            applyGravityAfterPop();
          }
          return;
        }

        if (phase === 'falling') {
          let stillFalling = false;
          let landedCount = 0;
          for (let r = 0; r < N; r += 1) {
            for (let c = 0; c < N; c += 1) {
              if (dropOffset[r][c] < 0) {
                dropVel[r][c] += 1820 * dt;
                dropOffset[r][c] += dropVel[r][c] * dt;
                if (dropOffset[r][c] >= 0) {
                  dropOffset[r][c] = 0;
                  dropVel[r][c] = 0;
                  landSquash[r][c] = 0.23;
                  landedCount += 1;
                } else {
                  stillFalling = true;
                }
              }
            }
          }
          if (landedCount > 0 && !stillFalling) {
            api.sfx('woodClick');
          }
          if (!stillFalling) {
            const { matched, spawns } = analyzeMatches(null);
            if (matched.size > 0) {
              triggerPopWave(matched, spawns, api);
            } else {
              hintMove = findValidMove();
              if (!hintMove) {
                phase = 'shuffling';
                shuffleT = 0;
                shuffleDeadlockedBoard();
                api.sfx('dice');
                api.haptic('nudge');
                api.popup(W * 0.5, OY + N * CELL * 0.5, 'SHUFFLE!', INK, {
                  bg: '#FFE482',
                  fontSize: 13,
                });
              } else {
                phase = 'idle';
                idleTimer = 0;
                if (timeLeft <= 0) {
                  api.sfx('bell');
                  api.finishAfter(0.35, () => buildCandyReward(api));
                }
              }
            }
          }
          return;
        }

        if (phase === 'shuffling') {
          shuffleT += dt;
          if (shuffleT >= 0.36) {
            phase = 'idle';
            idleTimer = 0;
          }
        }
      },
      onDraw(ctx) {
        if (backdrop) backdrop.draw(ctx);

        const comboTag = chain >= 2 ? ` | x${chain}` : '';
        drawArcadeHud(
          ctx,
          `Score: ${score}${comboTag}`,
          null,
          `${Math.max(0, Math.ceil(timeLeft))}s`,
          timeLeft / ROUND_DURATION
        );

        // Selected cell & 4s idle valid-move hint highlights
        if (selected && phase === 'idle') {
          const sx = OX + selected.c * CELL;
          const sy = OY + selected.r * CELL;
          drawRoundRect(ctx, sx + 1, sy + 1, CELL - 2, CELL - 2, 9, 'rgba(244, 146, 168, 0.25)', ROSE_DEEP, 2.8);
        }

        const showHint = phase === 'idle' && idleTimer >= 4.0 && hintMove;
        if (showHint) {
          const pulseAlpha = 0.45 + 0.35 * Math.sin(animClock * 7);
          const cells = [
            { r: hintMove.r1, c: hintMove.c1 },
            { r: hintMove.r2, c: hintMove.c2 },
          ];
          for (let i = 0; i < 2; i += 1) {
            const hx = OX + cells[i].c * CELL;
            const hy = OY + cells[i].r * CELL;
            drawRoundRect(
              ctx,
              hx + 2,
              hy + 2,
              CELL - 4,
              CELL - 4,
              8,
              `rgba(255, 228, 130, ${(pulseAlpha * 0.45).toFixed(2)})`,
              HONEY,
              2.2
            );
          }
        }

        // Clip falling candies cleanly inside tray interior
        ctx.save();
        roundedPath(ctx, OX - 2, OY - 2, N * CELL + 4, N * CELL + 4, 10);
        ctx.clip();

        for (let r = 0; r < N; r += 1) {
          for (let c = 0; c < N; c += 1) {
            const t = grid[r][c];
            if (t < 0) continue;

            const base = cellCenter(r, c);
            let cx = base.x;
            let cy = base.y + dropOffset[r][c];
            let sx = 1;
            let sy = 1;
            let alpha = 1;

            if ((phase === 'swapping' || phase === 'reverting') && swapState) {
              const u = clamp(swapState.t, 0, 1);
              const prog = phase === 'swapping' ? 1 - Math.pow(1 - u, 3) : Math.sin(u * Math.PI);
              const p1 = cellCenter(swapState.r1, swapState.c1);
              const p2 = cellCenter(swapState.r2, swapState.c2);
              if (r === swapState.r1 && c === swapState.c1) {
                cx = lerp(p1.x, p2.x, prog);
                cy = lerp(p1.y, p2.y, prog);
                sx = 1.08;
                sy = 1.08;
              } else if (r === swapState.r2 && c === swapState.c2) {
                cx = lerp(p2.x, p1.x, prog);
                cy = lerp(p2.y, p1.y, prog);
              }
            }

            if (phase === 'popping' && popState && popState.cells.has(`${r},${c}`)) {
              const u = clamp(popState.t, 0, 1);
              if (u < 0.35) {
                const grow = 1 + (u / 0.35) * 0.22;
                sx = grow;
                sy = grow;
              } else {
                const shrink = Math.max(0.08, 1.22 * (1 - (u - 0.35) / 0.65));
                sx = shrink * 1.12;
                sy = shrink * 0.86;
                alpha = 1 - (u - 0.35) / 0.65;
              }
            } else if (landSquash[r][c] > 0) {
              const sq = landSquash[r][c];
              sx = 1 + sq;
              sy = 1 - sq * 0.78;
            } else if (phase === 'shuffling') {
              const w = Math.sin(shuffleT * 26 + r * 1.3 + c * 1.7);
              cx += w * 3.5;
              sx = 0.92 + 0.08 * Math.cos(shuffleT * 18);
            } else if (
              showHint &&
              ((r === hintMove.r1 && c === hintMove.c1) || (r === hintMove.r2 && c === hintMove.c2))
            ) {
              const wig = Math.sin(animClock * 11) * 2.4;
              cx += hintMove.c1 !== hintMove.c2 ? wig : 0;
              cy += hintMove.r1 !== hintMove.r2 ? wig : 0;
              sx = 1.06;
              sy = 1.06;
            }

            drawCandyPiece(ctx, cx, cy, t, special[r][c], sx, sy, alpha);
          }
        }

        // Crisp comic blast beams (line clears, marmalade shockwaves, rainbow rays)
        for (let i = 0; i < beams.length; i += 1) {
          const b = beams[i];
          const u = clamp(b.life / b.maxLife, 0, 1);
          ctx.save();
          ctx.globalAlpha = u;
          if (b.kind === 'row') {
            const py = OY + b.r * CELL + CELL * 0.5;
            const h = 16 * u + 4;
            drawRoundRect(ctx, OX, py - h * 0.5, N * CELL, h, h * 0.5, b.color, INK, 1.8);
            drawRoundRect(ctx, OX + 4, py - h * 0.22, N * CELL - 8, h * 0.44, 2, CREAM, null, 0);
          } else if (b.kind === 'col') {
            const px = OX + b.c * CELL + CELL * 0.5;
            const w = 16 * u + 4;
            drawRoundRect(ctx, px - w * 0.5, OY, w, N * CELL, w * 0.5, b.color, INK, 1.8);
            drawRoundRect(ctx, px - w * 0.22, OY + 4, w * 0.44, N * CELL - 8, 2, CREAM, null, 0);
          } else if (b.kind === 'bomb') {
            const rad = 18 + (1 - u) * 52;
            ctx.beginPath();
            ctx.arc(b.x, b.y, rad, 0, Math.PI * 2);
            ctx.lineWidth = 6 * u + 1.5;
            ctx.strokeStyle = b.color;
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(b.x, b.y, rad * 0.72, 0, Math.PI * 2);
            ctx.lineWidth = 2.5 * u;
            ctx.strokeStyle = CREAM;
            ctx.stroke();
          } else if (b.kind === 'ray') {
            ctx.beginPath();
            ctx.moveTo(b.x1, b.y1);
            ctx.lineTo(b.x2, b.y2);
            ctx.lineWidth = 5 * u + 1.5;
            ctx.lineCap = 'round';
            ctx.strokeStyle = b.color;
            ctx.stroke();
            ctx.lineWidth = 2 * u;
            ctx.strokeStyle = CREAM;
            ctx.stroke();
          }
          ctx.restore();
        }

        ctx.restore();
      },
    },
    coopOption
  );

  return wrapRunnerHandle(runner);
}

/* ============================================================================
   2. PAPER PLANE BREEZE (Parallax Cafe Awning & Wind-Ring Glide)
   ============================================================================ */
export function startPaperGlideGame(canvas, callbacks = {}, coopOption = null) {
  const THRESHOLDS = [160, 380, 680];
  const PLANE_X = 84;
  const GROUND_Y = 374;
  const SKY_TOP_LIMIT = 46;

  let skyBackdrop = null;
  let py = 192;
  let vy = 0;
  let started = false;
  let crashed = false;
  let score = 0;
  let gatesPassed = 0;
  let starsCollected = 0;
  let ringsBoosted = 0;
  let skimsCount = 0;
  let combo = 0;
  let bestCombo = 0;

  let spawnT = 0.35;
  let gateSerial = 0;
  let boostTimer = 0;
  let holdTime = 0;
  let flapPulse = 0;
  let worldDist = 0;
  let idleClock = 0;

  let bonkX = PLANE_X;
  let bonkVx = 0;
  let bonkVy = 0;
  let bonkAngle = 0;
  let bonkClock = 0;

  const gates = [];
  const stars = [];
  const rings = [];
  const ribbon = []; // trailing pastel ribbon points { x, y }
  let ribbonSampleT = 0;

  const AWNING_THEMES = [
    { topA: '#F48FA6', topB: CREAM, botA: '#8BC578', botB: CREAM },
    { topA: '#7CC2E8', topB: CREAM, botA: '#F6B86B', botB: CREAM },
    { topA: '#B696E4', topB: CREAM, botA: '#F48FA6', botB: CREAM },
  ];

  function currentSpeed() {
    const base = Math.min(198, 128 + gatesPassed * 2.7);
    return base + (boostTimer > 0 ? 54 : 0);
  }

  function liftImpulse(api) {
    if (crashed || api.isFinishing()) return;
    if (!started) {
      started = true;
      ribbon.length = 0;
      for (let i = 0; i < 14; i += 1) {
        ribbon.push({ x: PLANE_X - 14 - i * 4.5, y: py });
      }
    }
    vy = -212;
    holdTime = 0;
    flapPulse = 1;
    api.sfx('paper');
    api.haptic('tap');
    api.burst(PLANE_X - 14, py + 4, 4, [CREAM, SKY_PALE, ROSE], {
      shapes: ['petal', 'dot'],
      speed: 44,
      gravity: 30,
      size: 2.5,
      life: 0.34,
    });
  }

  function spawnObstacleSet() {
    gateSerial += 1;
    const gapH = Math.max(90, 118 - gatesPassed * 1.15);
    const minGapY = 66;
    const maxGapY = GROUND_Y - gapH - 36;
    const gapY = minGapY + Math.random() * Math.max(24, maxGapY - minGapY);
    const gx = W + 44;
    const gw = 42;

    gates.push({
      x: gx,
      w: gw,
      gapY,
      gapH,
      theme: AWNING_THEMES[gateSerial % AWNING_THEMES.length],
      passed: false,
      minClearance: 999,
    });

    // Honey star inside or gently offset after the awning corridor
    const starY = clamp(gapY + gapH * (0.35 + Math.random() * 0.3), 76, GROUND_Y - 38);
    stars.push({
      x: gx + gw * 0.5,
      y: starY,
      phase: Math.random() * Math.PI * 2,
    });

    // Every 2nd gate spawns a Golden Glaze Wind-Boost Ring between awnings!
    if (gateSerial % 2 === 0) {
      const ringY = clamp(104 + Math.random() * (GROUND_Y - 178), 86, GROUND_Y - 62);
      rings.push({
        x: gx + 128,
        y: ringY,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  function buildGlideReward(api) {
    return api.buildReward({
      score,
      thresholds: THRESHOLDS,
      materialKey: 'oak',
      bestCombo,
      headline:
        score >= THRESHOLDS[2]
          ? 'Skyline Breeze Ace!'
          : score >= THRESHOLDS[1]
            ? 'Sunlit Rooftop Glider!'
            : score >= THRESHOLDS[0]
              ? 'Cozy Paper Flight!'
              : 'Gentle Breeze Practice!',
      summary: `${gatesPassed} gates | ${starsCollected} stars | ${ringsBoosted} wind rings${skimsCount > 0 ? ` | ${skimsCount} skims` : ''}`,
    });
  }

  function triggerBonk(api) {
    if (crashed || api.isFinishing()) return;
    crashed = true;
    bonkX = PLANE_X;
    bonkVx = -54;
    bonkVy = -148;
    bonkAngle = clamp(vy / 460, -0.45, 0.55);
    bonkClock = 0;

    api.hitstop(34);
    api.shake(6, 0.24);
    api.sfx('softBonk');
    api.haptic('warn');
    api.burst(PLANE_X, py, 14, [CREAM, ROSE, BUTTER], {
      shapes: ['star', 'petal', 'crumb'],
      speed: 78,
      size: 3.4,
      life: 0.5,
    });
    api.popup(PLANE_X + 10, clamp(py - 16, 68, GROUND_Y - 26), 'PAPER BONK!', ROSE_DEEP, {
      bg: '#FFE6EC',
      fontSize: 12.5,
    });

    api.finishAfter(0.55, () => buildGlideReward(api));
  }

  function drawStripedAwningCap(ctx, x, y, w, h, colA, colB, scallopsDown) {
    drawRoundRect(ctx, x, y, w, h, 4, colB, INK, 2);
    ctx.save();
    roundedPath(ctx, x + 1, y + 1, w - 2, h - 2, 3);
    ctx.clip();
    const stripeW = 9;
    ctx.fillStyle = colA;
    for (let sx = x; sx < x + w; sx += stripeW * 2) {
      ctx.fillRect(sx, y, stripeW, h);
    }
    ctx.restore();
    drawRoundRect(ctx, x, y, w, h, 4, null, INK, 2);

    // Scalloped fringe edge
    const count = 4;
    const sw = w / count;
    const sy = scallopsDown ? y + h : y;
    for (let i = 0; i < count; i += 1) {
      ctx.beginPath();
      ctx.arc(x + sw * (i + 0.5), sy, sw * 0.48, scallopsDown ? 0 : Math.PI, scallopsDown ? Math.PI : Math.PI * 2);
      ctx.fillStyle = i % 2 === 0 ? colA : colB;
      ctx.fill();
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = INK;
      ctx.stroke();
    }
  }

  const runner = createArcadeRunner(
    canvas,
    callbacks,
    {
      gameId: 'paperGlide',
      width: W,
      height: H,
      updateWhileFinishing: true,
      feverRimOpts: { pillX: 224, pillY: 46, pillW: 104 },
      coopBannerOpts: { x: 12, y: 46 },
      buildReward: buildGlideReward,
      onInit(api) {
        skyBackdrop = api.backdrop((bctx, bw, bh) => {
          const g = bctx.createLinearGradient(0, 0, 0, bh);
          g.addColorStop(0, '#BFE4FA');
          g.addColorStop(0.55, '#E7F5FD');
          g.addColorStop(0.92, '#FFF3DC');
          g.addColorStop(1, '#F5DEC0');
          bctx.fillStyle = g;
          bctx.fillRect(0, 0, bw, bh);

          // Warm morning sun disc in upper right sky
          bctx.beginPath();
          bctx.arc(278, 92, 34, 0, Math.PI * 2);
          bctx.fillStyle = 'rgba(255, 240, 178, 0.55)';
          bctx.fill();
          bctx.beginPath();
          bctx.arc(278, 92, 22, 0, Math.PI * 2);
          bctx.fillStyle = '#FFF7CE';
          bctx.fill();
        });

        api.emitProgress({
          score: 0,
          combo: 0,
          canCollectEarly: false,
          statusText: 'Gates 0 | Stars 0',
          hintText: 'Tap or hold for breezy lift through golden rings!',
        });
      },
      onDown(_x, _y, _e, api) {
        liftImpulse(api);
      },
      onKeyDown(e, api) {
        if (e.repeat) return;
        if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
          liftImpulse(api);
        }
      },
      onUpdate(dt, api) {
        idleClock += dt;
        if (flapPulse > 0) flapPulse = Math.max(0, flapPulse - dt * 4.5);

        // Comedic 0.55s paper-bonk leaf flutter animation before onComplete
        if (crashed) {
          bonkClock += dt;
          bonkVy += 440 * dt;
          bonkX += (bonkVx + Math.cos(bonkClock * 17) * 38) * dt;
          py = Math.min(GROUND_Y - 8, py + bonkVy * dt);
          bonkAngle += 10.5 * dt;
          return;
        }

        if (!started) {
          worldDist += 36 * dt;
          py = 192 + Math.sin(idleClock * 3.4) * 7;
          return;
        }

        if (boostTimer > 0) {
          boostTimer = Math.max(0, boostTimer - dt);
        }

        const spd = currentSpeed();
        worldDist += spd * dt;

        // Responsive tap impulse + optional smooth hold-to-glide thermal lift!
        const holdingLift =
          api.pointer.down ||
          api.keys.has('Space') ||
          api.keys.has('ArrowUp') ||
          api.keys.has('KeyW');

        if (holdingLift) {
          holdTime += dt;
          if (holdTime > 0.085) {
            vy -= 430 * dt;
            if (vy < -165) vy = lerp(vy, -165, Math.min(1, dt * 8));
          }
        } else {
          holdTime = 0;
        }

        vy += 560 * dt;
        vy = clamp(vy, -250, 310);
        py += vy * dt;

        // Gentle top sky cushion so players never die to an invisible ceiling between awnings
        if (py < SKY_TOP_LIMIT) {
          py = SKY_TOP_LIMIT;
          if (vy < 0) vy = 0;
        }

        // Update fluttering pastel love-note ribbon trail
        for (let i = 0; i < ribbon.length; i += 1) {
          ribbon[i].x -= spd * dt;
          ribbon[i].y += Math.sin(idleClock * 9 + i * 0.55) * 14 * dt;
        }
        ribbonSampleT += dt;
        if (ribbonSampleT >= 0.024) {
          ribbonSampleT = 0;
          const ang = clamp(vy / 460, -0.48, 0.56);
          const tailX = PLANE_X - Math.cos(ang) * 14;
          const tailY = py - Math.sin(ang) * 14;
          ribbon.unshift({ x: tailX, y: tailY });
          if (ribbon.length > 20) ribbon.pop();
        }

        // Obstacle spawning with progressive cadence
        spawnT -= dt;
        if (spawnT <= 0) {
          spawnObstacleSet();
          const baseDistance = Math.max(184, 214 - gatesPassed * 1.2);
          spawnT = baseDistance / Math.max(120, spd - (boostTimer > 0 ? 30 : 0));
        }

        // Update & score Awning Gates
        const hitR = boostTimer > 0 ? 4.8 : 6.8;
        for (let i = gates.length - 1; i >= 0; i -= 1) {
          const g = gates[i];
          g.x -= spd * dt;

          if (PLANE_X + 10 > g.x + 2 && PLANE_X - 10 < g.x + g.w - 2) {
            const topClear = py - hitR - g.gapY;
            const botClear = g.gapY + g.gapH - (py + hitR);
            g.minClearance = Math.min(g.minClearance, topClear, botClear);
            if (topClear < 0 || botClear < 0) {
              triggerBonk(api);
              return;
            }
          }

          if (!g.passed && g.x + g.w < PLANE_X - 10) {
            g.passed = true;
            gatesPassed += 1;
            combo += 1;
            bestCombo = Math.max(bestCombo, combo);

            const gatePts = Math.round(25 * api.feverMult());
            score += gatePts;
            api.sfx('comboStep', Math.min(14, combo));
            api.addFever(12);

            if (g.minClearance >= 0 && g.minClearance <= 14) {
              const skimPts = Math.round(15 * api.feverMult());
              score += skimPts;
              skimsCount += 1;
              api.sfx('nudgeChime');
              api.addFever(10);
              api.popup(PLANE_X + 16, py - 24, `SKIM! +${gatePts + skimPts}`, ROSE_DEEP, {
                bg: '#FFE8EE',
                fontSize: 12,
              });
            } else {
              api.popup(PLANE_X + 6, py - 20, `+${gatePts}`, HONEY, { fontSize: 11 });
            }

            api.emitProgress({
              score,
              combo,
              canCollectEarly: score >= THRESHOLDS[0],
              statusText: `Gates ${gatesPassed} | Stars ${starsCollected}`,
              hintText: boostTimer > 0 ? 'Golden Wind Boost!' : `Smooth flight! Streak x${combo}`,
            });
          }

          if (g.x + g.w < -30) {
            gates.splice(i, 1);
          }
        }

        // Update & collect Honey Stars
        for (let i = stars.length - 1; i >= 0; i -= 1) {
          const s = stars[i];
          s.x -= spd * dt;
          s.phase += dt * 4.2;
          const bobY = s.y + Math.sin(s.phase) * 5;

          if (Math.hypot(s.x - PLANE_X, bobY - py) <= 22) {
            starsCollected += 1;
            combo += 1;
            bestCombo = Math.max(bestCombo, combo);
            const pts = Math.round(20 * api.feverMult());
            score += pts;
            api.sfx('bell');
            api.haptic('pop');
            api.addFever(14);
            api.burst(s.x, bobY, 10, [BUTTER, HONEY, CREAM], {
              shapes: ['star', 'spark'],
              speed: 68,
              size: 3.2,
              life: 0.45,
            });
            api.popup(s.x, bobY - 14, `STAR +${pts}`, INK, { bg: '#FFF1A8', fontSize: 11 });
            api.emitProgress({
              score,
              combo,
              canCollectEarly: score >= THRESHOLDS[0],
              statusText: `Gates ${gatesPassed} | Stars ${starsCollected}`,
              hintText: 'Honey star scooped!',
            });
            stars.splice(i, 1);
            continue;
          }
          if (s.x < -28) {
            stars.splice(i, 1);
          }
        }

        // Update & trigger Golden Glaze Wind-Boost Rings
        for (let i = rings.length - 1; i >= 0; i -= 1) {
          const r = rings[i];
          r.x -= spd * dt;
          r.phase += dt * 5;
          const ry = r.y + Math.sin(r.phase) * 6;

          if (Math.abs(r.x - PLANE_X) <= 19 && Math.abs(ry - py) <= 27) {
            ringsBoosted += 1;
            combo += 1;
            bestCombo = Math.max(bestCombo, combo);
            boostTimer = 0.72;
            const pts = Math.round(45 * api.feverMult());
            score += pts;
            vy *= 0.45; // smooth level-out through wind tunnel!

            api.sfx('perfectHit');
            api.haptic('merge');
            api.hitstop(20);
            api.shake(3, 0.14);
            api.addFever(26);
            api.burst(r.x, ry, 16, ['#FFE37A', HONEY, CREAM, SKY_PALE], {
              shapes: ['star', 'ring', 'spark'],
              speed: 92,
              size: 3.5,
              life: 0.52,
            });
            api.popup(r.x, ry - 20, `BOOST! +${pts}`, INK, {
              bg: '#FFE482',
              fontSize: 12.5,
            });
            api.emitProgress({
              score,
              combo,
              canCollectEarly: score >= THRESHOLDS[0],
              statusText: `Gates ${gatesPassed} | Stars ${starsCollected}`,
              hintText: 'Golden Wind Ring boost!',
            });
            rings.splice(i, 1);
            continue;
          }
          if (r.x < -34) {
            rings.splice(i, 1);
          }
        }

        // Ground bonk check
        if (py + 8 >= GROUND_Y) {
          py = GROUND_Y - 8;
          triggerBonk(api);
        }
      },
      onDraw(ctx, _dt, api) {
        if (skyBackdrop) skyBackdrop.draw(ctx);

        // Layer 1: Parallax sunlit clouds (0.22x scroll)
        const cloudScroll = (worldDist * 0.22) % 420;
        for (let i = 0; i < 4; i += 1) {
          const cx = ((i * 135 - cloudScroll) % 420 + 420) % 420 - 50;
          const cy = 86 + (i % 3) * 34;
          ctx.fillStyle = CREAM;
          ctx.strokeStyle = 'rgba(59, 40, 32, 0.32)';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(cx, cy, 17, Math.PI * 0.85, Math.PI * 1.95);
          ctx.arc(cx + 18, cy - 5, 20, Math.PI * 1.05, Math.PI * 2.02);
          ctx.arc(cx + 36, cy + 1, 15, Math.PI * 1.2, Math.PI * 0.15);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }

        // Layer 2: Parallax European Bakery Rooftops & Chimneys (0.48x scroll)
        const roofScroll = (worldDist * 0.48) % 360;
        const roofPalette = ['#F3D5B5', '#F7DFC6', '#E9C8A9', '#F5D0C5'];
        const shinglePalette = ['#DF8466', '#88B49C', '#C98A76', '#D99E5B'];
        for (let i = 0; i < 6; i += 1) {
          const bx = ((i * 78 - roofScroll) % 468 + 468) % 468 - 84;
          const bh = 46 + (i % 3) * 16;
          const by = GROUND_Y - bh;
          drawRoundRect(ctx, bx, by + 12, 70, bh - 10, 3, roofPalette[i % 4], 'rgba(59,40,32,0.45)', 1.5);
          // Pitched roof
          ctx.beginPath();
          ctx.moveTo(bx - 4, by + 14);
          ctx.lineTo(bx + 35, by - 4);
          ctx.lineTo(bx + 74, by + 14);
          ctx.closePath();
          ctx.fillStyle = shinglePalette[i % 4];
          ctx.fill();
          ctx.strokeStyle = 'rgba(59,40,32,0.48)';
          ctx.lineWidth = 1.5;
          ctx.stroke();
          // Warm cafe window
          drawRoundRect(ctx, bx + 16, by + 24, 14, 16, 3, '#FFF2B2', 'rgba(59,40,32,0.4)', 1.2);
          drawRoundRect(ctx, bx + 40, by + 24, 14, 16, 3, '#FFF2B2', 'rgba(59,40,32,0.4)', 1.2);
        }

        // Golden Glaze Wind-Boost Rings
        for (let i = 0; i < rings.length; i += 1) {
          const r = rings[i];
          const ry = r.y + Math.sin(r.phase) * 6;
          ctx.save();
          ctx.translate(r.x, ry);

          // Outer glaze hoop
          ctx.beginPath();
          ctx.ellipse(0, 0, 12, 24, 0, 0, Math.PI * 2);
          ctx.lineWidth = 6.5;
          ctx.strokeStyle = INK;
          ctx.stroke();
          ctx.lineWidth = 3.6;
          ctx.strokeStyle = '#FFD65A';
          ctx.stroke();

          // Inner cream shimmer arc
          ctx.beginPath();
          ctx.ellipse(-1.5, -2, 9.5, 19, 0, -1.1, 1.1);
          ctx.lineWidth = 1.6;
          ctx.strokeStyle = CREAM;
          ctx.stroke();

          // Orbiting sparkle star
          const orbA = r.phase * 1.4;
          drawStarBadge(ctx, Math.cos(orbA) * 11, Math.sin(orbA) * 22, 4.8, 2.2, CREAM, INK, 1.1);
          ctx.restore();
        }

        // Cafe Awning Gates
        for (let i = 0; i < gates.length; i += 1) {
          const g = gates[i];
          const th = g.theme;
          // Top hanging bakery pillar & striped scalloped awning
          if (g.gapY > 18) {
            drawRoundRect(ctx, g.x + 3, -4, g.w - 6, g.gapY - 12, 4, '#EAD3B7', INK, 2);
            // Vertical timber trim line
            ctx.strokeStyle = 'rgba(59,40,32,0.18)';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(g.x + g.w * 0.5, 0);
            ctx.lineTo(g.x + g.w * 0.5, g.gapY - 16);
            ctx.stroke();
          }
          drawStripedAwningCap(ctx, g.x - 4, g.gapY - 18, g.w + 8, 16, th.topA, th.topB, true);

          // Bottom cafe storefront post & striped canopy
          const botY = g.gapY + g.gapH;
          if (botY < GROUND_Y) {
            drawRoundRect(ctx, g.x + 3, botY + 14, g.w - 6, GROUND_Y - botY - 10, 4, '#DFC3A2', INK, 2);
            drawStripedAwningCap(ctx, g.x - 4, botY + 2, g.w + 8, 16, th.botA, th.botB, false);
          }
        }

        // Collectible Honey Stars
        for (let i = 0; i < stars.length; i += 1) {
          const s = stars[i];
          const sy = s.y + Math.sin(s.phase) * 5;
          drawStarBadge(ctx, s.x + 1.5, sy + 2, 10.5, 5, INK, null, 0);
          drawStarBadge(ctx, s.x, sy, 10.5, 5, BUTTER, INK, 1.8);
          ctx.beginPath();
          ctx.arc(s.x - 2.2, sy - 2.2, 2.2, 0, Math.PI * 2);
          ctx.fillStyle = CREAM;
          ctx.fill();
        }

        // Near Ground Promenade (1.0x scroll)
        ctx.fillStyle = '#A8D488';
        ctx.fillRect(0, GROUND_Y, W, 9);
        ctx.fillStyle = '#E5CDB0';
        ctx.fillRect(0, GROUND_Y + 9, W, H - GROUND_Y - 9);
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(0, GROUND_Y);
        ctx.lineTo(W, GROUND_Y);
        ctx.stroke();

        const cobbleOff = worldDist % 28;
        ctx.strokeStyle = 'rgba(59, 40, 32, 0.25)';
        ctx.lineWidth = 1.4;
        for (let cx = -cobbleOff; cx < W + 28; cx += 28) {
          drawRoundRect(ctx, cx + 2, GROUND_Y + 12, 22, 9, 3.5, '#EFE0CA', 'rgba(59,40,32,0.28)', 1.2);
        }

        // Wind boost speed lines
        if (boostTimer > 0 && !crashed) {
          ctx.save();
          ctx.strokeStyle = 'rgba(255, 220, 110, 0.75)';
          ctx.lineWidth = 2.2;
          ctx.lineCap = 'round';
          for (let i = 0; i < 4; i += 1) {
            const lx = ((idleClock * 420 + i * 95) % (W + 60)) - 30;
            const ly = 85 + i * 68;
            ctx.beginPath();
            ctx.moveTo(W - lx, ly);
            ctx.lineTo(W - lx + 34, ly);
            ctx.stroke();
          }
          ctx.restore();
        }

        // Fluttering Pastel Ribbon Trail behind the paper plane
        if (ribbon.length >= 2 && !crashed) {
          ctx.save();
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          for (let i = 0; i < ribbon.length - 1; i += 1) {
            const a = ribbon[i];
            const b = ribbon[i + 1];
            const u = 1 - i / ribbon.length;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.lineWidth = 4.6 * u + 1;
            ctx.strokeStyle = boostTimer > 0 || api.fever.active ? '#FFD65E' : '#F59BB0';
            ctx.stroke();
          }
          ctx.restore();
        }

        // Crisp Folded Love-Note Paper Plane
        const drawX = crashed ? bonkX : PLANE_X;
        const drawAng = crashed ? bonkAngle : clamp(vy / 460, -0.48, 0.56);
        const wingLift = 1 + flapPulse * 0.11;

        ctx.save();
        ctx.translate(drawX, py);
        ctx.rotate(drawAng);
        ctx.scale(1, wingLift);

        // Offset comic ink shadow
        ctx.beginPath();
        ctx.moveTo(20, 2.5);
        ctx.lineTo(-15, -10.5);
        ctx.lineTo(-9, 2.5);
        ctx.lineTo(-15, 13);
        ctx.closePath();
        ctx.fillStyle = 'rgba(59, 40, 32, 0.25)';
        ctx.fill();

        // Lower wing & center fuselage fold crease
        ctx.beginPath();
        ctx.moveTo(19, 0);
        ctx.lineTo(-14, 11);
        ctx.lineTo(-9, 1);
        ctx.closePath();
        ctx.fillStyle = '#F2E4D0';
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = INK;
        ctx.stroke();

        // Center inner fold valley (darker gouache crease)
        ctx.beginPath();
        ctx.moveTo(19, 0);
        ctx.lineTo(-11, 4.5);
        ctx.lineTo(-8.5, -1);
        ctx.closePath();
        ctx.fillStyle = '#DEC8AE';
        ctx.fill();
        ctx.stroke();

        // Upper sunlit wing with specular crease highlight
        ctx.beginPath();
        ctx.moveTo(19, 0);
        ctx.lineTo(-15, -11.5);
        ctx.lineTo(-8.5, -0.5);
        ctx.closePath();
        ctx.fillStyle = CREAM;
        ctx.fill();
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(13, -0.8);
        ctx.lineTo(-11.5, -8.8);
        ctx.lineWidth = 1.6;
        ctx.strokeStyle = '#FFFFFF';
        ctx.stroke();

        // Tiny rose wax-heart love seal on wing
        drawHeartBadge(ctx, -3.5, -3.5, 3.6, ROSE_DEEP, INK, 1.1);
        ctx.restore();

        // Separate clear Gates | Stars | Score HUD
        drawArcadeHud(ctx, `Gates: ${gatesPassed}`, `Stars: ${starsCollected}`, `Score: ${score}`, null);

        if (!started && !crashed) {
          drawComicPanel(ctx, 56, 250, W - 112, 44, 15, CREAM, 2.5, 3, 2);
          ctx.font = `800 12.5px ${FONT}`;
          ctx.fillStyle = INK;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('Tap / Hold or Space to Glide!', W * 0.5, 267);
          ctx.font = `700 10px ${FONT}`;
          ctx.fillStyle = INK_SOFT;
          ctx.fillText('Fly through golden rings for wind boosts', W * 0.5, 282);
        }
      },
    },
    coopOption
  );

  return wrapRunnerHandle(runner);
}

/* ============================================================================
   3. ACORN SLINGSHOT PICNIC (6-Stage 2D Toppling Fort & 3 Specialty Acorns)
   ============================================================================ */
export function startAcornSlingGame(canvas, callbacks = {}, coopOption = null) {
  const THRESHOLDS = [320, 680, 1120];
  const TOTAL_STAGES = 6;
  const GROUND_Y = 346;
  const SLING = { x: 64, y: 278 };
  const GRAVITY = 460;
  const LAUNCH_MULT = 7.7;
  const MAX_PULL = 66;
  const BASKET_RECT = { x: 12, y: 355, w: 144, h: 35 };

  const ACORN_INFO = {
    classic: { label: 'Oak Acorn', r: 10, color: '#D89150', cap: '#7E4E31' },
    split: { label: 'Split Berry (Tap!)', r: 10, color: '#E86A82', cap: '#6BB062' },
    heavy: { label: 'Heavy Chestnut', r: 13, color: '#8A4F32', cap: '#522E1D' },
  };

  let backdrop = null;
  let stage = 0;
  let stagesCleared = 0;
  let score = 0;
  let combo = 0;
  let bestCombo = 0;

  let ammoQueue = [];
  let dragging = false;
  let dragPos = { x: SLING.x, y: SLING.y };
  let projs = [];
  let blocks = [];
  let crows = [];
  let stageClearWait = -1;
  let stageBannerT = 0;
  let stageTitle = '';
  let animClock = 0;

  function addBlock(x, supportY, w, h, kind = 'wood') {
    const maxHp = kind === 'tin' ? 3 : kind === 'wood' ? 2 : 1;
    const y = supportY - h;
    blocks.push({
      x,
      y,
      w,
      h,
      vx: 0,
      vy: 0,
      angle: 0,
      vAngle: 0,
      hp: maxHp,
      maxHp,
      kind,
      hitCd: 0,
    });
    return y;
  }

  function addCrow(x, supportY, r = 12.5) {
    crows.push({
      x,
      y: supportY - r,
      r,
      vx: 0,
      vy: 0,
      alive: true,
      phase: Math.random() * Math.PI * 2,
    });
  }

  function loadStage(idx) {
    blocks = [];
    crows = [];
    projs = [];
    dragging = false;
    dragPos = { x: SLING.x, y: SLING.y };
    stageClearWait = -1;
    stageBannerT = 1.15;

    if (idx === 0) {
      // Stage 1: Sunny Biscuit Arch
      stageTitle = 'Stage 1: Biscuit Arch';
      ammoQueue = ['classic', 'split', 'heavy', 'classic'];
      const p1 = addBlock(202, GROUND_Y, 16, 48, 'wood');
      addBlock(258, GROUND_Y, 16, 48, 'wood');
      const lintel = addBlock(194, p1, 88, 15, 'tin');
      const jar = addBlock(226, lintel, 24, 24, 'glass');
      addCrow(238, GROUND_Y);
      addCrow(238, jar);
    } else if (idx === 1) {
      // Stage 2: Twin Jam Towers (ideal for Split Berry!)
      stageTitle = 'Stage 2: Twin Jam Towers';
      ammoQueue = ['split', 'classic', 'heavy', 'classic'];
      const l1 = addBlock(182, GROUND_Y, 15, 44, 'glass');
      addBlock(214, GROUND_Y, 15, 44, 'glass');
      const lTop = addBlock(176, l1, 58, 14, 'wood');
      addCrow(205, lTop);

      const r1 = addBlock(254, GROUND_Y, 16, 52, 'wood');
      addBlock(292, GROUND_Y, 16, 52, 'wood');
      const rTop = addBlock(248, r1, 66, 15, 'tin');
      addCrow(281, GROUND_Y);
      addCrow(281, rTop);
    } else if (idx === 2) {
      // Stage 3: Domino Pantry Row (3 tall domino planks knock down crow fort!)
      stageTitle = 'Stage 3: Domino Row';
      ammoQueue = ['classic', 'heavy', 'split', 'classic'];
      addBlock(162, GROUND_Y, 14, 54, 'wood');
      addBlock(190, GROUND_Y, 14, 54, 'wood');
      addBlock(218, GROUND_Y, 14, 54, 'wood');

      const f1 = addBlock(248, GROUND_Y, 16, 46, 'glass');
      addBlock(296, GROUND_Y, 16, 46, 'wood');
      const deck1 = addBlock(242, f1, 76, 14, 'wood');
      const f2 = addBlock(256, deck1, 14, 38, 'glass');
      addBlock(288, deck1, 14, 38, 'glass');
      const roof = addBlock(250, f2, 58, 13, 'tin');
      addCrow(279, GROUND_Y);
      addCrow(279, deck1);
      addCrow(279, roof);
    } else if (idx === 3) {
      // Stage 4: The Grand Gazebo (Heavy Chestnut keystone smash!)
      stageTitle = 'Stage 4: Grand Gazebo';
      ammoQueue = ['heavy', 'split', 'classic', 'heavy'];
      const bL = addBlock(186, GROUND_Y, 18, 48, 'tin');
      addBlock(232, GROUND_Y, 16, 48, 'glass');
      addBlock(278, GROUND_Y, 18, 48, 'tin');
      const mid = addBlock(180, bL, 122, 15, 'wood');
      const uL = addBlock(208, mid, 15, 42, 'wood');
      addBlock(258, mid, 15, 42, 'wood');
      const cupola = addBlock(202, uL, 78, 14, 'tin');
      addCrow(214, GROUND_Y);
      addCrow(263, GROUND_Y);
      addCrow(241, mid);
      addCrow(241, cupola);
    } else if (idx === 4) {
      // Stage 5: Tiered Cake Fortress
      stageTitle = 'Stage 5: Tiered Cake Fort';
      ammoQueue = ['split', 'heavy', 'split', 'classic', 'classic'];
      const t1 = addBlock(174, GROUND_Y, 16, 42, 'wood');
      addBlock(222, GROUND_Y, 16, 42, 'glass');
      addBlock(256, GROUND_Y, 16, 42, 'glass');
      addBlock(302, GROUND_Y, 16, 42, 'wood');
      const d1 = addBlock(170, t1, 72, 14, 'tin');
      addBlock(250, t1, 72, 14, 'tin');

      const t2 = addBlock(212, d1, 15, 42, 'wood');
      addBlock(264, d1, 15, 42, 'wood');
      const d2 = addBlock(206, t2, 80, 14, 'wood');
      addCrow(202, GROUND_Y);
      addCrow(286, GROUND_Y);
      addCrow(246, d1);
      addCrow(246, d2);
    } else {
      // Stage 6: Royal Bakery Citadel
      stageTitle = 'Stage 6: Bakery Citadel';
      ammoQueue = ['heavy', 'split', 'heavy', 'split', 'classic'];
      const gL = addBlock(166, GROUND_Y, 16, 52, 'tin');
      addBlock(198, GROUND_Y, 15, 52, 'glass');
      const leftCap = addBlock(162, gL, 56, 14, 'wood');
      addCrow(190, leftCap);

      const c1 = addBlock(228, GROUND_Y, 16, 48, 'glass');
      addBlock(268, GROUND_Y, 16, 48, 'glass');
      const cDeck = addBlock(222, c1, 68, 15, 'tin');
      const c2 = addBlock(236, cDeck, 14, 40, 'wood');
      addBlock(262, cDeck, 14, 40, 'wood');
      const crown = addBlock(230, c2, 52, 14, 'tin');
      addCrow(256, GROUND_Y);
      addCrow(256, cDeck);
      addCrow(256, crown);

      const rBlock = addBlock(298, GROUND_Y, 22, 34, 'tin');
      addCrow(309, rBlock);
    }
  }

  function destroyBlockEffects(b, api, label = '') {
    const cx = b.x + b.w * 0.5;
    const cy = b.y + b.h * 0.5;
    const pal =
      b.kind === 'glass'
        ? [SKY_PALE, CREAM, '#B8E5FA']
        : b.kind === 'tin'
          ? [ROSE, BUTTER, '#D5DEE4']
          : ['#E5B986', '#B98252', CREAM];
    api.burst(cx, cy, 9, pal, {
      shapes: b.kind === 'glass' ? ['star', 'spark'] : ['crumb', 'dot'],
      speed: 74,
      size: 3.3,
      life: 0.45,
    });
    const pts = Math.round((b.kind === 'tin' ? 45 : 32) * api.feverMult());
    score += pts;
    api.addFever(10);
    if (label) {
      api.popup(cx, cy - 8, `${label} +${pts}`, INK, { bg: '#FFF3C4', fontSize: 11 });
    }
  }

  function bonkCrow(cr, verb, basePts, api) {
    if (!cr.alive) return;
    cr.alive = false;
    combo += 1;
    bestCombo = Math.max(bestCombo, combo);
    const pts = Math.round(basePts * (1 + (combo - 1) * 0.2) * api.feverMult());
    score += pts;

    api.sfx('quack');
    api.sfx('comboStep', Math.min(14, combo));
    api.haptic('heavy');
    api.hitstop(28);
    api.shake(4.8, 0.19);
    api.addFever(22);
    api.burst(cr.x, cr.y, 14, ['#574D68', '#8A7FA0', BUTTER, CREAM], {
      shapes: ['petal', 'star', 'dot'],
      speed: 86,
      size: 3.5,
      life: 0.52,
    });
    api.popup(cr.x, cr.y - 14, `${verb} +${pts}`, ROSE_DEEP, {
      bg: '#FFE8EE',
      fontSize: 12,
    });
  }

  function splitAirborneBerry(api) {
    for (let i = 0; i < projs.length; i += 1) {
      const p = projs[i];
      if (p.kind === 'split' && !p.didSplit) {
        p.didSplit = true;
        const speed = Math.hypot(p.vx, p.vy);
        const baseAng = Math.atan2(p.vy, p.vx);
        const offsets = [-0.23, 0.23];
        for (let k = 0; k < offsets.length; k += 1) {
          const ang = baseAng + offsets[k];
          projs.push({
            x: p.x,
            y: p.y,
            vx: Math.cos(ang) * speed * 1.04,
            vy: Math.sin(ang) * speed * 1.04,
            r: 8.5,
            kind: 'split_child',
            life: p.life,
            restT: 0,
            didSplit: true,
          });
        }
        p.r = 8.5;
        api.sfx('pop');
        api.haptic('merge');
        api.burst(p.x, p.y, 11, [ROSE, '#FF6B8B', SAGE, CREAM], {
          shapes: ['petal', 'star'],
          speed: 78,
          size: 3.1,
          life: 0.42,
        });
        api.popup(p.x, p.y - 16, 'SPLIT x3!', ROSE_DEEP, { bg: '#FFE8EE', fontSize: 11.5 });
        return true;
      }
    }
    return false;
  }

  function stepFortPhysics(stepDt, api) {
    // Sort indices bottom-to-top so lower supports resolve first
    const aliveBlocks = [];
    for (let i = 0; i < blocks.length; i += 1) {
      if (blocks[i].hp > 0) aliveBlocks.push(blocks[i]);
    }
    aliveBlocks.sort((a, b) => b.y + b.h - (a.y + a.h));

    for (let i = 0; i < aliveBlocks.length; i += 1) {
      const b = aliveBlocks[i];
      if (b.hp <= 0) continue;

      let floorY = GROUND_Y;
      let supL = b.x;
      let supR = b.x + b.w;
      let supBlock = null;
      let hasBlockSupport = false;

      for (let j = 0; j < aliveBlocks.length; j += 1) {
        const other = aliveBlocks[j];
        if (other === b || other.hp <= 0) continue;
        const ovL = Math.max(b.x + 1, other.x);
        const ovR = Math.min(b.x + b.w - 1, other.x + other.w);
        if (ovR > ovL + 1.5 && other.y >= b.y + b.h - 7) {
          if (other.y < floorY - 2) {
            floorY = other.y;
            supL = ovL;
            supR = ovR;
            supBlock = other;
            hasBlockSupport = true;
          } else if (Math.abs(other.y - floorY) <= 2.5) {
            supL = Math.min(supL, ovL);
            supR = Math.max(supR, ovR);
            hasBlockSupport = true;
          }
        }
      }

      const gap = floorY - (b.y + b.h);
      if (gap > 1.2) {
        b.vy += 580 * stepDt;
        b.y += b.vy * stepDt;
        if (b.y + b.h >= floorY) {
          const imp = b.vy;
          b.y = floorY - b.h;
          b.vy = imp > 95 ? -imp * 0.14 : 0;
          b.vx *= 0.72;
          if (imp > 155) {
            const dmg = imp > 250 ? 2 : 1;
            b.hp -= dmg;
            api.sfx('woodClick');
            api.shake(Math.min(4.5, imp / 75), 0.13);
            if (b.hp <= 0) {
              destroyBlockEffects(b, api, 'CRASH!');
            }
            if (supBlock && supBlock.hp > 0 && imp > 185) {
              supBlock.hp -= 1;
              if (supBlock.hp <= 0) destroyBlockEffects(supBlock, api, 'CRUSH!');
            }
          }
        }
      } else {
        b.y = floorY - b.h;
        if (b.vy > 0) b.vy = 0;
        b.vx *= Math.pow(0.08, stepDt);

        if (hasBlockSupport && floorY < GROUND_Y - 0.5) {
          const cx = b.x + b.w * 0.5;
          if (cx < supL - 1.5) {
            b.vx -= 145 * stepDt;
            b.vAngle -= 4.6 * stepDt;
          } else if (cx > supR + 1.5) {
            b.vx += 145 * stepDt;
            b.vAngle += 4.6 * stepDt;
          } else {
            b.vAngle -= b.angle * 16 * stepDt;
            b.vAngle *= 0.84;
          }
        } else {
          // On ground: tall domino planks tip over cleanly once knocked past 0.15 rad!
          if (b.h > b.w * 1.55 && Math.abs(b.angle) > 0.15) {
            const dir = Math.sign(b.angle);
            b.vAngle += dir * 7.4 * stepDt;
            b.vx += dir * 76 * stepDt;
          } else {
            b.vAngle -= b.angle * 18 * stepDt;
            b.vAngle *= 0.8;
          }
        }
      }

      b.x = clamp(b.x + b.vx * stepDt, 96, W - b.w - 6);
      b.angle = clamp(b.angle + b.vAngle * stepDt, -1.35, 1.35);

      // Tall domino plank full-tip slam conversion -> knocks neighboring planks/forts!
      if (b.hp > 0 && b.h > b.w * 1.55 && Math.abs(b.angle) >= 1.12) {
        const dir = Math.sign(b.angle);
        const oldW = b.w;
        const oldH = b.h;
        const reachX = dir > 0 ? b.x : b.x - (oldH - oldW);
        b.w = oldH;
        b.h = oldW;
        b.x = clamp(reachX, 96, W - b.w - 6);
        b.y = Math.min(GROUND_Y - b.h, b.y + oldH - oldW);
        b.angle = 0;
        b.vAngle = 0;
        b.vx = dir * 65;
        api.sfx('woodClick');
        api.shake(3.2, 0.14);

        // Domino slam damages & pushes adjacent blocks/crows in its sweep path
        for (let k = 0; k < aliveBlocks.length; k += 1) {
          const nb = aliveBlocks[k];
          if (nb === b || nb.hp <= 0) continue;
          if (nb.x < b.x + b.w + 6 && nb.x + nb.w > b.x - 6 && nb.y + nb.h > b.y - 18) {
            nb.vx += dir * 92;
            nb.vAngle += dir * 4.4;
            if (nb.kind === 'glass') {
              nb.hp -= 1;
              if (nb.hp <= 0) destroyBlockEffects(nb, api, 'DOMINO!');
            }
          }
        }
      }
    }

    // Block-to-block lateral domino impulse transfer
    for (let i = 0; i < aliveBlocks.length; i += 1) {
      const a = aliveBlocks[i];
      if (a.hp <= 0) continue;
      const tipShift = Math.sin(a.angle) * a.h * 0.45;
      const aLeft = a.x + Math.min(0, tipShift);
      const aRight = a.x + a.w + Math.max(0, tipShift);

      for (let j = i + 1; j < aliveBlocks.length; j += 1) {
        const b = aliveBlocks[j];
        if (b.hp <= 0) continue;
        const vOverlap = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
        if (vOverlap <= 4) continue;

        if (aRight > b.x && aLeft < b.x + b.w) {
          const relSpeed = Math.abs(a.vx - b.vx) + Math.abs(a.vAngle) * 26;
          if (relSpeed > 18) {
            const dir = a.x + a.w * 0.5 <= b.x + b.w * 0.5 ? 1 : -1;
            const overlap = dir > 0 ? aRight - b.x : b.x + b.w - aLeft;
            const push = Math.min(4, overlap * 0.5);
            a.x -= dir * push * 0.5;
            b.x += dir * push * 0.5;

            const avgVx = (a.vx + b.vx) * 0.5;
            b.vx = avgVx + dir * Math.max(28, relSpeed * 0.42);
            a.vx = avgVx - dir * 12;
            b.vAngle += dir * Math.min(4.8, relSpeed * 0.045);

            if (relSpeed > 115) {
              b.hp -= 1;
              api.sfx('woodClick');
              if (b.hp <= 0) destroyBlockEffects(b, api, 'DOMINO!');
            }
          }
        }
      }
    }

    // Crow support, fall bonk, and falling-block crush checks
    for (let i = 0; i < crows.length; i += 1) {
      const cr = crows[i];
      if (!cr.alive) continue;
      cr.phase += stepDt * 3.5;

      // Check crush from moving/falling/toppling blocks
      for (let j = 0; j < aliveBlocks.length; j += 1) {
        const b = aliveBlocks[j];
        if (b.hp <= 0) continue;
        const motion = Math.hypot(b.vx, b.vy) + Math.abs(b.vAngle) * 32;
        if (motion > 48) {
          const nearX = clamp(cr.x, b.x, b.x + b.w);
          const nearY = clamp(cr.y, b.y, b.y + b.h);
          if (Math.hypot(cr.x - nearX, cr.y - nearY) < cr.r - 1) {
            bonkCrow(cr, 'CRASH!', 90, api);
            break;
          }
        }
      }
      if (!cr.alive) continue;

      let floorY = GROUND_Y;
      for (let j = 0; j < aliveBlocks.length; j += 1) {
        const b = aliveBlocks[j];
        if (b.hp <= 0) continue;
        if (cr.x + cr.r * 0.6 > b.x && cr.x - cr.r * 0.6 < b.x + b.w && b.y >= cr.y + cr.r - 7) {
          if (b.y < floorY) floorY = b.y;
        }
      }

      const gap = floorY - (cr.y + cr.r);
      if (gap > 1.2) {
        cr.vy += 540 * stepDt;
        cr.y += cr.vy * stepDt;
        cr.x = clamp(cr.x + cr.vx * stepDt, 110, W - 18);
        if (cr.y + cr.r >= floorY) {
          const imp = cr.vy;
          cr.y = floorY - cr.r;
          cr.vy = 0;
          cr.vx *= 0.5;
          if (imp > 112) {
            bonkCrow(cr, 'TUMBLE!', 85, api);
          }
        }
      } else {
        cr.y = floorY - cr.r;
        cr.vy = 0;
        cr.vx *= 0.8;
      }
    }
  }

  function isFortQuiet() {
    for (let i = 0; i < blocks.length; i += 1) {
      const b = blocks[i];
      if (b.hp <= 0) continue;
      if (Math.hypot(b.vx, b.vy) > 16 || Math.abs(b.vAngle) > 0.45) return false;
    }
    for (let i = 0; i < crows.length; i += 1) {
      const cr = crows[i];
      if (cr.alive && Math.abs(cr.vy) > 12) return false;
    }
    return true;
  }

  function buildSlingReward(api) {
    return api.buildReward({
      score,
      thresholds: THRESHOLDS,
      materialKey: ['oak', 'berries'],
      bestCombo,
      headline:
        stagesCleared >= TOTAL_STAGES
          ? 'All 6 Picnic Forts Cleared!'
          : score >= THRESHOLDS[2]
            ? 'Sharpshooter Picnic Champ!'
            : score >= THRESHOLDS[1]
              ? 'Biscuit Fort Toppler!'
              : score >= THRESHOLDS[0]
                ? 'Cozy Picnic Defender!'
                : 'Warm Slingshot Practice!',
      summary: `Cleared ${stagesCleared}/${TOTAL_STAGES} picnic forts | Best combo x${Math.max(1, bestCombo)}`,
    });
  }

  function drawAcornSprite(ctx, x, y, r, kind, rot = 0) {
    const k = kind === 'split_child' ? 'split' : kind;
    const meta = ACORN_INFO[k] || ACORN_INFO.classic;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);

    if (k === 'split') {
      // Glossy Trio Split-Berry Cluster
      const offs = [
        { dx: -3.5, dy: 2.5, rad: r * 0.72 },
        { dx: 3.8, dy: 2.5, rad: r * 0.72 },
        { dx: 0, dy: -2.5, rad: r * 0.78 },
      ];
      for (let i = 0; i < offs.length; i += 1) {
        ctx.beginPath();
        ctx.arc(offs[i].dx, offs[i].dy, offs[i].rad, 0, Math.PI * 2);
        ctx.fillStyle = meta.color;
        ctx.fill();
        ctx.lineWidth = 1.7;
        ctx.strokeStyle = INK;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(offs[i].dx - 1.6, offs[i].dy - 1.8, offs[i].rad * 0.28, 0, Math.PI * 2);
        ctx.fillStyle = CREAM;
        ctx.fill();
      }
      // Mint calyx leaf on top
      ctx.beginPath();
      ctx.ellipse(0, -r * 0.85, 5.5, 2.5, -0.2, 0, Math.PI * 2);
      ctx.fillStyle = meta.cap;
      ctx.fill();
      ctx.lineWidth = 1.4;
      ctx.strokeStyle = INK;
      ctx.stroke();
    } else if (k === 'heavy') {
      // Heavy Roasted Chestnut (wide glossy nut + pale base + spiked cap)
      ctx.beginPath();
      ctx.arc(0, 1, r, 0, Math.PI * 2);
      ctx.fillStyle = meta.color;
      ctx.fill();
      ctx.lineWidth = 2.1;
      ctx.strokeStyle = INK;
      ctx.stroke();

      // Cream base patch
      ctx.beginPath();
      ctx.arc(0, 2.5, r * 0.72, 0.25, Math.PI - 0.25);
      ctx.fillStyle = '#E6C39A';
      ctx.fill();

      // Spiky dark cap
      ctx.beginPath();
      ctx.arc(0, -2.5, r * 0.94, Math.PI, 0);
      ctx.closePath();
      ctx.fillStyle = meta.cap;
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.ellipse(-4, -1, 3.2, 1.8, -0.4, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,253,247,0.6)';
      ctx.fill();
    } else {
      // Classic Oak Acorn
      ctx.beginPath();
      ctx.arc(0, 1.2, r, 0, Math.PI * 2);
      ctx.fillStyle = meta.color;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = INK;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(0, -2.5, r * 0.96, Math.PI, 0);
      ctx.closePath();
      ctx.fillStyle = meta.cap;
      ctx.fill();
      ctx.stroke();

      // Little stem
      ctx.beginPath();
      ctx.moveTo(0, -r - 2);
      ctx.lineTo(2, -r - 5);
      ctx.lineWidth = 2.2;
      ctx.lineCap = 'round';
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(-3.2, 2, 2.2, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,253,247,0.65)';
      ctx.fill();
    }

    ctx.restore();
  }

  const runner = createArcadeRunner(
    canvas,
    callbacks,
    {
      gameId: 'acornSling',
      width: W,
      height: H,
      feverRimOpts: { pillX: 224, pillY: 46, pillW: 104 },
      coopBannerOpts: { x: 12, y: 46 },
      buildReward: buildSlingReward,
      onInit(api) {
        loadStage(0);
        backdrop = api.backdrop((bctx, bw, bh) => {
          const sky = bctx.createLinearGradient(0, 0, 0, GROUND_Y);
          sky.addColorStop(0, '#BCE2F8');
          sky.addColorStop(0.62, '#E6F5FD');
          sky.addColorStop(1, '#FFF5DF');
          bctx.fillStyle = sky;
          bctx.fillRect(0, 0, bw, GROUND_Y);

          // Soft picnic hills in background
          bctx.fillStyle = '#C6E4A8';
          bctx.beginPath();
          bctx.moveTo(0, GROUND_Y);
          bctx.quadraticCurveTo(95, GROUND_Y - 46, 195, GROUND_Y - 14);
          bctx.quadraticCurveTo(275, GROUND_Y - 38, bw, GROUND_Y - 12);
          bctx.lineTo(bw, GROUND_Y);
          bctx.closePath();
          bctx.fill();

          // White garden picket fence silhouettes
          bctx.fillStyle = 'rgba(255, 253, 247, 0.72)';
          for (let fx = 12; fx < bw; fx += 26) {
            drawRoundRect(bctx, fx, GROUND_Y - 22, 9, 22, 2.5, 'rgba(255,253,247,0.75)', 'rgba(59,40,32,0.18)', 1);
          }

          // Sunlit meadow grass & gingham picnic blanket edge
          bctx.fillStyle = '#96CD78';
          bctx.fillRect(0, GROUND_Y, bw, bh - GROUND_Y);
          bctx.fillStyle = '#7FB862';
          bctx.fillRect(0, GROUND_Y, bw, 7);

          // Red-rose gingham picnic blanket under fort zone
          drawRoundRect(bctx, 152, GROUND_Y - 2, 178, 8, 3, '#F6A2B2', INK, 1.4);
          bctx.fillStyle = CREAM;
          for (let gx = 160; gx < 322; gx += 18) {
            bctx.fillRect(gx, GROUND_Y - 1, 8, 6);
          }

          bctx.strokeStyle = INK;
          bctx.lineWidth = 2.2;
          bctx.beginPath();
          bctx.moveTo(0, GROUND_Y);
          bctx.lineTo(bw, GROUND_Y);
          bctx.stroke();
        });

        api.emitProgress({
          score: 0,
          combo: 0,
          canCollectEarly: false,
          statusText: 'Stage 1/6 | 4 shots',
          hintText: 'Pull sling back! Tap basket to switch acorns!',
        });
      },
      onDown(x, y, _e, api) {
        if (api.isFinishing() || stageClearWait > 0) return;

        // Mid-air tap splits Split Berry into 3!
        if (projs.length > 0) {
          splitAirborneBerry(api);
          return;
        }

        // Tapping bottom-left Acorn Basket cycles which specialty acorn is loaded!
        if (
          ammoQueue.length > 1 &&
          x >= BASKET_RECT.x &&
          x <= BASKET_RECT.x + BASKET_RECT.w &&
          y >= BASKET_RECT.y &&
          y <= BASKET_RECT.y + BASKET_RECT.h
        ) {
          ammoQueue.push(ammoQueue.shift());
          const loaded = ACORN_INFO[ammoQueue[0]] || ACORN_INFO.classic;
          api.sfx('woodClick');
          api.haptic('tap');
          api.popup(SLING.x + 12, SLING.y - 28, loaded.label, INK, {
            bg: '#FFF6D6',
            fontSize: 10.5,
            life: 0.75,
          });
          return;
        }

        if (ammoQueue.length > 0 && Math.hypot(x - SLING.x, y - SLING.y) <= 70) {
          dragging = true;
          const dx = x - SLING.x;
          const dy = y - SLING.y;
          const d = Math.hypot(dx, dy);
          dragPos =
            d > MAX_PULL
              ? { x: SLING.x + (dx / d) * MAX_PULL, y: SLING.y + (dy / d) * MAX_PULL }
              : { x, y };
          api.haptic('soft');
        }
      },
      onMove(x, y) {
        if (!dragging) return;
        const dx = x - SLING.x;
        const dy = y - SLING.y;
        const d = Math.hypot(dx, dy);
        if (d > MAX_PULL) {
          dragPos = { x: SLING.x + (dx / d) * MAX_PULL, y: SLING.y + (dy / d) * MAX_PULL };
        } else {
          dragPos = { x, y };
        }
      },
      onUp(_x, _y, _e, api) {
        if (!dragging) return;
        dragging = false;
        const vx = (SLING.x - dragPos.x) * LAUNCH_MULT;
        const vy = (SLING.y - dragPos.y) * LAUNCH_MULT;
        dragPos = { x: SLING.x, y: SLING.y };

        if (Math.hypot(vx, vy) >= 88 && ammoQueue.length > 0) {
          const kind = ammoQueue.shift();
          const info = ACORN_INFO[kind] || ACORN_INFO.classic;
          combo = 0;
          projs.push({
            x: SLING.x,
            y: SLING.y,
            vx,
            vy,
            r: info.r,
            kind,
            life: 3.4,
            restT: 0,
            rot: 0,
            didSplit: false,
          });
          api.sfx('boing');
          api.haptic('medium');
        }
      },
      onKeyDown(e, api) {
        if (e.repeat) return;
        if (e.code === 'Space' && projs.length > 0) {
          splitAirborneBerry(api);
        } else if (e.code === 'Tab' || e.code === 'KeyQ') {
          if (projs.length === 0 && ammoQueue.length > 1) {
            e.preventDefault?.();
            ammoQueue.push(ammoQueue.shift());
            api.sfx('woodClick');
          }
        }
      },
      onUpdate(dt, api) {
        animClock += dt;
        if (stageBannerT > 0) stageBannerT = Math.max(0, stageBannerT - dt);

        for (let i = 0; i < blocks.length; i += 1) {
          if (blocks[i].hitCd > 0) blocks[i].hitCd = Math.max(0, blocks[i].hitCd - dt);
        }

        // 2x sub-stepped projectile & fort physics
        const SUB = 2;
        const stepDt = dt / SUB;
        for (let s = 0; s < SUB; s += 1) {
          for (let i = projs.length - 1; i >= 0; i -= 1) {
            const p = projs[i];
            p.vy += GRAVITY * stepDt;
            p.x += p.vx * stepDt;
            p.y += p.vy * stepDt;
            p.rot = (p.rot || 0) + p.vx * 0.025 * stepDt;
            p.life -= stepDt;

            if (p.y + p.r >= GROUND_Y) {
              p.y = GROUND_Y - p.r;
              if (Math.abs(p.vy) > 55) {
                api.sfx('woodClick');
              }
              p.vy = -Math.abs(p.vy) * 0.4;
              p.vx *= 0.78;
            }

            // Block impacts
            for (let j = 0; j < blocks.length; j += 1) {
              const b = blocks[j];
              if (b.hp <= 0 || b.hitCd > 0) continue;
              const nearX = clamp(p.x, b.x, b.x + b.w);
              const nearY = clamp(p.y, b.y, b.y + b.h);
              const dx = p.x - nearX;
              const dy = p.y - nearY;
              if (dx * dx + dy * dy <= p.r * p.r) {
                const isHeavy = p.kind === 'heavy';
                const dmg = isHeavy ? 2 : 1;
                const preHp = b.hp;
                b.hp -= dmg;
                b.hitCd = 0.12;

                const pushDir = p.vx >= 0 ? 1 : -1;
                b.vx += p.vx * (isHeavy ? 0.55 : 0.34);
                const hitRelY = (p.y - (b.y + b.h)) / Math.max(12, b.h);
                b.vAngle += pushDir * Math.abs(hitRelY) * (isHeavy ? 6.5 : 4.6);

                api.sfx('woodClick');
                api.haptic(isHeavy ? 'heavy' : 'pop');
                if (isHeavy) {
                  api.hitstop(26);
                  api.shake(5.2, 0.18);
                }

                if (b.hp <= 0) {
                  destroyBlockEffects(b, api, isHeavy ? 'SMASH!' : 'CRASH!');
                  if (isHeavy && preHp <= 2) {
                    // Heavy chestnut crashes right through light timber/glass!
                    p.vx *= 0.82;
                    p.vy *= 0.88;
                  } else {
                    p.vx *= 0.52;
                    p.vy = -Math.abs(p.vy) * 0.32 - 35;
                  }
                } else {
                  const pts = Math.round(18 * api.feverMult());
                  score += pts;
                  api.popup(b.x + b.w * 0.5, b.y - 4, `+${pts}`, HONEY, { fontSize: 10.5 });
                  if (Math.abs(dx) >= Math.abs(dy)) {
                    p.vx = -p.vx * 0.42;
                  } else {
                    p.vy = -Math.abs(p.vy) * 0.42;
                  }
                }
              }
            }

            // Direct crow hits
            for (let j = 0; j < crows.length; j += 1) {
              const cr = crows[j];
              if (!cr.alive) continue;
              if (Math.hypot(p.x - cr.x, p.y - cr.y) <= p.r + cr.r + 3) {
                bonkCrow(cr, 'POOF!', 80, api);
                if (p.kind !== 'heavy') {
                  p.vx *= 0.68;
                  p.vy = -Math.abs(p.vy) * 0.38 - 30;
                }
              }
            }

            // Clean despawn: left edge, right edge, slow ground roll, or lifetime
            const speed = Math.hypot(p.vx, p.vy);
            if (p.y >= GROUND_Y - p.r - 1.5 && speed < 28) {
              p.restT += stepDt;
            } else {
              p.restT = 0;
            }

            if (p.x < -26 || p.x > W + 30 || p.y > H + 30 || p.life <= 0 || p.restT >= 0.28) {
              projs.splice(i, 1);
            }
          }

          stepFortPhysics(stepDt, api);
        }

        // Check stage clear / out-of-shots after projectiles despawn and blocks settle
        if (stageClearWait > 0) {
          stageClearWait -= dt;
          if (stageClearWait <= 0) {
            stage += 1;
            if (stage >= TOTAL_STAGES) {
              api.finish(buildSlingReward(api));
            } else {
              loadStage(stage);
              api.emitProgress({
                score,
                combo: bestCombo,
                canCollectEarly: score >= THRESHOLDS[0],
                statusText: `Stage ${stage + 1}/${TOTAL_STAGES} | ${ammoQueue.length} shots`,
                hintText: stageTitle,
              });
            }
          }
          return;
        }

        const aliveCrows = crows.reduce((acc, c) => acc + (c.alive ? 1 : 0), 0);

        if (aliveCrows === 0 && projs.length === 0 && stageClearWait < 0 && !api.isFinishing()) {
          stagesCleared = Math.max(stagesCleared, stage + 1);
          const unusedBonus = Math.round(ammoQueue.length * 45 * api.feverMult());
          score += unusedBonus;
          api.sfx('celebrate');
          api.haptic('win');
          api.addFever(28);
          api.burst(235, 220, 20, [BUTTER, ROSE, SAGE, SKY, CREAM], {
            shapes: ['star', 'heart', 'petal'],
            speed: 95,
            size: 3.6,
            life: 0.65,
          });
          api.popup(
            220,
            188,
            unusedBonus > 0 ? `FORT CLEARED! +${unusedBonus}` : 'FORT CLEARED!',
            INK,
            { bg: '#FFE482', fontSize: 12.5, life: 1.05 }
          );

          // Emit progress AFTER shot bonus is added!
          api.emitProgress({
            score,
            combo,
            canCollectEarly: score >= THRESHOLDS[0],
            statusText: `Stage ${stage + 1} Cleared!`,
            hintText: stage + 1 >= TOTAL_STAGES ? 'Picnic saved!' : 'Next fort incoming!',
          });

          if (stage + 1 >= TOTAL_STAGES) {
            api.finishAfter(0.85, () => buildSlingReward(api));
          } else {
            stageClearWait = 0.9;
          }
          return;
        }

        if (
          aliveCrows > 0 &&
          projs.length === 0 &&
          ammoQueue.length === 0 &&
          isFortQuiet() &&
          !api.isFinishing()
        ) {
          api.emitProgress({
            score,
            combo,
            canCollectEarly: score >= THRESHOLDS[0],
            statusText: `Score ${score}`,
            hintText: 'Out of acorns!',
          });
          api.finishAfter(0.6, () => buildSlingReward(api));
        } else if (projs.length === 0 && stageClearWait < 0) {
          api.reportScore(score, combo);
        }
      },
      onDraw(ctx) {
        if (backdrop) backdrop.draw(ctx);

        const loadedKind = ammoQueue.length > 0 ? ammoQueue[0] : null;
        const loadedInfo = loadedKind ? ACORN_INFO[loadedKind] : null;
        const pouchPos = dragging ? dragPos : { x: SLING.x, y: SLING.y };

        // Sling BACK fork tine & back elastic rubber strap (behind acorn!)
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 9.5;
        ctx.beginPath();
        ctx.moveTo(SLING.x + 2, SLING.y + 18);
        ctx.lineTo(SLING.x + 13, SLING.y - 4);
        ctx.stroke();
        ctx.strokeStyle = '#6E442C';
        ctx.lineWidth = 5.5;
        ctx.stroke();

        if (loadedKind && projs.length === 0) {
          ctx.strokeStyle = INK;
          ctx.lineWidth = 5.2;
          ctx.beginPath();
          ctx.moveTo(SLING.x + 12, SLING.y - 3);
          ctx.lineTo(pouchPos.x, pouchPos.y);
          ctx.stroke();
          ctx.strokeStyle = '#C6536A';
          ctx.lineWidth = 2.8;
          ctx.stroke();
        }

        // Dotted parabolic aim trajectory preview
        if (dragging && loadedInfo) {
          const pvx = (SLING.x - dragPos.x) * LAUNCH_MULT;
          const pvy = (SLING.y - dragPos.y) * LAUNCH_MULT;
          if (Math.hypot(pvx, pvy) >= 88) {
            for (let i = 1; i <= 10; i += 1) {
              const t = i * 0.068;
              const px = SLING.x + pvx * t;
              const py = SLING.y + pvy * t + 0.5 * GRAVITY * t * t;
              if (py > GROUND_Y || px > W) break;
              ctx.beginPath();
              ctx.arc(px, py, Math.max(1.8, 3.6 - i * 0.16), 0, Math.PI * 2);
              ctx.fillStyle = CREAM;
              ctx.fill();
              ctx.lineWidth = 1.3;
              ctx.strokeStyle = INK;
              ctx.stroke();
            }
          }
        }

        // Draw Fort Blocks (wood timber, pastel biscuit tins, sugar-glass blocks)
        for (let i = 0; i < blocks.length; i += 1) {
          const b = blocks[i];
          if (b.hp <= 0) continue;
          ctx.save();
          ctx.translate(b.x + b.w * 0.5, b.y + b.h * 0.5);
          ctx.rotate(b.angle);

          const hw = b.w * 0.5;
          const hh = b.h * 0.5;
          let fill = '#E6B982';
          if (b.kind === 'tin') {
            fill = b.hp === 3 ? '#F4A6B4' : b.hp === 2 ? '#E88E9F' : '#D5788A';
          } else if (b.kind === 'glass') {
            fill = 'rgba(205, 240, 255, 0.84)';
          } else if (b.hp === 1) {
            fill = '#D09964';
          }

          drawRoundRect(ctx, -hw, -hh, b.w, b.h, 3.5, fill, INK, 2);

          // Material surface detail & damage crack lines
          if (b.kind === 'tin') {
            drawRoundRect(ctx, -hw + 2.5, -hh + 2.5, Math.max(4, b.w - 5), Math.min(4, b.h * 0.28), 1.5, CREAM, null, 0);
          } else if (b.kind === 'glass') {
            ctx.strokeStyle = CREAM;
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(-hw + 4, -hh + 4);
            ctx.lineTo(-hw + 9, -hh + 9);
            ctx.stroke();
          } else {
            ctx.strokeStyle = 'rgba(110, 68, 44, 0.32)';
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.moveTo(-hw + 4, 0);
            ctx.lineTo(hw - 4, 0);
            ctx.stroke();
          }

          if (b.hp < b.maxHp) {
            ctx.strokeStyle = INK;
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.moveTo(-3, -hh + 2);
            ctx.lineTo(2, -1);
            ctx.lineTo(-2, 4);
            ctx.stroke();
          }
          ctx.restore();
        }

        // Draw Cheeky Bakery Crows (wearing tiny pastry kerchiefs!)
        for (let i = 0; i < crows.length; i += 1) {
          const cr = crows[i];
          if (!cr.alive) continue;
          const bob = Math.sin(cr.phase) * 0.8;
          ctx.save();
          ctx.translate(cr.x, cr.y + bob);

          // Body
          ctx.beginPath();
          ctx.arc(0, 0, cr.r, 0, Math.PI * 2);
          ctx.fillStyle = '#4B4358';
          ctx.fill();
          ctx.lineWidth = 2;
          ctx.strokeStyle = INK;
          ctx.stroke();

          // Little tuft feathers on head
          ctx.beginPath();
          ctx.moveTo(-2, -cr.r);
          ctx.lineTo(-5, -cr.r - 5);
          ctx.moveTo(1, -cr.r);
          ctx.lineTo(3, -cr.r - 5);
          ctx.lineWidth = 2;
          ctx.stroke();

          // Cheeky wing & rosy blush
          ctx.beginPath();
          ctx.ellipse(4, 2, 5, 3.2, 0.3, 0, Math.PI * 2);
          ctx.fillStyle = '#655B75';
          ctx.fill();
          ctx.beginPath();
          ctx.arc(-2, 2.5, 2.3, 0, Math.PI * 2);
          ctx.fillStyle = ROSE;
          ctx.fill();

          // Golden beak facing sling
          ctx.beginPath();
          ctx.moveTo(-cr.r + 1, -1);
          ctx.lineTo(-cr.r - 6.5, 1.5);
          ctx.lineTo(-cr.r + 1, 4);
          ctx.closePath();
          ctx.fillStyle = BUTTER;
          ctx.fill();
          ctx.lineWidth = 1.5;
          ctx.stroke();

          // Expressive eye
          ctx.beginPath();
          ctx.arc(-4.2, -2.5, 3, 0, Math.PI * 2);
          ctx.fillStyle = CREAM;
          ctx.fill();
          ctx.beginPath();
          ctx.arc(-5, -2.5, 1.5, 0, Math.PI * 2);
          ctx.fillStyle = INK;
          ctx.fill();
          ctx.restore();
        }

        // Loaded acorn in sling OR airborne acorns
        if (loadedKind && projs.length === 0) {
          drawAcornSprite(ctx, pouchPos.x, pouchPos.y, loadedInfo.r, loadedKind, 0);
        }
        for (let i = 0; i < projs.length; i += 1) {
          const p = projs[i];
          drawAcornSprite(ctx, p.x, p.y, p.r, p.kind, p.rot || 0);
          if (p.kind === 'split' && !p.didSplit) {
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r + 4 + Math.sin(animClock * 14) * 1.5, 0, Math.PI * 2);
            ctx.strokeStyle = ROSE;
            ctx.lineWidth = 1.5;
            ctx.stroke();
          }
        }

        // Sling FRONT elastic strap, leather pouch, and main Y-fork stem
        if (loadedKind && projs.length === 0) {
          // Leather pouch behind front strap
          drawRoundRect(ctx, pouchPos.x - 6, pouchPos.y - 4, 8, 9, 3, '#7C4830', INK, 1.5);

          ctx.strokeStyle = INK;
          ctx.lineWidth = 5.2;
          ctx.beginPath();
          ctx.moveTo(SLING.x - 12, SLING.y - 1);
          ctx.lineTo(pouchPos.x - 2, pouchPos.y + 1);
          ctx.stroke();
          ctx.strokeStyle = ROSE_DEEP;
          ctx.lineWidth = 2.8;
          ctx.stroke();
        }

        // Main wooden Y-fork base & front tine
        ctx.strokeStyle = INK;
        ctx.lineWidth = 10.5;
        ctx.beginPath();
        ctx.moveTo(SLING.x, GROUND_Y + 2);
        ctx.lineTo(SLING.x, SLING.y + 18);
        ctx.lineTo(SLING.x - 12, SLING.y - 2);
        ctx.stroke();

        ctx.strokeStyle = '#8F5B3C';
        ctx.lineWidth = 6.2;
        ctx.beginPath();
        ctx.moveTo(SLING.x, GROUND_Y + 1);
        ctx.lineTo(SLING.x, SLING.y + 18);
        ctx.lineTo(SLING.x - 12, SLING.y - 2);
        ctx.stroke();

        // Bottom-left Interactive Acorn Basket Queue Pill
        drawComicPanel(ctx, BASKET_RECT.x, BASKET_RECT.y, BASKET_RECT.w, BASKET_RECT.h, 12, CREAM, 2, 2.5, 1.8);
        ctx.font = `800 9.5px ${FONT}`;
        ctx.fillStyle = INK_SOFT;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(ammoQueue.length > 1 ? 'SWAP:' : 'AMMO:', BASKET_RECT.x + 8, BASKET_RECT.y + 18);

        for (let i = 0; i < ammoQueue.length && i < 5; i += 1) {
          const ax = BASKET_RECT.x + 54 + i * 20;
          const ay = BASKET_RECT.y + 17.5;
          if (i === 0) {
            ctx.beginPath();
            ctx.arc(ax, ay, 10.5, 0, Math.PI * 2);
            ctx.fillStyle = '#FFE694';
            ctx.fill();
          }
          drawAcornSprite(ctx, ax, ay, 6.8, ammoQueue[i], 0);
        }

        // Mid-air split prompt pill when Split Berry is flying
        if (projs.some((p) => p.kind === 'split' && !p.didSplit)) {
          drawComicPanel(ctx, 174, 358, 152, 28, 11, '#FFE8EE', 2, 2, 1.8);
          ctx.font = `800 10.5px ${FONT}`;
          ctx.fillStyle = ROSE_DEEP;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('TAP TO SPLIT x3!', 250, 372.5);
        }

        // Stage intro ribbon
        if (stageBannerT > 0) {
          const u = clamp(stageBannerT / 1.15, 0, 1);
          const alpha = u < 0.25 ? u / 0.25 : 1;
          ctx.save();
          ctx.globalAlpha = alpha;
          drawComicPanel(ctx, 66, 78, W - 132, 28, 12, '#FFF3C4', 2, 2.5, 2);
          ctx.font = `800 11.5px ${FONT}`;
          ctx.fillStyle = INK;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(stageTitle, W * 0.5, 92.5);
          ctx.restore();
        }

        drawArcadeHud(
          ctx,
          `Score: ${score}`,
          `Stage ${stage + 1}/${TOTAL_STAGES}`,
          `Shots: ${ammoQueue.length}`,
          null
        );
      },
    },
    coopOption
  );

  return wrapRunnerHandle(runner);
}

/* ============================================================================
   4. YUZU CITRUS SLICE (Swept-Segment Fruit Slice, 3 Hearts & Yuzu Fountain)
   ============================================================================ */
export function startCitrusSliceGame(canvas, callbacks = {}, coopOption = null) {
  const THRESHOLDS = [220, 480, 840];
  const ROUND_DURATION = 45;
  const MAX_LIVES = 3;

  const FRUIT_KINDS = [
    { id: 'yuzu', rind: '#FCD53F', flesh: '#FFF4A3', core: '#F5B82E', pts: 22 },
    { id: 'peach', rind: '#F58CA4', flesh: '#FFE3EA', core: '#D4576E', pts: 20 },
    { id: 'lime', rind: '#78C764', flesh: '#DCF7CB', core: '#5AA648', pts: 20 },
    { id: 'fig', rind: '#9E6BC2', flesh: '#F3B4C6', core: '#C84B6E', pts: 24 },
    { id: 'orange', rind: '#F58842', flesh: '#FFB778', core: '#E05A34', pts: 22 },
  ];

  let backdrop = null;
  let score = 0;
  let timeLeft = ROUND_DURATION;
  let lives = MAX_LIVES;
  let combo = 0;
  let bestCombo = 0;
  let fruitsSlicedTotal = 0;
  let blitzCount = 0;

  let spawnT = 0.25;
  let fountainTimer = 0;
  let fountainSpawnT = 0;
  let wasFever = false;
  let animClock = 0;

  let slicing = false;
  let lastX = 0;
  let lastY = 0;
  let swipeCluster = 0;
  let swipeClusterTierPaid = 0;
  let swipeWindowT = 0;
  let whooshCd = 0;

  const fruits = [];
  const halves = [];
  const stains = [];
  const bladeTrail = [];

  function distToSegment(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const lenSq = dx * dx + dy * dy;
    if (lenSq <= 0.0001) return Math.hypot(px - x1, py - y1);
    const t = clamp(((px - x1) * dx + (py - y1) * dy) / lenSq, 0, 1);
    return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
  }

  function spawnFruitItem(forceGolden = false) {
    const x = 44 + Math.random() * (W - 88);
    // Inward vx bias so tossed fruits arc gracefully across the center of the board!
    const norm = (x - W * 0.5) / (W * 0.5);
    const vx = -norm * (56 + Math.random() * 54) + (Math.random() - 0.5) * 34;
    const vy = -(430 + Math.random() * 88);

    const isHazard = !forceGolden && fountainTimer <= 0 && Math.random() < 0.19;
    const kind = forceGolden
      ? FRUIT_KINDS[0]
      : FRUIT_KINDS[Math.floor(Math.random() * FRUIT_KINDS.length)];

    fruits.push({
      x,
      y: H + 22,
      vx,
      vy,
      r: isHazard ? 16 : 21,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 4.5,
      isHazard,
      hazardKind: Math.random() < 0.5 ? 'shaker' : 'burr',
      isGolden: forceGolden,
      kind,
      sliced: false,
    });
  }

  function spawnWave() {
    const elapsed = ROUND_DURATION - timeLeft;
    const count = 2 + Math.floor(Math.random() * (elapsed > 20 ? 3 : 2));
    for (let i = 0; i < count; i += 1) {
      spawnFruitItem(false);
    }
  }

  function sliceTarget(f, slashAngle, api) {
    f.sliced = true;

    if (f.isHazard) {
      lives = Math.max(0, lives - 1);
      score = Math.max(0, score - 25);
      combo = 0;
      swipeCluster = 0;
      swipeClusterTierPaid = 0;

      api.sfx('missBuzz');
      api.haptic('warn');
      api.hitstop(36);
      api.shake(7, 0.25);
      api.burst(f.x, f.y, 16, ['#EDE6DA', '#C94A4A', '#8A5B3E', CREAM], {
        shapes: ['crumb', 'dot', 'ring'],
        speed: 86,
        size: 3.8,
        life: 0.55,
      });
      api.popup(
        f.x,
        f.y - 12,
        f.hazardKind === 'shaker' ? 'FLOUR POOF! -25' : 'OUCH BURR! -25',
        '#B83A4B',
        { bg: '#FFE5E8', fontSize: 12 }
      );

      api.emitProgress({
        score,
        combo: 0,
        canCollectEarly: score >= THRESHOLDS[0],
        statusText: `Score ${score} | ${lives} hearts`,
        hintText: lives > 0 ? 'Careful! Dodge shakers and spiky burrs!' : 'Out of hearts!',
      });

      if (lives <= 0) {
        api.finishAfter(0.65, () => buildSliceReward(api));
      }
      return;
    }

    // Juicy Fruit Slice!
    fruitsSlicedTotal += 1;
    combo += 1;
    bestCombo = Math.max(bestCombo, combo);
    swipeCluster += 1;
    swipeWindowT = 0.12;

    const basePts = f.isGolden ? 30 : f.kind.pts;
    const pts = Math.round(basePts * api.feverMult());
    score += pts;

    // Gentle fading juice stain on cutting board (capped at 12)
    if (stains.length >= 12) stains.shift();
    stains.push({
      x: f.x,
      y: f.y,
      r: 14 + Math.random() * 8,
      color: f.kind.rind,
      age: 0,
      life: 2.1,
    });

    // Two spinning sliced fruit halves flying apart perpendicular to blade angle!
    const perpX = -Math.sin(slashAngle);
    const perpY = Math.cos(slashAngle);
    for (let side = -1; side <= 1; side += 2) {
      if (halves.length >= 24) halves.shift();
      halves.push({
        x: f.x + perpX * side * 4,
        y: f.y + perpY * side * 4,
        vx: f.vx * 0.55 + perpX * side * 78,
        vy: Math.min(-60, f.vy * 0.45) + perpY * side * 42 - 35,
        r: f.r,
        rot: slashAngle + (side < 0 ? 0 : Math.PI),
        vrot: side * (5.5 + Math.random() * 3),
        kind: f.kind,
        isGolden: f.isGolden,
        age: 0,
        life: 0.85,
      });
    }

    api.sfx('comboStep', Math.min(14, combo));
    api.haptic('pop');
    api.burst(f.x, f.y, 11, [f.kind.rind, f.kind.flesh, f.kind.core, CREAM], {
      shapes: ['slice', 'dot', 'spark'],
      speed: 88,
      size: 3.4,
      life: 0.46,
    });

    // 3+ Multi-Slice Blitz detection!
    if (swipeCluster >= 3 && swipeCluster > swipeClusterTierPaid) {
      const prevPaid = swipeClusterTierPaid === 0 ? 0 : swipeClusterTierPaid === 3 ? 45 : 75;
      const targetBonus = swipeCluster === 3 ? 45 : swipeCluster === 4 ? 75 : 110;
      const deltaBonus = Math.round((targetBonus - prevPaid) * api.feverMult());
      swipeClusterTierPaid = Math.min(5, swipeCluster);
      score += deltaBonus;
      blitzCount += 1;

      const callout =
        swipeCluster === 3
          ? `TRIPLE SLICE! +${deltaBonus}`
          : swipeCluster === 4
            ? `QUAD BLITZ! +${deltaBonus}`
            : `CITRUS FRENZY! +${deltaBonus}`;

      api.sfx('perfectHit');
      api.haptic('merge');
      api.hitstop(30);
      api.shake(5, 0.19);
      api.addFever(22);
      api.popup(f.x, f.y - 22, callout, INK, {
        bg: '#FFE482',
        fontSize: 12.5,
        life: 1.05,
      });
    } else {
      api.popup(f.x, f.y - 10, f.isGolden ? `GOLDEN +${pts}` : `+${pts}`, f.isGolden ? INK : HONEY, {
        bg: f.isGolden ? '#FFF09E' : '#FFF8E3',
        fontSize: 11,
      });
      api.addFever(f.isGolden ? 14 : 9);
    }

    // Trigger Golden Yuzu Fever Fountain upon entering Fever!
    if (!wasFever && api.fever.active) {
      wasFever = true;
      fountainTimer = 2.8;
      fountainSpawnT = 0.05;
      api.popup(W * 0.5, 96, 'YUZU FOUNTAIN!', INK, { bg: '#FFE482', fontSize: 13 });
    }

    api.emitProgress({
      score,
      combo,
      canCollectEarly: score >= THRESHOLDS[0],
      statusText: `Score ${score}`,
      hintText:
        swipeCluster >= 3
          ? `${swipeCluster}x Multi-Slice Blitz!`
          : fountainTimer > 0
            ? 'Golden Yuzu Fever Fountain!'
            : 'Sweep 3 fruits in one arc for Blitz bonus!',
    });
  }

  function sweepSegment(x1, y1, x2, y2, api) {
    if (api.isFinishing()) return;
    const slashAngle = Math.atan2(y2 - y1, x2 - x1);
    for (let i = 0; i < fruits.length; i += 1) {
      const f = fruits[i];
      if (f.sliced) continue;
      // Forgiving +6px radius on juicy fruit, strict +2px radius on hazards!
      const hitLimit = f.r + (f.isHazard ? 2 : 6);
      if (distToSegment(f.x, f.y, x1, y1, x2, y2) <= hitLimit) {
        sliceTarget(f, slashAngle, api);
        if (lives <= 0) break;
      }
    }
  }

  function drawWholeFruit(ctx, f) {
    ctx.save();
    ctx.translate(f.x, f.y);
    ctx.rotate(f.rot);

    // Soft shadow
    ctx.beginPath();
    ctx.arc(1.5, 2.5, f.r, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(59, 40, 32, 0.16)';
    ctx.fill();

    if (f.isHazard) {
      // Unmistakable Red-Ring Warning Pulse
      const pulse = 1 + Math.sin(animClock * 11) * 0.08;
      ctx.beginPath();
      ctx.arc(0, 0, (f.r + 3.5) * pulse, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(201, 74, 74, 0.55)';
      ctx.lineWidth = 2;
      ctx.stroke();

      if (f.hazardKind === 'shaker') {
        // Dusty Flour Shaker Tin (r=16 compact hitbox, danger stripe + X badge)
        drawRoundRect(ctx, -12, -13, 24, 27, 5, '#EAE2D6', INK, 2.2);
        // Perforated metal dome cap
        drawRoundRect(ctx, -10, -17, 20, 6, 3, '#B7C2C9', INK, 1.8);
        // Bold red danger band
        ctx.fillStyle = '#D65252';
        ctx.fillRect(-11, -4, 22, 11);
        // White X warning mark
        ctx.strokeStyle = CREAM;
        ctx.lineWidth = 2.4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-4, -1.5);
        ctx.lineTo(4, 4.5);
        ctx.moveTo(4, -1.5);
        ctx.lineTo(-4, 4.5);
        ctx.stroke();
      } else {
        // Spiky Chestnut Hazard Burr (10 sharp dark spikes + grumpy brow)
        ctx.beginPath();
        const spikes = 12;
        for (let i = 0; i < spikes * 2; i += 1) {
          const a = (Math.PI * i) / spikes;
          const rad = i % 2 === 0 ? f.r + 2.5 : f.r - 4.5;
          const px = Math.cos(a) * rad;
          const py = Math.sin(a) * rad;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fillStyle = '#5E3929';
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = INK;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(0, 0, 8.5, 0, Math.PI * 2);
        ctx.fillStyle = '#C94A4A';
        ctx.fill();
        ctx.strokeStyle = CREAM;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-3.2, -3.2);
        ctx.lineTo(3.2, 3.2);
        ctx.moveTo(3.2, -3.2);
        ctx.lineTo(-3.2, 3.2);
        ctx.stroke();
      }
      ctx.restore();
      return;
    }

    // Bright Juicy Bakery Fruit
    if (f.isGolden) {
      ctx.beginPath();
      ctx.arc(0, 0, f.r + 3.5, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 226, 114, 0.45)';
      ctx.fill();
    }

    ctx.beginPath();
    ctx.arc(0, 0, f.r, 0, Math.PI * 2);
    ctx.fillStyle = f.kind.rind;
    ctx.fill();
    ctx.lineWidth = 2.2;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Inner flesh ring & citrus segments
    ctx.beginPath();
    ctx.arc(0, 0, f.r * 0.76, 0, Math.PI * 2);
    ctx.fillStyle = f.kind.flesh;
    ctx.fill();

    if (f.kind.id === 'yuzu' || f.kind.id === 'lime' || f.kind.id === 'orange') {
      ctx.fillStyle = f.kind.rind;
      for (let s = 0; s < 6; s += 1) {
        const a1 = (Math.PI * 2 * s) / 6 + 0.1;
        const a2 = (Math.PI * 2 * (s + 1)) / 6 - 0.1;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, f.r * 0.64, a1, a2);
        ctx.closePath();
        ctx.fill();
      }
      ctx.beginPath();
      ctx.arc(0, 0, 2.5, 0, Math.PI * 2);
      ctx.fillStyle = CREAM;
      ctx.fill();
    } else {
      // Peach blush cleft or Honey Fig ruby seed heart
      ctx.beginPath();
      ctx.arc(0, 1, f.r * 0.42, 0, Math.PI * 2);
      ctx.fillStyle = f.kind.core;
      ctx.fill();
    }

    // Little green citrus leaf on top
    ctx.beginPath();
    ctx.ellipse(3, -f.r + 1, 6, 3, -0.45, 0, Math.PI * 2);
    ctx.fillStyle = SAGE;
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Glossy cream highlight
    ctx.beginPath();
    ctx.ellipse(-6.5, -7.5, 4.8, 2.4, -0.6, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 253, 247, 0.78)';
    ctx.fill();

    ctx.restore();
  }

  function buildSliceReward(api) {
    return api.buildReward({
      score,
      thresholds: THRESHOLDS,
      materialKey: 'berries',
      bestCombo,
      headline:
        score >= THRESHOLDS[2]
          ? 'Yuzu Blade Virtuoso!'
          : score >= THRESHOLDS[1]
            ? 'Juicy Citrus Chef!'
            : score >= THRESHOLDS[0]
              ? 'Fresh Fruit Prep!'
              : 'Cozy Kitchen Practice!',
      summary: `${fruitsSlicedTotal} fruits sliced | ${blitzCount} multi-slice blitzes | ${lives}/${MAX_LIVES} hearts`,
    });
  }

  const runner = createArcadeRunner(
    canvas,
    callbacks,
    {
      gameId: 'citrusSlice',
      width: W,
      height: H,
      updateWhileFinishing: true,
      feverRimOpts: { pillX: 224, pillY: 54, pillW: 104 },
      coopBannerOpts: { x: 12, y: 54 },
      buildReward: buildSliceReward,
      onInit(api) {
        backdrop = api.backdrop((bctx, bw, bh) => {
          const g = bctx.createLinearGradient(0, 0, 0, bh);
          g.addColorStop(0, '#FFF5DF');
          g.addColorStop(0.55, '#F9E5C8');
          g.addColorStop(1, '#EED0AA');
          bctx.fillStyle = g;
          bctx.fillRect(0, 0, bw, bh);

          // Maple butcher-block horizontal woodgrain lines
          bctx.strokeStyle = 'rgba(138, 92, 54, 0.09)';
          bctx.lineWidth = 1.5;
          for (let py = 74; py < bh; py += 36) {
            bctx.beginPath();
            bctx.moveTo(12, py);
            bctx.lineTo(bw - 12, py);
            bctx.stroke();
          }

          // Inner recessed cutting-board groove
          drawRoundRect(bctx, 12, 74, bw - 24, bh - 86, 16, null, 'rgba(120, 78, 46, 0.22)', 2.5);
          paintHalftoneDots(bctx, 20, 82, bw - 40, bh - 102, 22, 1.2, 'rgba(242, 168, 59, 0.08)');
        });

        api.emitProgress({
          score: 0,
          combo: 0,
          canCollectEarly: false,
          statusText: 'Score 0 | 3 hearts',
          hintText: 'Swipe 3+ citrus at once! Dodge shakers and burrs!',
        });
      },
      onDown(x, y, _e, api) {
        if (api.isFinishing()) return;
        slicing = true;
        lastX = x;
        lastY = y;
        swipeCluster = 0;
        swipeClusterTierPaid = 0;
        swipeWindowT = 0.12;
        bladeTrail.push({ x, y, life: 0.18 });
        sweepSegment(x, y, x + 0.5, y + 0.5, api);
      },
      onMove(x, y, _e, api) {
        if (!slicing || api.isFinishing()) return;
        const d = Math.hypot(x - lastX, y - lastY);
        if (d < 2) return;
        if (d >= 24 && whooshCd <= 0) {
          whooshCd = 0.16;
          api.sfx('paper');
          api.haptic('soft');
        }
        bladeTrail.push({ x, y, life: 0.18 });
        if (bladeTrail.length > 18) bladeTrail.shift();
        sweepSegment(lastX, lastY, x, y, api);
        lastX = x;
        lastY = y;
      },
      onUp() {
        slicing = false;
        swipeCluster = 0;
        swipeClusterTierPaid = 0;
      },
      onUpdate(dt, api) {
        animClock += dt;
        wasFever = Boolean(api.fever.active);
        if (whooshCd > 0) whooshCd = Math.max(0, whooshCd - dt);

        if (swipeWindowT > 0) {
          swipeWindowT -= dt;
          if (swipeWindowT <= 0) {
            swipeCluster = 0;
            swipeClusterTierPaid = 0;
          }
        }

        // Update blade ribbon trail
        for (let i = bladeTrail.length - 1; i >= 0; i -= 1) {
          bladeTrail[i].life -= dt;
          if (bladeTrail[i].life <= 0) {
            bladeTrail.splice(i, 1);
          }
        }

        // Update juice stains
        for (let i = stains.length - 1; i >= 0; i -= 1) {
          stains[i].age += dt;
          if (stains[i].age >= stains[i].life) {
            stains.splice(i, 1);
          }
        }

        // Update spinning sliced halves
        for (let i = halves.length - 1; i >= 0; i -= 1) {
          const h = halves[i];
          h.age += dt;
          h.vy += 520 * dt;
          h.x += h.vx * dt;
          h.y += h.vy * dt;
          h.rot += h.vrot * dt;
          if (h.age >= h.life || h.y > H + 50) {
            halves[i] = halves[halves.length - 1];
            halves.pop();
          }
        }

        // Update active fruits
        for (let i = fruits.length - 1; i >= 0; i -= 1) {
          const f = fruits[i];
          f.vy += 450 * dt;
          f.x += f.vx * dt;
          f.y += f.vy * dt;
          f.rot += f.vrot * dt;
          if (f.x < f.r + 8) {
            f.x = f.r + 8;
            f.vx = Math.abs(f.vx) * 0.75;
          } else if (f.x > W - f.r - 8) {
            f.x = W - f.r - 8;
            f.vx = -Math.abs(f.vx) * 0.75;
          }
          if (f.sliced || f.y > H + 64) {
            fruits[i] = fruits[fruits.length - 1];
            fruits.pop();
          }
        }

        if (api.isFinishing()) return;

        timeLeft = Math.max(0, timeLeft - dt);
        if (timeLeft <= 0) {
          api.sfx('bell');
          api.finishAfter(0.45, () => buildSliceReward(api));
          return;
        }

        // Golden Yuzu Fever Wave Fountain!
        if (fountainTimer > 0) {
          fountainTimer -= dt;
          fountainSpawnT -= dt;
          if (fountainSpawnT <= 0) {
            spawnFruitItem(true);
            fountainSpawnT = 0.24;
          }
        } else {
          spawnT -= dt;
          if (spawnT <= 0) {
            spawnWave();
            const progress = 1 - timeLeft / ROUND_DURATION;
            spawnT = Math.max(0.88, 1.32 - progress * 0.36);
          }
        }
      },
      onDraw(ctx, _dt, api) {
        if (backdrop) backdrop.draw(ctx);

        // Gentle fading juice splash stains on cutting board
        for (let i = 0; i < stains.length; i += 1) {
          const st = stains[i];
          const alpha = (1 - st.age / st.life) * 0.24;
          if (alpha <= 0.01) continue;
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.fillStyle = st.color;
          ctx.beginPath();
          ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
          ctx.arc(st.x + st.r * 0.75, st.y - st.r * 0.4, st.r * 0.38, 0, Math.PI * 2);
          ctx.arc(st.x - st.r * 0.65, st.y + st.r * 0.5, st.r * 0.3, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // Spinning sliced fruit halves
        for (let i = 0; i < halves.length; i += 1) {
          const h = halves[i];
          const alpha = clamp(1 - Math.max(0, (h.age - h.life * 0.55) / (h.life * 0.45)), 0, 1);
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.translate(h.x, h.y);
          ctx.rotate(h.rot);

          ctx.beginPath();
          ctx.arc(0, 0, h.r, 0, Math.PI, false);
          ctx.closePath();
          ctx.fillStyle = h.kind.rind;
          ctx.fill();
          ctx.lineWidth = 2;
          ctx.strokeStyle = INK;
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(0, 1.5, h.r * 0.74, 0.08, Math.PI - 0.08, false);
          ctx.closePath();
          ctx.fillStyle = h.kind.flesh;
          ctx.fill();
          ctx.restore();
        }

        // Whole tossed fruits & hazards
        for (let i = 0; i < fruits.length; i += 1) {
          if (!fruits[i].sliced) drawWholeFruit(ctx, fruits[i]);
        }

        // Tapered Comic Pastel Blade Slash Ribbon (zero shadowBlur!)
        if (bladeTrail.length >= 2) {
          const leftPts = [];
          const rightPts = [];
          const n = bladeTrail.length;
          for (let i = 0; i < n; i += 1) {
            const p = bladeTrail[i];
            const prev = bladeTrail[Math.max(0, i - 1)];
            const next = bladeTrail[Math.min(n - 1, i + 1)];
            let dx = next.x - prev.x;
            let dy = next.y - prev.y;
            const len = Math.hypot(dx, dy) || 1;
            dx /= len;
            dy /= len;
            const nx = -dy;
            const ny = dx;
            const u = (i / Math.max(1, n - 1)) * clamp(p.life / 0.18, 0.2, 1);
            const halfW = 0.8 + u * 5.4;
            leftPts.push({ x: p.x + nx * halfW, y: p.y + ny * halfW });
            rightPts.push({ x: p.x - nx * halfW, y: p.y - ny * halfW });
          }

          ctx.save();
          ctx.beginPath();
          ctx.moveTo(leftPts[0].x, leftPts[0].y);
          for (let i = 1; i < n; i += 1) ctx.lineTo(leftPts[i].x, leftPts[i].y);
          for (let i = n - 1; i >= 0; i -= 1) ctx.lineTo(rightPts[i].x, rightPts[i].y);
          ctx.closePath();

          ctx.fillStyle = api.fever.active ? '#FFE270' : '#FFFDF7';
          ctx.fill();
          ctx.lineWidth = 1.8;
          ctx.strokeStyle = api.fever.active ? HONEY : ROSE_DEEP;
          ctx.stroke();
          ctx.restore();
        }

        // HUD with 3-Heart Life System in center slot
        drawArcadeHud(
          ctx,
          `Score: ${score}`,
          ' ',
          `${Math.max(0, Math.ceil(timeLeft))}s`,
          timeLeft / ROUND_DURATION
        );

        for (let i = 0; i < MAX_LIVES; i += 1) {
          const hx = W * 0.5 + (i - 1) * 22;
          const alive = i < lives;
          drawHeartBadge(ctx, hx, 25.5, 8.2, alive ? ROSE_DEEP : '#E3D4C0', INK, 1.7);
          if (alive) {
            ctx.beginPath();
            ctx.arc(hx - 2.6, 22.8, 1.6, 0, Math.PI * 2);
            ctx.fillStyle = CREAM;
            ctx.fill();
          }
        }
      },
    },
    coopOption
  );

  return wrapRunnerHandle(runner);
}

/* ============================================================================
   5. CLOUD CUSHION HOP (4 Cloud Types, Honey Stars, 3 Sky Zones & Floppy Bunny)
   ============================================================================ */
export function startCloudHopGame(canvas, callbacks = {}, coopOption = null) {
  const THRESHOLDS = [260, 580, 980];
  const GRAVITY = 680;
  const BOUNCE_VY = -420;
  const CROISSANT_VY = -665;

  let skyMeadowBg = null;
  let skySunsetBg = null;
  let skyStarlightBg = null;

  let bx = W * 0.5;
  let by = 334;
  let vx = 0;
  let vy = BOUNCE_VY;
  let camY = 0;
  let maxClimbPx = 0;
  let bonusPoints = 0;
  let score = 0;
  let combo = 0;
  let bestCombo = 0;
  let starsCollected = 0;
  let croissantsSprung = 0;

  let highestPlatY = 356;
  let prevTopKind = 'quilted';
  let squash = 0; // >0 wide landing squash, <0 tall spring stretch
  let earAngle = 0;
  let springTrailTimer = 0;
  let fallingOut = false;
  let lastPointerX = W * 0.5;
  let animClock = 0;

  const plats = [];
  const stars = [];
  const rainbowTrail = [];

  function chooseCloudKind(altitude) {
    const r = Math.random();
    const moveChance = Math.min(0.32, 0.14 + altitude * 0.00018);
    const puffChance = Math.min(0.24, 0.1 + altitude * 0.00014);
    if (r < 0.18) return 'croissant';
    if (r < 0.18 + moveChance) return 'moving';
    if (r < 0.18 + moveChance + puffChance && prevTopKind !== 'puff') return 'puff';
    return 'quilted';
  }

  function configurePlatform(p, y, kind, isStarter = false) {
    p.y = y;
    p.kind = kind;
    p.w = isStarter ? 96 : kind === 'croissant' ? 72 : 68;
    p.x = isStarter ? (W - p.w) * 0.5 : 18 + Math.random() * (W - p.w - 36);
    p.vx = kind === 'moving' ? (Math.random() < 0.5 ? -1 : 1) * (62 + Math.random() * 34) : 0;
    p.poofing = false;
    p.poofT = 0;
    p.squash = 0;
    prevTopKind = kind;
  }

  function maybeSpawnStarAbove(p, forceChance = 0.44) {
    if (Math.random() > forceChance) return;
    if (stars.length >= 14) stars.shift();
    stars.push({
      x: clamp(p.x + p.w * 0.5 + (Math.random() - 0.5) * 34, 26, W - 26),
      y: p.y - 28,
      phase: Math.random() * Math.PI * 2,
    });
  }

  function initClouds() {
    plats.length = 0;
    stars.length = 0;
    let curY = 356;
    for (let i = 0; i < 10; i += 1) {
      const p = {};
      if (i === 0) {
        configurePlatform(p, curY, 'quilted', true);
      } else {
        const gap = 48 + (i % 3) * 6;
        curY -= gap;
        const kind = i === 3 ? 'croissant' : i === 5 ? 'moving' : 'quilted';
        configurePlatform(p, curY, kind, false);
        if (i === 1) {
          // Place platform 1 visibly off-center so climbing begins on active steering
          p.x = 46;
        }
        maybeSpawnStarAbove(p, 0.5);
      }
      plats.push(p);
    }
    highestPlatY = curY;
  }

  function recyclePlatformAboveTop(p, feverActive) {
    const altitude = maxClimbPx;
    // Safe reachable gap strictly anchored to highestPlatY (44..66px, <=56px after puff cloud!)
    const maxGap = prevTopKind === 'puff' ? 55 : 66;
    const gap = clamp(46 + Math.random() * 18 + Math.min(4, altitude * 0.002), 45, maxGap);
    highestPlatY -= gap;
    const kind = chooseCloudKind(altitude);
    configurePlatform(p, highestPlatY, kind, false);
    maybeSpawnStarAbove(p, feverActive ? 0.72 : 0.45);
  }

  function recomputeScore() {
    score = Math.round(maxClimbPx * 0.72) + bonusPoints;
  }

  function currentZoneLabel() {
    if (score >= 760) return 'Starlight Sky';
    if (score >= 340) return 'Peach Sunset';
    return 'Sunlit Meadow';
  }

  function buildHopReward(api) {
    recomputeScore();
    return api.buildReward({
      score,
      thresholds: THRESHOLDS,
      materialKey: 'yarn',
      bestCombo,
      headline:
        score >= THRESHOLDS[2]
          ? 'Starlight Bunny Hopper!'
          : score >= THRESHOLDS[1]
            ? 'Sunset Croissant Climber!'
            : score >= THRESHOLDS[0]
              ? 'Fluffy Cloud Jumper!'
              : 'Cozy Cushion Practice!',
      summary: `${currentZoneLabel()} | ${starsCollected} honey stars | ${croissantsSprung} croissant springs`,
    });
  }

  function drawCloudPlatform(ctx, p, sy) {
    if (p.poofing && p.poofT >= 1) return;
    ctx.save();
    const cx = p.x + p.w * 0.5;
    const cy = sy + 9;
    ctx.translate(cx, cy);

    if (p.poofing) {
      const u = clamp(p.poofT, 0, 1);
      ctx.globalAlpha = 1 - u;
      ctx.scale(1 + u * 0.35, Math.max(0.2, 1 - u * 0.7));
    } else if (p.squash > 0) {
      ctx.scale(1 + p.squash * 0.18, 1 - p.squash * 0.24);
    }

    const hw = p.w * 0.5;
    const fill =
      p.kind === 'moving'
        ? '#B7E1FA'
        : p.kind === 'puff'
          ? '#F9D6EB'
          : p.kind === 'croissant'
            ? '#FFF4C8'
            : CREAM;

    // Solid offset ink shadow
    roundedPath(ctx, -hw + 2, -6, p.w, 16, 8);
    ctx.fillStyle = 'rgba(59, 40, 32, 0.22)';
    ctx.fill();

    // Fluffy cloud puffs silhouette
    ctx.fillStyle = fill;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    if (p.kind === 'puff') {
      ctx.setLineDash([4, 3]);
    }

    ctx.beginPath();
    ctx.arc(-hw + 13, 0, 10.5, Math.PI * 0.55, Math.PI * 1.82);
    ctx.arc(-hw * 0.28, -4, 12.5, Math.PI * 1.05, Math.PI * 1.98);
    ctx.arc(hw * 0.32, -3.5, 12, Math.PI * 1.08, Math.PI * 2.02);
    ctx.arc(hw - 13, 0, 10.5, Math.PI * 1.25, Math.PI * 0.45);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.setLineDash([]);

    // Quilted pillow stitch dimples or moving breeze wings
    if (p.kind === 'quilted') {
      ctx.fillStyle = ROSE;
      ctx.beginPath();
      ctx.arc(-11, 0, 1.8, 0, Math.PI * 2);
      ctx.arc(11, 0, 1.8, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.kind === 'moving') {
      const dir = p.vx >= 0 ? 1 : -1;
      ctx.strokeStyle = '#4B8DB8';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-dir * 10, 0);
      ctx.lineTo(dir * 10, 0);
      ctx.lineTo(dir * 5, -3.5);
      ctx.stroke();
    } else if (p.kind === 'croissant') {
      // Golden Flaky Butter Croissant Spring perched on cloud!
      ctx.save();
      ctx.translate(0, -10);
      // Crescent body
      ctx.beginPath();
      ctx.arc(0, 5, 14, Math.PI * 1.08, Math.PI * 1.92);
      ctx.quadraticCurveTo(15, 7, 10, 10);
      ctx.arc(0, 7, 7, Math.PI * 1.9, Math.PI * 1.1, true);
      ctx.quadraticCurveTo(-15, 7, -13, 2);
      ctx.closePath();
      ctx.fillStyle = '#F4AE3F';
      ctx.fill();
      ctx.lineWidth = 1.8;
      ctx.strokeStyle = INK;
      ctx.stroke();

      // Golden glaze center band
      drawRoundRect(ctx, -6, -9.5, 12, 8.5, 4, '#FFD563', INK, 1.6);
      ctx.beginPath();
      ctx.ellipse(0, -6.5, 3.5, 1.5, 0, 0, Math.PI * 2);
      ctx.fillStyle = CREAM;
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();
  }

  function drawBunnyAt(ctx, x, y, scaleX, scaleY, excited) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scaleX, scaleY);

    // Floppy velocity-reactive ears (isolated inner transforms)
    for (let side = -1; side <= 1; side += 2) {
      ctx.save();
      ctx.translate(side * 6.5, -11);
      ctx.rotate(side * (0.16 + earAngle));
      ctx.beginPath();
      ctx.ellipse(0, -9, 4.8, 11.5, 0, 0, Math.PI * 2);
      ctx.fillStyle = CREAM;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = INK;
      ctx.stroke();

      ctx.beginPath();
      ctx.ellipse(0, -8.5, 2.4, 7.2, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#FAD0DC';
      ctx.fill();
      ctx.restore();
    }

    // Little tucked paws
    ctx.fillStyle = CREAM;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(-7, 12.5, 4.5, 3.2, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(7, 12.5, 4.5, 3.2, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Plump mochi bunny body/head
    ctx.beginPath();
    ctx.arc(0, 0, 14.5, 0, Math.PI * 2);
    ctx.fillStyle = CREAM;
    ctx.fill();
    ctx.lineWidth = 2.2;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Rosy cheeks
    ctx.fillStyle = ROSE;
    ctx.beginPath();
    ctx.arc(-7.5, 2.5, 3, 0, Math.PI * 2);
    ctx.arc(7.5, 2.5, 3, 0, Math.PI * 2);
    ctx.fill();

    // Happy expression (^ ^ during high spring/Fever, sparkly eyes otherwise)
    ctx.strokeStyle = INK;
    ctx.fillStyle = INK;
    ctx.lineWidth = 1.9;
    ctx.lineCap = 'round';
    if (excited) {
      ctx.beginPath();
      ctx.arc(-5, -1, 2.8, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(5, -1, 2.8, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(-5, -1.5, 2.1, 0, Math.PI * 2);
      ctx.arc(5, -1.5, 2.1, 0, Math.PI * 2);
      ctx.fill();
    }

    // Tiny w-mouth
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-2.5, 3);
    ctx.quadraticCurveTo(-1.2, 4.8, 0, 3.2);
    ctx.quadraticCurveTo(1.2, 4.8, 2.5, 3);
    ctx.stroke();

    ctx.restore();
  }

  const runner = createArcadeRunner(
    canvas,
    callbacks,
    {
      gameId: 'cloudHop',
      width: W,
      height: H,
      updateWhileFinishing: true,
      feverRimOpts: { pillX: 224, pillY: 46, pillW: 104 },
      coopBannerOpts: { x: 12, y: 46 },
      buildReward: buildHopReward,
      onInit(api) {
        initClouds();

        // 3 Offscreen Cached Altitude Sky Zones (ZERO per-frame gradient allocations!)
        skyMeadowBg = api.backdrop((bctx, bw, bh) => {
          const g = bctx.createLinearGradient(0, 0, 0, bh);
          g.addColorStop(0, '#BDE2FA');
          g.addColorStop(0.6, '#E8F6FE');
          g.addColorStop(1, '#FFF6E3');
          bctx.fillStyle = g;
          bctx.fillRect(0, 0, bw, bh);
          paintHalftoneDots(bctx, 12, 12, bw - 24, bh - 24, 24, 1.3, 'rgba(124, 194, 232, 0.14)');
        });

        skySunsetBg = api.backdrop((bctx, bw, bh) => {
          const g = bctx.createLinearGradient(0, 0, 0, bh);
          g.addColorStop(0, '#E89AB8');
          g.addColorStop(0.48, '#F9BE9B');
          g.addColorStop(1, '#FFF0C9');
          bctx.fillStyle = g;
          bctx.fillRect(0, 0, bw, bh);
          bctx.beginPath();
          bctx.arc(266, 128, 36, 0, Math.PI * 2);
          bctx.fillStyle = 'rgba(255, 243, 186, 0.48)';
          bctx.fill();
        });

        skyStarlightBg = api.backdrop((bctx, bw, bh) => {
          const g = bctx.createLinearGradient(0, 0, 0, bh);
          g.addColorStop(0, '#4E467A');
          g.addColorStop(0.55, '#7A6BA8');
          g.addColorStop(1, '#C5A8DC');
          bctx.fillStyle = g;
          bctx.fillRect(0, 0, bw, bh);

          // Crescent moon & hand-inked starlight dots
          bctx.beginPath();
          bctx.arc(272, 108, 22, 0, Math.PI * 2);
          bctx.fillStyle = '#FFF4BE';
          bctx.fill();
          bctx.beginPath();
          bctx.arc(280, 102, 18, 0, Math.PI * 2);
          bctx.fillStyle = '#5C528B';
          bctx.fill();

          bctx.fillStyle = '#FFF8D6';
          for (let i = 0; i < 22; i += 1) {
            const sx = (i * 67 + 29) % (bw - 20) + 10;
            const sy = (i * 53 + 41) % (bh - 60) + 30;
            bctx.beginPath();
            bctx.arc(sx, sy, i % 3 === 0 ? 2.1 : 1.3, 0, Math.PI * 2);
            bctx.fill();
          }
        });

        api.emitProgress({
          score: 0,
          combo: 0,
          canCollectEarly: false,
          statusText: 'Score 0 | Sunlit Meadow',
          hintText: 'Slide or A/D to hop clouds & croissant springs!',
        });
      },
      onDown(x) {
        lastPointerX = x;
        // Gentle tap-nudge toward tapped side if player taps instead of dragging
        let diff = x - bx;
        if (diff > W * 0.5) diff -= W;
        else if (diff < -W * 0.5) diff += W;
        if (Math.abs(diff) > 18) {
          vx = clamp(diff * 2.4, -220, 220);
        }
      },
      onMove(x, _y, _e, api) {
        if (!api.pointer.down || fallingOut) return;
        // Relative delta drag: never fights screen edge-wrapping!
        const dx = x - lastPointerX;
        lastPointerX = x;
        if (Math.abs(dx) < 120) {
          bx += dx * 1.15;
          vx = clamp(dx * 16, -240, 240);
        }
      },
      onUpdate(dt, api) {
        animClock += dt;

        // Decay squash & animate velocity-reactive floppy ears
        squash *= Math.pow(0.015, dt);
        const targetEar = clamp(-vy / 720, -0.42, 0.52);
        earAngle = lerp(earAngle, targetEar, Math.min(1, dt * 12));

        // Keyboard steering + smooth velocity damping
        const leftHeld = api.keys.has('ArrowLeft') || api.keys.has('KeyA');
        const rightHeld = api.keys.has('ArrowRight') || api.keys.has('KeyD');
        if (leftHeld && !rightHeld) {
          vx = lerp(vx, -255, Math.min(1, dt * 14));
        } else if (rightHeld && !leftHeld) {
          vx = lerp(vx, 255, Math.min(1, dt * 14));
        } else if (!api.pointer.down) {
          vx *= Math.pow(0.04, dt);
        }

        bx += vx * dt;
        // Seamless screen edge-wrap
        if (bx < 0) bx += W;
        else if (bx > W) bx -= W;

        // Update moving & poofing clouds
        for (let i = 0; i < plats.length; i += 1) {
          const p = plats[i];
          if (p.squash > 0) p.squash = Math.max(0, p.squash - dt * 3.5);
          if (p.poofing) {
            p.poofT = Math.min(1, p.poofT + dt * 3.4);
            continue;
          }
          if (p.kind === 'moving') {
            p.x += p.vx * dt;
            if (p.x < 14) {
              p.x = 14;
              p.vx = Math.abs(p.vx);
            } else if (p.x + p.w > W - 14) {
              p.x = W - 14 - p.w;
              p.vx = -Math.abs(p.vx);
            }
          }
        }

        // Rainbow trail during Croissant Spring super-launch
        if (springTrailTimer > 0) {
          springTrailTimer = Math.max(0, springTrailTimer - dt);
          rainbowTrail.unshift({ x: bx, y: by + 8, life: 0.34 });
          if (rainbowTrail.length > 18) rainbowTrail.pop();
        }
        for (let i = rainbowTrail.length - 1; i >= 0; i -= 1) {
          rainbowTrail[i].life -= dt;
          if (rainbowTrail[i].life <= 0) rainbowTrail.pop();
        }

        // Bunny vertical physics
        vy += GRAVITY * dt;
        const prevY = by;
        by += vy * dt;

        if (fallingOut) return;

        // Downward cloud bounce detection (including wrapped edge tolerance)
        if (vy > 0) {
          const prevFeet = prevY + 14;
          const curFeet = by + 14;
          for (let i = 0; i < plats.length; i += 1) {
            const p = plats[i];
            if (p.poofing) continue;
            const hitX =
              (bx >= p.x - 11 && bx <= p.x + p.w + 11) ||
              (bx + W >= p.x - 11 && bx + W <= p.x + p.w + 11) ||
              (bx - W >= p.x - 11 && bx - W <= p.x + p.w + 11);

            if (hitX && prevFeet <= p.y + 11 && curFeet >= p.y - 2) {
              by = p.y - 14;
              p.squash = 1;

              if (p.kind === 'croissant') {
                vy = CROISSANT_VY;
                squash = -0.28;
                springTrailTimer = 0.85;
                croissantsSprung += 1;
                combo += 1;
                bestCombo = Math.max(bestCombo, combo);
                const pts = Math.round(45 * api.feverMult());
                bonusPoints += pts;
                recomputeScore();

                api.sfx('perfectHit');
                api.sfx('boing');
                api.haptic('merge');
                api.hitstop(22);
                api.shake(3.5, 0.16);
                api.addFever(26);
                api.burst(bx, p.y - camY, 16, [BUTTER, HONEY, ROSE, SKY, CREAM], {
                  shapes: ['star', 'spark', 'petal'],
                  speed: 92,
                  size: 3.5,
                  life: 0.52,
                });
                api.popup(bx, p.y - camY - 18, `CROISSANT! +${pts}`, INK, {
                  bg: '#FFE482',
                  fontSize: 12,
                });
              } else {
                vy = p.kind === 'moving' ? BOUNCE_VY - 12 : BOUNCE_VY;
                squash = 0.26;
                api.haptic('tap');

                if (p.kind === 'puff') {
                  p.poofing = true;
                  p.poofT = 0.01;
                  api.sfx('pop');
                  api.burst(p.x + p.w * 0.5, p.y - camY + 6, 10, ['#FAD8EC', CREAM, LAVENDER], {
                    shapes: ['dot', 'petal'],
                    speed: 58,
                    gravity: -25,
                    size: 4.2,
                    life: 0.48,
                  });
                } else {
                  api.sfx('boing');
                  api.burst(bx, p.y - camY + 2, 5, [CREAM, SKY_PALE], {
                    shapes: ['dot'],
                    speed: 44,
                    gravity: 20,
                    size: 2.8,
                    life: 0.32,
                  });
                }

                // Climbing onto a higher cloud builds bounce streak!
                if (p.y < camY + 210 && maxClimbPx > 10) {
                  combo += 1;
                  bestCombo = Math.max(bestCombo, combo);
                  api.addFever(7);
                }
              }
              break;
            }
          }
        }

        // Collectible Honey Stars
        for (let i = stars.length - 1; i >= 0; i -= 1) {
          const s = stars[i];
          s.phase += dt * 4.2;
          const bobY = s.y + Math.sin(s.phase) * 4;
          const dx = Math.min(Math.abs(s.x - bx), Math.abs(s.x + W - bx), Math.abs(s.x - W - bx));
          if (Math.hypot(dx, bobY - by) <= 24) {
            starsCollected += 1;
            combo += 1;
            bestCombo = Math.max(bestCombo, combo);
            const pts = Math.round((25 + Math.min(20, combo * 2)) * api.feverMult());
            bonusPoints += pts;
            recomputeScore();

            api.sfx('comboStep', Math.min(14, combo));
            api.haptic('pop');
            api.addFever(16);
            api.burst(s.x, bobY - camY, 11, [BUTTER, HONEY, CREAM], {
              shapes: ['star', 'spark'],
              speed: 74,
              size: 3.3,
              life: 0.45,
            });
            api.popup(s.x, bobY - camY - 14, `STAR +${pts}`, INK, {
              bg: '#FFF1A8',
              fontSize: 11.5,
            });
            stars.splice(i, 1);
            continue;
          }
          if (s.y - camY > H + 34) {
            stars.splice(i, 1);
          }
        }

        // Upward camera follow & altitude scoring
        if (by < camY + 182) {
          camY = by - 182;
          maxClimbPx = Math.max(maxClimbPx, -camY);
          recomputeScore();
          api.emitProgress({
            score,
            combo,
            canCollectEarly: score >= THRESHOLDS[0],
            statusText: `Score ${score} | ${currentZoneLabel()}`,
            hintText:
              springTrailTimer > 0
                ? 'Croissant Spring boost!'
                : 'Grab honey stars & croissant springs!',
          });
        } else {
          recomputeScore();
          api.reportScore(score, combo);
        }

        // Strictly highestPlatY-anchored platform recycler (NEVER stacks platforms!)
        // Sort offscreen platforms so recycling processes lowest first cleanly
        for (let i = 0; i < plats.length; i += 1) {
          if (plats[i].y - camY > H + 26) {
            recyclePlatformAboveTop(plats[i], Boolean(api.fever.active));
          }
        }

        // Fall below camera view -> cozy finish delay
        if (by - camY > H + 32) {
          fallingOut = true;
          api.sfx('softBonk');
          api.haptic('warn');
          api.popup(clamp(bx, 60, W - 60), H - 46, 'COZY LANDING!', INK, {
            bg: '#FFE8EE',
            fontSize: 12,
          });
          api.finishAfter(0.5, () => buildHopReward(api));
        }
      },
      onDraw(ctx, _dt, api) {
        // Smooth altitude sky-zone crossfade using cached offscreen backdrops (zero per-frame gradients!)
        if (skyMeadowBg) skyMeadowBg.draw(ctx);
        const sunsetAlpha = clamp((score - 260) / 220, 0, 1);
        if (sunsetAlpha > 0.01 && skySunsetBg) {
          ctx.save();
          ctx.globalAlpha = sunsetAlpha;
          skySunsetBg.draw(ctx);
          ctx.restore();
        }
        const starAlpha = clamp((score - 680) / 240, 0, 1);
        if (starAlpha > 0.01 && skyStarlightBg) {
          ctx.save();
          ctx.globalAlpha = starAlpha;
          skyStarlightBg.draw(ctx);
          ctx.restore();
        }

        // Distant parallax puff silhouettes
        const paraY = (-camY * 0.22) % 240;
        ctx.fillStyle = starAlpha > 0.6 ? 'rgba(255, 253, 247, 0.14)' : 'rgba(255, 253, 247, 0.45)';
        for (let i = -1; i < 3; i += 1) {
          const py = i * 160 + paraY + 110;
          const px = (i * 137 + 90) % (W - 60) + 30;
          ctx.beginPath();
          ctx.arc(px, py, 20, 0, Math.PI * 2);
          ctx.arc(px + 20, py + 3, 15, 0, Math.PI * 2);
          ctx.fill();
        }

        // Cloud platforms
        for (let i = 0; i < plats.length; i += 1) {
          const p = plats[i];
          const sy = p.y - camY;
          if (sy > -36 && sy < H + 30) {
            drawCloudPlatform(ctx, p, sy);
          }
        }

        // Collectible Honey Stars
        for (let i = 0; i < stars.length; i += 1) {
          const s = stars[i];
          const sy = s.y - camY + Math.sin(s.phase) * 4;
          if (sy < -20 || sy > H + 20) continue;
          drawStarBadge(ctx, s.x + 1.5, sy + 2, 10, 4.8, INK, null, 0);
          drawStarBadge(ctx, s.x, sy, 10, 4.8, BUTTER, INK, 1.7);
          ctx.beginPath();
          ctx.arc(s.x - 2, sy - 2, 2, 0, Math.PI * 2);
          ctx.fillStyle = CREAM;
          ctx.fill();
        }

        // Pastel Rainbow Croissant-Spring Trail
        if (rainbowTrail.length >= 2) {
          const bands = ['#FF9AA8', '#FFD966', '#97DC86', '#85CCF2', '#C3A2EC'];
          for (let b = 0; b < bands.length; b += 1) {
            const offset = (b - 2) * 3.6;
            ctx.beginPath();
            for (let i = 0; i < rainbowTrail.length; i += 1) {
              const pt = rainbowTrail[i];
              const rx = pt.x + offset;
              const ry = pt.y - camY;
              if (i === 0) ctx.moveTo(rx, ry);
              else ctx.lineTo(rx, ry);
            }
            ctx.strokeStyle = bands[b];
            ctx.lineWidth = 3.6;
            ctx.lineCap = 'round';
            ctx.stroke();
          }
        }

        // Squash-and-stretch floppy-ear bunny (+ seamless edge-wrap twin!)
        const sy = by - camY;
        const sxScale = squash >= 0 ? 1 + squash : 1 + squash * 0.45;
        const syScale = squash >= 0 ? 1 - squash * 0.72 : 1 - squash * 0.65;
        const excited = springTrailTimer > 0 || Boolean(api.fever.active) || vy < -460;

        drawBunnyAt(ctx, bx, sy, sxScale, syScale, excited);
        if (bx < 18) {
          drawBunnyAt(ctx, bx + W, sy, sxScale, syScale, excited);
        } else if (bx > W - 18) {
          drawBunnyAt(ctx, bx - W, sy, sxScale, syScale, excited);
        }

        drawArcadeHud(
          ctx,
          `Score: ${score}`,
          `Stars: ${starsCollected}`,
          currentZoneLabel(),
          null
        );
      },
    },
    coopOption
  );

  return wrapRunnerHandle(runner);
}

export {
  createArcadeRunner,
  startMouseBoopGame,
  startMemoryPairGame,
  startCreekHopGame,
  startPegDropGame,
  startTeacupChimeGame,
} from './minigames-arcade-b.js';
