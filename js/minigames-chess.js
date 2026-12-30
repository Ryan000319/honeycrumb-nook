// ==========================================================================
// Second Home: Park-Classic Cozy Chess (#23)
// Full legal chess rules + Official Staunton cburnett SVG pieces +
// Discord "Chess in the Park"-style tactile animations:
//   - Pickup lift, spring scale, elevated drop shadow & damped wobble/shake
//   - Real drag-and-drop AND tap-to-move with velocity-driven tilt
//   - Illegal drop horizontal error shake & snap-back
//   - Smooth arc slide + playful Knight hop + dual castling slide
//   - Landing squash-and-stretch thud + dust puffs
//   - Capture sparkle burst + micro board shake + flying piece fade
//   - Check crimson halo + pulsing King shiver
//   - Material advantage & captured piece tray
//   - 3 Modes: Co-Op Team vs Master Miso, Friendly Duo 1v1, Solo vs AI
// Zero em-dashes, zero en-dashes, zero raw Unicode emojis.
// ==========================================================================

const INK = '#3B2820';
const PARK_LIGHT = '#F4EED9';
const PARK_DARK = '#7CA668';
const PARK_SEL = '#F6EA8C';
const PARK_LAST_LIGHT = '#EAE29B';
const PARK_LAST_DARK = '#A5C26E';
const PARK_CHECK = '#F27E8E';
const W = 340;
const H = 416;
const SQ = 38;
const BX = 18;
const BY = 62;
const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];

const PIECE_VALUES = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 20000 };
const MAT_POINTS = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
const PIECE_NAMES = { p: 'Pawn', n: 'Knight', b: 'Bishop', r: 'Rook', q: 'Queen', k: 'King' };
const PIECE_CODES = ['wK', 'wQ', 'wR', 'wB', 'wN', 'wP', 'bK', 'bQ', 'bR', 'bB', 'bN', 'bP'];

const PST_PAWN = [
  0, 0, 0, 0, 0, 0, 0, 0,
  50, 50, 50, 50, 50, 50, 50, 50,
  10, 10, 20, 30, 30, 20, 10, 10,
  5, 5, 10, 25, 25, 10, 5, 5,
  0, 0, 0, 20, 20, 0, 0, 0,
  5, -5, -10, 0, 0, -10, -5, 5,
  5, 10, 10, -20, -20, 10, 10, 5,
  0, 0, 0, 0, 0, 0, 0, 0,
];
const PST_KNIGHT = [
  -50, -40, -30, -30, -30, -30, -40, -50,
  -40, -20, 0, 0, 0, 0, -20, -40,
  -30, 0, 10, 15, 15, 10, 0, -30,
  -30, 5, 15, 20, 20, 15, 5, -30,
  -30, 0, 15, 20, 20, 15, 0, -30,
  -30, 5, 10, 15, 15, 10, 5, -30,
  -40, -20, 0, 5, 5, 0, -20, -40,
  -50, -40, -30, -30, -30, -30, -40, -50,
];
const PST_CENTER = [
  -20, -10, -10, -10, -10, -10, -10, -20,
  -10, 0, 0, 0, 0, 0, 0, -10,
  -10, 0, 10, 10, 10, 10, 0, -10,
  -10, 0, 10, 15, 15, 10, 0, -10,
  -10, 0, 10, 15, 15, 10, 0, -10,
  -10, 0, 10, 10, 10, 10, 0, -10,
  -10, 0, 0, 0, 0, 0, 0, -10,
  -20, -10, -10, -10, -10, -10, -10, -20,
];

function getDpr() {
  const p = typeof window !== 'undefined' ? window.__shPower : null;
  if (p && typeof p.getCanvasDpr === 'function') return Math.min(2, p.getCanvasDpr());
  return Math.min(2, (typeof window !== 'undefined' && window.devicePixelRatio) || 1);
}

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function easeOutCubic(t) {
  const u = 1 - clamp(t, 0, 1);
  return 1 - u * u * u;
}

export function createInitialBoard() {
  const back = ['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r'];
  const cells = new Array(64).fill(null);
  for (let c = 0; c < 8; c += 1) {
    cells[c] = { type: back[c], color: 'b' };
    cells[8 + c] = { type: 'p', color: 'b' };
    cells[48 + c] = { type: 'p', color: 'w' };
    cells[56 + c] = { type: back[c], color: 'w' };
  }
  return {
    cells,
    turn: 'w',
    castling: { wK: true, wQ: true, bK: true, bQ: true },
    ep: -1,
    halfMove: 0,
    fullMove: 1,
    lastMove: null,
    captured: { w: [], b: [] },
    turnSeq: 0,
  };
}

function cloneState(s) {
  return {
    cells: s.cells.map((c) => (c ? { type: c.type, color: c.color } : null)),
    turn: s.turn,
    castling: { ...s.castling },
    ep: s.ep,
    halfMove: s.halfMove,
    fullMove: s.fullMove,
    lastMove: s.lastMove ? { ...s.lastMove } : null,
    captured: { w: [...s.captured.w], b: [...s.captured.b] },
    turnSeq: s.turnSeq || 0,
  };
}

function idx(r, c) { return r * 8 + c; }
function rc(i) { return [Math.floor(i / 8), i % 8]; }
function inBounds(r, c) { return r >= 0 && r < 8 && c >= 0 && c < 8; }
function opp(color) { return color === 'w' ? 'b' : 'w'; }

function findKing(cells, color) {
  for (let i = 0; i < 64; i += 1) {
    const p = cells[i];
    if (p && p.color === color && p.type === 'k') return i;
  }
  return -1;
}

function isSquareAttacked(cells, target, byColor) {
  const [tr, tc] = rc(target);
  const pRow = byColor === 'w' ? tr + 1 : tr - 1;
  if (inBounds(pRow, tc - 1)) {
    const p = cells[idx(pRow, tc - 1)];
    if (p && p.color === byColor && p.type === 'p') return true;
  }
  if (inBounds(pRow, tc + 1)) {
    const p = cells[idx(pRow, tc + 1)];
    if (p && p.color === byColor && p.type === 'p') return true;
  }
  const kJumps = [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]];
  for (const [dr, dc] of kJumps) {
    const nr = tr + dr; const nc = tc + dc;
    if (!inBounds(nr, nc)) continue;
    const p = cells[idx(nr, nc)];
    if (p && p.color === byColor && p.type === 'n') return true;
  }
  for (let dr = -1; dr <= 1; dr += 1) {
    for (let dc = -1; dc <= 1; dc += 1) {
      if (dr === 0 && dc === 0) continue;
      const nr = tr + dr; const nc = tc + dc;
      if (!inBounds(nr, nc)) continue;
      const p = cells[idx(nr, nc)];
      if (p && p.color === byColor && p.type === 'k') return true;
    }
  }
  for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    let nr = tr + dr; let nc = tc + dc;
    while (inBounds(nr, nc)) {
      const p = cells[idx(nr, nc)];
      if (p) {
        if (p.color === byColor && (p.type === 'r' || p.type === 'q')) return true;
        break;
      }
      nr += dr; nc += dc;
    }
  }
  for (const [dr, dc] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
    let nr = tr + dr; let nc = tc + dc;
    while (inBounds(nr, nc)) {
      const p = cells[idx(nr, nc)];
      if (p) {
        if (p.color === byColor && (p.type === 'b' || p.type === 'q')) return true;
        break;
      }
      nr += dr; nc += dc;
    }
  }
  return false;
}

