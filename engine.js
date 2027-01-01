import { Chess } from './chess.js';

const VALUE = { p: 100, n: 310, b: 325, r: 500, q: 930, k: 0 };
const LEVELS = {
  2: { depth: 1, noise: 130, slip: 0.14 },
  3: { depth: 2, noise: 55, slip: 0.05 },
  4: { depth: 3, noise: 16, slip: 0 },
  5: { depth: 7, noise: 4, slip: 0 },
};
const MATE = 100000;
const HILL = new Set([51, 52, 67, 68]);

let board, type, checks, stopAt, nodes;

function evaluate() {
  let score = 0,
    heavy = 0;
  const kings = {};
  for (let i = 0; i < 120; i++) {
    if (i & 0x88) {
      i += 7;
      continue;
    }
    const p = board._board[i];
    if (!p) continue;
    const file = i & 7,
      rank = i >> 4,
      up = p.color === 'w' ? 7 - rank : rank,
      middle = 3.5 - Math.max(Math.abs(file - 3.5), Math.abs(rank - 3.5));
    let v = VALUE[p.type];
    if (p.type === 'p') v += up * up * 1.6 + (file > 1 && file < 6 ? up * 3 : 0);
    else if (p.type === 'n') v += middle * 14 - (up === 0 ? 12 : 0);
    else if (p.type === 'b') v += middle * 7 - (up === 0 ? 10 : 0);
    else if (p.type === 'r') v += up === 6 ? 22 : 0;
    else if (p.type === 'q') v += middle * 3;
    else kings[p.color] = { middle, up, file };
    if ('qr'.includes(p.type)) heavy++;
    score += p.color === 'w' ? v : -v;
  }
  for (const c of ['w', 'b']) {
    const k = kings[c];
    if (!k) continue;
    const s =
      type === 'hill'
        ? k.middle * 45
        : heavy > 2
          ? -k.up * 16 - k.middle * 12 + (k.file > 5 || k.file < 3 ? 18 : 0)
          : k.middle * 14;
    score += c === 'w' ? s : -s;
  }
  if (type === 'three') score += (checks.w * checks.w - checks.b * checks.b) * 90;
  return board._turn === 'w' ? score : -score;
}

const order = (m) =>
  (m.captured ? VALUE[m.captured] * 10 - VALUE[m.piece] + 2000 : 0) + (m.promotion ? 5000 : 0);
const pseudo = () => board._moves({ legal: false }).sort((a, b) => order(b) - order(a));

function search(depth, alpha, beta, ply) {
  if ((++nodes & 255) === 0 && performance.now() > stopAt) throw stopAt;
  const us = board._turn;
  if (depth <= 1 && ply < 14 && board._isKingAttacked(us)) depth++;
  const quiet = depth <= 0;
  if (quiet) {
    const s = evaluate();
    if (s >= beta || ply > 24) return s;
    if (s > alpha) alpha = s;
  }
  let legal = 0;
  for (const m of pseudo()) {
    if (quiet && !m.captured && !m.promotion) continue;
    const s = tryMove(m, us, () => -search(depth - 1, -beta, -alpha, ply + 1), ply);
    if (s === null) continue;
    legal++;
    if (s >= beta) return s;
    if (s > alpha) alpha = s;
  }
  if (!legal && !quiet) return board._isKingAttacked(us) ? -MATE + ply : 0;
  return alpha;
}

function tryMove(m, us, next, ply) {
  board._makeMove(m);
  let counted = false;
  try {
    if (board._isKingAttacked(us)) return null;
    if (type === 'hill' && m.piece === 'k' && HILL.has(m.to)) return MATE - ply;
    if (type === 'three' && board._isKingAttacked(board._turn)) {
      counted = true;
      if (++checks[us] >= 3) return MATE - ply;
    }
    return next();
  } finally {
    if (counted) checks[us]--;
    board._undoMove();
  }
}

function pick({ fen, level, kind, count, ms }) {
  const L = LEVELS[level] || LEVELS[3];
  board = new Chess(fen);
  type = kind;
  checks = { ...count };
  nodes = 0;
  stopAt = performance.now() + ms;
  const us = board._turn,
    moves = board._moves({ legal: true }).sort((a, b) => order(b) - order(a));
  if (!moves.length) return null;
  let best = moves[0];
  if (Math.random() < L.slip) best = moves[(Math.random() * moves.length) | 0];
  else {
    const nudge = new Map(moves.map((m) => [m, (Math.random() - 0.5) * 2 * L.noise]));
    try {
      for (let d = Math.min(L.depth, 1); d <= L.depth; d++) {
        let top = -Infinity,
          choice = null;
        for (const m of moves) {
          const s =
            tryMove(
              m,
              us,
              () => -search(d - 1, -Infinity, -(top === -Infinity ? top : top - 2 * L.noise), 1),
              0,
            ) + nudge.get(m);
          if (s > top) {
            top = s;
            choice = m;
          }
        }
        best = choice;
        moves.splice(moves.indexOf(choice), 1);
        moves.unshift(choice);
        if (top > MATE / 2) break;
      }
    } catch (e) {
      if (e !== stopAt) throw e;
    }
  }
  const name = (i) => 'abcdefgh'[i & 7] + (8 - (i >> 4));
  return { from: name(best.from), to: name(best.to), promotion: best.promotion, nodes };
}

function judge({ fen, kind, count, ms }) {
  board = new Chess(fen);
  type = kind;
  checks = { ...count };
  nodes = 0;
  stopAt = performance.now() + ms;
  const us = board._turn,
    moves = board._moves({ legal: true }).sort((a, b) => order(b) - order(a));
  if (!moves.length) return { cp: board.isCheckmate() ? -MATE : 0 };
  let best = moves[0],
    cp = 0;
  try {
    for (let d = 1; d <= 6; d++) {
      let top = -Infinity,
        choice = moves[0];
      for (const m of moves) {
        const s = tryMove(m, us, () => -search(d - 1, -Infinity, -top, 1), 0);
        if (s > top) {
          top = s;
          choice = m;
        }
      }
      best = choice;
      cp = top;
      moves.splice(moves.indexOf(choice), 1);
      moves.unshift(choice);
      if (Math.abs(top) > MATE / 2) break;
    }
  } catch (e) {
    if (e !== stopAt) throw e;
  }
  const name = (i) => 'abcdefgh'[i & 7] + (8 - (i >> 4));
  return { cp, from: name(best.from), to: name(best.to), promotion: best.promotion };
}

if (typeof self !== 'undefined' && typeof postMessage === 'function')
  self.onmessage = (e) =>
    postMessage({ id: e.data.id, out: e.data.job === 'judge' ? judge(e.data) : pick(e.data) });
export { pick, judge };
