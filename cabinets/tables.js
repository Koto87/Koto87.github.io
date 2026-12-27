// Kitchen tables and benches: solid wood tops in several shapes, on real table bases. All sizes in inches.
// A table is a cabinet record with type 'desk' and `tbl` set to one of BASES. Anything left out gets a sensible size from spec().
// x runs along the length, y up from the floor, z from the back edge to the front.
(function () {
const { DEF, matOf, mort, fmt } = Cab;
// ---------- wood ----------
const WOODS = { pine: ['Pine', '#dfb878'], ro: ['Red oak', '#cf9f6c'], wo: ['White oak', '#cdb083'], hm: ['Hard maple', '#ecd6aa'], ch: ['Cherry', '#b06c42'], wa: ['Walnut', '#70503a'], po: ['Poplar', '#d5c897'] };
const THICK = { 4: [.75, '4/4'], 6: [1.25, '6/4'], 8: [1.75, '8/4'] };
for (const w in WOODS) if (w !== 'pine') for (const t in THICK) DEF.lib.push({ id: w + t, kind: 'solid', name: `${WOODS[w][0]}, ${THICK[t][1]}`, t: THICK[t][0], price: 0, c: WOODS[w][1], tbl: true });
DEF.lib.push({ id: 'p2x8', kind: 'stick', name: 'Pine 2x8', t: 1.5, W: 7.25, L: 96, price: 0, c: '#a8743c', tbl: true });
DEF.libv = 2; Object.assign(DEF, { pLeaf: 0, pSup: 0, pHair: 0 });
const FINISH = { '': ['Natural', ''], light: ['Light stain', '#d9b380'], medium: ['Medium brown stain', '#a06a3c'], dark: ['Dark brown stain', '#5b3b27'], gray: ['Weathered gray stain', '#a49a8b'], white: ['White paint', '#f2f0ea'], black: ['Black paint', '#2d2d30'], slate: ['Gray paint', '#868c94'], navy: ['Navy paint', '#33465f'], sage: ['Sage green paint', '#8b9c85'] };
const painted = f => /paint/.test((FINISH[f] || FINISH[''])[0]);
const SHAPES = { rect: 'Rectangle', soft: 'Rounded corners', race: 'Rounded ends', oval: 'Oval', round: 'Round' };
const BASES = {
  turned: ['Turned legs', 'Classic farmhouse legs and an apron'], square: ['Square legs', 'Thick straight legs and an apron'], taper: ['Tapered legs', 'Shaker style, slim at the foot'], splay: ['Splayed legs', 'Mid-century, angled outward'],
  trestle: ['Trestle', 'A post at each end and a long wedged rail'], xbase: ['X base', 'Crossed legs at each end'], pedestal: ['Pedestal', 'One center post, so no legs in the way'], double: ['Double pedestal', 'Two posts for a long top'],
  slab: ['Slab ends', 'Solid wood panels to the floor'], hairpin: ['Hairpin legs', 'Steel legs you buy and screw on']
};
const FOUR = ['turned', 'square', 'taper', 'splay'], SPLAY = 8 * Math.PI / 180, HAIR = 28;
const FITS = { round: [...FOUR, 'pedestal'], oval: [...FOUR, 'pedestal', 'double'], race: [...FOUR, 'trestle', 'xbase', 'pedestal', 'double'] }, basesFor = shape => FITS[shape] || Object.keys(BASES);
const bench = c => c.bench || c.H < 26 && c.D < 20, up8 = v => Math.ceil(v * 8 - 1e-6) / 8, r16 = v => Math.round(v * 16) / 16, near = (a, b) => Math.abs(a - b) < 1e-6;
// Every size a table needs, with the ones that were not set worked out from its base and length
function spec(c) {
  const b = c.tbl in BASES ? c.tbl : 'square', B = bench(c), pine = (c.wood || 'pine') === 'pine', bp = (c.base || c.wood || 'pine') === 'pine', big = c.W >= 80, shape = c.shape || 'rect', curved = shape === 'round' || shape === 'oval';
  const d = {
    tbl: b, wood: 'pine', base: c.wood || 'pine', shape: 'rect', fin: '', paint: '', topT: 6, edge: 'eased', bread: false, cr: 3, low: 'none', col: 'turned', leaf: 0, posts: 1,
    legS: { turned: B ? 2.5 : 3.25, square: B ? 2.5 : 3.25, taper: B ? 2 : big ? 2.75 : 2.5, splay: B ? 2 : 2.25, trestle: bp ? B ? 2.75 : 3.25 : 3, xbase: B ? 2.75 : 3.25, pedestal: c.W > 46 ? 5.25 : c.W < 32 ? 3.5 : 4.5, double: 4.5, slab: 1.25, hairpin: .5 }[b],
    apH: B ? 2.75 : big ? 4.5 : 3.75, lowY: B ? 4 : c.H > 33 ? 8 : 5
  };
  if (bp && b !== 'pedestal' && b !== 'double') d.legS = { turned: B ? 2.75 : 3.25, square: B ? 2.75 : 3.25, taper: 2.75, splay: 2.5 }[b] || d.legS;
  const e = B ? 1 : 1.5; d.oh = curved ? 3 : { trestle: B ? 1 : 3, xbase: B ? 1 : 3, slab: B ? 1 : 2, hairpin: 2.5 }[b] ?? e;
  d.ohEnd = curved ? 3 : { trestle: Math.max(B ? 6 : 10, r16(c.W * .15)), xbase: Math.max(B ? 6 : 9, r16(c.W * .13)), slab: B ? 3 : 6, hairpin: 4 }[b] ?? (shape === 'race' ? r16(c.D * .3) : e);
  const s = { ...d }; for (const k in d) if (c[k] !== undefined && c[k] !== '' && c[k] !== null) s[k] = c[k];
  if (shape === 'round') s.D = c.W; if (!['rect', 'soft'].includes(shape) || s.leaf > 0) s.bread = false; if (curved || s.tbl !== 'taper' && s.tbl !== 'square' && s.tbl !== 'turned') s.leaf = 0;
  if (pine) s.topT = 6; if (b === 'turned') s.low = 'none'; s.pine = pine; s.bp = s.base === 'pine'; s.B = B; s.W = c.W; s.D = shape === 'round' ? c.W : c.D; s.H = c.H; s.t = s.pine ? 1.375 : THICK[s.topT][0]; return s;
}
// ---------- shapes ----------
// A part's box can carry its true shape in `s`: loft (one outline at the bottom, one at the top), x or z (an outline pushed along that direction), or lathe
const arc = (n, f) => Array.from({ length: n }, (_, i) => f(i / n * 2 * Math.PI));
function outline(s, W, D) {
  if (s === 'round' || s === 'oval') return arc(72, a => [W / 2 + W / 2 * Math.cos(a), D / 2 + D / 2 * Math.sin(a)]);
  return null;
}
function topShape(s) {
  const { W, D } = s, curved = s.shape === 'round' || s.shape === 'oval', r = s.shape === 'race' ? Math.min(W, D) / 2 : s.shape === 'soft' ? Math.min(s.cr, D / 2) : 0;
  const pts = outline(s.shape, W, D) || (r ? [[W - r, D - r, 0], [r, D - r, 1], [r, r, 2], [W - r, r, 3]].flatMap(([x, z, q]) => Array.from({ length: 13 }, (_, i) => { const a = (q + i / 12) * Math.PI / 2; return [x + r * Math.cos(a), z + r * Math.sin(a)]; })) : [[0, 0], [W, 0], [W, D], [0, D]].reverse());
  // The same outline set in by i, point by point, for a beveled underside
  const inset = i => ([x, z]) => {
    if (curved) { const u = (x - W / 2) / (W / 2 - i), v = (z - D / 2) / (D / 2 - i), k = Math.hypot(u, v); return k <= 1 ? [x, z] : [W / 2 + u / k * (W / 2 - i), D / 2 + v / k * (D / 2 - i)]; }
    const q = Math.max(r, i), cx = Math.min(W - q, Math.max(q, x)), cz = Math.min(D - q, Math.max(q, z)), dx = x - cx, dz = z - cz, l = Math.hypot(dx, dz), m = q - i; if (r <= i) return [Math.min(W - i, Math.max(i, x)), Math.min(D - i, Math.max(i, z))]; return l <= m ? [x, z] : [cx + dx / l * m, cz + dz / l * m];
  };
  const inside = (x, z, i = 0) => { if (curved) return ((x - W / 2) / (W / 2 - i)) ** 2 + ((z - D / 2) / (D / 2 - i)) ** 2 <= 1 + 1e-6; const p = inset(i)([x, z]); return x >= -1e-6 && z >= -1e-6 && x <= W + 1e-6 && z <= D + 1e-6 && Math.hypot(p[0] - x, p[1] - z) < 1e-6; };
  return { pts, inset, inside };
}
// Cut a convex outline down to the part between lo and hi on one axis
function clip(pts, ax, lo, hi) {
  for (const [lim, sg] of [[lo, 1], [hi, -1]]) { const out = [], ok = p => (p[ax] - lim) * sg >= -1e-9; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; if (ok(p)) out.push(p); if (ok(p) !== ok(q)) { const k = (lim - p[ax]) / (q[ax] - p[ax]); out.push([p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k]); } }); pts = out; }
  return pts.filter((p, i) => { const q = pts[(i + 1) % pts.length]; return Math.hypot(p[0] - q[0], p[1] - q[1]) > 1e-6; });
}
const span = (a, k) => { const v = a.map(p => p[k]), lo = Math.min(...v); return [lo, Math.max(...v) - lo]; };
const bx = (x, y, z, w, h, d) => [x, y, z, w, h, d];
const loft = (y, h, b, t) => { const a = [...b, ...t], X = span(a, 0), Z = span(a, 1); return Object.assign([X[0], y, Z[0], X[1], h, Z[1]], { s: { k: 'loft', b, t } }); };
const pushX = (x, w, p) => { const Z = span(p, 0), Y = span(p, 1); return Object.assign([x, Y[0], Z[0], w, Y[1], Z[1]], { s: { k: 'x', p } }); }; // p: [z, y]
const pushZ = (z, d, p) => { const X = span(p, 0), Y = span(p, 1); return Object.assign([X[0], Y[0], z, X[1], Y[1], d], { s: { k: 'z', p } }); }; // p: [x, y]
const lathe = (x, z, y, h, r, prof) => Object.assign([x - r, y, z - r, 2 * r, h, 2 * r], { s: { k: 'lathe', c: [x, z], p: prof.map(([a, b]) => [y + a * h, b * r]) } });
const many = a => { if (a.length === 1) return a[0]; const lo = [0, 1, 2].map(k => Math.min(...a.map(q => q[k]))), hi = [0, 1, 2].map(k => Math.max(...a.map(q => q[k] + q[k + 3]))); return Object.assign([...lo, ...hi.map((v, k) => v - lo[k])], { multi: a }); };
const sq = (cx, cz, s) => [[cx - s / 2, cz - s / 2], [cx + s / 2, cz - s / 2], [cx + s / 2, cz + s / 2], [cx - s / 2, cz + s / 2]];
// [share of the height, share of the full radius], from the floor up
const TURN = [[0, .56], [.012, .66], [.05, .8], [.085, .8], [.115, .64], [.128, .5], [.142, .5], [.15, .62], [.168, .68], [.186, .62], [.196, .48], [.3, .6], [.45, .76], [.58, .9], [.66, .97], [.72, .98], [.775, .9], [.815, .72], [.838, .58], [.85, .58], [.86, .76], [.885, .84], [.91, .76], [.92, .6], [.936, .6], [.95, .88], [.975, .97], [1, .97]];
const COLUMN = [[0, .98], [.05, .98], [.075, .8], [.1, .8], [.13, .96], [.2, 1], [.28, .93], [.4, .72], [.55, .58], [.7, .54], [.8, .56], [.83, .7], [.86, .76], [.89, .7], [.92, .62], [.95, .88], [1, .92]];