export function isInCheck(state, color = state.turn) {
  const kPos = findKing(state.cells, color);
  if (kPos < 0) return false;
  return isSquareAttacked(state.cells, kPos, opp(color));
}

function getPseudoMoves(state, fromIdx) {
  const piece = state.cells[fromIdx];
  if (!piece) return [];
  const moves = [];
  const [r, c] = rc(fromIdx);
  const color = piece.color;
  const enemy = opp(color);

  if (piece.type === 'p') {
    const dir = color === 'w' ? -1 : 1;
    const startRow = color === 'w' ? 6 : 1;
    const promoRow = color === 'w' ? 0 : 7;
    const r1 = r + dir;
    if (inBounds(r1, c) && !state.cells[idx(r1, c)]) {
      if (r1 === promoRow) {
        for (const pr of ['q', 'r', 'b', 'n']) moves.push({ from: fromIdx, to: idx(r1, c), promo: pr });
      } else {
        moves.push({ from: fromIdx, to: idx(r1, c) });
        const r2 = r + dir * 2;
        if (r === startRow && !state.cells[idx(r2, c)]) {
          moves.push({ from: fromIdx, to: idx(r2, c), doublePush: true });
        }
      }
    }
    for (const dc of [-1, 1]) {
      const nc = c + dc;
      if (!inBounds(r1, nc)) continue;
      const to = idx(r1, nc);
      const target = state.cells[to];
      if (target && target.color === enemy) {
        if (r1 === promoRow) {
          for (const pr of ['q', 'r', 'b', 'n']) moves.push({ from: fromIdx, to, promo: pr });
        } else {
          moves.push({ from: fromIdx, to });
        }
      } else if (to === state.ep) {
        moves.push({ from: fromIdx, to, epCapture: true });
      }
    }
  } else if (piece.type === 'n') {
    for (const [dr, dc] of [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]]) {
      const nr = r + dr; const nc = c + dc;
      if (!inBounds(nr, nc)) continue;
      const t = state.cells[idx(nr, nc)];
      if (!t || t.color === enemy) moves.push({ from: fromIdx, to: idx(nr, nc) });
    }
  } else if (piece.type === 'b' || piece.type === 'r' || piece.type === 'q') {
    const dirs = [];
    if (piece.type !== 'r') dirs.push([1, 1], [1, -1], [-1, 1], [-1, -1]);
    if (piece.type !== 'b') dirs.push([1, 0], [-1, 0], [0, 1], [0, -1]);
    for (const [dr, dc] of dirs) {
      let nr = r + dr; let nc = c + dc;
      while (inBounds(nr, nc)) {
        const to = idx(nr, nc);
        const t = state.cells[to];
        if (!t) {
          moves.push({ from: fromIdx, to });
        } else {
          if (t.color === enemy) moves.push({ from: fromIdx, to });
          break;
        }
        nr += dr; nc += dc;
      }
    }
  } else if (piece.type === 'k') {
    for (let dr = -1; dr <= 1; dr += 1) {
      for (let dc = -1; dc <= 1; dc += 1) {
        if (dr === 0 && dc === 0) continue;
        const nr = r + dr; const nc = c + dc;
        if (!inBounds(nr, nc)) continue;
        const t = state.cells[idx(nr, nc)];
        if (!t || t.color === enemy) moves.push({ from: fromIdx, to: idx(nr, nc) });
      }
    }
    if (!isSquareAttacked(state.cells, fromIdx, enemy)) {
      const row = color === 'w' ? 7 : 0;
      if (r === row && c === 4) {
        const kRight = color === 'w' ? state.castling.wK : state.castling.bK;
        const qRight = color === 'w' ? state.castling.wQ : state.castling.bQ;
        if (kRight && !state.cells[idx(row, 5)] && !state.cells[idx(row, 6)] &&
            state.cells[idx(row, 7)]?.type === 'r' && state.cells[idx(row, 7)]?.color === color &&
            !isSquareAttacked(state.cells, idx(row, 5), enemy) &&
            !isSquareAttacked(state.cells, idx(row, 6), enemy)) {
          moves.push({ from: fromIdx, to: idx(row, 6), castle: 'K' });
        }
        if (qRight && !state.cells[idx(row, 3)] && !state.cells[idx(row, 2)] && !state.cells[idx(row, 1)] &&
            state.cells[idx(row, 0)]?.type === 'r' && state.cells[idx(row, 0)]?.color === color &&
            !isSquareAttacked(state.cells, idx(row, 3), enemy) &&
            !isSquareAttacked(state.cells, idx(row, 2), enemy)) {
          moves.push({ from: fromIdx, to: idx(row, 2), castle: 'Q' });
        }
      }
    }
  }
  return moves;
}

export function applyMove(state, move) {
  const next = cloneState(state);
  const piece = next.cells[move.from];
  if (!piece) return next;
  const [fr, fc] = rc(move.from);
  const [tr, tc] = rc(move.to);
  const target = next.cells[move.to];

  if (move.epCapture) {
    const capIdx = idx(fr, tc);
    const epCap = next.cells[capIdx];
    if (epCap) next.captured[piece.color].push(epCap.type);
    next.cells[capIdx] = null;
  } else if (target) {
    next.captured[piece.color].push(target.type);
  }

  next.cells[move.to] = move.promo ? { type: move.promo, color: piece.color } : piece;
  next.cells[move.from] = null;

  if (move.castle === 'K') {
    const row = piece.color === 'w' ? 7 : 0;
    next.cells[idx(row, 5)] = next.cells[idx(row, 7)];
    next.cells[idx(row, 7)] = null;
  } else if (move.castle === 'Q') {
    const row = piece.color === 'w' ? 7 : 0;
    next.cells[idx(row, 3)] = next.cells[idx(row, 0)];
    next.cells[idx(row, 0)] = null;
  }

  if (piece.type === 'k') {
    if (piece.color === 'w') { next.castling.wK = false; next.castling.wQ = false; }
    else { next.castling.bK = false; next.castling.bQ = false; }
  }
  if (move.from === 63 || move.to === 63) next.castling.wK = false;
  if (move.from === 56 || move.to === 56) next.castling.wQ = false;
  if (move.from === 7 || move.to === 7) next.castling.bK = false;
  if (move.from === 0 || move.to === 0) next.castling.bQ = false;

  next.ep = move.doublePush ? idx((fr + tr) / 2, fc) : -1;
  next.halfMove = (piece.type === 'p' || target || move.epCapture) ? 0 : (next.halfMove + 1);
  if (piece.color === 'b') next.fullMove += 1;
  next.turn = opp(piece.color);
  next.lastMove = { from: move.from, to: move.to };
  next.turnSeq = (state.turnSeq || 0) + 1;
  return next;
}

export function getLegalMoves(state, color = state.turn) {
  const legal = [];
  for (let i = 0; i < 64; i += 1) {
    const p = state.cells[i];
    if (!p || p.color !== color) continue;
    const pseudo = getPseudoMoves(state, i);
    for (const m of pseudo) {
      const next = applyMove(state, m);
      if (!isInCheck(next, color)) legal.push(m);
    }
  }
  return legal;
}

function isInsufficientMaterial(cells) {
  const minor = [];
  for (let i = 0; i < 64; i += 1) {
    const p = cells[i];
    if (!p || p.type === 'k') continue;
    if (p.type === 'p' || p.type === 'r' || p.type === 'q') return false;
    minor.push(p.type);
  }
  return minor.length <= 1;
}

