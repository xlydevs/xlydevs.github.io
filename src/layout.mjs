// Places the small circuits and routes every pad on a 0.3 grid with 45° corners. Writes layout.json.
// Nothing here is random at run time: the same board comes out every time.
import { writeFileSync } from 'node:fs';
import { B, P, HALF, segs } from './plan.mjs';

const G = 0.3, W = Math.round((B.x1 - B.x0) / G) + 1, H = Math.round((B.z1 - B.z0) / G) + 1;
const cell = new Int32Array(W * H); // 0 free, -1 never, n = owned by net n
const cx = (x) => Math.round((x - B.x0) / G), cz = (z) => Math.round((z - B.z0) / G), id = (i, j) => j * W + i;
const X = (c) => +(B.x0 + (c % W) * G).toFixed(2), Z = (c) => +(B.z0 + Math.floor(c / W) * G).toFixed(2);
const each = (x0, x1, z0, z1, f) => { for (let j = Math.max(0, Math.ceil((z0 - B.z0) / G - 1e-6)); j <= Math.min(H - 1, Math.floor((z1 - B.z0) / G + 1e-6)); j++) for (let i = Math.max(0, Math.ceil((x0 - B.x0) / G - 1e-6)); i <= Math.min(W - 1, Math.floor((x1 - B.x0) / G + 1e-6)); i++) f(id(i, j)); };
const wall = (...r) => each(...r, (c) => { cell[c] = -1; });
const empty = (...r) => { let ok = true; each(...r, (c) => { if (cell[c]) ok = false; }); return ok; };

wall(B.x0, B.x1, B.z0, B.z0 + 1.6); wall(B.x0, B.x1, B.z1 - 1.6, B.z1); wall(B.x0, B.x0 + 1.6, B.z0, B.z1); wall(B.x1 - 1.6, B.x1, B.z0, B.z1);
for (const x of [B.x0, B.x1]) for (const z of [B.z0, B.z1]) wall(x - 5.2, x + 5.2, z - 5.2, z + 5.2);
for (const [k, [x, z]] of Object.entries(P)) if (k !== 'hero') wall(x - HALF - 0.4, x + HALF + 0.4, z - 5.4, z + 5.8);
wall(-5.1, 5.1, -5.1, 5.1);
for (const s of segs) for (let i = 1; i < s.length; i++) { const [a, b] = [s[i - 1], s[i]], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.2); for (let t = 0; t <= n; t++) { const x = a[0] + ((b[0] - a[0]) * t) / n, z = a[1] + ((b[1] - a[1]) * t) / n; wall(x - 1.65, x + 1.65, z - 1.65, z + 1.65); } }
wall(P.openlive[0] - 5.4, P.openlive[0] + 5.4, -11.4, -5); // antenna

for (const [k, [x, z]] of Object.entries(P)) if (k !== 'hero') wall(x - 5.4, x + 5.4, z + 8, z + (z ? 11 : 10)); // names

let nets = 0, missed = 0; const traces = [], vias = [], parts = [], open = [];
const pad = (x, z, hw, hd) => { const n = ++nets; each(x - hw, x + hw, z - hd, z + hd, (c) => { cell[c] = n; }); return { x, z, n }; };
const D = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];

