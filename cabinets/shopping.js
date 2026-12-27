// What to buy for a job, by store, rounded up to whole sheets, boards and packs. Works from the finished cut list (Cab.all).
(function () {
const { PRICES, storeOf, fmt, pack, resolve } = Cab, near = (a, b) => Math.abs(a - b) < .001, up = v => Math.ceil(v - 1e-6), s = (n, one, many) => `${n} ${n === 1 ? one : many || one + 's'}`;
// Stores label everything in inches, so product sizes stay in inches whatever the shop unit is. Lengths to cut follow the unit.
const inch = v => { const u = Cab.getUnit(); Cab.setUnit('in'); const t = fmt(v); Cab.setUnit(u); return t + ' inch'; };
// Solid wood is bought as 1x6 boards, 8 ft long. Wider parts are glued up from strips.
const BW = 5.5, BL = 96;
function boards(m, S) {
  let far = 0, glue = false; const rows = [];
  m.rows.forEach(r => { const k = up(r.W / BW); if (k > 1) glue = true; if (r.L > BL) far += up(r.L / BL) * k * r.qty; else rows.push({ ...r, W: r.W / k, qty: r.qty * k }); });
  const p = pack(rows, { ...S, sheetL: BL, sheetW: BW, trim: 0, grain: true });
  return { n: Math.max(p.sheets.length + far, up(m.bf / PRICES.lib[m.id].per)), far, glue };
}
// Hardware that comes in different kinds, counted by kind: { label: how many }
function kinds(R, S0) {
  const slide = {}, hinge = {}, dom = {}, rods = [], file = [0, 0], tally = (o, k, n) => { if (n) o[k] = (o[k] || 0) + n; };
  let longest = 0;
  R.builds.forEach((b, i) => {
    if (b.bad) return; const c = R.items[i], q = c.qty, S = resolve(c, S0), ff = c.style === 'ff', inset = c.fit === 'inset', u = b.units || {};
    [...(u.drawers || []), ...(u.pulls || [])].forEach(d => tally(slide, d.len, q));
    (u.drawers || []).forEach(d => { if (d.file) { file[d.file.len > 24 ? 1 : 0] += q; longest = Math.max(longest, d.file.len); } });
    (u.rods || []).forEach(r => rods.push({ L: r.len, W: 1, qty: q }));
    const face = inset ? `inset, ${ff ? 'face frame' : 'frameless'}` : `${inch(ff ? S.overlay : S.T - S.gap / 2)} overlay, ${ff ? 'face frame' : 'frameless'}`, ell = c.corner === 'ell', h = b.hw.hinge * q;
    tally(hinge, (!ell && !inset && ff && near(S.overlay, .5) ? '=' : '') + (ell ? 'wide-opening, ' : '') + face, ell ? h / 2 : h); if (ell) tally(hinge, 'pie-cut corner', h / 2);
    (b.dom || []).forEach(d => tally(dom, d.leg ? S.domLeg : d.frame ? S.domFrame : S.domCase, d.ends * d.at.length * q));
  });
  return { slide, hinge, dom, rods, file, longest };
}
function shopping(job, R) {
  const S = job.S, out = [], P = PRICES.hw, K = kinds(R, S), h = R.hw;
  // need: how many the job uses. covers: how many the packs hold, which is what a tick remembers.
  const add = x => { if (x.need > 0) out.push({ note: '', own: false, ...x, cost: Math.round(x.cost * 100) / 100 }); };
  R.mats.forEach(m => {
    const p = storeOf(m), own = !!p && m.price !== p.price, base = { key: 'm-' + m.id, name: m.name, store: p ? p.store : '', what: p ? p.what : '', own };
    if (m.kind !== 'solid') return add({ ...base, need: m.n, covers: m.n, buy: s(m.n, m.sheet ? 'sheet' : 'board'), uses: `${inch(m.L)} × ${inch(m.W)}`, cost: m.cost, note: !m.pack.big.length ? '' : m.sheet ? 'Some parts are bigger than one sheet, so they are counted as pieces you join.' : 'Some parts are longer than this board, so they are counted as pieces you join.' });
    if (p && m.tbl) return add({ ...base, need: up(m.bf), covers: up(m.bf), buy: s(up(m.bf), 'board foot', 'board feet'), uses: `Comes about ${inch(m.t)} thick once it is flat. Waste included`, cost: up(m.bf) * m.price, note: out.some(x => x.bft) ? '' : 'Widths are random. Shipping is extra, and a local hardwood dealer may cost less.', bft: true });
    if (!p || m.t > .875) return add({ ...base, store: '', what: '', own: false, need: up(m.bf), covers: up(m.bf), buy: s(up(m.bf), 'board foot', 'board feet'), uses: 'Waste included', cost: m.cost });
    const b = boards(m, S);
    add({ ...base, need: b.n, covers: b.n, buy: s(b.n, 'board'), uses: `1x6, 8 feet long. ${m.bf.toFixed(1)} board feet with waste`, cost: b.n * (own ? m.price * p.per : p.paid), note: [b.far && 'Some parts are longer than 8 feet. Buy longer boards for those, or join two.', b.glue && 'Some parts are wider than one board, so glue strips together.'].filter(Boolean).join(' ') });
  });
  const hw = (k, id, name, need, [one, many], uses, note = '', o = {}) => {
    if (!need) return; const p = { ...P[k], ...o }, own = S[k] !== P[k].price, per = p.per, packs = up(need / per), each = v => own ? S[k] * v : 0;
    let n = packs, single = 0; const loose = need - (packs - 1) * per;
    if (p.single && loose < per && loose * p.single < p.paid) { n--; single = loose; }
    const pk = per > 1 ? `${s(n, 'pack')} of ${per}` : s(n, one, many), buy = [n && pk, single && `${single} single ${single === 1 ? one : many}`].filter(Boolean).join(' + ');
    add({ key: id, name, store: p.store, what: p.what, own, need, covers: n * per + single, buy, uses, cost: own ? each(n * per + single) : n * p.paid + single * (p.single || 0), note });
  };
  const uses = (n, one, many) => `Job uses ${s(n, one, many)}`, check = t => `The price is for ${t}. Check yours.`;
  Object.entries(K.hinge).forEach(([t, n]) => { const std = t[0] === '=', l = std ? t.slice(1) : t; hw('pHinge', 'pHinge|' + l, `Hinges, ${l}`, n, ['hinge'], uses(n, 'hinge'), std ? '' : check(`a ${inch(.5)} overlay face frame hinge`)); });
  Object.entries(K.slide).sort((a, b) => a[0] - b[0]).forEach(([l, n]) => hw('pSlide', 'pSlide|' + l, `Drawer slides, ${inch(+l)}`, n, ['pair', 'pairs'], uses(n, 'pair'), +l === 22 ? '' : check(inch(22) + ' slides')));
  hw('pPull', 'pPull', 'Pulls', h.pull, ['pull'], uses(h.pull, 'pull'));
  hw('pPin', 'pPin', 'Shelf pins', h.pin, ['pin'], uses(h.pin, 'pin'));
  Object.entries(K.dom).forEach(([z, n]) => hw('pDom', 'pDom|' + z, `Dominos, ${z} mm`, n, ['Domino'], uses(n, 'Domino'), z === '6 × 40' ? '' : check('6 × 40')));
  hw('pClip', 'pClip', 'Top clips', h.clip, ['clip'], uses(h.clip, 'clip'));
  if (K.rods.length) {
    const cut = pack(K.rods, { ...S, sheetL: 96, sheetW: 1, trim: 0, grain: true }), far = K.rods.filter(r => r.L > 96).reduce((a, r) => a + r.qty, 0), n = cut.sheets.length + far, cuts = {}; K.rods.forEach(r => cuts[fmt(r.L)] = (cuts[fmt(r.L)] || 0) + r.qty);
    hw('pRod', 'pRod', 'Closet rod, 8 feet long', n, ['rod'], 'Cut ' + Object.entries(cuts).map(([l, q]) => `${q} at ${l}${Cab.getUnit() === 'mm' ? ' mm' : ' inches'}`).join(', '), far ? 'Some are longer than 8 feet. Buy longer rods for those.' : '', { per: 1 }); const r = out[out.length - 1]; if (r.own) r.cost = Math.round(n * 8 * S.pRod * 100) / 100;
  }
  hw('pCup', 'pCup', 'Rod end cups', h.cup, ['pair'], uses(h.cup, 'pair'));
  hw('pHook', 'pHook', 'Coat hooks', h.hook, ['hook'], uses(h.hook, 'hook'));
  hw('pCaster', 'pCaster', 'Casters', h.caster, ['caster'], uses(h.caster, 'caster'));
  hw('pFile', 'pFile', `File rails, ${inch(24)}`, K.file[0], ['pair'], 'Cut to fit', 'Brackets are not counted.');
  hw('pFile', 'pFile|long', `File rails, ${inch(32)}`, K.file[1], ['pair'], 'Cut to fit', (K.longest > 32 ? 'Some are longer than this bar. ' : '') + 'Brackets are not counted.', { paid: P.pFile.long });
  hw('pLeaf', 'pLeaf', 'Drop leaf hinges', h.leaf, ['pair'], uses(h.leaf, 'pair'));
  hw('pSup', 'pSup', 'Drop leaf supports', h.sup, ['pair'], uses(h.sup, 'pair'), 'Check the length against your apron and leaf.');
  hw('pHair', 'pHair', 'Hairpin legs, 28 inch', h.hair, ['set of four', 'sets of four'], uses(h.hair, 'set of four', 'sets of four'));
  const band = up(h.band * 1.1); hw('pBand', 'pBand', 'Edge banding', band, ['roll'], `Job uses ${band} feet with waste`, 'If your panels are different colors, buy a roll for each.');
  out.forEach(x => { if (/^pBand/.test(x.key)) x.buy = x.buy.replace(/(packs?) of (\d+)/, (_, a, n) => `${a === 'pack' ? 'roll' : 'rolls'} of ${n} feet`); });
  const got = job.got || {}; out.forEach(x => { x.had = got[x.key] || 0; x.got = x.had >= x.need; });
  const rank = n => !n ? 9 : /online/.test(n) ? 5 : 1, sum = a => a.reduce((t, x) => t + x.cost, 0);
  const stores = [...new Set(out.map(x => x.store))].sort((a, b) => rank(a) - rank(b) || a.localeCompare(b)).map(name => { const items = out.filter(x => x.store === name); return { name: name || 'No store yet', items, cost: sum(items) }; });
  return { stores, items: out, total: sum(out), left: sum(out.filter(x => !x.got)) };
}
Cab.shopping = shopping;
})();