function buildTable(c, S) {
  const s = spec(c), { W, D, H, t } = s, parts = [], warn = [], dom = [], legs = [], facts = [], hw = { hinge: 0, slide: 0, pull: 0, pin: 0, band: 0, dom: 0, clip: 0, leaf: 0, sup: 0, hair: 0 }, units = { drawers: [], doors: [], swing: {} };
  const fail = m => ({ parts: [], hw, dado: [], dom: [], legs: [], units, facts: [], spec: s, warn: [m], bad: true }), y1 = H - t, M = (w, n) => matOf(S, w === 'pine' ? { 4: 'pine34', 6: 'p2x8', 8: 'p2x4' }[n] : w + n, w === 'pine' && n !== 4 ? 'stick' : 'solid', w === 'pine' ? { 4: 'pine34', 6: 'p2x8', 8: 'p2x4' }[n] : w + n);
  if (!(W >= 18) || !(D >= 9) || !(H >= 12)) return fail('This is too small for a table. Check the length, width and height.');
  const tint = (f, w, n) => FINISH[f] && FINISH[f][1] || (w === 'pine' ? WOODS.pine[1] : M(w, n).c), Tc = tint(s.fin, s.wood, s.topT), Bc = tint(s.paint, s.base, 8);
  const add = (name, m, L, Wd, boxes, note, group, qty) => parts.push({ name, mat: 'solid', m, L, W: Wd, qty: qty || boxes.length, boxes, note: note || '', group, tint: group === 'top' ? Tc : Bc, paint: painted(group === 'top' ? s.fin : s.paint) });
  const joint = (name, ends, w, leg) => { const at = mort(w, S); dom.push({ name, ends, w, at, leg }); hw.dom += ends * at.length; };
  const T = .75, rough = S.legRough, apM = M(s.base, 4), F = topShape(s);

  // ---------- top ----------
  const tm = M(s.wood, s.topT), bev = s.edge === 'bevel' ? Math.min(1, t * .8) : 0, bw = s.bread ? s.pine ? Math.min(5, 7) : 4.5 : 0, tongue = 1, Lc = W - 2 * bw, usable = s.pine ? tm.W - S.millW : 6;
  const cut = (pts, x0, x1, z0, z1) => clip(clip(pts, 0, x0, x1), 1, z0, z1), clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  // The beveled underside of one board. Its glue lines stay straight, so it never reaches into the board beside it.
  const under = (p, x0, x1, z0, z1) => { const low = cut(F.pts.map(F.inset(bev)), x0, x1, z0, z1), lines = [[1, z0, 0], [1, z1, D], [0, x0, 0], [0, x1, W]].filter(l => !near(l[1], l[2]));
    return p.map(a => { for (const [k, v] of lines) if (near(a[k], v)) { const on = low.filter(q => near(q[k], v)).sort((m, n) => Math.abs(m[1 - k] - a[1 - k]) - Math.abs(n[1 - k] - a[1 - k]))[0]; if (on) return on; } const q = F.inset(bev)(a); return [clamp(q[0], x0, x1), clamp(q[1], z0, z1)]; }); };
  const board = (x0, x1, z0, z1, i) => { const p = cut(F.pts, x0, x1, z0, z1), y = y1, q = bev ? many([loft(y, t * .6, under(p, x0, x1, z0, z1), p), loft(y + t * .6, t * .4, p, p)]) : loft(y, t, p, p); (q.multi || [q]).forEach(b => b.v = [0, .035, -.03, .015, -.045, .03, -.015][i % 7]); return q; };
  const section = (name, z0, z1, what) => { const d = z1 - z0, n = Math.max(1, Math.ceil(d / usable - 1e-6)), w = d / n; add(name, tm, Lc + (bw ? 2 * tongue : 0) + rough, s.pine ? tm.W : up8(w) + .125, Array.from({ length: n }, (_, i) => board(bw, W - bw, z0 + i * w, z0 + (i + 1) * w, i)), `${s.pine ? `Joint the edges and rip to ${fmt(up8(w))}. ` : ''}${n > 1 ? `Edge glue ${n} for ${what}.` : `One board for ${what}.`}`, 'top'); return n; };
  if (s.pine && Lc + (bw ? 2 : 0) + rough > tm.L + .01) warn.push(`Pine 2x8s come ${fmt(tm.L)} long in this app. ${bw ? 'Shorten the table a little' : 'Add breadboard ends or shorten the table'}, or enter longer boards under Materials.`);
  if (!s.pine && Lc + rough > 144) warn.push(`Hardwood boards longer than ${fmt(144)} are hard to find. Ask your lumber dealer first.`);
  const Dc = D - 2 * s.leaf, zl = s.leaf; if (s.leaf && Dc < 14) return fail('The drop leaves leave too little table between them. Make the leaves narrower.');
  let nb = section('Top board', zl, D - zl, s.leaf ? 'the center of the top' : 'the top');
  if (s.leaf) { nb = section('Leaf board', 0, zl, 'each leaf'); const p = parts[parts.length - 1]; p.boxes.push(...Array.from({ length: nb }, (_, i) => board(0, W, D - zl + i * zl / nb, D - zl + (i + 1) * zl / nb, i + 2))); p.qty = p.boxes.length; hw.leaf = Math.max(2, Math.ceil(W / 20)); hw.sup = 2; if (s.leaf > 14) warn.push(`Leaves wider than ${fmt(14)} need longer supports than the ones priced here.`); }
  if (bw) add('Breadboard end', tm, D + rough, s.pine ? tm.W : bw + .125, [[0, bw], [W - bw, W]].map(([a, b], i) => board(a, b, 0, D, i + 3)), `${s.pine ? `Rip to ${fmt(bw)}. ` : ''}Cut a groove for a ${fmt(tongue)} tongue. Glue only the middle, and peg the ends in slotted holes so the top can move.`, 'top');

  // ---------- square stock glued up from boards ----------
  // Returns what one piece is cut from, and lists it as rough boards
  const stock = (name, len, th, wd, boxes, note, each) => {
    let m = M(s.base, 8), use = s.bp ? m.t - S.millT : m.t; if (s.bp && wd > m.W - S.millW + 1e-6) { m = matOf(S, 'p2x6', 'stick', 'p2x6'); use = m.t - S.millT; } if (s.bp && wd > m.W - S.millW + 1e-6) { m = matOf(S, 'p2x8', 'stick', 'p2x8'); use = m.t - S.millT; }
    const n = Math.max(1, Math.ceil(th / use - 1e-6)); legs.push({ name, qty: boxes.length, L: len, t: th, w: wd, n });
    add(name, m, len + rough, s.bp ? m.W : wd + S.millW, boxes, `${n > 1 ? `Glue ${n === 2 ? 'two' : n === 3 ? 'three' : n} together, face to face, then mill` : 'Mill'} to ${fmt(th)} × ${fmt(wd)} and cut to ${fmt(len)}.${note ? ' ' + note : ''}`, 'leg', boxes.length * n);
    if (s.bp && wd > m.W - S.millW + 1e-6) warn.push(`${name}: ${fmt(wd)} is wider than a 2x8. Pick a smaller size or a hardwood base.`);
  };
  const b = s.tbl, ls = s.legS, k = s.apH; let knee = y1, stance = null;

  if (FOUR.includes(b)) {
    // ---------- four legs and an apron ----------
    const curved = s.shape === 'round' || s.shape === 'oval', sp = b === 'splay', ft = b === 'taper' ? Math.max(1, r16(ls * .5)) : sp ? Math.max(1, r16(ls * .55)) : ls, dx = sp ? Math.tan(SPLAY) * y1 : 0;
    const X0 = curved ? W / 2 - (W / 2 - s.oh) * Math.SQRT1_2 : s.ohEnd, Z0 = zl + (curved ? D / 2 - (D / 2 - s.oh) * Math.SQRT1_2 : s.oh), ix = sp ? X0 + ft / 2 + dx : X0 + ls / 2, iz = sp ? Z0 + ft / 2 + dx : Z0 + ls / 2; // centers of the back left leg, at the top
    const at = [[1, 1], [-1, 1], [1, -1], [-1, -1]].map(([sx, sz]) => ({ sx, sz, x: sx > 0 ? ix : W - ix, z: sz > 0 ? iz : D - iz })), clearX = W - 2 * ix - ls, clearZ = D - 2 * iz - ls;
    if (clearX < 6 || clearZ < 3) return fail('There is no room between these legs. Use smaller legs or a bigger table.');
    if (y1 < k + 8) return fail('This is too low for the apron. Raise the table or make the apron shorter.');
    if (!sp && at.some(l => !F.inside(l.x - l.sx * ls / 2, l.z - l.sz * ls / 2))) warn.push('The legs stick out past the shaped top. Set the legs in farther from the ends.');
    const yb = y1 - k - 1; // square block at the top of a tapered or turned leg
    // Center and half width of a leg at height y, in x or z
    const line = (y, c0) => sp ? { c: c0 - dx * (1 - y / y1), h: (ft + (ls - ft) * y / y1) / 2 } : b === 'taper' && y < yb ? (w => ({ c: c0 - (ls - w) / 2, h: w / 2 }))(ft + (ls - ft) * y / yb) : { c: c0, h: ls / 2 };
    const inX = y => { const l = line(y, ix); return l.c + l.h; }, inZ = y => { const l = line(y, iz); return l.c + l.h; }, midZ = y => line(y, iz).c, midX = y => line(y, ix).c;
    const len = sp ? Math.hypot(y1, dx, dx) : y1, deg = 8;
    stock('Leg', len, ls, ls, at.map(l => {
      if (b === 'square') return bx(l.x - ls / 2, 0, l.z - ls / 2, ls, y1, ls);
      if (sp) return loft(0, y1, sq(l.x - l.sx * dx, l.z - l.sz * dx, ft), sq(l.x, l.z, ls));
      const top = bx(l.x - ls / 2, yb, l.z - ls / 2, ls, y1 - yb, ls);
      if (b === 'taper') return many([loft(0, yb, sq(l.x - l.sx * (ls - ft) / 2, l.z - l.sz * (ls - ft) / 2, ft), sq(l.x, l.z, ls)), top]);
      return many([lathe(l.x, l.z, 0, yb, ls / 2, TURN), top]);
    }), b === 'taper' ? `Taper the two inside faces to ${fmt(ft)} at the foot, starting ${fmt(k + 1)} down from the top.` : sp ? `Taper all four faces to ${fmt(ft)} at the foot. Cut both ends at ${deg}° both ways.` : b === 'turned' ? `Leave the top ${fmt(k + 1)} square and turn the rest. No lathe? Buy turned legs this size.` : 'Ease the corners.');
    // Rails between legs. Their ends follow the legs, so they are angled on splayed and tapered legs.
    const railX = (y, h, th, z) => pushZ(z, th, [[inX(y), y], [W - inX(y), y], [W - inX(y + h), y + h], [inX(y + h), y + h]]), railZ = (y, h, th, x) => pushX(x, th, [[inZ(y), y], [D - inZ(y), y], [D - inZ(y + h), y + h], [inZ(y + h), y + h]]);
    const ya = y1 - k, set = !sp && ls > T + .5 ? .25 : 0, az = set ? iz - ls / 2 + set : midZ(ya + k / 2) - T / 2, ax = set ? ix - ls / 2 + set : midX(ya + k / 2) - T / 2, ang = sp ? ` Cut the ends at ${deg}°, long side down.` : '';
    add('Long apron', apM, W - 2 * inX(ya), k, [az, D - az - T].map(z => railX(ya, k, T, z)), `Between the legs, ${set ? `set ${fmt(set)} back from the leg faces` : 'centered on the legs'}.${ang}`, 'rail');
    add('End apron', apM, D - 2 * inZ(ya), k, [ax, W - ax - T].map(x => railZ(ya, k, T, x)), ang.trim(), 'rail'); joint('Aprons to legs', 8, k, 1); knee = ya;
    const nx = Math.floor(clearX / 34), iL = D - 2 * (az + T); // cross braces keep a long top flat
    if (nx > 0 && k > 2.5) { add('Cross brace', apM, iL, k - 1, Array.from({ length: nx }, (_, i) => bx(inX(y1) + clearX * (i + 1) / (nx + 1) - T / 2, y1 - k + 1, az + T, T, k - 1, iL)), 'Between the long aprons, tight under the top', 'rail'); joint('Braces to aprons', 2 * nx, k - 1); }
    if (s.low !== 'none') {
      const y = s.lowY, rh = s.low === 'shelf' ? 2.5 : 2.25, zc = midZ(y + rh / 2) - T / 2, xc = midX(y + rh / 2) - T / 2; if (y + rh > ya - 4) return fail('The lower rail is too close to the apron. Lower it.');
      const eR = [xc, W - xc - T].map(x => railZ(y, rh, T, x)), lR = [zc, D - zc - T].map(z => railX(y, rh, T, z)), a2 = b === 'square' ? '' : 'Hold it against the legs and mark the end angles.';
      add('Lower end rail', apM, eR[0][5], rh, eR, a2, 'rail');
      if (s.low === 'h') { const x = xc + T, l = W - 2 * x; add('Center stretcher', apM, l, rh, [bx(x, y, D / 2 - T / 2, l, rh, T)], 'Between the two end rails', 'rail'); joint('Center stretcher to end rails', 2, rh); joint('End rails to legs', 4, rh, 1); }
      else { add('Lower long rail', apM, lR[0][3], rh, lR, a2, 'rail'); joint('Lower rails to legs', 8, rh, 1); }
      if (s.low === 'shelf') { const x0 = inX(y + rh + T), l = W - 2 * x0, n = Math.max(3, Math.round((l + .5) / 4)), w = Math.floor((l - (n - 1) * .5) / n * 16) / 16, g = (l - n * w) / (n - 1), d = D - 2 * zc; add('Shelf slat', apM, d, w, Array.from({ length: n }, (_, i) => bx(x0 + i * (w + g), y + rh, zc, w, T, d)), `Screw down to the long rails, about ${fmt(r16(g))} apart`, 'shelf'); }
    }
    stance = W; hw.clip = 2 * Math.max(3, Math.ceil(clearX / 16)) + 4;
    if (clearX > 90 && k < 5) warn.push(`The long apron spans ${fmt(clearX)}. Make it at least ${fmt(5)} tall so it does not sag.`);
  } else if (b === 'trestle' || b === 'xbase') {
    // ---------- a frame at each end, joined by a long rail ----------
    if (b === 'trestle' && s.posts < 2 && s.ohEnd < 3) { s.ohEnd = 3; warn.push(`The wedged tenons stick out, so the top runs ${fmt(3)} past each end instead.`); }
    const lt = b === 'trestle' ? s.bp ? 2.75 : 2.5 : s.bp ? 2.75 : 2.5, Z = D - 2 * s.oh, z0 = s.oh, xs = [s.ohEnd, W - s.ohEnd - lt], gap = xs[1] - xs[0] - lt; if (gap < 14 || Z < 9) return fail('There is no room between the ends. Make the table longer or set the ends farther out.');
    if (b === 'trestle') {
      const fh = s.B ? 2.75 : 3.25, bh = s.B ? 2.25 : 2.75, two = s.posts > 1, pw = two ? ls : s.B ? 4 : s.bp ? 5.25 : 5.5, yp = y1 - bh, lp = yp - fh, m = D / 2, pad = Math.min(4, Z * .2), hz = Z / 2, sh = (two ? Z * .22 : 0) + pw / 2 + .75;
      if (lp * (s.B ? .65 : .58) < (s.B ? 2.75 : 4.5) + .25) return fail('This is too low for a trestle base. Raise it or pick another base.');
      if (two && Z * .44 - pw < 3) return fail('There is no room for two posts side by side. Use one post, thinner posts or a wider table.');
      const foot = [[m - hz, 0], [m - hz + pad, 0], [m - hz + pad + .6, .6], [m + hz - pad - .6, .6], [m + hz - pad, 0], [m + hz, 0], [m + hz, fh * .5], [m + sh, fh], [m - sh, fh], [m - hz, fh * .5]], hb = hz - .5, bar = [[m - hb, y1], [m + hb, y1], [m + hb, y1 - bh * .45], [m + sh, yp], [m - sh, yp], [m - hb, y1 - bh * .45]];
      stock('Foot', Z, lt, fh, xs.map(x => pushX(x, lt, foot)), `Slope the top toward each end and cut a ${fmt(.625)} relief underneath, so it stands on four pads.`);
      stock('Top bar', 2 * hb, lt, bh, xs.map(x => pushX(x, lt, bar)), 'Slope the underside toward each end.');
      const zp = two ? [m - Z * .22, m + Z * .22] : [m]; stock('Post', lp, lt, pw, xs.flatMap(x => zp.map(z => bx(x, fh, z - pw / 2, lt, lp, pw)))); joint('Posts to feet and top bars', 4 * zp.length, pw, 1);
      const rh = s.B ? 2.75 : 4.5, rt = 1.25 <= t ? 1.25 : .75, yr = s.B ? fh + lp * .35 : fh + lp * .42, tn = rh - 1.25, out = Math.min(2.5, s.ohEnd - .5), rm = s.bp ? M('pine', 6) : M(s.base, 6), x0 = xs[0] + lt, th = s.bp ? 1.375 : rm.t;
      if (two) { add('Long rail', rm, gap + 2 * (lt / 2), s.bp ? rm.W : rh, [bx(x0, yr, m - th / 2, gap, rh, th)], 'Runs between the two ends', 'rail'); stock('Cross rail', 2 * Z * .22 - pw, lt, rh, xs.map(x => bx(x, yr, zp[0] + pw / 2, lt, rh, 2 * Z * .22 - pw)), 'Fits between the posts and carries the long rail.'); joint('Cross rails to posts', 4, rh, 1); joint('Long rail to cross rails', 2, rh); }
      else {
        const L = gap + 2 * (lt + out); add('Long rail', rm, L, s.bp ? rm.W : rh, [many([bx(x0, yr, m - th / 2, gap, rh, th), bx(x0 - lt - out, yr + .625, m - th / 2, lt + out, tn, th), bx(xs[1], yr + .625, m - th / 2, lt + out, tn, th)])], `${s.bp ? `Rip to ${fmt(rh)}. ` : ''}Cut a ${fmt(tn)} tall tenon ${fmt(lt + out)} long on each end. It passes through the post and sticks out ${fmt(out)}.`, 'rail');
        const wy = yr + .625 - .75, wh = tn + 1.5; add('Wedge', apM, wh + .5, 1.25, [xs[0] - .875, xs[1] + lt].map(x => bx(x, wy, m - .375, .875, wh, .75)), 'Tap down through a slot in the tenon to lock the ends', 'rail');
      }
      stance = Z;
    } else {
      const bh = s.B ? 2 : 2.75, yT = y1 - bh, m = D / 2, w = ls, half = Z / 2; let th = Math.atan2(yT, Z - 2 * w); for (let i = 0; i < 30; i++) th = Math.atan2(yT, Z - w / Math.sin(th)); // corner to corner inside the frame
      const hw2 = w / 2 / Math.sin(th), p = q => [[m - q * (half - hw2) - hw2, 0], [m - q * (half - hw2) + hw2, 0], [m + q * (half - hw2) + hw2, yT], [m + q * (half - hw2) - hw2, yT]], L = yT / Math.sin(th) + w / Math.tan(th), a = Math.round((90 - th * 180 / Math.PI) * 2) / 2;
      if (yT < w * 2 + 3) return fail('This is too low for crossed legs. Raise it or pick another base.');
      stock('X leg', L, lt, w, xs.flatMap(x => [1, -1].map(q => Object.assign(pushX(x, lt, p(q)), { g: [0, Math.sin(th), q * Math.cos(th)] }))), `Cut both ends at ${a}°, parallel. Cut half laps where each pair crosses.`); stock('Top bar', Z, lt, bh, xs.map(x => bx(x, yT, m - half, lt, bh, Z)), 'Fasten the top to this.'); joint('X legs to top bars', 8, w, 1);
      const rh = Math.min(w, s.B ? 2.75 : 3.25), yr = yT / 2 - rh / 2; stock('Long rail', gap, s.B ? Math.min(lt, 1.75) : lt, rh, [bx(xs[0] + lt, yr, m - (s.B ? Math.min(lt, 1.75) : lt) / 2, gap, rh, s.B ? Math.min(lt, 1.75) : lt)], 'Meets each X where the legs cross. Dominos plus a long lag screw from outside, under a plug.'); joint('Long rail to X legs', 2, rh, 1); stance = Z;
    }
    if (gap > 40) { const n = Math.floor(gap / 40), l = Math.max(8, Z - 4); add('Top batten', apM, l, 2.5, Array.from({ length: n }, (_, i) => bx(xs[0] + lt + gap * (i + 1) / (n + 1) - 1.25, y1 - T, D / 2 - l / 2, 2.5, T, l)), 'Screw up into the top through slotted holes, so it stays flat', 'rail'); knee = y1 - T; }
    hw.clip = 8 + 2 * Math.floor(gap / 40);
    if (s.ohEnd > 18) warn.push(`The top runs ${fmt(s.ohEnd)} past the ends, which could tip if someone leans there. Keep it under ${fmt(18)}.`);
  } else if (b === 'pedestal' || b === 'double') {
    // ---------- center posts on crossed feet ----------
    const R = Math.min(W, D), dbl = b === 'double', ft = dbl ? 2.25 : ls > 4 ? 2.5 : 1.75, fh = dbl || ls > 4 ? 4 : 3, ah = dbl || ls > 4 ? 2.5 : 1.75, xc = dbl ? [r16(W * .27), W - r16(W * .27)] : [W / 2], zc = D / 2, at = xc.map(x => [x, zc]);
    const Lz = r16(R * (dbl ? .7 : H > 33 ? .8 : R < 32 ? .78 : .72)), Lx = dbl ? r16(Math.min(Lz, 2 * (xc[0] - 6))) : Lz, Az = r16(R * .62), Ax = dbl ? r16(Math.min(Az, 2 * (xc[0] - 7))) : Az, yc = fh, lc = y1 - ah - fh;
    if (lc < 8 || Lx < ls + 6) return fail('This is too small for a pedestal base. Raise it or pick another base.');
    if (dbl && W < D * 1.4) warn.push('Two pedestals suit a long top. For this shape, one pedestal leaves more leg room.');
    if (!dbl && W > D * 1.35) warn.push('This top is long for one pedestal and could tip at the ends. Use a double pedestal.');
    if (!dbl && R > 62) warn.push('A top this wide needs more than one pedestal, or a much heavier base.');
    const foot = (c0, L) => { const h = L / 2, p = Math.min(3, L * .12), sh = ls / 2 + .5; return [[c0 - h, 0], [c0 - h + p, 0], [c0 - h + p + .75, .75], [c0 + h - p - .75, .75], [c0 + h - p, 0], [c0 + h, 0], [c0 + h, 1.25], [c0 + h - 1, 1.75], [c0 + sh, fh], [c0 - sh, fh], [c0 - h + 1, 1.75], [c0 - h, 1.25]]; };
    const arm = (c0, L) => { const h = L / 2, sh = ls / 2 + .5; return [[c0 - h, y1], [c0 + h, y1], [c0 + h, y1 - 1], [c0 + sh, y1 - ah], [c0 - sh, y1 - ah], [c0 - h, y1 - 1]]; };
    const lap = 'Half lap each pair where they cross.', fz = at.map(([x]) => pushX(x - ft / 2, ft, foot(zc, Lz))), fx = at.map(([x]) => pushZ(zc - ft / 2, ft, foot(x, Lx))), az = at.map(([x]) => pushX(x - ft / 2, ft, arm(zc, Az))), ax = at.map(([x]) => pushZ(zc - ft / 2, ft, arm(x, Ax)));
    if (near(Lx, Lz)) stock('Foot', Lz, ft, fh, at.flatMap((_, i) => [fz[i], fx[i]]), 'Slope the top toward each end. ' + lap); else { stock('Foot', Lz, ft, fh, fz, 'Slope the top toward each end. ' + lap); stock('Short foot', Lx, ft, fh, fx, 'Runs along the table.'); }
    if (near(Ax, Az)) stock('Top arm', Az, ft, ah, at.flatMap((_, i) => [az[i], ax[i]]), 'Slope the underside. ' + lap); else { stock('Top arm', Az, ft, ah, az, 'Slope the underside. ' + lap); stock('Short top arm', Ax, ft, ah, ax, 'Runs along the table.'); }
    stock('Post', lc, ls, ls, at.map(([x]) => s.col === 'square' ? bx(x - ls / 2, yc, zc - ls / 2, ls, lc, ls) : lathe(x, zc, yc, lc, ls / 2, COLUMN)), s.col === 'square' ? 'Chamfer the corners.' : 'Turn it on a lathe, or leave it square and chamfer the corners.');
    joint('Post to feet and arms', 2 * at.length, ls, 1);
    if (dbl) { const g = xc[1] - xc[0] - ls, rh = 3.5, rm = s.bp ? M('pine', 6) : M(s.base, 6), th = s.bp ? 1.375 : rm.t, r0 = s.col === 'square' ? 0 : ls * .2, yr = fh + lc * .3; add('Long rail', rm, g + 2 * r0, s.bp ? rm.W : rh, [bx(xc[0] + ls / 2 - r0, yr, zc - th / 2, g + 2 * r0, rh, th)], `${s.bp ? `Rip to ${fmt(rh)}. ` : ''}Between the two posts. Fit the ends to the posts.`, 'rail'); joint('Long rail to posts', 2, rh, 1); }
    hw.clip = 8 * at.length; knee = y1 - 1; stance = Lz; facts.push(`The feet reach ${fmt(Lz)} across. Use lag screws up through the feet into the post as well as Dominos.`);
  } else if (b === 'slab') {
    // ---------- solid wood end panels ----------
    const m = M(s.base, s.bp ? 6 : s.topT), th = s.bp ? 1.375 : m.t, u = s.bp ? m.W - S.millW : 6, Z = D - 2 * s.oh, n = Math.ceil(Z / u - 1e-6), w = Z / n, xs = [s.ohEnd, W - s.ohEnd - th], gap = xs[1] - xs[0] - th; if (gap < 10) return fail('There is no room between the ends. Make it longer.');
    add('End board', m, y1 + rough, s.bp ? m.W : up8(w) + .125, xs.flatMap(x => Array.from({ length: n }, (_, i) => Object.assign(bx(x, 0, s.oh + i * w, th, y1, w), { v: [.02, -.03, .035, -.015, 0][i % 5] }))), `Edge glue ${n} for each end, with the grain running up and down. Trim to ${fmt(y1)} × ${fmt(Z)}.`, 'leg');
    const rh = s.B ? 3 : 4.5; add('Long rail', apM, gap, rh, (s.B ? [D / 2 - T / 2] : [D / 2 - Z * .25 - T / 2, D / 2 + Z * .25 - T / 2]).map(z => bx(xs[0] + th, y1 - rh, z, gap, rh, T)), 'Tight under the top, between the ends', 'rail'); joint('Long rails to ends', s.B ? 2 : 4, rh); joint('Ends to top', 2, Z);
    hw.clip = 4 * Math.ceil(gap / 20); knee = y1 - rh; stance = Z; if (gap > 84) warn.push(`The open span is ${fmt(gap)}. Set the ends farther in or use a deeper rail.`);
  } else {
    // ---------- hairpin legs, bought ----------
    const rod = .5, wx = 5.5, tk = .12, pl = 5, ends = [[s.ohEnd, s.oh, 1, 1], [W - s.ohEnd, s.oh, -1, 1], [s.ohEnd, D - s.oh, 1, -1], [W - s.ohEnd, D - s.oh, -1, -1]], cyl = (x, z, r) => arc(8, a => [x + r * Math.cos(a), z + r * Math.sin(a)]);
    if (W - 2 * s.ohEnd < 2 * pl + 4 || D - 2 * s.oh < 2 * pl + 1) return fail('There is no room for these legs. Set them closer to the edge or make the table bigger.');
    parts.push({ name: 'Hairpin leg', mat: 'solid', m: apM, L: HAIR, W: wx, qty: 4, skip: true, group: 'leg', note: '', tint: '#26272a', paint: true, boxes: ends.map(([x, z, sx, sz]) => many([bx(sx > 0 ? x : x - pl, y1 - tk, sz > 0 ? z : z - pl, pl, tk, pl), loft(0, y1 - tk, cyl(x + sx * .8, z + sz * .8, rod / 2), cyl(x + sx * (pl - .6), z + sz * .6, rod / 2)), loft(0, y1 - tk, cyl(x + sx * .8, z + sz * .8, rod / 2), cyl(x + sx * .6, z + sz * (pl - .6), rod / 2))])) });
    if (Math.abs(y1 - HAIR) > .1) warn.push(`These steel legs come ${fmt(HAIR)} tall. Set the table height to ${fmt(HAIR + t)}, or buy legs to suit.`);
    const bl = D - 2 * s.oh - 2, n = Math.max(1, Math.floor((W - 2 * s.ohEnd - 2 * pl) / 26)), x0 = s.ohEnd + pl, g = W - 2 * x0; add('Top batten', apM, bl, 2.5, Array.from({ length: n }, (_, i) => bx(x0 + g * (i + 1) / (n + 1) - 1.25, y1 - T, D / 2 - bl / 2, 2.5, T, bl)), 'Screw up into the top through slotted holes, so it stays flat', 'rail'); hw.hair = 1; hw.clip = 0; knee = y1 - T; stance = D - 2 * s.oh;
    if (W > 72) warn.push(`Hairpin legs flex under a long top. Keep it under ${fmt(72)}.`);
  }
  if (s.shape !== 'rect' && !warn.some(w => /stick out/.test(w)) && parts.some(p => p.group !== 'top' && p.boxes.some(q => (q.multi || [q]).some(x => outside(F, x))))) warn.push('The base sticks out past the shaped top. Set it in farther, or pick another base.');
  const seats = seatsOf(c); if (seats) facts.unshift(`${s.B ? 'Room for' : 'Seats'} ${seats}.`); if (!s.B) facts.push(`${fmt(Math.floor(knee * 16 + 1e-6) / 16)} of knee room under the ${FOUR.includes(b) ? 'apron' : 'base'}.`); if (hw.leaf) facts.push(`${fmt(Dc)} wide with both leaves down.`);
  if (!s.B && H >= 28 && H <= 31.5 && knee < 24) warn.push(`Only ${fmt(knee)} of knee room is left. Use a shorter apron or raise the table, so there is at least ${fmt(24)}.`);
  parts.forEach(p => p.boxes.forEach(q => (q.multi || [q]).forEach(x => { x[1] = Math.abs(x[1]) < 1e-9 ? 0 : x[1]; })));
  return { parts, hw, warn, dado: [], dom, legs, units, seams: 0, facts, spec: s, knee, stance, top: { m: tm } };
}
// Does any corner of this piece, seen from above, sit outside the top?
const outside = (F, q) => { const [x, , z, w, , d] = q, s = q.s; return (!s ? [[x, z], [x + w, z], [x, z + d], [x + w, z + d]] : s.k === 'loft' ? [...s.b, ...s.t] : s.k === 'lathe' ? [] : [[x, z], [x + w, z], [x, z + d], [x + w, z + d]]).some(([a, b]) => !F.inside(a, b)); };
// People who fit: about 24 inches each along a straight side, 28 around a curve, and one at each end that is wide enough
function seatsOf(c) {
  const s = spec(c), { W, D } = s; if (c.work) return 0; if (s.B) return Math.max(1, Math.floor(W / 21));
  if (s.shape === 'round') return D < 34 ? 2 : D < 46 ? 4 : D < 53 ? 5 : D < 62 ? 6 : 8; if (s.shape === 'oval') { const a = W / 2, b = D / 2, h = ((a - b) / (a + b)) ** 2; return Math.max(2, Math.floor(Math.PI * (a + b) * (1 + 3 * h / (10 + Math.sqrt(4 - 3 * h))) / 29 / 2) * 2); }
  if (W < 32 && D < 32) return 2; const four = FOUR.includes(s.tbl), room = four ? W - 2 * s.ohEnd - 2 * s.legS : W - 8, side = Math.max(1, Math.floor(room / 22.5)); return (D < 23 ? 1 : 2) * side + (D >= 28 && W > 34 ? 2 : 0);
}
// Flat outlines of a shape as seen from the front ('f'), the end ('e') or above ('t')
function hull(p) { p = p.map(q => [...q]).sort((a, b) => a[0] - b[0] || a[1] - b[1]); const half = a => { const o = []; for (const q of a) { while (o.length > 1 && (o[o.length - 1][0] - o[o.length - 2][0]) * (q[1] - o[o.length - 2][1]) - (o[o.length - 1][1] - o[o.length - 2][1]) * (q[0] - o[o.length - 2][0]) <= 1e-9) o.pop(); o.push(q); } o.pop(); return o; }; return [...half(p), ...half(p.reverse())]; }
function flat(q, view) {
  const [x, y, z, w, h, d] = q, box = view === 'f' ? [[x, y], [x + w, y], [x + w, y + h], [x, y + h]] : view === 'e' ? [[z, y], [z + d, y], [z + d, y + h], [z, y + h]] : [[x, z], [x + w, z], [x + w, z + d], [x, z + d]], s = q.s;
  if (!s) return box; if (s.k === 'z') return view === 'f' ? s.p : box; if (s.k === 'x') return view === 'e' ? s.p : box;
  if (s.k === 'lathe') { const c = view === 'e' ? s.c[1] : s.c[0]; return view === 't' ? arc(24, a => [s.c[0] + w / 2 * Math.cos(a), s.c[1] + w / 2 * Math.sin(a)]) : [...s.p.map(([v, r]) => [c - r, v]), ...[...s.p].reverse().map(([v, r]) => [c + r, v])]; }
  const i = view === 'e' ? 1 : 0; return view === 't' ? hull([...s.b, ...s.t]) : hull([...s.b.map(p => [p[i], y]), ...s.t.map(p => [p[i], y + h])]);
}
Object.assign(Cab, { WOODS, THICK, FINISH, SHAPES, BASES, painted, tableSpec: spec, basesFor, topShape, buildTable, seatsOf, flat });
})();