// Shortest path that prefers straight lines, never touches another net and only turns by 45°.
function route(from, own, goal, est = () => 0, limit = 60) {
  const best = new Map(), back = new Map(), heap = [];
  const push = (f, g, s) => { heap.push([f, g, s]); let i = heap.length - 1; while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
  const pop = () => { const r = heap[0], l = heap.pop(); if (heap.length) { heap[0] = l; let i = 0; for (;;) { let m = i; for (const k of [2 * i + 1, 2 * i + 2]) if (k < heap.length && heap[k][0] < heap[m][0]) m = k; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } } return r; };
  const s0 = id(cx(from.x), cz(from.z)); push(est(s0), 0, s0 * 9 + 8); best.set(s0 * 9 + 8, 0);
  while (heap.length) {
    const [, g, s] = pop(); if (g > best.get(s)) continue;
    const c = Math.floor(s / 9), d = s % 9, i = c % W, j = Math.floor(c / W);
    if (goal(c, g)) { const p = [c]; let q = s; while (back.has(q)) { q = back.get(q); p.push(Math.floor(q / 9)); } return p.reverse(); }
    if (g > limit) continue;
    for (let k = 0; k < 8; k++) {
      if (d < 8) { const t = Math.min((k - d + 8) % 8, (d - k + 8) % 8); if (t > 1) continue; }
      const a = i + D[k][0], b = j + D[k][1]; if (a < 0 || b < 0 || a >= W || b >= H) continue;
      const n = id(a, b), ok = (q) => cell[q] === 0 || own.has(cell[q]); if (!ok(n)) continue;
      if (k % 2 && !(ok(id(a, j)) && ok(id(i, b)))) continue;
      const ng = g + (k % 2 ? 1.414 : 1) + (d < 8 && d !== k ? 0.7 : 0), ns = n * 9 + k;
      if (ng < (best.get(ns) ?? 1e9)) { best.set(ns, ng); back.set(ns, s); push(ng + est(n), ng, ns); }
    }
  }
  return null;
}
function lay(path, net, w = 0) {
  const pts = []; path.forEach((c, i) => { cell[c] = net; if (i && i < path.length - 1 && path[i + 1] - c === c - path[i - 1]) return; pts.push([X(c), Z(c)]); }); traces.push(w ? [pts, w] : [pts]);
}
function join(a, b, limit = 400) {
  const t = id(cx(b.x), cz(b.z)), ti = t % W, tj = Math.floor(t / W);
  const p = route(a, new Set([a.n, b.n]), (c) => c === t, (c) => { const u = Math.abs((c % W) - ti), v = Math.abs(Math.floor(c / W) - tj); return Math.max(u, v) + 0.414 * Math.min(u, v); }, limit);
  if (!p) return false; a.done = b.done = true; lay(p, a.n); return true;
}
function toVia(a, min = 3, limit = 60) {
  const own = new Set([a.n]);
  const p = route(a, own, (c, g) => { if (g < min) return false; const i = c % W, j = Math.floor(c / W); for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) { const v = cell[id(i + x, j + y)]; if (v && !(own.has(v) && Math.max(Math.abs(x), Math.abs(y)) < 2)) return false; } return true; }, () => 0, limit);
  if (!p) { missed++; open.push(a); return; }
  lay(p, a.n); a.done = true; const c = p[p.length - 1]; each(X(c) - 0.3, X(c) + 0.3, Z(c) - 0.3, Z(c) + 0.3, (q) => { cell[q] = a.n; }); vias.push([X(c), Z(c)]);
}

// Ends every pad of the list in a via. When a pad gets boxed in, start over with that pad first.
function settle(loose) {
  const start = cell.slice(), n0 = traces.length, v0 = vias.length; const early = missed, lost = open.length; let best = null;
  for (let go = 0; go < 400 && !(best && best.missed === early); go++) {
    cell.set(start); traces.length = n0; vias.length = v0; missed = early; open.length = lost; const bad = [];
    for (const q of loose) { const m = missed; toVia(...q); if (missed > m) bad.push(q); else q[0].done = true; }
    if (!best || missed < best.missed) best = { missed, cell: cell.slice(), t: traces.slice(), v: vias.slice(), o: open.slice() };
    for (const q of bad) { loose.splice(loose.indexOf(q), 1); loose.splice(Math.floor((go % 5) * loose.length / 12), 0, q); q[1] = 2.5 + (go % 4); }
  }
  missed = best.missed; cell.set(best.cell); traces.splice(0, traces.length, ...best.t); vias.splice(0, vias.length, ...best.v); open.splice(0, open.length, ...best.o);
}

// Two neighbouring pins on the same net.
function tie(a, b) { for (let c = 0; c < cell.length; c++) if (cell[c] === a.n) cell[c] = b.n; a.n = b.n; a.done = true; traces.push([[[a.x, a.z], [b.x, b.z]]]); }

/* Small circuits */
const small = (t, x, z) => { parts.push([t, x, z, 0]); wall(x - 0.3, x + 0.3, z - 0.3, z + 0.3); return [pad(x - 0.6, z, 0.3, 0.3), pad(x + 0.6, z, 0.3, 0.3)]; };
const chips = [];
const kinds = {
  // A chip with three parts on each side.
  ic: { w: 6.3, d: 2.4, put(x, z) {
    parts.push(['ic', x, z, 0]); wall(x - 1.2, x + 1.2, z - 1.8, z + 1.8); const pins = [], later = [];
    for (const s of [-1, 1]) {
      const row = [-1.2, -0.6, 0, 0.6, 1.2].map((o) => pad(x + s * 1.8, z + o, 0.3, 0)); row[1].tie = row[0]; row[3].tie = row[4]; pins.push(row[1], row[3]);
      [0, 2, 4].forEach((r) => { const two = small((r + (s > 0)) % 4 ? 'c' : 'r', x + s * 3.9, z + r * 0.6 - 1.2), [near, far] = s < 0 ? [two[1], two[0]] : two; join(row[r], near); later.push(far); });
    }
    chips.push({ x, z, pins }); return later; } },
  // Supply: coil, big capacitor and tantalum on one wide track.
  power: { w: 4.8, d: 1.8, put(x, z) {
    const n = ++nets; each(x - 3.6, x + 3.6, z - 1.2, z + 1.2, (c) => { cell[c] = n; });
    parts.push(['coil', x - 3, z, 0], ['can', x, z, 0], ['tan', x + 3, z, 0]); traces.push([[[x - 3, z], [x + 3, z]], 0.9]);
    return [{ x: x - 3.6, z: z + 0.9, n }, { x: x + 3.6, z: z - 0.9, n }]; } },
  // Four resistors that share a line.
  bank: { w: 1.8, d: 2.7, put(x, z) {
    const all = [-1.8, -0.6, 0.6, 1.8].map((o) => small('r', x, z + o)); all.forEach((q) => { q[0].done = true; });
    traces.push([[[x - 0.6, z - 1.8], [x - 0.6, z + 1.8]]]); each(x - 0.9, x - 0.3, z - 1.8, z + 1.8, (c) => { cell[c] = all[3][0].n; });
    return [{ x: x - 0.6, z: z + 1.8, n: all[3][0].n }, ...all.map((q) => q[1])]; } },
};
const later = [], GAP = 3;
const fill = (x0, x1, z, order) => { let k = 0; for (let x = x0; x < x1; x = +(x + 0.3).toFixed(1)) { const t = kinds[order[k % order.length]]; if (empty(x - t.w, x + t.w, z - t.d, z + t.d)) { later.push(...t.put(x, z)); k++; x += t.w + GAP; } } };
fill(8.1, 88, -8.4, ['ic', 'bank', 'ic']); fill(68, 88, 0, ['power', 'bank']); fill(68, 84, 24.9, ['ic', 'bank']);
fill(-9, 66, 12.6, ['ic', 'power', 'ic', 'bank']);

