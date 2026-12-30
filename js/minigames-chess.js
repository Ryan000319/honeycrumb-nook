// ==========================================================================
// Second Home: Cute Cozy Chess (#23)
// Full legal chess rules + Chibi Pastry Pieces + 3 Modes:
//   - Co-Op Team vs Master Miso (Cat AI) with live partner hint arrows
//   - Friendly Duo (1v1 host/partner turn-synced match)
//   - Solo vs Master Miso (Cat AI)
// Zero em-dashes, zero en-dashes, zero raw Unicode emojis.
// ==========================================================================

const INK = '#3B2820';
const BOARD_LIGHT = '#FFF7E8';
const BOARD_DARK = '#B8D4A8';
const BOARD_SEL = '#FFE27A';
const BOARD_LAST = '#FAD89A';
const BOARD_CHECK = '#F898A8';
const W = 340;
const H = 400;
const SQ = 38;
const BX = 18;
const BY = 54;

const PIECE_VALUES = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 20000 };
const PIECE_NAMES = { p: 'Sugar Bun', n: 'Croissant', b: 'Berry Cone', r: 'Cinnamon Roll', q: 'Macaron', k: 'Teapot King' };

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
  // Pawn attacks
  const pRow = byColor === 'w' ? tr + 1 : tr - 1;
  if (inBounds(pRow, tc - 1)) {
    const p = cells[idx(pRow, tc - 1)];
    if (p && p.color === byColor && p.type === 'p') return true;
  }
  if (inBounds(pRow, tc + 1)) {
    const p = cells[idx(pRow, tc + 1)];
    if (p && p.color === byColor && p.type === 'p') return true;
  }
  // Knight attacks
  const kJumps = [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]];
  for (const [dr, dc] of kJumps) {
    const nr = tr + dr; const nc = tc + dc;
    if (!inBounds(nr, nc)) continue;
    const p = cells[idx(nr, nc)];
    if (p && p.color === byColor && p.type === 'n') return true;
  }
  // King attacks
  for (let dr = -1; dr <= 1; dr += 1) {
    for (let dc = -1; dc <= 1; dc += 1) {
      if (dr === 0 && dc === 0) continue;
      const nr = tr + dr; const nc = tc + dc;
      if (!inBounds(nr, nc)) continue;
      const p = cells[idx(nr, nc)];
      if (p && p.color === byColor && p.type === 'k') return true;
    }
  }
  // Orthogonal sliders (R, Q)
  for (const [dr, dc] of [[1,0],[-1,0],[0,1],[0,-1]]) {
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
  // Diagonal sliders (B, Q)
  for (const [dr, dc] of [[1,1],[1,-1],[-1,1],[-1,-1]]) {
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
    for (const [dr, dc] of [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]]) {
      const nr = r + dr; const nc = c + dc;
      if (!inBounds(nr, nc)) continue;
      const t = state.cells[idx(nr, nc)];
      if (!t || t.color === enemy) moves.push({ from: fromIdx, to: idx(nr, nc) });
    }
  } else if (piece.type === 'b' || piece.type === 'r' || piece.type === 'q') {
    const dirs = [];
    if (piece.type !== 'r') dirs.push([1,1],[1,-1],[-1,1],[-1,-1]);
    if (piece.type !== 'b') dirs.push([1,0],[-1,0],[0,1],[0,-1]);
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
    // Castling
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

  // Update castling rights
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

// Hand-drawn chibi pastry chess pieces with warm comic outlines
function drawPastryPiece(ctx, piece, cx, cy, scale = 1) {
  const isW = piece.color === 'w';
  const body = isW ? '#FFF9EE' : '#7D5448';
  const shade = isW ? '#F2DFC0' : '#583830';
  const accent = isW ? '#F6A8B8' : '#E6B87A';
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  // Soft shadow
  ctx.fillStyle = 'rgba(59,40,32,0.22)';
  ctx.beginPath();
  ctx.ellipse(0, 12, 11, 3.8, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.lineWidth = 2;
  ctx.strokeStyle = INK;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  if (piece.type === 'p') {
    // Sugar Bun Pawn
    ctx.fillStyle = shade;
    ctx.beginPath();
    ctx.roundRect(-8, 4, 16, 7, 3.5);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.arc(0, -1, 8.5, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(0, -6.5, 3, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
  } else if (piece.type === 'r') {
    // Cinnamon Roll Rook
    ctx.fillStyle = shade;
    ctx.beginPath();
    ctx.roundRect(-10, -8, 20, 19, 4);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.roundRect(-11, -11, 22, 8, 3);
    ctx.fill(); ctx.stroke();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(0, 2, 4.2, 0, Math.PI * 1.6);
    ctx.stroke();
  } else if (piece.type === 'n') {
    // Croissant Knight
    ctx.fillStyle = shade;
    ctx.beginPath();
    ctx.roundRect(-9, 5, 18, 6, 3);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.moveTo(-9, 5);
    ctx.quadraticCurveTo(-11, -10, 0, -12);
    ctx.quadraticCurveTo(10, -12, 11, -2);
    ctx.quadraticCurveTo(5, 0, 2, 5);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(2.5, -5, 1.4, 0, Math.PI * 2);
    ctx.fill();
  } else if (piece.type === 'b') {
    // Berry Cone Bishop
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.moveTo(-9, 9);
    ctx.quadraticCurveTo(-9, -6, 0, -12);
    ctx.quadraticCurveTo(9, -6, 9, 9);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(0, -12.5, 3.2, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
  } else if (piece.type === 'q') {
    // Macaron Queen
    ctx.fillStyle = shade;
    ctx.beginPath();
    ctx.roundRect(-10, 5, 20, 6, 3);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.ellipse(0, -1, 10, 6.5, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.moveTo(-8, -7);
    ctx.lineTo(-4, -14);
    ctx.lineTo(0, -9);
    ctx.lineTo(4, -14);
    ctx.lineTo(8, -7);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
  } else if (piece.type === 'k') {
    // Crown Teapot King
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.roundRect(-10, -4, 20, 15, 7);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.moveTo(-6, -4);
    ctx.lineTo(-6, -11);
    ctx.lineTo(6, -11);
    ctx.lineTo(6, -4);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    // Cute cross finial
    ctx.beginPath();
    ctx.moveTo(0, -15); ctx.lineTo(0, -10);
    ctx.moveTo(-3, -13); ctx.lineTo(3, -13);
    ctx.stroke();
  }
  // Tiny cute smiling eyes on every piece except knight
  if (piece.type !== 'n') {
    ctx.fillStyle = isW ? INK : '#FFF7E8';
    ctx.beginPath();
    ctx.arc(-2.7, 1.5, 1.1, 0, Math.PI * 2);
    ctx.arc(2.7, 1.5, 1.1, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function startCozyChessGame(canvas, callbacks = {}, coopOption = null) {
  const ctx = canvas.getContext('2d');
  const isCoop = Boolean(coopOption && coopOption.enabled);
  const myRole = coopOption?.role === 'guest' ? 'guest' : 'host';
  const partnerName = String(coopOption?.partnerName || callbacks.partnerName || 'Partner').slice(0, 12);
  let mode = isCoop ? 'coop_ai' : 'solo'; // 'coop_ai' | 'duo' | 'solo'
  let aiLevel = 'cozy';
  let state = createInitialBoard();
  let history = [];
  let selected = -1;
  let legalFromSel = [];
  let pendingPromo = null; // { from, to }
  let hintMode = false;
  let hintArrow = null; // { from, to, who, at }
  let partnerCursor = { sq: -1, at: 0 };
  let aiTimer = null;
  let destroyed = false;
  let paused = false;
  let finished = false;
  let movesMade = 0;
  let rafId = 0;
  let lastCursorSend = 0;

  const sfx = (n) => { try { callbacks.onSound?.(n); } catch { /* ignore */ } };
  const emitProgress = (statusText, hintText) => {
    callbacks.onProgress?.({ statusText, hintText });
  };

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
    // Host-authoritative Master Miso AI in Co-Op prevents split-brain moves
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
    }, 520);
  }

  function finishMatch(status) {
    if (finished) return;
    finished = true;
    const won = status.winner === 'w' || (mode === 'duo' && ((myRole === 'host' && status.winner === 'w') || (myRole === 'guest' && status.winner === 'b')));
    const draw = status.winner === 'draw';
    const stars = won ? 3 : draw ? 2 : Math.max(1, movesMade >= 8 ? 1 : 0);
    const coins = won ? 65 : draw ? 42 : 24;
    const label = status.reason === 'checkmate'
      ? (status.winner === 'w' ? 'Cream Team Checkmate!' : 'Master Miso Wins!')
      : `Cozy Draw (${status.reason})`;
    emitProgress(label, 'Tap Play Again to start another cozy match!');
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

  function commitMove(move, { fromRemote = false, fromAi = false } = {}) {
    history.push(cloneState(state));
    if (history.length > 40) history.shift();
    state = applyMove(state, move);
    selected = -1;
    legalFromSel = [];
    pendingPromo = null;
    hintArrow = null;
    if (!fromAi) movesMade += 1;
    sfx(state.captured[opp(state.turn)].length > (history[history.length - 1]?.captured[opp(state.turn)].length || 0) ? 'pop' : 'woodClick');

    const status = getGameStatus(state);
    if (!fromRemote && !fromAi) {
      broadcast({ type: 'chess_move', move, turnSeq: state.turnSeq, commitTurn: true, state });
    } else if (!fromRemote && fromAi && myRole === 'host') {
      broadcast({ type: 'chess_state', state, turnSeq: state.turnSeq });
    }

    if (status.over) {
      finishMatch(status);
    } else {
      const turnLabel = state.turn === 'w' ? 'Cream Team Turn' : (mode === 'duo' ? 'Berry Turn' : 'Master Miso Thinking...');
      emitProgress(
        status.checked ? `${turnLabel} (Check!)` : turnLabel,
        mode === 'coop_ai' ? 'Tap Hint Arrow to suggest a move together!' : 'Tap any piece to move.'
      );
      scheduleAiIfNeeded();
    }
    draw();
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
    finished = false;
    movesMade = 0;
    broadcast({ type: 'chess_state', state, mode, turnSeq: 0, reset: true });
    emitProgress('Cream Team Turn', mode === 'coop_ai' ? 'Play together vs Master Miso Cat!' : 'Tap a piece to start.');
    draw();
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

  function draw() {
    if (destroyed) return;
    resize();
    ctx.clearRect(0, 0, W, H);
    // Warm cream background
    ctx.fillStyle = '#FFF3DC';
    ctx.fillRect(0, 0, W, H);

    drawTopBar();

    // Board comic border & offset shadow
    drawRounded(ctx, BX - 3, BY - 3, SQ * 8 + 6, SQ * 8 + 6, 10);
    ctx.fillStyle = INK;
    ctx.fill();
    drawRounded(ctx, BX - 5, BY - 5, SQ * 8 + 10, SQ * 8 + 10, 10);
    ctx.fillStyle = '#E6C296';
    ctx.fill();
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = INK;
    ctx.stroke();

    const checkKing = isInCheck(state, state.turn) ? findKing(state.cells, state.turn) : -1;

    for (let r = 0; r < 8; r += 1) {
      for (let c = 0; c < 8; c += 1) {
        const i = idx(r, c);
        const x = BX + c * SQ;
        const y = BY + r * SQ;
        let fill = (r + c) % 2 === 0 ? BOARD_LIGHT : BOARD_DARK;
        if (state.lastMove && (state.lastMove.from === i || state.lastMove.to === i)) fill = BOARD_LAST;
        if (i === selected) fill = BOARD_SEL;
        if (i === checkKing) fill = BOARD_CHECK;
        ctx.fillStyle = fill;
        ctx.fillRect(x, y, SQ, SQ);

        const isLegal = legalFromSel.some((m) => m.to === i);
        if (isLegal) {
          ctx.fillStyle = state.cells[i] ? 'rgba(240,125,143,0.45)' : 'rgba(59,40,32,0.25)';
          ctx.beginPath();
          ctx.arc(x + SQ / 2, y + SQ / 2, state.cells[i] ? 15 : 5.8, 0, Math.PI * 2);
          ctx.fill();
        }
        const p = state.cells[i];
        if (p) drawPastryPiece(ctx, p, x + SQ / 2, y + SQ / 2 + 1, 1);
      }
    }

    // Live partner cursor highlight
    if (isCoop && partnerCursor.sq >= 0 && Date.now() - partnerCursor.at < 4500) {
      const [pr, pc] = rc(partnerCursor.sq);
      ctx.save();
      ctx.strokeStyle = '#F07D8F';
      ctx.lineWidth = 2.6;
      ctx.strokeRect(BX + pc * SQ + 2, BY + pr * SQ + 2, SQ - 4, SQ - 4);
      ctx.restore();
    }

    // Glowing dashed "Try this?" partner hint arrow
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
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(ex, ey);
      ctx.stroke();
      ctx.setLineDash([]);
      const ang = Math.atan2(ey - sy, ex - sx);
      ctx.fillStyle = '#E85C7A';
      ctx.beginPath();
      ctx.moveTo(ex, ey);
      ctx.lineTo(ex - Math.cos(ang - 0.5) * 11, ey - Math.sin(ang - 0.5) * 11);
      ctx.lineTo(ex - Math.cos(ang + 0.5) * 11, ey - Math.sin(ang + 0.5) * 11);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Promotion picker overlay
    if (pendingPromo) {
      drawRounded(ctx, 56, 178, 228, 60, 14);
      ctx.fillStyle = '#FFFDF7';
      ctx.fill();
      ctx.lineWidth = 2.6;
      ctx.strokeStyle = INK;
      ctx.stroke();
      const opts = ['q', 'r', 'b', 'n'];
      opts.forEach((pt, idxO) => {
        drawPastryPiece(ctx, { type: pt, color: state.turn }, 86 + idxO * 56, 208, 1.08);
      });
    }

    // Bottom status bar (Master Miso AI / Duo status)
    drawRounded(ctx, 18, 366, 304, 24, 12);
    ctx.fillStyle = '#FFFDF7';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = INK;
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.font = '800 10.5px Quicksand, Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const selInfo = selected >= 0 && state.cells[selected] ? ` | ${PIECE_NAMES[state.cells[selected].type]}` : '';
    const msg = mode === 'coop_ai'
      ? `Team vs Master Miso (${partnerName})${selInfo}`
      : mode === 'duo'
        ? `${state.turn === 'w' ? 'Cream (Host)' : 'Berry (Partner)'} Turn${selInfo}`
        : `Solo vs Master Miso (${aiLevel})${selInfo}`;
    ctx.fillText(msg, W / 2, 378);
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

  function handlePointerMove(e) {
    if (!isCoop || destroyed || paused) return;
    const now = Date.now();
    if (now - lastCursorSend < 75) return;
    const p = toLogical(e);
    const sq = squareAt(p.x, p.y);
    if (sq >= 0) {
      lastCursorSend = now;
      broadcast({ type: 'chess_cursor', isCursor: true, cursorOnly: true, sq });
    }
  }

  function handlePointerDown(e) {
    if (destroyed || paused || finished) return;
    const p = toLogical(e);
    // Top bar hits
    if (p.y >= 10 && p.y <= 40) {
      if (p.x >= 16 && p.x <= 78) return resetMatch('coop_ai');
      if (p.x >= 82 && p.x <= 150) return resetMatch('duo');
      if (p.x >= 154 && p.x <= 204) return resetMatch('solo');
      if (p.x >= 212 && p.x <= 276) { hintMode = !hintMode; selected = -1; legalFromSel = []; draw(); return; }
      if (p.x >= 280 && p.x <= 326) {
        if (history.length > 0 && mode !== 'duo') {
          state = history.pop();
          if (mode !== 'duo' && state.turn === 'b' && history.length > 0) state = history.pop();
          selected = -1; legalFromSel = []; pendingPromo = null; draw();
        }
        return;
      }
    }

    // Promotion picker hit
    if (pendingPromo && p.y >= 178 && p.y <= 238) {
      const opts = ['q', 'r', 'b', 'n'];
      const pickIdx = Math.floor((p.x - 58) / 56);
      if (pickIdx >= 0 && pickIdx < 4) {
        commitMove({ from: pendingPromo.from, to: pendingPromo.to, promo: opts[pickIdx] });
      }
      return;
    }

    const sq = squareAt(p.x, p.y);
    if (sq < 0) return;

    // Hint arrow mode: draw glowing "Try this?" arrow for partner
    if (hintMode) {
      if (selected < 0) {
        selected = sq;
      } else if (selected !== sq) {
        hintArrow = { from: selected, to: sq, who: myRole, at: Date.now() };
        broadcast({ type: 'chess_hint', from: selected, to: sq, isCursor: true, cursorOnly: true });
        emitProgress('Sent Hint Arrow!', 'Your partner sees your glowing suggestion.');
        selected = -1;
        hintMode = false;
      }
      draw();
      return;
    }

    // Turn gating
    if ((mode === 'solo' || mode === 'coop_ai') && state.turn === 'b') return;
    if (mode === 'duo' && isCoop) {
      const myColor = myRole === 'host' ? 'w' : 'b';
      if (state.turn !== myColor) return;
    }

    const matchingMoves = legalFromSel.filter((m) => m.to === sq);
    if (matchingMoves.length > 0) {
      if (matchingMoves.length > 1 && matchingMoves[0].promo) {
        pendingPromo = { from: selected, to: sq };
        draw();
        return;
      }
      commitMove(matchingMoves[0]);
      return;
    }

    const clickedPiece = state.cells[sq];
    if (clickedPiece && clickedPiece.color === state.turn) {
      selected = sq;
      legalFromSel = getLegalMoves(state, state.turn).filter((m) => m.from === sq);
      sfx('woodClick');
    } else {
      selected = -1;
      legalFromSel = [];
    }
    draw();
  }

  let unsubNet = null;
  if (isCoop && typeof coopOption.onEvent === 'function') {
    unsubNet = coopOption.onEvent((pkt) => {
      if (destroyed || !pkt || typeof pkt !== 'object') return;
      if (pkt.type === 'chess_cursor' && Number.isInteger(pkt.sq)) {
        partnerCursor = { sq: pkt.sq, at: Date.now() };
        draw();
      } else if (pkt.type === 'chess_hint' && Number.isInteger(pkt.from) && Number.isInteger(pkt.to)) {
        hintArrow = { from: pkt.from, to: pkt.to, who: 'partner', at: Date.now() };
        sfx('pop');
        draw();
      } else if (pkt.type === 'chess_move' && pkt.move) {
        if (pkt.mode) mode = pkt.mode;
        commitMove(pkt.move, { fromRemote: true });
      } else if (pkt.type === 'chess_state' && pkt.state) {
        if (pkt.mode) mode = pkt.mode;
        state = pkt.state;
        selected = -1; legalFromSel = []; pendingPromo = null; finished = false;
        draw();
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
  emitProgress('Cream Team Turn', isCoop ? 'Play together vs Master Miso Cat!' : 'Tap any Cream piece to play.');
  draw();

  return {
    pause() { paused = true; if (aiTimer) { clearTimeout(aiTimer); aiTimer = null; } },
    resume() { paused = false; draw(); scheduleAiIfNeeded(); },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      if (aiTimer) clearTimeout(aiTimer);
      if (rafId) cancelAnimationFrame(rafId);
      canvas.removeEventListener('pointerdown', handlePointerDown);
      canvas.removeEventListener('pointermove', handlePointerMove);
      try { unsubNet?.(); } catch { /* ignore */ }
      canvas.width = 0;
      canvas.height = 0;
    },
    getState() { return cloneState(state); },
  };
}