export function getGameStatus(state) {
  const legal = getLegalMoves(state, state.turn);
  const checked = isInCheck(state, state.turn);
  if (legal.length === 0) {
    return checked
      ? { over: true, winner: opp(state.turn), reason: 'checkmate' }
      : { over: true, winner: 'draw', reason: 'stalemate' };
  }
  if (state.halfMove >= 100) return { over: true, winner: 'draw', reason: '50-move' };
  if (isInsufficientMaterial(state.cells)) return { over: true, winner: 'draw', reason: 'material' };
  return { over: false, checked, legalCount: legal.length };
}

function evaluateBoard(state) {
  let score = 0;
  for (let i = 0; i < 64; i += 1) {
    const p = state.cells[i];
    if (!p) continue;
    const pstIdx = p.color === 'w' ? i : (63 - i);
    let pos = 0;
    if (p.type === 'p') pos = PST_PAWN[pstIdx];
    else if (p.type === 'n') pos = PST_KNIGHT[pstIdx];
    else if (p.type === 'b' || p.type === 'q') pos = PST_CENTER[pstIdx];
    const val = (PIECE_VALUES[p.type] || 0) + pos;
    score += p.color === 'w' ? val : -val;
  }
  return score;
}

function minimax(state, depth, alpha, beta, maximizing) {
  const st = getGameStatus(state);
  if (st.over) {
    if (st.winner === 'w') return 18000 + depth;
    if (st.winner === 'b') return -18000 - depth;
    return 0;
  }
  if (depth === 0) return evaluateBoard(state);
  const moves = getLegalMoves(state, state.turn);
  if (maximizing) {
    let best = -Infinity;
    for (const m of moves) {
      const val = minimax(applyMove(state, m), depth - 1, alpha, beta, false);
      if (val > best) best = val;
      if (best > alpha) alpha = best;
      if (beta <= alpha) break;
    }
    return best;
  }
  let best = Infinity;
  for (const m of moves) {
    const val = minimax(applyMove(state, m), depth - 1, alpha, beta, true);
    if (val < best) best = val;
    if (best < beta) beta = best;
    if (beta <= alpha) break;
  }
  return best;
}

export function pickAiMove(state, level = 'cozy') {
  const moves = getLegalMoves(state, state.turn);
  if (!moves.length) return null;
  if (level === 'easy' && Math.random() < 0.45) {
    return moves[Math.floor(Math.random() * moves.length)];
  }
  const maximizing = state.turn === 'w';
  const depth = level === 'clever' ? 2 : 1;
  let bestMove = moves[0];
  let bestScore = maximizing ? -Infinity : Infinity;
  for (const m of moves) {
    const next = applyMove(state, m);
    const s = minimax(next, depth - 1, -Infinity, Infinity, !maximizing) + (Math.random() - 0.5) * (level === 'easy' ? 120 : 18);
    if ((maximizing && s > bestScore) || (!maximizing && s < bestScore)) {
      bestScore = s;
      bestMove = m;
    }
  }
  return bestMove;
}

function drawRounded(ctx, x, y, w, h, r) {
  ctx.beginPath();
  if (typeof ctx.roundRect === 'function') {
    ctx.roundRect(x, y, w, h, r);
  } else {
    const rr = Math.min(r, w / 2, h / 2);
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }
}

// Preloaded official cburnett Staunton SVG piece cache
const PIECE_IMAGE_CACHE = new Map();
function ensurePieceImages(onLoad) {
  if (typeof Image !== 'function') return;
  for (const code of PIECE_CODES) {
    if (PIECE_IMAGE_CACHE.has(code)) continue;
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      img._loaded = true;
      if (typeof onLoad === 'function') onLoad();
    };
    img.src = `./assets/chess/${code}.svg`;
    PIECE_IMAGE_CACHE.set(code, img);
  }
}