settle(later.filter((a) => !a.done).map((a) => [a, 2])); // first, while there is room around them

/* Main chip: some pins go to the small chips, the rest to vias. */
const u1 = []; for (let s = 0; s < 4; s++) for (let i = 0; i < 16; i++) { const o = +(-4.5 + i * 0.6).toFixed(1); if (s === 1 && i >= 9 && i <= 14) continue; const [x, z] = [[o, 5.7], [5.7, o], [o, -5.7], [-5.7, o]][s]; u1.push(Object.assign(s % 2 ? pad(x, z, 0.6, 0) : pad(x, z, 0, 0.6), { s, i })); }
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
for (const c of [...chips].sort((a, b) => Math.hypot(a.x, a.z) - Math.hypot(b.x, b.z)).slice(0, 4)) for (const p of c.pins) { const q = u1.filter((k) => !k.done && k.i > 0 && k.i < 15).sort((a, b) => dist(a, p) - dist(b, p))[0]; if (!p.done && q) join(q, p, 160); }
for (let i = 0; i < chips.length; i++) for (let j = i + 1; j < chips.length; j++) if (Math.hypot(chips[i].x - chips[j].x, chips[i].z - chips[j].z) < 26) for (const a of chips[i].pins) { if (a.done) continue; const b = chips[j].pins.filter((q) => !q.done).sort((m, n) => dist(m, a) - dist(n, a))[0]; if (b) join(a, b, 130); }
// Spare pins of the small chips share their neighbour's net.
for (const c of chips) for (const a of c.pins) if (!a.done && a.tie) tie(a, a.tie);
const loose = [...chips.flatMap((c) => c.pins.map((a) => [a, 3])), ...u1.map((a) => [a, 3 + (a.i % 3) * 2.6])].filter(([a]) => !a.done);
settle(loose);
for (let turn = 0; turn < 3; turn++) for (const a of [...open]) { const b = u1.find((k) => u1.includes(a) && k.s === a.s && Math.abs(k.i - a.i) === 1 && !open.includes(k)); if (b) { tie(a, b); missed--; open.splice(open.indexOf(a), 1); } }

/* Check the result before trusting it: two nets may never share or cross a point. */
const owner = new Map(); let clash = 0;
traces.forEach(([pts], t) => { for (let i = 1; i < pts.length; i++) { const [a, b] = [pts[i - 1], pts[i]], n = Math.round(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])) / 0.15); for (let k = 0; k <= n; k++) { const x = a[0] + ((b[0] - a[0]) * k) / n, z = a[1] + ((b[1] - a[1]) * k) / n, key = `${Math.round(x / 0.15)},${Math.round(z / 0.15)}`; const net = cell[id(cx(a[0]), cz(a[1]))]; if (owner.has(key) && owner.get(key) !== net) clash++; owner.set(key, net); } } });
// Small copper dots fill the empty areas, as on a real board.
const dots = [], bare = (c) => { const i = c % W, j = Math.floor(c / W); for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) if (cell[id(i + x, j + y)] !== 0) return false; return true; };
for (let j = 6; j < H - 6; j += 3) for (let i = 6; i < W - 6; i += 3) if (bare(id(i, j))) dots.push([X(id(i, j)), Z(id(i, j))]);
console.log(`layout: ${parts.length} parts, ${traces.length} traces, ${vias.length} vias, ${missed} pads unrouted, ${clash} crossings`);
if (missed || clash) { console.log(JSON.stringify(open.map((a) => [a.x, a.z]))); process.exitCode = 1; }
writeFileSync('src/layout.json', JSON.stringify({ traces, vias, parts, dots }));
