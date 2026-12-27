// Cabinet maths: turns a cabinet description into parts, then parts into sheet layouts. All sizes in inches.
(function (root) {
const DEF = {
  T: .75, B: .25, Td: .5, Tf: .75, Tframe: .75,          // case, back, drawer box, slab front, face frame thickness
  toeH: 4, toeD: 3, stretch: 4, stile: 1.5, rail: 1.5, overlay: .5, gap: .125,
  shStile: 2.25, tongue: .375, slide: .5, shelfClr: .0625, shelfBack: .5, reveal: .09375,
  dado: .25, dadoBottom: true, domCase: '6 × 40', domFrame: '6 × 40', domEdge: 1.5, domGap: 8,
  upperY: 54, sheetL: 96, sheetW: 48, kerf: .125, trim: .125, grain: true,
  pCase: 75, pBack: 32, pBox: 55, pFront: 85, pPanel: 38, pBf: 7, pHinge: 4, pSlide: 18, pPull: 5, pBand: .3, pPin: .1, pDom: .15, pClip: .6, pRod: 2.5, pCup: 4, pHook: 4, pCaster: 8, pFile: 10,
  millT: .125, millW: .25, legRough: 1, domLeg: '10 × 50', groove: .25, grooveIn: .75, backOver: .25,
  waste: 20, hours: 6, rate: 35, markup: 20
};
// ---------- materials ----------
// kind: sheet goods, solid wood by the board foot, or 2x lumber sold by the stick
const sh = (id, name, t, price, c, grain, L, W) => ({ id, kind: 'sheet', name, t, L: L || 96, W: W || 48, price, c, grain: !!grain });
DEF.lib = [
  sh('birch34', '3/4 birch plywood', .75, 75, '#e6c48f', 1), sh('maple34', '3/4 maple plywood', .75, 85, '#f2d6a4', 1), sh('shop34', '3/4 construction plywood', .75, 45, '#cfa468', 1),
  sh('mel34', '3/4 white melamine', .75, 45, '#f7f8fa', 0, 97, 49), sh('mel58', '5/8 white melamine', .625, 38, '#f7f8fa', 0, 97, 49), sh('melb34', '3/4 black melamine', .75, 55, '#3a3d44', 0, 97, 49), sh('mdf34', '3/4 MDF', .75, 42, '#c2a47c', 0, 97, 49),
  sh('birch12', '1/2 birch plywood', .5, 55, '#f3dfba', 1), sh('mdf12', '1/2 MDF', .5, 32, '#c2a47c', 0, 97, 49),
  sh('birch14', '1/4 birch plywood', .25, 32, '#d3ab72', 1), sh('maple14', '1/4 maple plywood', .25, 38, '#e2bd86', 1), sh('mdf14', '1/4 MDF', .25, 20, '#c2a47c', 0), sh('hb14', '1/4 white hardboard', .25, 22, '#eef0f3', 0),
  { id: 'hard', kind: 'solid', name: '3/4 hardwood', t: .75, price: 7, c: '#c88f55' }, { id: 'pine34', kind: 'solid', name: '3/4 pine boards', t: .75, price: 3.5, c: '#e8b768' },
  { id: 'p2x4', kind: 'stick', name: 'Pine 2x4', t: 1.5, W: 3.5, L: 96, price: 4, c: '#a8743c' }, { id: 'p2x6', kind: 'stick', name: 'Pine 2x6', t: 1.5, W: 5.5, L: 96, price: 7, c: '#a8743c' }
];
DEF.use = { case: 'birch34', back: 'birch14', box: 'birch12', front: 'maple34', panel: 'maple14', solid: 'hard' };
const KIND = { case: 'sheet', back: 'sheet', box: 'sheet', front: 'sheet', panel: 'sheet', solid: 'solid' };
// Settings with this cabinet's own materials filled in
function resolve(c, S) {
  const lib = S.lib || DEF.lib, use = { ...DEF.use, ...S.use }, ids = {}, find = id => lib.find(m => m.id === id);
  for (const k in KIND) ids[k] = [c.mat && c.mat[k], use[k], DEF.use[k]].map(find).find(m => m && m.kind === KIND[k]) || lib.find(m => m.kind === KIND[k]) || DEF.lib.find(m => m.id === DEF.use[k]);
  return { ...S, lib, ids, T: ids.case.t, B: ids.back.t, Td: ids.box.t, Tf: ids.front.t, Tp: ids.panel.t, Tframe: ids.solid.t, toeH: c.toeH === undefined ? S.toeH : c.toeH };
}
const matOf = (S, id, kind, dflt) => { const lib = S.lib || DEF.lib; return lib.find(m => m.id === id && m.kind === kind) || lib.find(m => m.id === dflt) || DEF.lib.find(m => m.id === dflt); };
const fl16 = v => Math.floor(v * 16 + 1e-6) / 16;
// Sizes are always kept in inches. The unit only changes how they are shown and typed.
let unit = 'in';
// Cut sizes in mm go to the nearest half. val() is for boxes you type in, so it keeps tenths.
const mm = (v, step) => String(+(Math.round(v * 25.4 / step + (v < 0 ? -1e-7 : 1e-7)) * step).toFixed(1)).replace(/^-0$/, '0');
const val = v => unit === 'mm' ? mm(v, .1) : fmt(v);
// Wall sizes in feet and inches
function feet(v) {
  if (unit === 'mm' || v < 24) return fmt(v); const n = Math.round(v * 32) / 32, f = Math.floor(n / 12), i = n - f * 12;
  return `${f}'` + (i ? ` ${fmt(i)}"` : '');
}
function fmt(v) {
  if (unit === 'mm') return mm(v, .5);
  const neg = v < 0 ? '-' : ''; let n = Math.round(Math.abs(v) * 32), d = 32, w = Math.floor(n / 32); n -= w * 32;
  while (n && n % 2 === 0) { n /= 2; d /= 2; }
  return neg + (n ? (w ? w + ' ' : '') + n + '/' + d : '' + w);
}
// Takes the current unit, or whatever is written after the number: 610 mm, 24", 10' 6". Fractions are always inches.
function parse(s) {
  s = String(s).trim(); let q;
  if ((q = s.match(/^(\d*\.?\d+)\s*mm\.?$/i))) return q[1] / 25.4;
  if ((q = s.match(/^(\d*\.?\d+)\s*(?:'(?!')|’(?!’)|′|ft\.?|feet|foot)\s*-?\s*(.*)$/i))) { const i = q[2] ? inches(q[2]) : 0; return q[1] * 12 + i; }
  if (unit === 'mm' && /^(\d*\.?\d+|\d+\.)$/.test(s)) return s / 25.4;
  return inches(s);
}
function inches(s) {
  s = String(s).trim().replace(/["”″]|in(ches)?\.?$/gi, '').replace(/⁄/g, '/').trim();
  let m;
  if (/^\d*\.?\d+$|^\d+\.$/.test(s)) return parseFloat(s);
  if ((m = s.match(/^(?:(\d+)[\s-]+)?(\d+)\s*\/\s*(\d+)$/)) && +m[3]) return (+m[1] || 0) + m[2] / m[3];
  return NaN;
}
// Domino mortise centers along a joint, measured from one edge
function mort(w, S) {
  if (w < 2) return [w / 2];
  const e = Math.min(S.domEdge, w / 4), n = Math.max(2, Math.ceil((w - 2 * e) / S.domGap - 1e-6) + 1);
  return Array.from({ length: n }, (_, i) => Math.round((e + (w - 2 * e) * i / (n - 1)) * 16) / 16);
}
function build(c, S0) {
  const S = resolve(c, S0), r = c.tbl ? root.Cab.buildTable(c, S) : c.type === 'desk' ? buildDesk(c, S) : c.corner === 'ell' ? buildEll(c, S) : buildCab(c, S);
  r.parts.forEach(p => { const m = p.m || S.ids[p.mat]; p.mid = m.id; p.color = p.tint || m.c; });
  // Say where the dadoes go right on the side panels
  const sd = r.dado.filter(d => /side/i.test(d.part)), where = sd.map(d => `${/^Both/.test(d.part) ? '' : d.part.toLowerCase() + ': '}${d.at.map(v => v < .01 ? 'the bottom edge' : fmt(v)).join(', ')} (${d.what})`).join('; ');
  if (sd.length) r.parts.forEach(p => { if (p.name === 'Side' || p.name === 'Unit side') p.note = `Dadoes ${fmt(S.T)} wide × ${fmt(S.dado)} deep, measured up from the bottom: ${where}. ${p.note}`; });
  return r;
}
// ---------- desks, tables and worktops ----------
const LEGS = {
  loop: ['Loop', 'Posts with top and bottom rails, like a square frame'], post: ['Four post', 'Two posts and a top rail at each end'], hframe: ['H-frame', 'Top rail plus a stretcher up off the floor'],
  trestle: ['Trestle', 'One center post on a wide foot'], panel: ['Panel', 'Full sheet-goods end with an edged front']
};
const topOf = (c, S) => { const m = matOf(S, c.topMat, 'sheet', 'mel34'), sub = matOf(S, c.subMat, 'sheet', c.topB === 'ply' ? 'shop34' : 'mel34'); return { m, sub, th: m.t + (c.topB === 'single' ? 0 : sub.t) }; };
function buildDesk(c, S) {
  const parts = [], warn = [], dado = [], dom = [], legs = [], hw = { hinge: 0, slide: 0, pull: 0, pin: 0, band: 0, dom: 0, clip: 0 }, units = { drawers: [], doors: [], swing: {} };
  const { W, H, D } = c, { T, B } = S, dd = S.dado, bx = (x, y, z, w, h, d) => [x, y, z, w, h, d], fail = m => ({ parts: [], hw, dado: [], dom: [], legs: [], units, warn: [m], bad: true });
  const add = (name, mat, L, Wd, boxes, note, group, m, qty) => parts.push({ name, mat, m, L, W: Wd, qty: qty || boxes.length, boxes, note: note || '', group });
  const joint = (name, ends, w, leg) => { const at = mort(w, S); dom.push({ name, ends, w, at, leg }); hw.dom += ends * at.length; };
  const none = c.leg === 'none', led = c.ledge && (c.leg === 'none' || c.ledge.h < H - 3) ? c.ledge.d : 0, top = topOf(c, S), Tt = top.m.t, wood = c.edge !== 'band', e = wood ? S.Tframe : 0, eb = wood && c.edgeBack ? e : 0, eL = c.buttL ? 0 : e, eR = c.buttR ? 0 : e, butt = c.buttL || c.buttR ? 'One end butts against the top on the other wall, so leave the edging off that end. ' : '';
  const y1 = H - top.th, eh = wood ? Math.max(c.topB === 'single' ? c.edgeH || 1.5 : top.th, Tt) : top.th;
  if (!none && y1 < 12 || !(D > 8) || !(W > 8)) return fail('This is too small to build. Check the width, height and depth.');

  // Top: core pieces, split evenly when longer than the sheet, with the seams of a lower layer staggered
  const cL = W - eL - eR, cD = D - e - eb, z0 = eb, maxL = m => m.L - 2 * S.trim, n = Math.ceil(cL / maxL(top.m) - 1e-6), pc = cL / n;
  if (cD > top.m.W - 2 * S.trim) return fail(`The top is deeper than one sheet. Keep it under ${fmt(top.m.W - 2 * S.trim + e + eb)}.`);
  add('Top', 'top', pc, cD, Array.from({ length: n }, (_, i) => bx(eL + i * pc, H - Tt, z0, pc, Tt, cD)), butt + (n > 1 ? 'Join the seam with Dominos' : ''), 'top', top.m);
  if (n > 1) joint('Top seam', n - 1, cD);
  const seams = Array.from({ length: n - 1 }, (_, i) => eL + (i + 1) * pc);
  if (c.topB === 'ply') {
    const lens = n > 1 ? [pc / 2, ...Array(n - 1).fill(pc), pc / 2] : cL <= maxL(top.sub) ? [cL] : [cL / 2, cL / 2]; let x = eL;
    lens.forEach(l => { add('Top base layer', 'top', l, cD, [bx(x, y1, z0, l, top.sub.t, cD)], n > 1 ? 'Its seams miss the seam above. Screw up from below.' : 'Screw up into the top from below', 'top', top.sub); x += l; });
  }
  if (c.topB === 'strips') {
    const sw = 3, m = top.sub, k = Math.ceil(cL / maxL(m) - 1e-6), l = cL / k, nx = Math.max(2, Math.ceil(cL / 28) + 1), step = (cL - sw) / (nx - 1);
    add('Long strip', 'top', l, sw, [z0, z0 + cD - sw].flatMap(z => Array.from({ length: k }, (_, i) => bx(eL + i * l, y1, z, l, m.t, sw))), 'Under the front and back edges', 'top', m);
    const xs = Array.from({ length: nx }, (_, i) => eL + i * step); // slide the nearest inside strip under each seam
    seams.forEach(q => { let j = 1; for (let i = 1; i < nx - 1; i++) if (Math.abs(xs[i] + sw / 2 - q) < Math.abs(xs[j] + sw / 2 - q)) j = i; if (nx > 2) xs[j] = q - sw / 2; });
    add('Cross strip', 'top', cD - 2 * sw, sw, xs.map(x => bx(x, y1, z0 + sw, sw, m.t, cD - 2 * sw)), seams.length ? 'Put one under every seam' : 'Space evenly', 'top', m);
  }
  if (wood) {
    const yE = H - eh;
    add('Top edge, long', 'solid', W, eh, [bx(0, yE, D - e, W, eh, e), ...(eb ? [bx(0, yE, 0, W, eh, e)] : [])], 'Miter the corners.' + (W > 96 ? ' Scarf two lengths together if your boards are short.' : ''), 'top');
    add('Top edge, end', 'solid', D, eh, [...(c.buttL ? [] : [0]), ...(c.buttR ? [] : [W - e])].map(x => bx(x, yE, eb, e, eh, D - e - eb)), eb ? 'Miter both ends' : 'Miter the front end', 'top');
  } else hw.band += (W + (2 - !!c.buttL - !!c.buttR) * D + (c.edgeBack ? W : 0)) / 12;
  if (none) {
    if (led) { const m = matOf(S, 'shop34', 'sheet', 'shop34'), k = Math.ceil(W / maxL(m)); add('Wall cleat', 'top', W / k, 3, Array.from({ length: k }, (_, i) => bx(i * W / k, -3, 0, W / k, 3, m.t)), 'Screw to the studs above the block, level with the cabinet tops. It holds up the back of the top.', 'top', m); }
    if (c.span > 36) warn.push(`This top crosses ${fmt(c.span)} of open space. Screw a cleat to the wall under the back edge, and add a stiffener under the front.`);
    return { parts, hw, warn, dado, dom, legs, units, seams: n - 1, top };
  }

  // The base sits inside a hanging edge, otherwise it is set in by the overhang
  const hang = wood && eh > top.th + .01, oh = Math.max(c.oh || 0, hang ? e : 0), oe = Math.max(c.ohEnd === undefined ? c.oh || 0 : c.ohEnd, hang ? e : 0), zb = Math.max(hang && eb ? e : 0, led), Dl = D - oh - zb, zf = zb + Dl;
  const st = matOf(S, c.blank, 'stick', 'p2x4'), lt = 2 * (st.t - S.millT), lw = st.W - S.millW, panel = c.leg === 'panel', px = panel ? T : lt, pos = c.tower ? c.towerPos || 'center' : '';
  if (!panel && Dl < 2 * lw + 4) return fail('This is too shallow for these legs. Make it deeper or use a thinner leg blank.');
  if (!panel && y1 < 2 * lw + 8) return fail('This is too low for these legs. Make it taller or use a thinner leg blank.');
  const legX = [...(pos === 'left' ? [] : [oe]), ...(pos === 'right' ? [] : [W - oe - px])], nl = legX.length;
  const member = (name, len, boxes) => { legs.push({ name, qty: boxes.length, L: len, t: lt, w: lw }); add(name + ' board', 'stick', len + S.legRough, st.W, boxes, `Glue in pairs, mill to ${fmt(lt)} × ${fmt(lw)}, cut to ${fmt(len)}`, 'leg', st, boxes.length * 2); };
  if (panel) {
    add('Leg panel', 'case', y1, Dl - e, legX.map(x => bx(x, 0, zb, T, y1, Dl - e)), 'Runs to the floor', 'leg');
    if (wood) add('Leg panel edge', 'solid', y1, T, legX.map(x => bx(x, 0, zf - e, T, y1, e)), 'Front edge', 'leg'); else hw.band += nl * y1 / 12;
  } else if (c.leg === 'trestle') {
    member('Leg post', y1 - 2 * lw, legX.map(x => bx(x, lw, zb + (Dl - lw) / 2, lt, y1 - 2 * lw, lw)));
    member('Foot and top bar', Dl, legX.flatMap(x => [bx(x, 0, zb, lt, lw, Dl), bx(x, y1 - lw, zb, lt, lw, Dl)])); joint('Posts to foot and top bar', 2 * nl, lw, 1);
  } else {
    member('Leg post', y1, legX.flatMap(x => [bx(x, 0, zb, lt, y1, lw), bx(x, 0, zf - lw, lt, y1, lw)]));
    const rl = Dl - 2 * lw, ys = c.leg === 'loop' ? [y1 - lw, 0] : c.leg === 'hframe' ? [y1 - lw, 6] : [y1 - lw];
    member('Leg rail', rl, legX.flatMap(x => ys.map(y => bx(x, y, zb + lw, lt, lw, rl)))); joint('Leg rails to posts', 2 * ys.length * nl, lw, 1);
  }
  hw.clip += nl * 4;

  // Shelf unit
  const sup = legX.map(x => [x, x + px]);
  if (c.tower) {
    const tw = c.towerW || 24, tx = pos === 'left' ? oe : pos === 'right' ? W - oe - tw : (W - tw) / 2, bk = c.towerBack ? B : 0, sD = Dl - e - bk, op = tw - 2 * T, ns = Math.max(1, c.tShelves || 2), b0 = c.tBase === undefined ? 3 : c.tBase, zs = zb + bk;
    if (op < 6 || (y1 - T - b0) / ns < T + 4) return fail('The shelf unit is too small for that many shelves.');
    if (tx < oe - .01 || sup.some(q => tx < q[1] + 1 && tx + tw > q[0] - 1)) return fail('The shelf unit runs into the legs. Make the desk wider or the unit narrower.');
    const ys = Array.from({ length: ns }, (_, i) => Math.round((b0 + i * (y1 - T - b0) / ns) * 16) / 16);
    add('Unit side', 'case', y1, sD, [tx, tx + tw - T].map(x => bx(x, 0, zs, T, y1, sD)), 'Make a left and a right', 'tower');
    add('Unit shelf', 'case', op + 2 * dd, sD, ys.map(y => bx(tx + T - dd, y, zs, op + 2 * dd, T, sD)), `Length includes ${fmt(dd)} in each dado`, 'tower');
    add('Unit top', 'case', op, sD, [bx(tx + T, y1 - T, zs, op, T, sD)], n === 2 && pos === 'center' ? 'Holds the seam in the desk top' : 'Screw up into the desk top through this', 'tower');
    if (wood) { add('Unit side edge', 'solid', y1, T, [tx, tx + tw - T].map(x => bx(x, 0, zf - e, T, y1, e)), 'Front edge', 'tower'); add('Unit shelf edge', 'solid', op, T, [...ys, y1 - T].map(y => bx(tx + T, y, zf - e, op, T, e)), 'Front edge', 'tower'); }
    else hw.band += (2 * y1 + (ns + 1) * op) / 12;
    if (bk) add('Unit back', 'back', y1 - ys[0] + S.backOver, tw + S.backOver, [bx(tx, ys[0], zb, tw, y1 - ys[0], B)], 'Cut oversize. Glue, pin, then flush trim.', 'tower');
    dado.push({ part: 'Both unit sides', at: ys, from: 'bottom end', what: ns > 1 ? 'shelves' : 'shelf' }); joint('Unit top to sides', 2, sD); hw.clip += 4; sup.push([tx, tx + tw]);
  }

  // Support rails between whatever holds the top up
  sup.sort((a, b) => a[0] - b[0]); const tr = c.leg === 'trestle', rh = tr ? Math.min(4, lw) : 4, where = c.rails || 'back', two = where === 'both', gaps = [];
  for (let i = 1; i < sup.length; i++) gaps.push([sup[i - 1][1], sup[i][0] - sup[i - 1][1]]);
  if (where !== 'none') {
    const zm = zb + Dl / 2 - T / 2, zB = tr ? zm - (two ? 1 : 0) : zb + (panel ? 1 : (lw - T) / 2), zF = tr ? zm + 1 : zf - e - (panel ? 1 + T : (lw + T) / 2), big = gaps.find(g => g[1] > maxL(S.ids.case));
    if (big) return fail(`A support rail would be ${fmt(big[1])} long, more than one sheet. Add a shelf unit in the middle.`);
    gaps.forEach(([x, l]) => add('Support rail', 'case', l, rh, (two ? [zB, zF] : [zB]).map(z => bx(x, y1 - rh, z, l, rh, T)), 'Fasten up into the top', 'rail'));
    if (gaps.length) joint('Support rails to legs' + (c.tower ? ' and unit' : ''), 2 * gaps.length * (two ? 2 : 1), rh);
  } else warn.push('With no support rail, this can rack side to side. Add a back rail or fasten it to the wall.');
  const span = Math.max(0, ...gaps.map(g => g[1]));
  if (span > (c.topB === 'single' ? 36 : 48) && !two) warn.push(`The open span is ${fmt(span)}. A top this long can sag in front, so use front and back support rails.`);
  if (c.topB === 'single' && seams.some(x => !sup.some(q => x >= q[0] && x <= q[1]))) warn.push('A seam in the top lands in open space. Center a shelf unit under it, or use strips or a plywood layer.');
  return { parts, hw, warn, dado, dom, legs, units, seams: n - 1, top };
}
// A cabinet that already exists: work back from its measured opening to the outside, so fronts and boxes land right
function outer(c, S0) {
  const { toeH, ...k } = c, S = resolve(k, S0), o = c.open, ff = c.style === 'ff', e = ff ? S.stile : S.T, v = ff ? S.rail : S.T, y0 = c.type === 'upper' ? 0 : Math.max(0, o.f - v);
  return { W: o.w + 2 * e, H: y0 + o.h + 2 * v, D: o.d + S.B, toeH: y0, back: 'flat' };
}
function openingOf(c, S0) {
  const S = resolve(c, S0), ff = c.style === 'ff', e = ff ? S.stile : S.T, v = ff ? S.rail : S.T, y0 = c.type === 'upper' ? 0 : S.toeH;
  return { w: c.W - 2 * e, h: c.H - y0 - 2 * v, d: c.D - S.B, f: y0 + v };
}
// ---------- plumbing ----------
// Everything is measured from the cabinet: x from its left side, z from its back, y from the floor.
const PLUMB = { on: false, kind: 'under', vh: 5, vt: 1.5, x: 0, x2: 0, pw: 8, pf: 12, pb: 15, bd: 6, bw: 18, bf: 3, clr: 1 };
function plumbing(c) {
  const p = { ...PLUMB, ...c.plumb }; if (!p.on || c.type === 'upper' || c.corner) return []; if (p.kind === 'vessel') p.bd = 0;
  return [p.x || c.W / 2, ...(p.x2 ? [p.x2] : [])].flatMap(x => [
    { t: 'pipes', x0: x - p.pw / 2, x1: x + p.pw / 2, z: p.pf, y0: p.pb, y1: c.H - p.bd, c: p.clr },
    ...(p.bd > 0 ? [{ t: 'sink', x0: x - p.bw / 2, x1: x + p.bw / 2, z: c.D - p.bf, y0: c.H - p.bd, y1: c.H, c: p.clr }] : [])]);
}
// How one drawer box gets around the plumbing: lower sides to duck a bowl first, then a notch open to the back
function plumbCut(obs, b) {
  const up = v => Math.ceil(v * 16 - 1e-6) / 16, hit = (o, h) => o.x1 + o.c > b.X + .001 && o.x0 - o.c < b.X + b.bw - .001 && b.Y + h > o.y0 - o.c + .001 && b.Y < o.y1 && o.z + o.c > b.bz + .001;
  let h = b.bh; const sink = obs.filter(o => o.t === 'sink' && hit(o, h)); let room = b.bh;
  if (sink.length) { room = Math.floor((sink[0].y0 - sink[0].c - b.Y) * 4 + 1e-6) / 4; if (room >= 3) h = room; }
  const hits = obs.filter(o => hit(o, h)); if (!hits.length) return { bh: h };
  const left = Math.floor((Math.min(...hits.map(o => o.x0 - o.c)) - b.X) * 16 + 1e-6) / 16, right = up(Math.max(...hits.map(o => o.x1 + o.c)) - b.X), d = up(Math.max(...hits.map(o => o.z + o.c)) - b.bz), w = right - left, pocket = b.len - d - 2 * b.Td;
  const bowl = hits.some(o => o.t === 'sink');
  if (pocket < 3 || left < 2 * b.Td + 2 || b.bw - right < 2 * b.Td + 2) return { fail: bowl ? `the sink bowl is in the way. Make that front about ${fmt(Math.ceil(b.fh + 3 - room))} tall so the box fits under the bowl, or change the row to a false front.` : pocket < 3 ? 'the plumbing comes too far forward to leave a usable drawer. Use a false front there, or move the trap back.' : `the notch leaves less than ${fmt(2)} on one side. Check the drain position and plumbing width, or widen the cabinet.` };
  return { bh: h, left, w, d, pocket, bowl };
}
// The pieces of one door or front, laid out from its own lower left corner: [across, up, out, width, height, thickness]
function leaf(name, w, h, c, S) {
  const flat = name !== 'Door' && name !== 'Pull-out front', shaker = c.front === 'shaker' && !(flat && h < 7), out = { parts: [], band: 0, t: shaker ? S.Tframe : S.Tf };
  if (!shaker) { out.parts.push({ name, mat: 'front', L: flat ? w : h, W: flat ? h : w, boxes: [[0, 0, 0, w, h, S.Tf]] }); out.band = 2 * (w + h) / 12; return out; }
  const s = S.shStile, t = S.tongue, rl = w - 2 * s + 2 * t;
  if (rl < 2 || h < 2 * s + 1) { out.warn = name + ' is too narrow for shaker. Switch to slab.'; return out; }
  out.parts.push({ name: name + ' stile', mat: 'solid', L: h, W: s, boxes: [[0, 0, 0, s, h, S.Tframe], [w - s, 0, 0, s, h, S.Tframe]] },
    { name: name + ' rail', mat: 'solid', L: rl, W: s, boxes: [[s, 0, 0, w - 2 * s, s, S.Tframe], [s, h - s, 0, w - 2 * s, s, S.Tframe]], note: `Length includes ${fmt(t)} tongue each end` },
    { name: name + ' panel', mat: 'panel', L: h - 2 * s + 2 * t - .125, W: rl - .125, boxes: [[s, s, .25, w - 2 * s, h - 2 * s, S.Tp]] });
  return out;
}
const hingesFor = h => h <= 40 ? 2 : h <= 60 ? 3 : h <= 80 ? 4 : 5;
const CORNER = { side: 'right', nb: 24, fill: 3 };
// An L-shaped corner cabinet. Worked out with the corner at the back left, then mirrored when the corner is on the right.
// x runs along its own wall, z along the other wall. Both backs are full-thickness case material.
function buildEll(c, S) {
  const parts = [], warn = [], dado = [], dom = [], hw = { hinge: 0, slide: 0, pull: 0, pin: 0, band: 0, dom: 0 }, units = { drawers: [], doors: [], swing: {} };
  const { W, H, D } = c, W2 = c.W2 || W, { T } = S, ff = c.style === 'ff', upper = c.type === 'upper', inset = c.fit === 'inset', y0 = upper ? 0 : S.toeH, ft = ff ? S.Tframe : 0, Dc = D - ft, dd = S.dado, bd = S.dadoBottom ? dd : 0, Hf = H - y0;
  const bx = (x, y, z, w, h, d) => [x, y, z, w, h, d], fail = m => ({ parts: [], hw, dado: [], dom: [], units: { drawers: [], doors: [], swing: {} }, warn: [m], bad: true });
  const add = (name, mat, L, Wd, boxes, note, group) => parts.push({ name, mat, L, W: Wd, qty: boxes.length, boxes, note: note || '', group: group || 'case' });
  const joint = (name, ends, w, frame) => { const at = mort(w, S); dom.push({ name, ends, w, at, frame: !!frame }); hw.dom += ends * at.length; };
  const e = ff ? S.stile : T, v = ff ? S.rail : T, row = c.bays[0].rows[0], td = c.front === 'shaker' ? S.Tframe : S.Tf, set = inset ? Math.max(0, td - ft) : 0, rv = S.reveal, g = S.gap;
  if (c.bays.length > 1 || c.bays[0].rows.length > 1 || row.t !== 'door' && row.t !== 'open') return fail('An L-shaped corner cabinet takes one folding door or one open space.');
  if (!(Dc - T > 4 && Hf > 2 * v + 5)) return fail('This cabinet is too small to build with the current settings.');
  if (dd >= T) return fail('The dado or groove is deeper than the plywood. Fix it in Shop settings.');
  if (Math.min(W, W2) - D - e < 6) return fail(`Each side needs to be at least ${fmt(D + e + 6)} long, so there is room for a door.`);
  const by = y0 + (ff ? S.rail - T : 0), by1 = by + T, notchD = upper || !(S.toeH > 0) ? 0 : Math.max(0, S.toeD - ft);
  // One L-shaped piece: a is how far in it starts, x1 and z1 where its ends stop, f where its front edge is
  const ell = (name, y, a, x1, z1, f, note) => {
    const lx = x1 - a, lz = z1 - a, nx = x1 - f, nz = z1 - f, swap = lz > lx;
    add(name, 'case', swap ? lz : lx, swap ? lx : lz, [{ multi: [bx(a, y, a, lx, T, f - a), bx(a, y, f, f - a, T, lz - (f - a))] }], `Cut the rectangle, then cut ${fmt(swap ? nz : nx)} along the length × ${fmt(swap ? nx : nz)} along the width out of one corner to make an L.${note ? ' ' + note : ''}`);
  };
  const seg = (y, h, d) => h > 0 ? [[y, h, d]] : [], sg = [...seg(y0, H - y0, Dc), ...seg(0, y0, Dc - notchD)];
  add('Side', 'case', H, Dc, [{ multi: sg.map(([y, h, d]) => bx(W - T, y, 0, T, h, d)) }, { multi: sg.map(([y, h, d]) => bx(0, y, W2 - T, d, h, T)) }], [notchD ? `Notch front bottom corner ${fmt(S.toeH)} high × ${fmt(notchD)} deep.` : '', 'Make a left and a right.'].filter(Boolean).join(' '));
  add('Back A', 'case', H, W - T, [bx(0, 0, 0, W - T, H, T)], 'Along its own wall. Laps the edge of back B.');
  add('Back B', 'case', H, W2 - 2 * T, [bx(0, 0, T, T, H, W2 - 2 * T)], 'Along the other wall. Fits between back A and the side.');
  joint('Backs to sides, and back B to back A', 3, H);
  ell('Bottom', by, T - bd, W - T + bd, W2 - T + bd, Dc, bd ? `Size includes ${fmt(bd)} in each dado.` : '');
  if (!bd) { joint('Bottom to sides', 2, Dc - T); joint('Bottom to back A', 1, W - 2 * T); joint('Bottom to back B', 1, W2 - 2 * T); }
  ell('Top', H - T, T, W - T, W2 - T, Dc, upper ? '' : 'Screw up through this into the worktop.');
  joint('Top to sides', 2, Dc - T); joint('Top to back A', 1, W - 2 * T); joint('Top to back B', 1, W2 - 2 * T);
  if (!upper && S.toeH > 0) {
    const k = D - S.toeD; add('Toe kick', 'case', W - T - k + T, S.toeH, [bx(k - T, 0, k - T, W - k, S.toeH, T)], 'Laps the end of the other toe kick'); add('Toe kick', 'case', W2 - T - k, S.toeH, [bx(k - T, 0, k, T, S.toeH, W2 - T - k)]); joint('Toe kicks to sides and each other', 3, S.toeH);
  }
  // Shelves
  const at = bd ? [by] : [], nf = row.fx | 0, na = row.adj | 0, ns = nf + na, sh = (H - T - by1) / (ns + 1), fx = new Set(Array.from({ length: nf }, (_, i) => Math.round((i + 1) * (ns + 1) / (nf + 1)) - 1));
  if (ns && sh < S.stretch + T) warn.push('Too many shelves for one space, so they were left out there.');
  else for (let i = 0; i < ns; i++) {
    const y = Math.round((by1 + sh * (i + 1) - T / 2) * 16) / 16, k = S.shelfClr;
    if (fx.has(i)) { at.push(y); ell('Fixed shelf', y, T - dd, W - T + dd, W2 - T + dd, Dc - set, `Size includes ${fmt(dd)} in each dado.${set ? ` Its front is ${fmt(set)} back to clear the inset doors, so stop the side dadoes there or plug them.` : ''}`); }
    else { ell('Adjustable shelf', y, T + k, W - T - k, W2 - T - k, Dc - set - S.shelfBack, 'Put it in before the front closes up the cabinet.'); hw.pin += 8; }
  }
  if (at.length) { const what = !bd ? 'fixed shelves' : at.length > 2 ? 'bottom and fixed shelves' : at.length > 1 ? 'bottom and fixed shelf' : 'bottom'; dado.push({ part: 'Both sides', at, from: 'bottom end', what }, { part: 'Both backs', at, from: 'bottom end', what }); parts.forEach(p => { if (/^Back [AB]$/.test(p.name)) p.note = `Dadoes ${fmt(T)} wide × ${fmt(dd)} deep, up from the bottom: ${at.map(q => q < .01 ? 'the bottom edge' : fmt(q)).join(', ')}. ${p.note}`; }); }
  if (ff) {
    const ra = W - e - Dc, rb = W2 - e - D, r2 = [y0, H - S.rail];
    add('Frame stile', 'solid', Hf, e, [bx(W - e, y0, Dc, e, Hf, ft), bx(Dc, y0, W2 - e, ft, Hf, e)], '', 'frame');
    add('Frame rail', 'solid', ra, S.rail, r2.map(y => bx(Dc, y, Dc, ra, S.rail, ft)), 'Along its own wall. Runs into the inside corner, past the other rail.', 'frame');
    add('Frame rail', 'solid', rb, S.rail, r2.map(y => bx(Dc, y, D, ft, S.rail, rb)), 'Along the other wall. Butts against the face of the longer rail.', 'frame');
    joint('Frame rails to stiles, and rail to rail at the corner', 6, S.rail, 1);
  } else hw.band += (2 * Hf + (2 + ns) * (W + W2 - 2 * D)) / 12;
  if (row.t === 'door') {
    // Door A faces out from its own wall, door B from the other. One laps the end of the other in the corner.
    const lo = y0 + v, hi = H - v, fy = inset ? lo + rv : ff ? lo - S.overlay : y0 + g / 2, fh = (inset ? hi - rv : ff ? hi + S.overlay : H - g / 2) - fy, end = inset ? -e - rv : ff ? -e + S.overlay : -g / 2;
    const zz = inset ? D - td : D, a0 = inset ? D - td : D + td + g, a1 = W + end, b0 = inset ? D + rv : D, b1 = W2 + end, h1 = hingesFor(fh), h = fl16(fh), py = fy + (fh - h) / 2, u = 'd0_0';
    [[a0, a1, q => bx(q[0], q[1], zz + q[2], q[3], q[4], q[5])], [b0, b1, q => bx(zz + q[2], q[1], q[0], q[5], q[4], q[3])]].forEach(([p0, p1, turn], i) => {
      const w = fl16(p1 - p0), s0 = p1 - w, l = leaf('Door', w, h, c, S); if (l.warn) warn.push(l.warn); hw.band += l.band;
      l.parts.forEach(p => add(p.name, p.mat, p.L, p.W, p.boxes.map(q => ({ multi: [turn([q[0] + s0, q[1] + py, ...q.slice(2)])], u })), p.note, 'front'));
      units.doors.push({ bay: i ? 'along the other wall' : 'along its own wall', w, h, n: 1, hinges: h1, fy, cx: i ? [] : [s0 + w / 2], fold: true });
    });
    units.swing[u] = { x: a1, dir: 1, w: a1 - a0, h: fh, fy }; hw.hinge += 2 * h1; hw.pull++;
  }
  if (c.side !== 'left') {
    const m = q => { q[0] = W - q[0] - q[3]; }; parts.forEach(p => p.boxes.forEach(q => (q.multi || [q]).forEach(m)));
    Object.values(units.swing).forEach(s => { s.x = W - s.x; s.dir = -s.dir; }); units.doors.forEach(d => d.cx = d.cx.map(x => W - x));
  }
  return { parts, hw, warn: [...new Set(warn)], ff, dado, dom, grv: null, plumb: [], units, frontZ: D };
}
// Where to cut a length that is too long for one sheet. `at` is where a seam would have something solid behind it.
// Uses the fewest pieces that keep every seam on one of those, then the most even split. A space wider than a sheet gets seams of its own.
function seams(len, max, at) {
  const ok = at.map(x => Math.round(x * 16) / 16).filter(x => x > 1 && x < len - 1), stops = [0, ...ok, len], out = [];
  stops.slice(1).forEach((x, i) => { const n = Math.ceil((x - stops[i]) / max - 1e-6); if (i) out.push({ x: stops[i], solid: true }); for (let k = 1; k < n; k++) out.push({ x: Math.round((stops[i] + (x - stops[i]) * k / n) * 16) / 16, solid: false }); });
  const wide = a => { const e = [0, ...a.map(s => s.x), len]; return Math.max(...e.slice(1).map((x, i) => x - e[i])); };
  let best = out; const score = a => a.length * 1e4 + wide(a);
  for (let m = 0; m < 1 << Math.min(out.length, 12); m++) { const a = out.filter((s, i) => i > 11 || m >> i & 1); if (wide(a) <= max + 1e-6 && score(a) < score(best)) best = a; }
  return best;
}
function buildCab(c, S) {
  const parts = [], warn = [], dado = [], dom = [], hw = { hinge: 0, slide: 0, pull: 0, pin: 0, band: 0, dom: 0 };
  const { W, H, D } = c, { T, B, Td } = S, ff = c.style === 'ff', upper = c.type === 'upper', full = upper || c.type === 'tall', grv = c.back === 'groove';
  const blind = c.corner === 'blind', atLeft = c.side === 'left', fill = blind ? c.fill || CORNER.fill : 0, cover = blind ? (c.nb || CORNER.nb) + fill : 0; // cover: from the corner end to the door opening
  const inset = c.fit === 'inset', rv = S.reveal, tk = Math.max(S.Tf, S.Tframe), Df = inset ? D - tk : D; // Df: where drawer boxes stop
  const nb = c.bays.length, nv = nb - 1, dd = S.dado, bd = S.dadoBottom ? dd : 0, units = { drawers: [], doors: [], swing: {} };
  const y0 = upper ? 0 : S.toeH, ft = ff ? S.Tframe : 0, gd = S.groove, gi = grv ? S.grooveIn : 0, z1 = gi + B, Di = D - ft - z1, Ds = grv ? D - ft : Di, In = W - 2 * T, Hf = H - y0;
  const behind = grv && gi >= T - .01, nz = behind ? gi - T : z1, ins = behind || c.built ? 0 : T, mr = ff && c.built && !c.rails ? 2 * S.overlay + S.gap : S.rail; // nailers go behind a grooved back when there is room
  const add = (name, mat, L, Wd, boxes, note, group) => parts.push({ name, mat, L, W: Wd, qty: boxes.length, boxes, note: note || '', group: group || 'case' });
  const bx = (x, y, z, w, h, d) => [x, y, z, w, h, d], tag = (u, a) => a.map(q => ({ multi: [q], u }));
  // Domino joint: how many identical joint ends, how wide each one is
  const joint = (name, ends, w, frame) => { const at = mort(w, S); dom.push({ name, ends, w, at, frame: !!frame }); hw.dom += ends * at.length; };
  const fail = m => ({ parts: [], hw, dado: [], dom: [], units: { drawers: [], doors: [], swing: {} }, warn: [m], bad: true });
  if (!(In > 4 && Hf > 6 && Di > 4)) return fail('This cabinet is too small to build with the current settings.');
  if (grv && gd >= T - .2 || dd >= T) return fail('The dado or groove is deeper than the plywood. Fix it in Shop settings.');

  if (blind && (nb > 1 || c.bays[0].rows.some(r => r.t === 'drawer' || r.t === 'pull'))) return fail('A blind corner has nothing to mount slides on by the corner. Use one opening with doors, false fronts or open space.');
  // Openings, left to right. A blank width shares what is left. Dividers sit centered behind the frame's middle stiles.
  const mid = ff ? S.stile : T, room = ff ? W - 2 * S.stile - nv * mid : In - nv * mid, set = c.bays.reduce((t, q) => t + (q.w || 0), 0), autos = c.bays.filter(q => !q.w).length;
  const oWs = blind ? [W - (ff ? S.stile : T) - cover] : c.bays.map((q, i) => q.w && (autos || i < nb - 1) ? q.w : autos ? (room - set) / autos : room - set + q.w), cen = [];
  if (oWs.some(w => w < 5)) return fail(blind ? `The door opening is too narrow. Make the cabinet at least ${fmt(cover + (ff ? S.stile : T) + 9)} wide.` : 'An opening is too narrow. Widen the cabinet or use fewer openings.');
  let ox = blind && atLeft ? cover : ff ? S.stile : T; const bays = oWs.map((oW, i) => { const o0 = ox; ox += oW + mid; if (i < nv) cen.push(ox - mid / 2); return { i, o0, oW, rows: c.bays[i].rows }; });
  bays.forEach((q, i) => { q.x0 = i ? cen[i - 1] + T / 2 : T; q.w = (i < nv ? cen[i] - T / 2 : W - T) - q.x0; q.f0 = ff ? q.o0 - S.overlay : (i ? cen[i - 1] : 0) + S.gap / 2; q.f1 = ff ? q.o0 + q.oW + S.overlay : (i < nv ? cen[i] : W) - S.gap / 2; if (blind && !ff) { if (atLeft) q.f0 = cover - T / 2; else q.f1 = W - cover + T / 2; } if (inset) { q.f0 = q.o0 + rv; q.f1 = q.o0 + q.oW - rv; } q.name = nb === 1 ? '' : nb === 2 ? ['left', 'right'][i] : nb === 3 ? ['left', 'middle', 'right'][i] : 'opening ' + (i + 1); });

  // Case
  const notchD = upper || !(S.toeH > 0) ? 0 : Math.max(0, S.toeD - ft), by = y0 + (ff ? S.rail - T : 0), zs = D - ft - Ds;
  const side = left => {
    const X = left ? 0 : W - T, o = [], seg = (y, h, zEnd) => { if (h <= 0) return; o.push(bx(X, y, z1, T, h, zEnd - z1)); if (grv) { if (gi) o.push(bx(X, y, 0, T, h, gi)); o.push(bx(left ? X : X + gd, y, gi, T - gd, h, B)); } };
    seg(y0, H - y0, D - ft); seg(0, y0, D - ft - notchD); return { multi: o };
  };
  add('Side', 'case', H, Ds, [side(true), side(false)], [notchD ? `Notch front bottom corner ${fmt(S.toeH)} high × ${fmt(notchD)} deep.` : '', 'Make a left and a right.'].filter(Boolean).join(' '));
  add('Bottom', 'case', In + 2 * bd, Di, [bx(T - bd, by, z1, In + 2 * bd, T, Di)], bd ? `Length includes ${fmt(bd)} in each dado` : '');
  if (bd) dado.push({ part: 'Both sides', at: [by], from: 'bottom end', what: 'bottom' }); else joint('Bottom to sides', 2, Di);
  if (full && grv) { add('Top', 'case', In, Ds, [{ multi: [bx(T, H - T, z1, In, T, Di), bx(T, H - T + gd, gi, In, T - gd, B), ...(gi ? [bx(T, H - T, 0, In, T, gi)] : [])] }], 'Groove the underside for the back'); joint('Top to sides', 2, Ds); }
  else if (full) { add('Top', 'case', In, Di, [bx(T, H - T, z1, In, T, Di)]); joint('Top to sides', 2, Di); }
  else { add('Top stretcher', 'case', In, S.stretch, [bx(T, H - T, z1, In, T, S.stretch), bx(T, H - T, z1 + Di - S.stretch, In, T, S.stretch)]); joint('Top stretchers to sides', 4, S.stretch); }
  add('Nailer', 'case', In, S.stretch, upper
    ? [bx(T, H - T - S.stretch, nz, In, S.stretch, T), bx(T, behind ? 0 : by + T, nz, In, S.stretch, T)]
    : [bx(T, H - (behind && !full ? 0 : T) - S.stretch, nz, In, S.stretch, T)], behind ? 'Goes on behind the back, flush with the sides. Screw through it into the studs.' : 'Screw through this into the studs');
  joint(upper ? 'Nailers to sides' : 'Nailer to sides', upper ? 4 : 2, S.stretch);
  if (!upper && S.toeH > 0) { add('Toe kick', 'case', In, S.toeH, [bx(T, 0, D - S.toeD - T, In, S.toeH, T)]); if (S.toeH) joint('Toe kick to sides', 2, S.toeH); }
  const bh = Hf - (grv && full ? T - gd : 0), bL = grv ? bh - (full ? .0625 : 0) : Hf + S.backOver, bW = grv ? In + 2 * gd - .0625 : W + S.backOver, bX = grv ? T - gd : 0, bw = grv ? In + 2 * gd : W;
  const sm = S.ids && S.ids.back, UL = sm ? sm.L - 2 * S.trim : 1e9, UW = sm ? sm.W - 2 * S.trim : 1e9, turn = sm && !(S.grain && sm.grain), say = grv ? `Slides up into the grooves. Cut ${fmt(.0625)} small so it moves.` : `Cut ${fmt(S.backOver)} oversize. Glue, pin, then flush trim.`;
  if (c.built || bL <= UL + 1e-6 && bW <= UW + 1e-6 || turn && bW <= UL + 1e-6 && bL <= UW + 1e-6) add('Back', 'back', bL, bW, [bx(bX, y0, grv ? gi : 0, bw, bh, B)], say);
  else {
    // Too big for one sheet, so it is cut as pieces. The extra (or the play) stays on the outside edges, never at a seam.
    const mw = turn && bL <= UW + 1e-6 ? UL : UW, ex = (bW - bw) / 2, ey = (bL - bh) / 2, xs = seams(bW, mw, cen.map(x => x - bX + ex)), ys = seams(bL, UL, []), X = [0, ...xs.map(s => s.x), bW], Y = [0, ...ys.map(s => s.x), bL], nx = X.length - 1, ny = Y.length - 1;
    const clamp = (v, m) => Math.max(0, Math.min(m, v)), where = xs.map(s => ({ x: s.x - ex + bX, solid: s.solid })), loose = ny > 1 || xs.some(s => !s.solid);
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const x0 = clamp(X[i] - ex, bw), x1 = clamp(X[i + 1] - ex, bw), v0 = clamp(Y[j] - ey, bh), v1 = clamp(Y[j + 1] - ey, bh), nm = nx === 1 ? '' : nx === 2 ? ['left', 'right'][i] : nx === 3 ? ['left', 'middle', 'right'][i] : `number ${i + 1} from the left`, row = ny === 1 ? '' : ny === 2 ? ['lower', 'upper'][j] : `row ${j + 1} up`;
      const over = grv ? 'Slides up into the grooves.' : `Leave the extra on the outside edge${i && i < nx - 1 ? 's, top and bottom only' : 's'}. Glue, pin, then flush trim.`;
      add(`Back, ${[row, nm].filter(Boolean).join(' ')} piece`, 'back', Y[j + 1] - Y[j], X[i + 1] - X[i], [bx(bX + x0, y0 + v0, grv ? gi : 0, x1 - x0, v1 - v0, B)], `Seen from the front. Cut the seam edge${i && i < nx - 1 || ny > 1 ? 's' : ''} straight and clean. ${over}`);
    }
    units.seam = { at: where, rows: ys.map(s => y0 + s.x - ey), loose, n: nx * ny };
    // A little narrower and it would take one piece less
    const cut = Math.ceil((bW - UW) * 16 - 1e-6) / 16; if (ny === 1 && mw === UW && cut > 0 && cut <= 2) { units.seam.trim = cut; units.seam.groove = !grv && gd > 0 && In + 2 * gd - .0625 <= UW + 1e-6; }
  }
  if (nv) {
    const lo = by + T, hi = H - T, n = S.stretch, vh = hi - lo + dd;
    const boxes = behind ? cen.map(x => bx(x - T / 2, lo - dd, z1, T, vh, Di)) : cen.map(x => ({ multi: [bx(x - T / 2, lo - dd, z1 + T, T, vh, Di - T), bx(x - T / 2, upper ? lo + n : lo - dd, z1, T, hi - n - (upper ? lo + n : lo - dd), T)] }));
    add('Divider', 'case', vh, Di, boxes, behind ? `Length includes ${fmt(dd)} in the bottom dado` : `Notch the back top corner ${fmt(n)} high × ${fmt(T)} deep` + (upper ? ` and the back bottom corner ${fmt(n + dd)} high × ${fmt(T)} deep` : '') + ` to clear the nailer${upper ? 's' : ''}. Length includes ${fmt(dd)} in the bottom dado.`);
    dado.push({ part: 'Bottom, top face', at: cen.map(x => x - T / 2 - (T - bd)), from: 'left end', what: nv > 1 ? 'dividers' : 'divider' });
    full ? joint('Divider to top', nv, Di) : joint('Divider to top stretchers', 2 * nv, S.stretch);
  }

  // The covered end of a blind corner
  if (blind) {
    const x = w => atLeft ? w[0] : W - w[1], nbW = cover - fill;
    if (ff) {
      const h = Hf - 2 * S.rail, y = y0 + S.rail, pw = nbW - S.stile; if (pw < 1) return fail('The cabinet beside the corner is too shallow for this frame.');
      add('Frame corner stile', 'solid', h, fill, [bx(x([nbW, cover]), y, D - ft, fill, h, ft)], 'Between the covered end and the door. Cut square, Domino each end.', 'frame'); joint('Frame corner stile to rails', 2, fill, 1);
      add('Blind cover', 'case', h, pw, [bx(x([S.stile, nbW]), y, D - ft, pw, h, T)], 'Fills the covered end of the face frame. The next cabinet hides it.', 'frame'); joint('Blind cover to frame', 2, h, 1);
    } else {
      const h = H - T - by - T, pw = cover - T; add('Blind cover', 'case', h, pw, [bx(x([T, cover]), by + T, D - T, pw, h, T)], `Flush with the front edges of the case. About ${fmt(fill)} of it shows beside the door, so match your fronts.`); joint('Blind cover to side', 1, h);
    }
    const solid = ff || c.front === 'shaker';
    parts.push({ name: 'Corner filler', mat: solid ? 'solid' : 'front', L: Hf, W: fill, qty: 1, boxes: [], note: 'Closes the corner between this cabinet’s face and the first cabinet on the other wall. Cut it wide and trim to fit.', group: ff ? 'frame' : 'case' });
  }
  // A shelf that runs the full inside width, notched around a frameless blind cover
  const wide = (x, y, w, d) => !blind || ff || d <= Di - T + .001 ? bx(x, y, z1, w, T, d) : { multi: (atLeft ? [[x, cover - x, Di - T], [cover, x + w - cover, d]] : [[x, W - cover - x, d], [W - cover, x + w - W + cover, Di - T]]).map(([a, l, k]) => bx(a, y, z1, l, T, k)) };
  const notched = d => blind && !ff && d > Di - T + .001 ? ` Notch the front corner by the wall ${fmt(cover - T + dd)} long × ${fmt(d - Di + T)} deep to clear the blind cover.` : '';
  const rec = inset ? Math.max(0, tk - ft) : 0; // how far shelves behind a door move back

  // Rows inside each opening, top to bottom. A blank height shares what is left.
  const g = S.gap, ov = S.overlay, edge = ff ? S.rail : 0, by1 = by + T;
  const solidRail = ff && mr === S.rail, under = (r, lo) => r.t === 'door' || r.t === 'open' || lo.t === 'open';
  for (const q of bays) {
    if (inset) { // fronts sit inside the opening: a rail, a shelf edge or just a gap separates the rows
      const R = q.rows, m = ff ? S.rail : T, sep = R.slice(1).map((lo, i) => solidRail ? S.rail : under(R[i], lo) ? T : 0), r1 = R.map((_, i) => i && !sep[i - 1] ? 0 : rv), r0 = R.map(() => rv); // gap above and below each front, counted once where two fronts meet
      const tot = Hf - 2 * m - sep.reduce((t, x) => t + x, 0), need = (r, i) => r.t === 'open' ? r.h : r.h + r0[i] + r1[i], fixedH = R.reduce((t, r, i) => t + (r.h ? need(r, i) : 0), 0), blank = R.filter(r => !r.h).length, each = blank && Math.round((tot - fixedH) / blank * 16) / 16, hs = R.map((r, i) => r.h ? need(r, i) : each); let y = H - m;
      hs[blank ? R.map(r => !r.h).lastIndexOf(true) : R.length - 1] += tot - hs.reduce((t, h) => t + h, 0); // one row takes up the rounding
      q.z = R.map((r, i) => { const h = hs[i], z = { ...r, h, y: y - h, r0: r0[i], r1: r1[i] }; y -= h + (sep[i] || 0); return z; });
    } else {
    const n = q.rows.length, need = r => ff && r.t !== 'open' ? r.h - 2 * ov : r.h, tot = ff ? Hf - 2 * S.rail - mr * (n - 1) : Hf - g * n;
    const fixedH = q.rows.reduce((t, r) => t + (r.h ? need(r) : 0), 0), blank = q.rows.filter(r => !r.h).length;
    let y = ff ? H - S.rail : H - g / 2;
    q.z = q.rows.map((r, i) => { const h = r.h && (blank || i < n - 1) ? need(r) : blank ? (tot - fixedH) / blank : tot - fixedH + need(r), z = { ...r, h, y: y - h }; y -= h + (ff ? mr : g); return z; });
    }
    if (q.z.some(z => z.h < (z.t === 'drawer' || z.t === 'false' ? 3 : z.t === 'pull' ? 12 : 5))) return fail(`The rows${q.name ? ' in the ' + q.name + ' opening' : ''} do not fit this height. Lower a row height or leave one blank to fill.`);
    // A dadoed deck goes under any door or open space, and over any open space
    q.fix = []; q.z.forEach((z, i) => { const lo = q.z[i + 1]; if (lo && under(z, lo)) { z.deck = inset ? z.y - T : Math.round((ff ? z.y - T : z.y - g / 2 - T / 2) * 16) / 16; q.fix.push({ y: z.deck, deck: 1 }); } });
    if (!behind && q.fix.some(f => f.y + T > H - T - S.stretch || upper && f.y < by1 + S.stretch)) return fail(`A row next to the top or bottom is too short to clear the nailer. Make it at least ${fmt(6)} tall.`);
  }
  if (ff) {
    const zf = D - ft, lW = W - 2 * S.stile, sq = 'Cut square, Domino each end'; let ends = 4;
    add('Frame stile', 'solid', Hf, S.stile, [bx(0, y0, zf, S.stile, Hf, ft), bx(W - S.stile, y0, zf, S.stile, Hf, ft)], '', 'frame');
    add('Frame rail', 'solid', lW, S.rail, [bx(S.stile, H - S.rail, zf, lW, S.rail, ft), bx(S.stile, y0, zf, lW, S.rail, ft)], sq, 'frame');
    if (nv) { add('Frame middle stile', 'solid', Hf - 2 * S.rail, S.stile, bays.slice(1).map(q => bx(q.o0 - S.stile, y0 + S.rail, zf, S.stile, Hf - 2 * S.rail, ft)), sq, 'frame'); joint('Frame middle stiles to rails', 2 * nv, S.stile, 1); }
    bays.forEach(q => { const m = q.z.slice(0, -1); if (m.length && mr === S.rail) { add(nv ? 'Frame short rail' : 'Frame rail', 'solid', q.oW, S.rail, m.map(z => bx(q.o0, z.y - mr, zf, q.oW, mr, ft)), sq, 'frame'); ends += 2 * m.length; } });
    joint('Frame rails to stiles', ends, S.rail, 1);
    if (!inset && 2 * ov + g > Math.min(mr, nv ? S.stile : 99) + .001) warn.push('Fronts will hit each other: overlay is too big for the frame width.');
  }
  const front = (name, w, h, xs, yy, us) => {
    const w0 = w, h0 = h; w = fl16(w); h = fl16(h); const l = leaf(name, w, h, c, S), dx = inset ? (w0 - w) / 2 : 0, dy = inset ? (h0 - h) / 2 : 0, zz = inset ? D - l.t : D;
    if (l.warn) { warn.push(l.warn); return; } hw.band += xs.length * l.band;
    l.parts.forEach(p => add(p.name, p.mat, p.L, p.W, xs.flatMap((x, i) => tag(us[i], p.boxes.map(q => bx(x + dx + q[0], yy + dy + q[1], zz + q[2], q[3], q[4], q[5])))), p.note, 'front'));
  };
  const slideLen = Math.min(24, Math.floor((Df - z1 - ins - .25) / 2) * 2);
  const obs = plumbing(c);
  let shelfRun = 0;
  bays.forEach(q => q.z.forEach((z, zi) => {
    const op = z.t === 'open', tight = ff || inset, fh = op ? z.h : inset ? z.h - z.r0 - z.r1 : ff ? z.h + 2 * ov : z.h, fy = inset ? z.y + (z.r0 || 0) : ff ? z.y - ov : z.y, all = q.f1 - q.f0;
    if (z.t === 'false') front('False front', all, fh, [q.f0], fy, [null]);
    if (z.t === 'drawer') {
      const u = 'w' + units.drawers.length, oW = q.oW;
      front('Drawer front', all, fh, [q.f0], fy, [u]); hw.pull += all > 30 ? 2 : 1; hw.slide++;
      const bh = Math.min(10, Math.floor((tight ? z.h - 1 : z.h - 2) * 4 + 1e-6) / 4), bw = oW - 2 * S.slide;
      if (bh < 2 || bw < 4 || slideLen < 10) { warn.push('A drawer box will not fit. Check the depth, width and drawer height.'); hw.slide--; return; }
      const bz = Df - slideLen, X = q.o0 + S.slide, Y = tight ? z.y + .5 : z.y + 1, iw = bw - 2 * Td, bl = slideLen - 2 * Td, num = units.drawers.length + 1;
      const base = { bay: q.name, cx: (q.f0 + q.f1) / 2, fw: fl16(all), fh: fl16(fh), bw, len: slideLen, iw, bW: iw + .4375, bL: bl + .4375, y: Y, fy, block: ff ? [q.o0 - q.x0, q.x0 + q.w - q.o0 - oW] : null };
      const cut = plumbCut(obs, { X, Y, bz, bw, bh, len: slideLen, Td, fh });
      if (cut.fail) { warn.push(`Drawer ${num}: ${cut.fail}`); hw.slide--; units.blocked = (units.blocked || 0) + 1; return; }
      if (z.file && (cut.w || cut.bh < bh)) warn.push(`Drawer ${num} is shaped around the plumbing, so its file rails were left out.`);
      if (cut.w || cut.bh < bh) {
        const h = cut.bh, note = `Groove ${fmt(B)} wide × ${fmt(.25)} deep, ${fmt(.5)} up from the bottom edge`; base.low = h < bh; base.bh = h;
        if (cut.w) {
          const xl = X + cut.left, xr = xl + cut.w, zn = bz + cut.d, wl = cut.left - 2 * Td, wr = bw - cut.left - cut.w - 2 * Td, bN = { w: cut.w + 2 * Td - .4375, d: cut.d, left: wl + .4375 };
          add('Drawer side', 'box', slideLen, h, tag(u, [bx(X, Y, bz, Td, h, slideLen), bx(X + bw - Td, Y, bz, Td, h, slideLen)]), note, 'drawer');
          add('U-drawer front', 'box', iw, h, tag(u, [bx(X + Td, Y, Df - Td, iw, h, Td)]), 'Same groove', 'drawer');
          add('U-drawer back piece', 'box', wl, h, tag(u, [bx(X + Td, Y, bz, wl, h, Td)]), 'Left of the notch. Same groove.', 'drawer');
          add('U-drawer back piece', 'box', wr, h, tag(u, [bx(xr + Td, Y, bz, wr, h, Td)]), 'Right of the notch. Same groove.', 'drawer');
          add('U-drawer notch side', 'box', cut.d, h, tag(u, [bx(xl - Td, Y, bz, Td, h, cut.d), bx(xr, Y, bz, Td, h, cut.d)]), 'Groove on the face toward the drawer', 'drawer');
          add('U-drawer notch front', 'box', cut.w + 2 * Td, h, tag(u, [bx(xl - Td, Y, zn, cut.w + 2 * Td, h, Td)]), 'Covers the ends of the notch sides. Groove the face toward the drawer and both ends.', 'drawer');
          add('U-drawer bottom', 'back', base.bL, base.bW, [{ u, multi: [bx(X + Td, Y + .5, bz + Td, wl, B, cut.d), bx(xr + Td, Y + .5, bz + Td, wr, B, cut.d), bx(X + Td, Y + .5, zn + Td, iw, B, Df - Td - zn - Td)] }], `Cut the rectangle, then notch the back edge ${fmt(bN.w)} wide × ${fmt(bN.d)} deep, starting ${fmt(bN.left)} from the left`, 'drawer');
          units.drawers.push({ ...base, notch: { ...cut, wl, wr, bottom: bN } }); return;
        }
        add('Drawer side', 'box', slideLen, h, tag(u, [bx(X, Y, bz, Td, h, slideLen), bx(X + bw - Td, Y, bz, Td, h, slideLen)]), note, 'drawer');
        add('Drawer front/back', 'box', iw, h, tag(u, [bx(X + Td, Y, bz, iw, h, Td), bx(X + Td, Y, Df - Td, iw, h, Td)]), 'Same groove as the drawer sides', 'drawer');
        add('Drawer bottom', 'back', base.bW, base.bL, tag(u, [bx(X + Td, Y + .5, bz + Td, iw, B, bl)]), `Slides into the grooves with ${fmt(.0625)} of play`, 'drawer');
        units.drawers.push(base); return;
      }
      add('Drawer side', 'box', slideLen, bh, tag(u, [bx(X, Y, bz, Td, bh, slideLen), bx(X + bw - Td, Y, bz, Td, bh, slideLen)]), `Groove ${fmt(B)} wide × ${fmt(.25)} deep, ${fmt(.5)} up from the bottom edge`, 'drawer');
      add('Drawer front/back', 'box', iw, bh, tag(u, [bx(X + Td, Y, bz, iw, bh, Td), bx(X + Td, Y, Df - Td, iw, bh, Td)]), 'Same groove as the drawer sides', 'drawer');
      add('Drawer bottom', 'back', iw + .4375, bl + .4375, tag(u, [bx(X + Td, Y + .5, bz + Td, iw, B, bl)]), `Slides into the grooves with ${fmt(.0625)} of play`, 'drawer');
      // Hanging file rails: front to back in a narrow drawer, side to side in a wide one
      if (z.file) {
        const wide = iw > 18, room = wide ? bl : iw; base.file = { wide, len: (wide ? iw : bl) }; hw.file = (hw.file || 0) + 1;
        if (bh < 9.5) warn.push(`Drawer ${num} is ${fmt(bh)} high inside its front, and hanging files need about ${fmt(10)}. Make that front taller.`);
        if (room < 12.5) warn.push(`Drawer ${num} has ${fmt(room)} of room across the files, and letter-size folders need about ${fmt(12.5)}. Make the cabinet ${wide ? 'deeper' : 'wider'}.`);
      }
      units.drawers.push({ ...base, bh });
    }
    if (z.t === 'pull') {
      const u = 'p' + (units.pulls = units.pulls || []).length, n = (z.sh | 0) + 1, bw = q.oW - 2 * S.slide, ph = Math.floor((tight ? z.h - 1 : z.h - 2) * 4 + 1e-6) / 4, len = Math.min(24, Math.floor((Df - z1 - ins - .25 - (z.cl || 0)) / 2) * 2), step = ph / n;
      front('Pull-out front', all, fh, [q.f0], fy, [u]); hw.pull++;
      if (bw < 3.5 || len < 10 || step < 6) { warn.push(step < 6 ? `Too many shelves in the pull-out. Leave at least ${fmt(6)} for each.` : 'The pull-out will not fit. Check the opening width and depth.'); return; }
      const X = q.o0 + S.slide, Y = tight ? z.y + .5 : z.y + 1, bz = Df - len, il = len - 2 * T, ys = Array.from({ length: n }, (_, i) => Math.round(i * step * 16) / 16);
      hw.slide++;
      add('Pull-out end', 'case', ph, bw, tag(u, [bx(X, Y, bz, bw, ph, T), bx(X, Y, Df - T, bw, ph, T)]), `Front and back of the pull-out. Dadoes ${fmt(T)} wide × ${fmt(dd)} deep, up from the bottom: ${ys.map(v => v ? fmt(v) : 'the bottom edge').join(', ')}`, 'drawer');
      add('Pull-out shelf', 'case', il + 2 * dd, bw, tag(u, ys.map(v => bx(X, Y + v, bz + T - dd, bw, T, il + 2 * dd))), `Length includes ${fmt(dd)} in each dado`, 'drawer');
      const rail = (v, h) => [X, X + bw - Td].map(x => bx(x, Y + v + T, bz + T, Td, h, il));
      add('Pull-out bottom rail', 'box', il, 4, tag(u, rail(0, 4)), 'Flush with the sides. The slides screw to these.', 'drawer');
      if (n > 1) add('Pull-out shelf rail', 'box', il, 2.5, tag(u, ys.slice(1).flatMap(v => rail(v, 2.5))), 'Keeps things from sliding off', 'drawer');
      units.pulls.push({ bay: q.name, cx: (q.f0 + q.f1) / 2, fw: fl16(all), fh: fl16(fh), fy, bw, ph, len, il, ys, y: Y, n, T, dd });
    }
    if (z.t === 'door') {
      const n = z.n === 2 ? 2 : 1, dg = inset ? rv : g, w = (all - dg * (n - 1)) / n, k = units.doors.length, h1 = hingesFor(fh);
      const us = Array.from({ length: n }, (_, i) => { const id = 'd' + k + '_' + i, right = n === 2 ? i === 1 : blind ? atLeft : nb > 1 && q.i === nb - 1; units.swing[id] = { x: q.f0 + i * (w + dg) + (right ? w : 0), dir: right ? 1 : -1, w, h: fh, fy }; return id; });
      front('Door', w, fh, us.map((_, i) => q.f0 + i * (w + dg)), fy, us);
      hw.hinge += n * h1; hw.pull += n; units.doors.push({ bay: q.name, w: fl16(w), h: fl16(fh), n, hinges: h1, fy, cx: us.map((_, i) => q.f0 + i * (w + dg) + w / 2) });
      if (w > 24) warn.push(`Doors are ${fmt(fl16(w))} wide. Over ${fmt(24)} tends to sag, so consider two doors.`);
    }
    if (z.deck !== undefined) { c.built ? add('Fitted shelf', 'case', q.w, Di, [bx(q.x0, z.deck, z1, q.w, T, Di)], 'Trim to fit between the sides, then screw to cleats') : add('Fixed shelf', 'case', q.w + 2 * dd, Di, [wide(q.x0 - dd, z.deck, q.w + 2 * dd, Di)], `Length includes ${fmt(dd)} in each dado${notched(Di) && '.' + notched(Di)}`); shelfRun += q.w; }
    // A closet rod hangs just under the top of its space, centered on a hanger's depth. It is cut a little short for the end cups.
    if (z.rod && (z.t === 'door' || op)) {
      const up = q.z[zi - 1], hi = !up ? H - T : up.deck !== undefined ? up.deck : z.y + z.h, deep = Di - (op ? 0 : rec), len = q.w - .125;
      if ((z.fx | 0) + (z.adj | 0)) warn.push('A closet rod needs a space with no shelves, so it was left out. Put the shelves in a row of their own.');
      else {
        (units.rods = units.rods || []).push({ bay: q.name, x: q.x0 + .0625, y: hi - 2.5, z: z1 + Math.min(11.5, deep - 3), len }); hw.rod = (hw.rod || 0) + len / 12; hw.cup = (hw.cup || 0) + 1;
        if (len > 48) warn.push(`A closet rod spans ${fmt(len)}. Over ${fmt(48)} can bend, so add a center support.`);
        if (!op && deep < 20) warn.push(`Clothes hangers need about ${fmt(20)} behind closed doors, and this has ${fmt(deep)}. Make the cabinet deeper.`);
      }
    }
    // Shelves inside a door or open space
    const nf = c.built ? 0 : z.fx | 0, na = (z.adj | 0) + (c.built ? z.fx | 0 : 0), ns = nf + na; if (!ns || z.t !== 'door' && !op) return;
    const up = q.z[zi - 1], lo = zi === q.z.length - 1 ? by1 : z.deck + T, hi = !up ? H - T : up.deck !== undefined ? up.deck : z.y + z.h, sh = (hi - lo) / (ns + 1), sd = Di - ins - Math.max(S.shelfBack + rec, blind && !ff ? T + .125 : 0);
    if (sh < S.stretch + T) { warn.push('Too many shelves for one space, so they were left out there.'); return; }
    const fx = new Set(Array.from({ length: nf }, (_, i) => Math.round((i + 1) * (ns + 1) / (nf + 1)) - 1));
    for (let i = 0; i < ns; i++) {
      const yy = Math.round((lo + sh * (i + 1) - T / 2) * 16) / 16, sw = q.w - 2 * S.shelfClr; shelfRun += q.w;
      if (fx.has(i)) { q.fix.push({ y: yy }); const fd = Di - (op ? 0 : rec); add('Fixed shelf', 'case', q.w + 2 * dd, fd, [wide(q.x0 - dd, yy, q.w + 2 * dd, fd)], `Length includes ${fmt(dd)} in each dado${notched(fd) && '.' + notched(fd)}${fd < Di ? `. Its front is ${fmt(rec)} back to clear the inset door, so stop the dado there or plug it.` : ''}`); }
      else { add('Adjustable shelf', 'case', sw, sd, [bx(q.x0 + S.shelfClr, yy, z1 + ins, sw, T, sd)], [ins ? 'Sized to clear the nailers' : '', blind ? 'Put it in before the front closes up the cabinet' : ''].filter(Boolean).join('. ')); hw.pin += 4; }
    }
    if (q.w > 36) warn.push(`Shelves span ${fmt(q.w)}. Over ${fmt(36)} can sag, so add ${blind ? '' : 'an opening or '}a front edge.`);
  }));
  if (c.hooks > 0) hw.hook = c.hooks | 0;
  // A board on the wall right under a wall cabinet, for coat hooks. It is outside the cabinet, so it has no box of its own here.
  if (c.board && upper) {
    const n = hw.hook || 0, at = Array.from({ length: n }, (_, i) => W * (i + .5) / n); units.board = { h: 5.5, at };
    parts.push({ name: 'Hook board', mat: 'solid', L: W, W: 5.5, qty: 1, boxes: [], note: 'Screw it to the studs right under this cabinet.', group: 'case' });
    if (!n) warn.push('The hook board has no hooks yet. Set how many coat hooks you want.');
  }
  if (c.casters > 0 && !upper) { hw.caster = c.casters | 0; if (S.toeH > 0) warn.push('Casters go under the bottom, so set the toe kick height to 0.'); }
  // Shelf dado positions, for each side and each divider face
  const L = bays.map(q => q.fix.map(f => f.y).sort((m, n) => m - n)), same = (m, n) => m.join() === n.join(), what = m => m.length > 1 ? 'fixed shelves' : 'fixed shelf';
  const put = (part, at) => at.length && dado.push({ part, at, from: 'bottom end', what: what(at) });
  if (same(L[0], L[nb - 1])) put('Both sides', L[0]); else { put('Left side', L[0]); put('Right side', L[nb - 1]); }
  for (let i = 0; i < nv; i++) { const nm = nv > 1 ? `Divider ${i + 1}` : 'Divider', f = m => m.map(v => v - by1 + dd); if (same(L[i], L[i + 1])) put(nm + ', both faces', f(L[i])); else { put(nm + ', left face', f(L[i])); put(nm + ', right face', f(L[i + 1])); } }
  if (nv && L.some(m => m.length) && 2 * dd > T - .2) warn.push('Shelf dadoes on both faces of a divider leave too little wood. Use a shallower dado.');
  if (c.built) { parts.forEach(p => { if ((p.group === 'case' || p.group === 'frame') && !/^(Adjustable|Fitted) shelf|^Hook board/.test(p.name)) p.skip = true; }); dado.length = dom.length = 0; hw.dom = 0; hw.band += ff ? 0 : shelfRun / 12; }
  else if (!ff) hw.band += (2 * Hf + In * 2 + nv * (H - by - 2 * T) + shelfRun) / 12;
  return { parts, hw, warn: [...new Set(warn)], ff, dado, dom, grv: grv ? { w: B, d: gd, in: gi, top: full, behind } : null, plumb: obs, units, frontZ: D };
}

// A worktop over each unbroken run of base cabinets, on walls that have one turned on
function runs(job, wi) {
  const out = [], p = place(job, wi), hasTop = i => { const t = ((job.walls || [])[i] || {}).top; return t && t.on ? t : null; }; let last = null;
  p.out.filter(o => !o.up).sort((a, b) => a.x - b.x).forEach(o => {
    if (o.c.type !== 'base') { last = null; return; }
    const off = o.c.corner ? stand(job, wi + (o.c.side === 'left' ? -1 : 1), o.c) : 0, x = o.x - (o.c.side === 'left' ? off : 0), w = o.c.W + off; // reach the other wall past its ledge
    if (last && Math.abs(last.x + last.w - x) < .01 && last.H === o.c.H) { last.w += w; last.D = Math.max(last.D, o.c.D); }
    else if (o.c.over && o.c.gap > 0 && (last ? last.H === o.c.H && Math.abs(last.x + last.w + o.c.gap - x) < .01 : Math.abs(p.starts.floor + o.c.gap - x) < .01)) { // the top carries on over an appliance or knee space
      if (last) { last.w = x + w - last.x; last.D = Math.max(last.D, o.c.D); } else out.push(last = { x: x - o.c.gap, w: w + o.c.gap, H: o.c.H, D: o.c.D }); last.span = Math.max(last.span || 0, o.c.gap);
    } else out.push(last = { x, w, H: o.c.H, D: o.c.D });
  });
  // Around a corner: start where the top on the other wall stops, and cover the arm of an L-shaped cabinet
  const W = ((job.walls || [])[wi] || {}).w || 0;
  [[p.claims.floor[0], wi - 1, 0], [p.claims.floor[1], wi + 1, 1]].forEach(([q, from, end]) => {
    if (!q || q.c.type !== 'base') return; const t = hasTop(from), edge = stand(job, from, q.c) + q.c.D + (t ? t.oh : 0), reach = q.len - edge, f = end ? out[out.length - 1] : out[0], butt = end ? 'buttR' : 'buttL';
    const meets = f && f.H === q.c.H && Math.abs((end ? W - f.x - f.w : f.x) - q.len) < .01;
    if (meets) { if (!end) f.x -= reach; f.w += reach; f.D = Math.max(f.D, q.c.corner === 'ell' ? q.c.D : 0); f[butt] = !!t; }
    else if (q.c.corner === 'ell') out[end ? 'push' : 'unshift']({ x: end ? W - q.len : edge, w: reach, H: q.c.H, D: q.c.D, [butt]: !!t });
  });
  return out;
}
function tops(job) {
  return (job.walls || []).flatMap((w, wi) => w.top && w.top.on ? runs(job, wi).map((q, i, a) => { const c = { id: `top-${wi}-${i}`, isTop: true, wall: wi, x: q.x, on: q.H, span: q.span || 0, buttL: q.buttL, buttR: q.buttR, name: `${w.n} worktop${a.length > 1 ? ' ' + (i + 1) : ''}`, type: 'desk', leg: 'none', qty: 1, W: q.w, D: q.D + w.top.oh + (w.ledge && w.ledge.h > 0 && w.ledge.h < q.H ? w.ledge.d : 0), ledge: w.ledge && w.ledge.h > 0 && w.ledge.h < q.H ? { h: 0, d: w.ledge.d } : null, topB: w.top.b, topMat: w.top.m, subMat: w.top.s, edge: w.top.e, edgeH: 1.5, mat: w.top.solid ? { solid: w.top.solid } : {} }; c.H = topOf(c, job.S).th; return c; }) : []);
}
// 2x lumber: longest first into the board with the least left over
function sticks(rows, m, S) {
  const cuts = rows.flatMap(r => Array(r.qty).fill(r)).sort((a, b) => b.L - a.L), boards = [], big = [];
  cuts.forEach(r => { if (r.L > m.L) { big.includes(r) || big.push(r); return; } const b = boards.filter(b => b.left >= r.L).sort((p, q) => p.left - q.left)[0]; if (b) { b.cuts.push(r); b.left -= r.L + S.kerf; } else boards.push({ cuts: [r], left: m.L - r.L - S.kerf }); });
  return { boards, big };
}
function cutlist(job) {
  const S = job.S, rows = [], hw = { hinge: 0, slide: 0, pull: 0, pin: 0, band: 0, dom: 0, clip: 0, rod: 0, cup: 0, hook: 0, caster: 0, file: 0, leaf: 0, sup: 0, hair: 0 }, warn = [], builds = [], items = [...job.cabs.map(c => { const w = (job.walls || [])[c.wall | 0], l = w && w.ledge; return l && l.h > 0 && l.d > 0 ? { ...c, ledge: l } : c; }), ...tops(job)];
  items.forEach((c, ci) => {
    const b = build(c, S), m = new Map(); builds.push(b);
    b.warn.forEach(w => warn.push({ cab: c.name, w }));
    if (b.bad) return;
    for (const h in hw) hw[h] += (b.hw[h] || 0) * c.qty;
    b.parts.forEach(p => {
      if (p.skip) return;
      const key = [p.name, p.mid, p.L.toFixed(3), p.W.toFixed(3)].join('|');
      if (m.has(key)) m.get(key).qty += p.qty * c.qty;
      else m.set(key, { ...p, boxes: null, qty: p.qty * c.qty, cab: c.name, ci, key: [c.id, p.name, p.mat, p.L.toFixed(3), p.W.toFixed(3)].join('|') });
    });
    let i = 0; m.forEach(r => { r.code = (ci < job.cabs.length ? ci + 1 : 'T' + (ci - job.cabs.length + 1)) + (i < 26 ? String.fromCharCode(65 + i) : 'A' + String.fromCharCode(39 + i)); i++; rows.push(r); });
  });
  return { rows, hw, warn, builds, items };
}

// Rip-first layout: full-length strips, then crosscuts, then a final rip where a part is narrower than its strip.
function packOnce(items, S) {
  const UL = S.sheetL - 2 * S.trim, UW = S.sheetW - 2 * S.trim, K = S.kerf, e = 1e-6, sheets = [];
  for (const it of items) {
    let best = null;
    const opts = S.grain || it.L === it.W ? [[it.L, it.W]] : [[it.L, it.W], [it.W, it.L]];
    const tryIt = (score, f) => { if (!best || score < best.score) best = { score, f }; };
    for (const [l, w] of opts) {
      if (l > UL + e || w > UW + e) continue;
      sheets.forEach((sh, si) => {
        sh.strips.forEach(st => {
          st.segs.forEach(sg => { const u = sg.used + K; if (l <= sg.l + e && u + w <= st.w + e) tryIt(si * 1e4 + (sg.l - l) - 500, () => { sg.pcs.push({ it, x: sg.x, y: st.y + u, l, w }); sg.used = u + w; }); });
          const x = st.used + K;
          if (w <= st.w + e && x + l <= UL + e) tryIt(si * 1e4 + (st.w - w) * 10, () => { st.segs.push({ x, l, used: w, pcs: [{ it, x, y: st.y, l, w }] }); st.used = x + l; });
        });
        const y = sh.used + K;
        if (y + w <= UW + e) tryIt(si * 1e4 + 3000 + w, () => { sh.strips.push({ y, w, used: l, segs: [{ x: 0, l, used: w, pcs: [{ it, x: 0, y, l, w }] }] }); sh.used = y + w; });
      });
      tryIt(1e8 + w, () => sheets.push({ used: w, strips: [{ y: 0, w, used: l, segs: [{ x: 0, l, used: w, pcs: [{ it, x: 0, y: 0, l, w }] }] }] }));
    }
    best.f();
  }
  return sheets;
}
function pack(rows, S) {
  const UL = S.sheetL - 2 * S.trim, UW = S.sheetW - 2 * S.trim, items = [], big = [];
  rows.forEach(r => { const fits = r.L <= UL + 1e-6 && r.W <= UW + 1e-6 || !S.grain && r.W <= UL + 1e-6 && r.L <= UW + 1e-6; for (let i = 0; i < r.qty; i++) fits ? items.push(r) : i || big.push(r); });
  if (!items.length) return { sheets: [], big, yield: 0 };
  let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const score = s => s.length * 1e4 + s[s.length - 1].used;
  let best = null; const go = a => { const s = packOnce(a, S); if (!best || score(s) < score(best)) best = s; };
  const byW = [...items].sort((a, b) => b.W - a.W || b.L - a.L); go(byW);
  go([...items].sort((a, b) => b.L - a.L || b.W - a.W)); go([...items].sort((a, b) => b.L * b.W - a.L * a.W));
  const tries = Math.min(120, Math.ceil(20000 / items.length));
  for (let i = 0; i < tries; i++) go(byW.map((r, j) => [r, r.W * (1 + (rnd() - .5) * .5), j]).sort((a, b) => b[1] - a[1] || a[2] - b[2]).map(a => a[0]));
  const area = items.reduce((a, r) => a + r.L * r.W, 0);
  return { sheets: best, big, yield: area / (best.length * S.sheetL * S.sheetW) };
}
// How many sheets or 2x boards to buy. A part bigger than one is counted as equal pieces, so nothing the job needs is left out of the price.
function toBuy(m, u, S) {
  const { big } = m.pack, n = (m.sheet ? m.pack.sheets : m.pack.boards).length, up = v => Math.ceil(v - 1e-6); if (!big.length) return n;
  const l = m.sheet ? u.L - 2 * S.trim : u.L, w = m.sheet ? u.W - 2 * S.trim : Infinity, cut = r => [[r.L, r.W], ...(m.sheet && !m.S.grain ? [[r.W, r.L]] : [])].map(([L, W]) => [L, W, up(L / l), Math.max(1, up(W / w))]).sort((a, b) => a[2] * a[3] - b[2] * b[3])[0];
  const rows = m.rows.map(r => { if (!big.includes(r)) return r; const [L, W, i, k] = cut(r); return { ...r, L: L / i, W: W / k, qty: r.qty * i * k }; });
  return Math.max(n, m.sheet ? pack(rows, m.S).sheets.length : sticks(rows, u, S).boards.length);
}
function all(job) {
  const S = job.S, cl = cutlist(job), mats = [], order = ['sheet', 'stick', 'solid'], used = {};
  cl.builds.forEach((b, i) => { const R = resolve(cl.items[i], S); b.parts.forEach(p => used[p.mid] = p.m || R.ids[p.mat]); });
  Object.values(used).sort((a, b) => order.indexOf(a.kind) - order.indexOf(b.kind) || b.t - a.t).forEach(u => {
    const rows = cl.rows.filter(r => r.mid === u.id), m = { ...u, k: u.id, rows, sheet: u.kind === 'sheet' }; if (!rows.length) return;
    if (m.sheet) { m.S = { ...S, sheetL: u.L, sheetW: u.W, grain: S.grain && u.grain }; m.pack = pack(rows, m.S); m.n = toBuy(m, u, S); m.cost = m.n * m.price; m.amount = `${m.n} ${m.n === 1 ? 'sheet' : 'sheets'}`; }
    else if (m.kind === 'stick') { m.pack = sticks(rows, u, S); m.n = toBuy(m, u, S); m.cost = m.n * m.price; m.amount = `${m.n} ${m.n === 1 ? 'board' : 'boards'}, ${fmt(u.L)} long`; }
    else { m.net = rows.reduce((a, r) => a + r.qty * r.L * r.W * Math.max(1, Math.ceil(m.t * 4 + .5) / 4) / 144, 0); m.bf = m.net * (1 + S.waste / 100); m.cost = m.bf * m.price; m.amount = m.bf.toFixed(1) + ' board feet with waste'; }
    mats.push(m);
  });
  const h = cl.hw, hard = [['Hinges', h.hinge, S.pHinge], ['Slide pairs', h.slide, S.pSlide], ['Pulls', h.pull, S.pPull], ['Shelf pins', h.pin, S.pPin], ['Dominos', h.dom, S.pDom], ['Top clips', h.clip, S.pClip], ['Closet rod, feet', Math.ceil(h.rod - 1e-6), S.pRod], ['Rod end cups, pairs', h.cup, S.pCup], ['Coat hooks', h.hook, S.pHook], ['Casters', h.caster, S.pCaster], ['File rails, pairs', h.file, S.pFile], ['Drop leaf hinges, pairs', h.leaf, S.pLeaf], ['Drop leaf supports, pairs', h.sup, S.pSup], ['Hairpin legs, sets of four', h.hair, S.pHair], ['Edge banding, feet', Math.ceil(h.band * 1.1), S.pBand]]
    .filter(r => r[1]).map(([name, n, p]) => ({ name, n, p, cost: n * p }));
  const n = job.cabs.reduce((a, c) => a + c.qty, 0), mat = mats.reduce((a, m) => a + m.cost, 0) + hard.reduce((a, r) => a + r.cost, 0), hours = n * S.hours, labor = hours * S.rate;
  return { ...cl, mats, hard, n, mat, hours, labor, mark: (mat + labor) * S.markup / 100, total: (mat + labor) * (1 + S.markup / 100) };
}
// ---------- library ----------
const dr = h => ({ t: 'drawer', h: h || 0 }), fa = h => ({ t: 'false', h: h || 6 }), dn = (n, h, fx, adj) => ({ t: 'door', n, h: h || 0, fx: fx || 0, adj: adj || 0 }), op = (h, fx, adj) => ({ t: 'open', h: h || 0, fx: fx || 0, adj: adj || 0 });
const P2 = (name, W, H, D, bays, o) => LIB.push({ cat: 'Vanity', name, type: 'base', W, H, D, bays, plumb: { ...PLUMB, on: true, ...o }, note: 'U-shaped drawers clear the plumbing. Enter your own measurements.' });
const pull = (sh, cl) => ({ t: 'pull', h: 0, sh, cl: cl || 0 }), one = (...rows) => [{ w: 0, rows }], bay = (w, ...rows) => ({ w, rows });
const P = (cat, name, type, W, H, D, bays, note) => ({ cat, name, type, W, H, D, bays, note: note || '' });
const LIB = [
  P('Base', 'Drawer over door', 'base', 18, 34.5, 24, one(dr(6), dn(1, 0, 1))),
  P('Base', 'Drawer over two doors', 'base', 30, 34.5, 24, one(dr(6), dn(2, 0, 1))),
  P('Base', 'Two drawers, two doors', 'base', 36, 34.5, 24, [bay(0, dr(6), dn(1, 0, 1)), bay(0, dr(6), dn(1, 0, 1))]),
  P('Base', 'Full-height doors', 'base', 30, 34.5, 24, one(dn(2, 0, 1, 1))),
  P('Base', 'Doors beside drawers', 'base', 42, 34.5, 24, [bay(0, dr(6), dn(2, 0, 1)), bay(13.5, dr(6), dr(), dr())]),
  P('Base', 'Microwave base', 'base', 30, 34.5, 24, one(op(17), dr()), 'Check the opening against your microwave’s spec sheet.'),
  P('Base', 'Open shelves', 'base', 24, 34.5, 24, one(op(0, 1, 1))),
  P('Drawers', 'Three drawers', 'base', 18, 34.5, 24, one(dr(6), dr(), dr())),
  P('Drawers', 'Four drawers', 'base', 18, 34.5, 24, one(dr(6), dr(), dr(), dr())),
  P('Drawers', 'Pots and pans', 'base', 36, 34.5, 24, one(dr(6), dr(), dr())),
  P('Drawers', 'Two deep drawers', 'base', 30, 34.5, 24, one(dr(), dr())),
  P('Drawers', 'Double drawer stack', 'base', 36, 34.5, 24, [bay(0, dr(6), dr(), dr()), bay(0, dr(6), dr(), dr())]),
  P('Sink', 'Sink base', 'base', 36, 34.5, 24, one(fa(6), dn(2)), 'False front, no shelf, so there is room for plumbing.'),
  P('Sink', 'Sink base, full doors', 'base', 33, 34.5, 24, one(dn(2))),
  P('Sink', 'Sink with drawer stack', 'base', 54, 34.5, 24, [bay(0, fa(6), dn(2)), bay(15, dr(6), dr(), dr())]),
  P('Wall', 'Single door', 'upper', 15, 30, 12, one(dn(1, 0, 0, 2))),
  P('Wall', 'Two doors', 'upper', 30, 30, 12, one(dn(2, 0, 0, 2))),
  P('Wall', 'Two doors, 42 tall', 'upper', 30, 42, 12, one(dn(2, 0, 1, 2))),
  P('Wall', 'Stacked doors', 'upper', 30, 42, 12, one(dn(2, 12), dn(2, 0, 0, 2))),
  P('Wall', 'Over the fridge', 'upper', 36, 15, 24, one(dn(2))),
  P('Wall', 'Over the range', 'upper', 30, 18, 12, one(dn(2)), 'Check the clearance your range and hood call for.'),
  P('Wall', 'Doors over open cubby', 'upper', 30, 42, 12, one(dn(2, 0, 0, 2), op(11))),
  P('Wall', 'Open wall shelves', 'upper', 24, 30, 12, one(op(0, 2))),
  P('Tall', 'Pantry, two sections', 'tall', 24, 84, 24, one(dn(2, 48, 1, 3), dn(2, 0, 0, 1))),
  P('Tall', 'Pantry with drawers', 'tall', 24, 84, 24, one(dn(2, 0, 1, 3), dr(8), dr(10), dr(10))),
  P('Tall', 'Broom closet', 'tall', 18, 84, 24, one(dn(1, 18), dn(1))),
  P('Tall', 'Oven tower', 'tall', 33, 84, 24, one(dn(2, 0, 0, 1), op(28), dr(10), dr(10)), 'Set the opening from your oven’s spec sheet, and check the support it needs.'),
  P('Tall', 'Linen tower', 'tall', 18, 84, 21, one(dn(1, 40, 0, 3), dr(8), dn(1, 0, 0, 1))),
  P('Vanity', 'Vanity sink', 'base', 30, 33, 21, one(fa(6), dn(2))),
  P('Vanity', 'Vanity, drawers one side', 'base', 42, 33, 21, [bay(0, fa(6), dn(2)), bay(13.5, dr(6), dr(), dr())]),
  P('Vanity', 'Double vanity', 'base', 72, 33, 21, [bay(0, fa(6), dn(2)), bay(15, dr(6), dr(), dr()), bay(0, fa(6), dn(2))]),
  P('Furniture', 'Bookcase', 'tall', 32, 72, 12, one(op(0, 1, 4))),
  P('Furniture', 'Bookcase with doors', 'tall', 36, 84, 14, one(op(0, 1, 2), dn(2, 26, 0, 1))),
  P('Furniture', 'TV console', 'tall', 66, 24, 18, [bay(0, dn(1, 0, 0, 1)), bay(0, op(0, 1)), bay(0, dn(1, 0, 0, 1))]),
  P('Furniture', 'Dresser', 'tall', 60, 34.5, 20, [bay(0, dr(8), dr(), dr()), bay(0, dr(8), dr(), dr())]),
  P('Furniture', 'Nightstand', 'tall', 22, 26, 17, one(dr(6), op())),
  P('Furniture', 'Shop drawer cabinet', 'base', 24, 34.5, 24, one(dr(4), dr(4), dr(5), dr(), dr())),
  P('Furniture', 'Garage cabinet', 'tall', 36, 84, 24, one(dn(2, 0, 1, 3)))
];
P2('Vanity, all drawers', 36, 33, 21, one(dr(12), dr(), dr()));
P2('Vanity, all drawers, wide', 48, 33, 21, [bay(0, dr(12), dr(), dr()), bay(12, dr(6), dr(), dr())], { x: 17.5 });
P2('Vanity, false front and drawers', 36, 33, 21, one(fa(7), dr(), dr()));
P2('Vessel sink vanity', 36, 30, 21, one(dr(7), dr(), dr()), { kind: 'vessel', pb: 13 });
P2('Vessel sink vanity, open shelf', 36, 30, 21, one(dr(7), dr(), op(8)), { kind: 'vessel', pb: 13 });
LIB.push(P('Vanity', 'Narrow vanity pull-out', 'base', 12, 33, 21, one(pull(2)), 'Fixed shelves on bottom slides, open on both sides.'), P('Base', 'Narrow pull-out', 'base', 12, 34.5, 24, one(pull(2)), 'Fixed shelves on bottom slides, open on both sides.'));
const desk = (name, W, H, D, o, note) => LIB.push({ cat: 'Desks', name, type: 'desk', W, H, D, leg: 'loop', blank: 'p2x4', topB: 'strips', topMat: 'mel34', edge: 'solid', edgeH: 1.5, edgeBack: false, oh: .5, rails: 'both', mat: { case: 'mel34', solid: 'pine34', back: 'hb14' }, tower: false, towerW: 24, towerPos: 'center', tShelves: 2, tBase: 3, towerBack: true, note: note || '', ...o });
desk('Two-player desk, loop legs', 120, 30, 28, { tower: true, tBase: 1 });
desk('Two-player desk, panel legs', 120, 30, 26, { leg: 'panel', tower: true, towerBack: false });
desk('Simple desk', 60, 30, 26, {});
desk('Desk with side shelves', 66, 30, 26, { tower: true, towerPos: 'right', towerW: 18 });
desk('H-frame desk', 60, 30, 26, { leg: 'hframe' });
desk('Trestle table', 72, 30, 34, { leg: 'trestle', blank: 'p2x6', edgeBack: true });
desk('Workbench', 72, 35, 28, { leg: 'hframe', blank: 'p2x6', topB: 'ply' }, 'Melamine over plywood, with heavy 2x6 legs.');
desk('Assembly table', 72, 34, 40, { leg: 'post', blank: 'p2x6', topB: 'ply', edgeBack: true });
// Corner cabinets go in the list just before the vanities
LIB.splice(LIB.findIndex(l => l.cat === 'Vanity'), 0,
  { ...P('Corner', 'L-shaped corner base', 'base', 36, 34.5, 24, one(dn(1, 0, 1)), 'One folding door. Set shelves to 0 if you are fitting a lazy Susan kit.'), corner: 'ell', side: 'right', W2: 36 },
  { ...P('Corner', 'Blind corner base', 'base', 45, 34.5, 24, one(dn(1, 0, 1)), 'One end tucks behind the first cabinet on the next wall.'), corner: 'blind', side: 'right', nb: 24, fill: 3 },
  { ...P('Corner', 'L-shaped corner wall', 'upper', 24, 30, 12, one(dn(1, 0, 2)), 'One folding door.'), corner: 'ell', side: 'right', W2: 24 },
  { ...P('Corner', 'Blind corner wall', 'upper', 30, 30, 12, one(dn(1, 0, 0, 2)), 'One end tucks behind the first cabinet on the next wall.'), corner: 'blind', side: 'right', nb: 12, fill: 3 });
// Older cabinets had one set of counts for every opening
function upgrade(c) {
  if (c.back === 'rabbet') c.back = 'groove'; if (c.corner) { c.side = c.side || 'right'; c.qty = 1; if (c.corner === 'ell') c.W2 = c.W2 || c.W; else { c.nb = c.nb || (c.type === 'upper' ? 12 : 24); c.fill = c.fill || CORNER.fill; } } if (c.bays || c.type === 'desk') return c; const nb = (c.dividers | 0) + 1, nd = c.drawers | 0, nr = c.doors | 0, rows = [];
  for (let i = 0; i < nd; i++) rows.push(dr(nr || i === 0 && nd > 1 ? c.drawerH : 0));
  if (nr) rows.push(dn(Math.ceil(nr / nb) > 1 ? 2 : 1, 0, c.fixed, c.shelves)); else if (!nd) rows.push(op(0, c.fixed, c.shelves));
  c.bays = Array.from({ length: nb }, () => ({ w: 0, rows: rows.map(x => ({ ...x })) })); c.back = c.back || 'flat';
  ['dividers', 'drawers', 'doors', 'drawerH', 'fixed', 'shelves'].forEach(k => delete c[k]); return c;
}
// How far a wall's block ledge holds a cabinet off that wall
const stand = (job, wi, c) => { const l = ((job.walls || [])[wi] || {}).ledge; return l && l.h > 0 && l.d > 0 && c.type !== 'upper' && c.H > l.h ? l.d : 0; };
// Walls run left to right around the room, so the right end of one wall meets the left end of the next.
// A corner cabinet at that end also takes up the start of the other wall.
function claim(job, from, side, up) {
  if (!(job.walls || [])[from]) return null; const a = job.cabs.filter(c => c.corner && (c.wall | 0) === from && (c.type === 'upper') === up && (c.side === 'left' ? 'left' : 'right') === side), c = side === 'left' ? a[0] : a[a.length - 1];
  return c ? { c, from, len: stand(job, from, c) + (c.corner === 'ell' ? c.W2 || c.W : c.D + (c.fill || CORNER.fill)) } : null;
}
// Corner cabinets belong at the ends of their row. Keeps every other cabinet in the order it was in.
const rank = c => !c.corner ? 0 : c.side === 'left' ? -1 : 1;
function arrange(cabs) {
  const rows = {}; cabs.forEach((c, i) => { const k = (c.wall | 0) + (c.type === 'upper' ? 'u' : 'f'); (rows[k] = rows[k] || []).push(i); });
  Object.values(rows).forEach(ix => { const a = ix.map(i => cabs[i]).sort((a, b) => rank(a) - rank(b)); ix.forEach((i, n) => cabs[i] = a[n]); }); return cabs;
}
// A wall marked `free` is not a wall. It holds tables that stand on their own, so nothing has to fit.
const FREE = 24;
// Where each cabinet sits on a wall. Floor and wall rows each run left to right in job order.
function place(job, wi) {
  const out = [], talls = [], claims = {}, use = {}, ends = {}, starts = {}, { w: W = 0, free } = (job.walls || [])[wi] || {};
  [false, true].forEach(up => {
    const key = up ? 'upper' : 'floor', A = free ? null : claim(job, wi - 1, 'right', up), Z = free ? null : claim(job, wi + 1, 'left', up), row = job.cabs.map((c, i) => ({ c, i })).filter(o => (o.c.wall | 0) === wi && (o.c.type === 'upper') === up).sort((a, b) => rank(a.c) - rank(b.c));
    const L = row[0] && rank(row[0].c) < 0 ? row[0].c : null, Rt = row.length && rank(row[row.length - 1].c) > 0 ? row[row.length - 1].c : null;
    const start = A ? A.len : L ? stand(job, wi - 1, L) : 0, stop = Z ? Z.len : Rt ? stand(job, wi + 1, Rt) : 0; let x = free ? FREE / 2 : start; claims[key] = [A, Z]; ends[key] = start + stop; starts[key] = start;
    row.forEach(({ c, i }) => { x += free ? 0 : c.gap || 0;
      for (let k = 0; k < c.qty; k++) { if (free && out.length) x += FREE; // tables stand apart from each other
        if (up) talls.forEach(t => { if (x < t[1] - .01 && x + c.W > t[0] + .01) x = t[1]; });
        const at = c === Rt && k === c.qty - 1 ? Math.max(x, W - stop - c.W) : x; // a right-hand corner cabinet sits at the far end of the wall
        out.push({ i, c, x: at, y: up ? Math.max(job.S.upperY, job.S.upperY + 30 - c.H) : 0, up }); if (!up && c.H > job.S.upperY) talls.push([at, at + c.W]); x += c.W;
      } });
    use[key] = x + (free ? FREE / 2 : stop);
  });
  return { out, floor: use.floor, upper: use.upper, claims, ends, starts };
}
// Short ways to write library entries, used here and in library.js
root.Cab = { mk: { dr, fa, dn, op, pull, one, bay, P, P2, desk }, SETS: [], CORNER, arrange, outer, openingOf, PLUMB, resolve, matOf, topOf, tops, LEGS, place, LIB, upgrade, DEF, fmt, val, feet, parse, mort, setUnit: u => { unit = u === 'mm' ? 'mm' : 'in'; }, getUnit: () => unit, build, cutlist, pack, all };
})(typeof window === 'undefined' ? globalThis : window);