// Crisp classic Staunton vector fallback (distinct silhouette for every piece)
function drawStauntonFallback(ctx, piece, size) {
  const isW = piece.color === 'w';
  const fill = isW ? '#FFFDF7' : '#2D2421';
  const stroke = isW ? '#2E211C' : '#181210';
  const trim = isW ? '#2E211C' : '#F4ECE0';
  const s = size / 36;
  ctx.save();
  ctx.scale(s, s);
  ctx.fillStyle = fill;
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 2;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Pedestal base
  drawRounded(ctx, -11, 9, 22, 5, 2.5);
  ctx.fill(); ctx.stroke();

  if (piece.type === 'p') {
    ctx.beginPath();
    ctx.moveTo(-7, 9);
    ctx.quadraticCurveTo(-5, 0, 0, -2);
    ctx.quadraticCurveTo(5, 0, 7, 9);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, -6.5, 5.2, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
  } else if (piece.type === 'r') {
    ctx.beginPath();
    ctx.moveTo(-8, 9); ctx.lineTo(-7, -5); ctx.lineTo(-10, -5); ctx.lineTo(-10, -12);
    ctx.lineTo(-5, -12); ctx.lineTo(-5, -8.5); ctx.lineTo(-2, -8.5); ctx.lineTo(-2, -12);
    ctx.lineTo(2, -12); ctx.lineTo(2, -8.5); ctx.lineTo(5, -8.5); ctx.lineTo(5, -12);
    ctx.lineTo(10, -12); ctx.lineTo(10, -5); ctx.lineTo(7, -5); ctx.lineTo(8, 9);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
  } else if (piece.type === 'n') {
    ctx.beginPath();
    ctx.moveTo(-8, 9);
    ctx.quadraticCurveTo(-9, -4, -3, -10);
    ctx.lineTo(-1, -14);
    ctx.lineTo(3, -10);
    ctx.quadraticCurveTo(10, -8, 10, -2);
    ctx.lineTo(4, 1);
    ctx.quadraticCurveTo(8, 3, 8, 9);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = trim;
    ctx.beginPath(); ctx.arc(1.5, -6, 1.3, 0, Math.PI * 2); ctx.fill();
  } else if (piece.type === 'b') {
    ctx.beginPath();
    ctx.moveTo(-7, 9);
    ctx.quadraticCurveTo(-8, -4, 0, -12);
    ctx.quadraticCurveTo(8, -4, 7, 9);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -13.5, 2.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = trim; ctx.beginPath(); ctx.moveTo(-2, -5); ctx.lineTo(3, -1); ctx.stroke();
  } else if (piece.type === 'q') {
    ctx.beginPath();
    ctx.moveTo(-8, 9); ctx.lineTo(-11, -8); ctx.lineTo(-5, -1);
    ctx.lineTo(0, -12); ctx.lineTo(5, -1); ctx.lineTo(11, -8); ctx.lineTo(8, 9);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    for (const [bx, by] of [[-11, -9], [0, -13], [11, -9]]) {
      ctx.beginPath(); ctx.arc(bx, by, 2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
  } else if (piece.type === 'k') {
    ctx.beginPath();
    ctx.moveTo(-8, 9);
    ctx.quadraticCurveTo(-11, -4, -4, -6);
    ctx.lineTo(0, -2);
    ctx.lineTo(4, -6);
    ctx.quadraticCurveTo(11, -4, 8, 9);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.strokeStyle = stroke; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(0, -15); ctx.lineTo(0, -6); ctx.moveTo(-4, -11.5); ctx.lineTo(4, -11.5); ctx.stroke();
  }
  ctx.restore();
}

function drawChessPiece(ctx, piece, cx, cy, opts = {}) {
  const size = opts.size || 35;
  const scaleX = opts.scaleX ?? opts.scale ?? 1;
  const scaleY = opts.scaleY ?? opts.scale ?? 1;
  const rot = opts.rot || 0;
  const lift = opts.lift || 0;
  const alpha = opts.alpha ?? 1;
  const shadowAlpha = opts.shadowAlpha ?? (lift > 2 ? 0.32 : 0.16);
  const shadowScale = 1 + Math.min(0.45, lift * 0.03);
  const code = `${piece.color}${piece.type.toUpperCase()}`;
  const img = PIECE_IMAGE_CACHE.get(code);

  ctx.save();
  ctx.globalAlpha = alpha;
  // Grounded oval drop shadow (expands & softens as piece lifts off the board)
  if (!opts.noShadow) {
    ctx.fillStyle = `rgba(38, 26, 20, ${shadowAlpha.toFixed(3)})`;
    ctx.beginPath();
    ctx.ellipse(cx, cy + size * 0.34, size * 0.30 * shadowScale, size * 0.11 * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.translate(cx, cy - lift);
  if (rot) ctx.rotate(rot);
  ctx.scale(scaleX, scaleY);

  if (img && img._loaded && img.complete && img.naturalWidth > 0) {
    ctx.drawImage(img, -size / 2, -size / 2, size, size);
  } else {
    drawStauntonFallback(ctx, piece, size);
  }
  ctx.restore();
}

export function startCozyChessGame(canvas, callbacks = {}, coopOption = null) {
  const ctx = canvas.getContext('2d');
  const isCoop = Boolean(coopOption && coopOption.enabled);
  const myRole = coopOption?.role === 'guest' ? 'guest' : 'host';
  const partnerName = String(coopOption?.partnerName || callbacks.partnerName || 'Partner').slice(0, 12);
  let mode = isCoop ? 'coop_ai' : 'solo';
  let aiLevel = 'cozy';
  let state = createInitialBoard();
  let history = [];
  let selected = -1;
  let legalFromSel = [];
  let pendingPromo = null;
  let hintMode = false;
  let hintArrow = null;
  let partnerCursor = { sq: -1, at: 0 };
  let aiTimer = null;
  let destroyed = false;
  let paused = false;
  let finished = false;
  let movesMade = 0;
  let rafId = 0;
  let lastCursorSend = 0;

  // Discord "Chess in the Park"-style tactile animation state
  let pickupAt = 0; // timestamp when selected piece was picked up (drives lift + wobble/shake)
  let dragging = null; // { sq, piece, x, y, sx, sy, vx, vy, rot, moved, pointerId, lastT }
  let hoverSq = -1;
  let invalidShake = null; // { sq, startAt, dur }
  let boardShake = null; // { startAt, dur, mag }
  let slideAnims = []; // [{ piece, from, to, startAt, dur, hop }]
  let landBounces = []; // [{ sq, startAt, dur }]
  let ghostCaptures = []; // [{ piece, x, y, vx, vy, startAt, dur, rot }]
  let particles = []; // [{ x, y, vx, vy, r, color, startAt, dur }]

  const sfx = (n) => { try { callbacks.onSound?.(n); } catch { /* ignore */ } };
  const emitProgress = (statusText, hintText) => {
    callbacks.onProgress?.({ statusText, hintText });
  };

  function hasActiveAnimation(now) {
    if (dragging) return true;
    if (selected >= 0 && now - pickupAt < 900) return true;
    if (selected >= 0) return true; // gentle idle bob on picked-up piece
    if (invalidShake && now - invalidShake.startAt < invalidShake.dur) return true;
    if (boardShake && now - boardShake.startAt < boardShake.dur) return true;
    if (slideAnims.length || landBounces.length || ghostCaptures.length || particles.length) return true;
    if (isInCheck(state, state.turn)) return true; // pulsing crimson check alarm & king shiver
    if (hintArrow && now - hintArrow.at < 9000) return true;
    return false;
  }

  function ensureAnimLoop() {
    if (destroyed || paused || rafId) return;
    const step = (now) => {
      rafId = 0;
      if (destroyed || paused) return;
      if (typeof document !== 'undefined' && document.hidden) return;
      draw(now);
      if (hasActiveAnimation(now)) {
        rafId = requestAnimationFrame(step);
      }
    };
    rafId = requestAnimationFrame(step);
  }

  function spawnDustPuffs(cx, cy) {
    const now = performance.now();
    for (let i = 0; i < 7; i += 1) {
      const ang = (Math.PI * 2 * i) / 7 + (Math.random() - 0.5) * 0.4;
      const spd = 22 + Math.random() * 24;
      particles.push({
        x: cx + Math.cos(ang) * 5,
        y: cy + 10 + Math.sin(ang) * 3,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd * 0.45 - 8,
        r: 3 + Math.random() * 2.6,
        color: '#FFF9EC',
        startAt: now,
        dur: 340 + Math.random() * 140,
      });
    }
  }

  function spawnCaptureBurst(cx, cy, capturedPiece) {
    const now = performance.now();
    const cols = ['#FFE27A', '#F49CB0', '#FFFDF7', '#9AD882'];
    for (let i = 0; i < 14; i += 1) {
      const ang = (Math.PI * 2 * i) / 14 + Math.random() * 0.25;
      const spd = 42 + Math.random() * 58;
      particles.push({
        x: cx,
        y: cy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 14,
        r: 2.8 + Math.random() * 3.2,
        color: cols[i % cols.length],
        startAt: now,
        dur: 420 + Math.random() * 200,
      });
    }
    if (capturedPiece) {
      ghostCaptures.push({
        piece: capturedPiece,
        x: cx,
        y: cy,
        vx: (Math.random() < 0.5 ? -1 : 1) * (40 + Math.random() * 35),
        vy: -95 - Math.random() * 35,
        rot: (Math.random() - 0.5) * 0.8,
        startAt: now,
        dur: 460,
      });
    }
    boardShake = { startAt: now, dur: 170, mag: 3.2 };
  }

  function triggerInvalidShake(sq) {
    invalidShake = { sq, startAt: performance.now(), dur: 420 };
    sfx('woodClick');
    ensureAnimLoop();
  }

  function resize() {
    const dpr = getDpr();
    if (canvas.width !== Math.round(W * dpr) || canvas.height !== Math.round(H * dpr)) {
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function broadcast(pkt) {
    if (!isCoop || !coopOption?.send) return;
    try { coopOption.send({ ...pkt, mode }); } catch { /* ignore */ }
  }

  function scheduleAiIfNeeded() {
    if (destroyed || paused || finished) return;
    const status = getGameStatus(state);
    if (status.over) return;
    const isAiTurn = (mode === 'solo' || mode === 'coop_ai') && state.turn === 'b';
    if (!isAiTurn) return;
    if (mode === 'coop_ai' && isCoop && myRole === 'guest') return;
    if (aiTimer) clearTimeout(aiTimer);
    aiTimer = setTimeout(() => {
      aiTimer = null;
      if (destroyed || paused || finished) return;
      if (state.turn !== 'b' || mode === 'duo') return;
      const move = pickAiMove(state, aiLevel);
      if (move) {
        commitMove(move, { fromAi: true });
      }
    }, 540);
  }

  function finishMatch(status) {
    if (finished) return;
    finished = true;
    const won = status.winner === 'w' || (mode === 'duo' && ((myRole === 'host' && status.winner === 'w') || (myRole === 'guest' && status.winner === 'b')));
    const draw = status.winner === 'draw';
    const stars = won ? 3 : draw ? 2 : Math.max(1, movesMade >= 8 ? 1 : 0);
    const coins = won ? 65 : draw ? 42 : 24;
    const label = status.reason === 'checkmate'
      ? (status.winner === 'w' ? 'White Team Checkmate!' : 'Master Miso Wins!')
      : `Cozy Draw (${status.reason})`;
    emitProgress(label, 'Tap Play Again to start another match!');
    setTimeout(() => {
      if (destroyed) return;
      const doneFn = typeof callbacks.onComplete === 'function' ? callbacks.onComplete : callbacks.onFinish;
      doneFn?.({
        score: won ? 300 : draw ? 180 : 90 + movesMade * 4,
        stars,
        coins,
        won,
        coopPartnerActive: isCoop && partnerCursor.at > 0,
        summary: label,
      });
    }, 1050);
  }

  function commitMove(move, { fromRemote = false, fromAi = false, skipSlide = false } = {}) {
    const now = performance.now();
    const movingPiece = state.cells[move.from];
    const [fr, fc] = rc(move.from);
    const [tr, tc] = rc(move.to);
    const capturedPiece = move.epCapture ? state.cells[idx(fr, tc)] : state.cells[move.to];

    history.push(cloneState(state));
    if (history.length > 40) history.shift();
    state = applyMove(state, move);
    selected = -1;
    legalFromSel = [];
    pendingPromo = null;
    hintArrow = null;
    dragging = null;
    hoverSq = -1;
    if (!fromAi) movesMade += 1;

    const tx = BX + tc * SQ + SQ / 2;
    const ty = BY + tr * SQ + SQ / 2;
    if (movingPiece && !skipSlide) {
      slideAnims.push({
        piece: move.promo ? { type: move.promo, color: movingPiece.color } : movingPiece,
        from: move.from,
        to: move.to,
        startAt: now,
        dur: movingPiece.type === 'n' ? 240 : 195,
        hop: movingPiece.type === 'n' ? 16 : 7,
      });
      if (move.castle === 'K' || move.castle === 'Q') {
        const row = movingPiece.color === 'w' ? 7 : 0;
        const rFrom = move.castle === 'K' ? idx(row, 7) : idx(row, 0);
        const rTo = move.castle === 'K' ? idx(row, 5) : idx(row, 3);
        slideAnims.push({
          piece: { type: 'r', color: movingPiece.color },
          from: rFrom,
          to: rTo,
          startAt: now,
          dur: 210,
          hop: 6,
        });
      }
    }
    landBounces.push({ sq: move.to, startAt: now + (skipSlide ? 0 : 165), dur: 190 });
    if (capturedPiece) {
      spawnCaptureBurst(tx, ty, capturedPiece);
      sfx('pop');
    } else {
      spawnDustPuffs(tx, ty);
      sfx('woodClick');
    }

    const status = getGameStatus(state);
    if (!fromRemote && !fromAi) {
      broadcast({ type: 'chess_move', move, turnSeq: state.turnSeq, commitTurn: true, state });
    } else if (!fromRemote && fromAi && myRole === 'host') {
      broadcast({ type: 'chess_state', state, turnSeq: state.turnSeq });
    }

    if (status.over) {
      finishMatch(status);
    } else {
      const turnLabel = state.turn === 'w' ? 'White Team Turn' : (mode === 'duo' ? 'Black Turn' : 'Master Miso Thinking...');
      emitProgress(
        status.checked ? `${turnLabel} (Check!)` : turnLabel,
        mode === 'coop_ai' ? 'Drag or tap pieces! Use Hint Arrow to suggest moves.' : 'Drag or tap any piece to move.'
      );
      scheduleAiIfNeeded();
    }
    ensureAnimLoop();
  }

  function resetMatch(nextMode = mode) {
    if (aiTimer) { clearTimeout(aiTimer); aiTimer = null; }
    mode = nextMode;
    state = createInitialBoard();
    history = [];
    selected = -1;
    legalFromSel = [];
    pendingPromo = null;
    hintArrow = null;
    dragging = null;
    hoverSq = -1;
    slideAnims = [];
    landBounces = [];
    ghostCaptures = [];
    particles = [];
    finished = false;
    movesMade = 0;
    broadcast({ type: 'chess_state', state, mode, turnSeq: 0, reset: true });
    emitProgress('White Team Turn', mode === 'coop_ai' ? 'Play together vs Master Miso Cat!' : 'Drag or tap a piece to start.');
    ensureAnimLoop();
  }

  function drawTopBar() {
    const btns = [
      { id: 'coop_ai', label: 'Co-Op', x: 16, w: 62 },
      { id: 'duo', label: 'Duo 1v1', x: 82, w: 68 },
      { id: 'solo', label: 'Solo', x: 154, w: 50 },
      { id: 'hint', label: hintMode ? 'Arrow ON' : 'Hint', x: 212, w: 64 },
      { id: 'undo', label: 'Undo', x: 280, w: 46 },
    ];
    for (const b of btns) {
      const active = b.id === mode || (b.id === 'hint' && hintMode);
      drawRounded(ctx, b.x, 12, b.w, 26, 13);
      ctx.fillStyle = active ? '#FFE27A' : '#FFFDF7';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = INK;
      ctx.stroke();
      ctx.fillStyle = INK;
      ctx.font = '800 10px Quicksand, Nunito, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(b.label, b.x + b.w / 2, 25);
    }
  }

  function computeMaterialAdv() {
    let wMat = 0;
    let bMat = 0;
    for (let i = 0; i < 64; i += 1) {
      const p = state.cells[i];
      if (!p) continue;
      if (p.color === 'w') wMat += MAT_POINTS[p.type] || 0;
      else bMat += MAT_POINTS[p.type] || 0;
    }
    return wMat - bMat;
  }

  function drawCapturedStrip(color, x, y) {
    const list = (state.captured[color] || []).slice().sort((a, b) => (MAT_POINTS[b] || 0) - (MAT_POINTS[a] || 0));
    const maxDraw = Math.min(list.length, 10);
    for (let i = 0; i < maxDraw; i += 1) {
      drawChessPiece(ctx, { type: list[i], color: opp(color) }, x + i * 11, y, { size: 14, noShadow: true });
    }
  }

  function draw(now = performance.now()) {
    if (destroyed) return;
    resize();
    // Prune completed transient animations
    slideAnims = slideAnims.filter((a) => now - a.startAt < a.dur);
    landBounces = landBounces.filter((b) => now - b.startAt < b.dur);
    ghostCaptures = ghostCaptures.filter((g) => now - g.startAt < g.dur);
    particles = particles.filter((p) => now - p.startAt < p.dur);

    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#F6F1E2';
    ctx.fillRect(0, 0, W, H);

    drawTopBar();

    // Small captured strip above board (Black's captures)
    drawCapturedStrip('b', 24, 49);
    const adv = computeMaterialAdv();
    if (adv < 0) {
      ctx.fillStyle = INK;
      ctx.font = '800 9.5px Quicksand, Nunito, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(`+${Math.abs(adv)}`, 322, 51);
    }

    // Apply micro impact shake on captures
    let bsx = 0;
    let bsy = 0;
    if (boardShake && now - boardShake.startAt < boardShake.dur) {
      const k = 1 - (now - boardShake.startAt) / boardShake.dur;
      bsx = Math.sin(now * 0.085) * boardShake.mag * k;
      bsy = Math.cos(now * 0.11) * boardShake.mag * k * 0.65;
    }

    ctx.save();
    ctx.translate(bsx, bsy);

    // Park-classic rounded wood board frame + crisp comic shadow
    drawRounded(ctx, BX - 3, BY - 3, SQ * 8 + 6, SQ * 8 + 6, 12);
    ctx.fillStyle = INK;
    ctx.fill();
    drawRounded(ctx, BX - 6, BY - 6, SQ * 8 + 12, SQ * 8 + 12, 12);
    ctx.fillStyle = '#C99B6B';
    ctx.fill();
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = INK;
    ctx.stroke();

    const checkKing = isInCheck(state, state.turn) ? findKing(state.cells, state.turn) : -1;
    const slidingToSet = new Set(slideAnims.map((a) => a.to));
    const heldSq = dragging ? dragging.sq : -1;

    // 1. Squares & coordinates
    for (let r = 0; r < 8; r += 1) {
      for (let c = 0; c < 8; c += 1) {
        const i = idx(r, c);
        const x = BX + c * SQ;
        const y = BY + r * SQ;
        const isLight = (r + c) % 2 === 0;
        let fill = isLight ? PARK_LIGHT : PARK_DARK;
        if (state.lastMove && (state.lastMove.from === i || state.lastMove.to === i)) {
          fill = isLight ? PARK_LAST_LIGHT : PARK_LAST_DARK;
        }
        if (i === selected) fill = PARK_SEL;
        if (i === checkKing) fill = PARK_CHECK;
        ctx.fillStyle = fill;
        ctx.fillRect(x, y, SQ, SQ);

        // Pulsing crimson check halo
        if (i === checkKing) {
          const pulse = 0.28 + 0.2 * Math.sin(now * 0.01);
          ctx.fillStyle = `rgba(232, 62, 82, ${pulse.toFixed(3)})`;
          ctx.fillRect(x, y, SQ, SQ);
        }

        // Hover drop highlight while dragging
        if (dragging && i === hoverSq) {
          ctx.strokeStyle = legalFromSel.some((m) => m.to === i) ? '#FFFDF7' : '#E85C7A';
          ctx.lineWidth = 3;
          ctx.strokeRect(x + 1.5, y + 1.5, SQ - 3, SQ - 3);
        }

        // Crisp algebraic rank/file coordinates etched in corners
        ctx.fillStyle = isLight ? 'rgba(92, 126, 74, 0.85)' : 'rgba(255, 249, 232, 0.85)';
        ctx.font = '800 7.5px Quicksand, Nunito, sans-serif';
        if (c === 0) {
          ctx.textAlign = 'left'; ctx.textBaseline = 'top';
          ctx.fillText(String(8 - r), x + 2.5, y + 2);
        }
        if (r === 7) {
          ctx.textAlign = 'right'; ctx.textBaseline = 'bottom';
          ctx.fillText(FILES[c], x + SQ - 2.5, y + SQ - 1.5);
        }

        // Legal move markers (high contrast dot or capture ring)
        const isLegal = legalFromSel.some((m) => m.to === i);
        if (isLegal) {
          if (state.cells[i]) {
            ctx.strokeStyle = 'rgba(59, 40, 32, 0.42)';
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.arc(x + SQ / 2, y + SQ / 2, SQ * 0.41, 0, Math.PI * 2);
            ctx.stroke();
          } else {
            ctx.fillStyle = 'rgba(59, 40, 32, 0.28)';
            ctx.beginPath();
            ctx.arc(x + SQ / 2, y + SQ / 2, 6, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
    }

    // 2. Live partner cursor highlight
    if (isCoop && partnerCursor.sq >= 0 && Date.now() - partnerCursor.at < 4500) {
      const [pr, pc] = rc(partnerCursor.sq);
      ctx.save();
      ctx.strokeStyle = '#F07D8F';
      ctx.lineWidth = 2.6;
      ctx.strokeRect(BX + pc * SQ + 2, BY + pr * SQ + 2, SQ - 4, SQ - 4);
      ctx.restore();
    }

    // 3. Static board pieces (skip dragged piece, sliding destination, and selected lifted piece)
    for (let i = 0; i < 64; i += 1) {
      const p = state.cells[i];
      if (!p) continue;
      if (i === heldSq || slidingToSet.has(i)) continue;
      if (i === selected && !dragging) continue; // drawn lifted above others
      const [r, c] = rc(i);
      let cx = BX + c * SQ + SQ / 2;
      let cy = BY + r * SQ + SQ / 2;
      let scaleX = 1;
      let scaleY = 1;
      let rot = 0;

      // Landing squash-and-stretch thud
      const lb = landBounces.find((b) => b.sq === i && now >= b.startAt);
      if (lb) {
        const u = clamp((now - lb.startAt) / lb.dur, 0, 1);
        const sqAmt = Math.sin(u * Math.PI) * (1 - u) * 0.22;
        scaleX = 1 + sqAmt;
        scaleY = 1 - sqAmt;
      }

      // Invalid drop rapid horizontal error shake
      if (invalidShake && invalidShake.sq === i && now - invalidShake.startAt < invalidShake.dur) {
        const u = (now - invalidShake.startAt) / invalidShake.dur;
        const decay = 1 - u;
        cx += Math.sin(u * Math.PI * 8) * 6.5 * decay;
        rot = Math.sin(u * Math.PI * 8) * 0.14 * decay;
      }

      // King in-check nervous shiver
      if (i === checkKing) {
        cx += Math.sin(now * 0.045) * 1.4;
        rot += Math.sin(now * 0.032) * 0.06;
      }

      drawChessPiece(ctx, p, cx, cy, { size: 35, scaleX, scaleY, rot });
    }

    // 4. Sliding pieces with playful arc lift & Knight hop
    for (const a of slideAnims) {
      const [fr, fc] = rc(a.from);
      const [tr, tc] = rc(a.to);
      const u = clamp((now - a.startAt) / a.dur, 0, 1);
      const e = easeOutCubic(u);
      const sx = BX + fc * SQ + SQ / 2;
      const sy = BY + fr * SQ + SQ / 2;
      const ex = BX + tc * SQ + SQ / 2;
      const ey = BY + tr * SQ + SQ / 2;
      const cx = sx + (ex - sx) * e;
      const cy = sy + (ey - sy) * e;
      const lift = Math.sin(u * Math.PI) * a.hop;
      const rot = (ex - sx) * 0.0012 * Math.sin(u * Math.PI);
      const scale = 1 + Math.sin(u * Math.PI) * 0.16;
      drawChessPiece(ctx, a.piece, cx, cy, { size: 35, scale, rot, lift, shadowAlpha: 0.28 });
    }

    // 5. Flying captured piece fades
    for (const g of ghostCaptures) {
      const u = clamp((now - g.startAt) / g.dur, 0, 1);
      const t = u * (g.dur / 1000);
      const gx = g.x + g.vx * t;
      const gy = g.y + g.vy * t + 260 * t * t;
      drawChessPiece(ctx, g.piece, gx, gy, {
        size: 32,
        scale: 1 - u * 0.35,
        rot: g.rot + u * 2.1,
        alpha: 1 - u,
        noShadow: true,
      });
    }

    // 6. Selected (tap-picked) piece: Discord-style lift + damped shake wobble + gentle bob
    if (selected >= 0 && !dragging && state.cells[selected]) {
      const [sr, sc] = rc(selected);
      const cx = BX + sc * SQ + SQ / 2;
      const cy = BY + sr * SQ + SQ / 2;
      const age = Math.max(0, now - pickupAt);
      const popU = clamp(age / 130, 0, 1);
      const springScale = 1 + easeOutCubic(popU) * 0.2 + Math.sin(popU * Math.PI) * 0.08;
      // High-frequency pickup wiggle that decays gracefully into a playful bob
      const shakeDecay = Math.exp(-age / 240);
      const wobbleRot = Math.sin(age * 0.045) * 0.24 * shakeDecay + Math.sin(age * 0.0065) * 0.045;
      const jitterX = Math.sin(age * 0.068) * 2.4 * shakeDecay;
      const lift = 6.5 * easeOutCubic(popU) + Math.sin(age * 0.008) * 1.4;
      drawChessPiece(ctx, state.cells[selected], cx + jitterX, cy, {
        size: 35,
        scale: springScale,
        rot: wobbleRot,
        lift,
        shadowAlpha: 0.34,
      });
    }

    // 7. Dragged piece following pointer with velocity tilt & dynamic squash
    if (dragging) {
      const speed = Math.min(18, Math.hypot(dragging.vx, dragging.vy));
      const stretch = 1 + speed * 0.0055;
      const age = Math.max(0, now - pickupAt);
      const shakeDecay = Math.exp(-age / 200);
      const rot = clamp(dragging.rot + Math.sin(age * 0.05) * 0.16 * shakeDecay, -0.38, 0.38);
      drawChessPiece(ctx, dragging.piece, dragging.x, dragging.y, {
        size: 35,
        scaleX: 1.24 / stretch,
        scaleY: 1.24 * stretch,
        rot,
        lift: 11,
        shadowAlpha: 0.36,
      });
    }

    // 8. Dust puff & capture sparkle particles
    for (const pt of particles) {
      const u = clamp((now - pt.startAt) / pt.dur, 0, 1);
      const t = u * (pt.dur / 1000);
      const px = pt.x + pt.vx * t;
      const py = pt.y + pt.vy * t + 70 * t * t;
      ctx.save();
      ctx.globalAlpha = 1 - u;
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(px, py, pt.r * (1 - u * 0.45), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 9. Glowing dashed partner Hint Arrow
    if (hintArrow && Date.now() - hintArrow.at < 9000) {
      const [fr, fc] = rc(hintArrow.from);
      const [tr, tc] = rc(hintArrow.to);
      const sx = BX + fc * SQ + SQ / 2;
      const sy = BY + fr * SQ + SQ / 2;
      const ex = BX + tc * SQ + SQ / 2;
      const ey = BY + tr * SQ + SQ / 2;
      ctx.save();
      ctx.strokeStyle = '#E85C7A';
      ctx.lineWidth = 4;
      ctx.setLineDash([6, 4]);
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.stroke();
      ctx.setLineDash([]);
      const ang = Math.atan2(ey - sy, ex - sx);
      ctx.fillStyle = '#E85C7A';
      ctx.beginPath();
      ctx.moveTo(ex, ey);
      ctx.lineTo(ex - Math.cos(ang - 0.5) * 11, ey - Math.sin(ang - 0.5) * 11);
      ctx.lineTo(ex - Math.cos(ang + 0.5) * 11, ey - Math.sin(ang + 0.5) * 11);
      ctx.closePath(); ctx.fill();
      ctx.restore();
    }

    // 10. Promotion picker overlay
    if (pendingPromo) {
      drawRounded(ctx, 52, 184, 236, 62, 14);
      ctx.fillStyle = '#FFFDF7'; ctx.fill();
      ctx.lineWidth = 2.6; ctx.strokeStyle = INK; ctx.stroke();
      const opts = ['q', 'r', 'b', 'n'];
      opts.forEach((pt, idxO) => {
        drawChessPiece(ctx, { type: pt, color: state.turn }, 84 + idxO * 57, 215, { size: 38 });
      });
    }

    ctx.restore();

    // Captured strip below board (White's captures)
    drawCapturedStrip('w', 24, 377);
    if (adv > 0) {
      ctx.fillStyle = INK;
      ctx.font = '800 9.5px Quicksand, Nunito, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(`+${adv}`, 322, 379);
    }

    // Bottom status bar
    drawRounded(ctx, 18, 386, 304, 24, 12);
    ctx.fillStyle = '#FFFDF7'; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.stroke();
    ctx.fillStyle = INK;
    ctx.font = '800 10.5px Quicksand, Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const selInfo = selected >= 0 && state.cells[selected] ? ` | ${PIECE_NAMES[state.cells[selected].type]}` : '';
    const msg = mode === 'coop_ai'
      ? `Team vs Master Miso (${partnerName})${selInfo}`
      : mode === 'duo'
        ? `${state.turn === 'w' ? 'White (Host)' : 'Black (Partner)'} Turn${selInfo}`
        : `Solo vs Master Miso (${aiLevel})${selInfo}`;
    ctx.fillText(msg, W / 2, 398);
  }

  function toLogical(e) {
    const r = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - r.left) / Math.max(1, r.width)) * W,
      y: ((e.clientY - r.top) / Math.max(1, r.height)) * H,
    };
  }

  function squareAt(x, y) {
    const c = Math.floor((x - BX) / SQ);
    const r = Math.floor((y - BY) / SQ);
    if (!inBounds(r, c)) return -1;
    return idx(r, c);
  }

  function canLocalControlTurn() {
    if ((mode === 'solo' || mode === 'coop_ai') && state.turn === 'b') return false;
    if (mode === 'duo' && isCoop) {
      const myColor = myRole === 'host' ? 'w' : 'b';
      if (state.turn !== myColor) return false;
    }
    return true;
  }

  function handlePointerDown(e) {
    if (destroyed || paused || finished) return;
    const p = toLogical(e);

    // Top bar hits
    if (p.y >= 10 && p.y <= 40) {
      if (p.x >= 16 && p.x <= 78) return resetMatch('coop_ai');
      if (p.x >= 82 && p.x <= 150) return resetMatch('duo');
      if (p.x >= 154 && p.x <= 204) return resetMatch('solo');
      if (p.x >= 212 && p.x <= 276) { hintMode = !hintMode; selected = -1; legalFromSel = []; ensureAnimLoop(); return; }
      if (p.x >= 280 && p.x <= 326) {
        if (history.length > 0 && mode !== 'duo') {
          state = history.pop();
          if (mode !== 'duo' && state.turn === 'b' && history.length > 0) state = history.pop();
          selected = -1; legalFromSel = []; pendingPromo = null; dragging = null;
          ensureAnimLoop();
        }
        return;
      }
    }

    // Promotion picker hit
    if (pendingPromo && p.y >= 184 && p.y <= 246) {
      const opts = ['q', 'r', 'b', 'n'];
      const pickIdx = Math.floor((p.x - 56) / 57);
      if (pickIdx >= 0 && pickIdx < 4) {
        commitMove({ from: pendingPromo.from, to: pendingPromo.to, promo: opts[pickIdx] });
      }
      return;
    }

    const sq = squareAt(p.x, p.y);
    if (sq < 0) return;

    // Hint arrow mode
    if (hintMode) {
      if (selected < 0) {
        selected = sq;
        pickupAt = performance.now();
      } else if (selected !== sq) {
        hintArrow = { from: selected, to: sq, who: myRole, at: Date.now() };
        broadcast({ type: 'chess_hint', from: selected, to: sq, isCursor: true, cursorOnly: true });
        emitProgress('Sent Hint Arrow!', 'Your partner sees your glowing suggestion.');
        selected = -1;
        hintMode = false;
      }
      ensureAnimLoop();
      return;
    }

    if (!canLocalControlTurn()) {
      triggerInvalidShake(sq);
      return;
    }

    // Tap destination square for already-selected piece
    const matchingMoves = legalFromSel.filter((m) => m.to === sq);
    if (matchingMoves.length > 0) {
      if (matchingMoves.length > 1 && matchingMoves[0].promo) {
        pendingPromo = { from: selected, to: sq };
        ensureAnimLoop();
        return;
      }
      commitMove(matchingMoves[0]);
      return;
    }

    const clickedPiece = state.cells[sq];
    if (clickedPiece && clickedPiece.color === state.turn) {
      selected = sq;
      pickupAt = performance.now();
      legalFromSel = getLegalMoves(state, state.turn).filter((m) => m.from === sq);
      dragging = {
        sq,
        piece: clickedPiece,
        x: p.x,
        y: p.y,
        sx: p.x,
        sy: p.y,
        vx: 0,
        vy: 0,
        rot: 0,
        moved: false,
        pointerId: e.pointerId,
        lastT: performance.now(),
      };
      hoverSq = sq;
      try { canvas.setPointerCapture?.(e.pointerId); } catch { /* ignore */ }
      sfx('woodClick');
      ensureAnimLoop();
      return;
    }

    // Clicked wrong piece or invalid target while piece selected -> shake feedback!
    if (selected >= 0) {
      triggerInvalidShake(selected);
    } else if (clickedPiece) {
      triggerInvalidShake(sq);
    }
    selected = -1;
    legalFromSel = [];
    ensureAnimLoop();
  }

  function handlePointerMove(e) {
    if (destroyed || paused) return;
    const p = toLogical(e);
    const sq = squareAt(p.x, p.y);
    if (isCoop && sq >= 0) {
      const nowMs = Date.now();
      if (nowMs - lastCursorSend >= 75) {
        lastCursorSend = nowMs;
        broadcast({ type: 'chess_cursor', isCursor: true, cursorOnly: true, sq });
      }
    }
    if (!dragging) return;
    const now = performance.now();
    const dt = Math.max(8, now - dragging.lastT);
    const dx = p.x - dragging.x;
    const dy = p.y - dragging.y;
    dragging.vx = dragging.vx * 0.45 + (dx / (dt / 16)) * 0.55;
    dragging.vy = dragging.vy * 0.45 + (dy / (dt / 16)) * 0.55;
    dragging.rot = clamp(dragging.vx * 0.032, -0.34, 0.34);
    dragging.x = p.x;
    dragging.y = p.y;
    dragging.lastT = now;
    if (Math.hypot(p.x - dragging.sx, p.y - dragging.sy) > 6) {
      dragging.moved = true;
    }
    hoverSq = sq;
    ensureAnimLoop();
  }

  function handlePointerUp(e) {
    if (!dragging) return;
    const d = dragging;
    dragging = null;
    hoverSq = -1;
    try { canvas.releasePointerCapture?.(e.pointerId); } catch { /* ignore */ }
    if (!d.moved) {
      // Short tap: leave piece lifted & wobbling so user can tap a target square
      ensureAnimLoop();
      return;
    }
    const p = toLogical(e);
    const sq = squareAt(p.x, p.y);
    const matchingMoves = sq >= 0 ? legalFromSel.filter((m) => m.to === sq) : [];
    if (matchingMoves.length > 0) {
      if (matchingMoves.length > 1 && matchingMoves[0].promo) {
        pendingPromo = { from: d.sq, to: sq };
        ensureAnimLoop();
        return;
      }
      commitMove(matchingMoves[0], { skipSlide: true });
      return;
    }
    // Dropped back on same square -> keep selected; dropped on illegal square -> shake error!
    if (sq !== d.sq) {
      triggerInvalidShake(d.sq);
      selected = -1;
      legalFromSel = [];
    }
    ensureAnimLoop();
  }

  ensurePieceImages(() => {
    if (!destroyed && !paused) ensureAnimLoop();
  });

  let unsubNet = null;
  if (isCoop && typeof coopOption.onEvent === 'function') {
    unsubNet = coopOption.onEvent((pkt) => {
      if (destroyed || !pkt || typeof pkt !== 'object') return;
      if (pkt.type === 'chess_cursor' && Number.isInteger(pkt.sq)) {
        partnerCursor = { sq: pkt.sq, at: Date.now() };
        ensureAnimLoop();
      } else if (pkt.type === 'chess_hint' && Number.isInteger(pkt.from) && Number.isInteger(pkt.to)) {
        hintArrow = { from: pkt.from, to: pkt.to, who: 'partner', at: Date.now() };
        sfx('pop');
        ensureAnimLoop();
      } else if (pkt.type === 'chess_move' && pkt.move) {
        if (pkt.mode) mode = pkt.mode;
        commitMove(pkt.move, { fromRemote: true });
      } else if (pkt.type === 'chess_state' && pkt.state) {
        if (pkt.mode) mode = pkt.mode;
        state = pkt.state;
        selected = -1; legalFromSel = []; pendingPromo = null; dragging = null; finished = false;
        ensureAnimLoop();
      } else if (pkt.type === 'chess_sync_req' && myRole === 'host') {
        broadcast({ type: 'chess_state', state, mode, turnSeq: state.turnSeq || 0 });
      }
    });
    if (myRole === 'guest') {
      broadcast({ type: 'chess_sync_req' });
    }
  }

  canvas.addEventListener('pointerdown', handlePointerDown);
  canvas.addEventListener('pointermove', handlePointerMove);
  canvas.addEventListener('pointerup', handlePointerUp);
  canvas.addEventListener('pointercancel', handlePointerUp);
  emitProgress('White Team Turn', isCoop ? 'Drag or tap pieces! Team up vs Master Miso.' : 'Drag or tap any White piece to play.');
  ensureAnimLoop();

  return {
    pause() { paused = true; if (aiTimer) { clearTimeout(aiTimer); aiTimer = null; } if (rafId) { cancelAnimationFrame(rafId); rafId = 0; } },
    resume() { paused = false; ensureAnimLoop(); scheduleAiIfNeeded(); },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      if (aiTimer) clearTimeout(aiTimer);
      if (rafId) cancelAnimationFrame(rafId);
      canvas.removeEventListener('pointerdown', handlePointerDown);
      canvas.removeEventListener('pointermove', handlePointerMove);
      canvas.removeEventListener('pointerup', handlePointerUp);
      canvas.removeEventListener('pointercancel', handlePointerUp);
      try { unsubNet?.(); } catch { /* ignore */ }
      canvas.width = 0;
      canvas.height = 0;
    },
    getState() { return cloneState(state); },
  };
}
