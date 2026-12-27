{
const $ = i => document.getElementById(i), { DEF, fmt, val, feet, parse } = Cab, clone = o => JSON.parse(JSON.stringify(o));
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const PDATE = new Date(Cab.PRICES.date + 'T12:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }), srcText = (p, now) => `${now === p.price ? '' : `Your price. The store price is ${usd(p.price)}. `}${p.store}, ${PDATE}. ${p.what}.`;
const usd = v => '$' + v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const TABS = ['room', 'cabinets', 'build', 'parts', 'sheets', 'cost', 'shop', 'mats', 'settings'];
const STEPS = [['room', 'Layout'], ['cabinets', 'Adjust'], ['build', 'Build'], ['parts', 'Cut'], ['cost', 'Price']];
const TYPES = { base: ['Base', 34.5, 24], upper: ['Wall', 30, 12], tall: ['Tall', 84, 24] };
const YES = [['true', 'Yes'], ['false', 'No']], TOPB = [['single', 'One sheet, taller edge'], ['strips', 'Strips under the edges'], ['ply', 'Over a plywood layer']], TOPE = [['solid', 'Solid wood'], ['band', 'Iron-on banding']];
const ROLE = { case: ['Cabinet boxes', 'sheet'], back: ['Backs and drawer bottoms', 'sheet'], box: ['Drawer boxes', 'sheet'], front: ['Slab doors and fronts', 'sheet'], panel: ['Shaker panels', 'sheet'], solid: ['Face frames, shaker and edging', 'solid'] };
const cab = o => ({ id: uid(), name: 'Cabinet', type: 'base', style: 'ff', W: 30, H: 34.5, D: 24, back: 'flat', front: 'shaker', qty: 1, ...o });
const fromLib = (n, o) => { const { cat, sec, note, ...l } = clone(Cab.LIB.find(x => x.name === n)); return cab({ ...l, ...o }); };
const sample = () => ({ id: uid(), name: 'Sample job', sample: true, S: { ...DEF }, done: {}, updated: 0, cabs: [
  fromLib('Pantry, two sections'), fromLib('Three drawers'), fromLib('Sink base'), fromLib('Two drawers, two doors'), fromLib('Single door', { W: 18 }), fromLib('Two doors', { W: 36 }), fromLib('Two doors', { W: 36 })], walls: [{ n: 'Wall 1', w: 120, h: 96 }] });
// Layout and shop sizes each remember their own unit, on this device
let units = { layout: 'in', shop: 'mm' }; try { units = { ...units, ...JSON.parse(localStorage.getItem('cabunits')) }; } catch { }
const area = () => tab === 'room' ? 'layout' : 'shop', isMm = () => Cab.getUnit() === 'mm', use = (i, m) => isMm() ? `Use millimeters like ${m}.` : `Use inches like ${i}.`, upTo = v => ` The most is ${fmt(v)}.`;
// Slides are sold by their inch length
const slideLen = v => isMm() ? `${v} inch (${fmt(v)})` : `${v} inch`;
// Sizes in words. An L-shaped corner has a length along each wall.
const across = c => c.shape === 'round' ? `${fmt(c.W)} across` : `${fmt(c.W)} long × ${fmt(c.D)} wide`, size3 = c => c.tbl ? `${across(c)} × ${fmt(c.H)} high` : c.corner === 'ell' ? `${fmt(c.W)} and ${fmt(c.W2)} along the walls × ${fmt(c.H)} high × ${fmt(c.D)} deep` : `${fmt(c.W)} wide × ${fmt(c.H)} high × ${fmt(c.D)} deep`, sizeX = c => c.tbl ? c.shape === 'round' ? `${fmt(c.W)} round × ${fmt(c.H)} high` : `${fmt(c.W)} × ${fmt(c.D)} × ${fmt(c.H)} high` : `${fmt(c.W)} × ${fmt(c.H)} × ${fmt(c.corner === 'ell' ? c.W2 : c.D)}`;
const DOM = { '5 × 30': [12, 20], '6 × 40': [15, 25], '8 × 40': [15, 25] };
// Jobs saved by earlier versions get the newer fields
// Already-built cabinets keep their measured opening; the outside follows from it
const sync = j => j.cabs.forEach(c => { if (c.built && c.open) Object.assign(c, Cab.outer(c, j.S)); });
const fix = j => {
  const o = j.S || {}; j.S = clone({ ...DEF, ...o });
  if (o.lib && !(o.libv >= 2)) DEF.lib.forEach(m => { if (m.tbl && !j.S.lib.some(x => x.id === m.id)) j.S.lib.push(clone(m)); }); j.S.libv = DEF.libv;
  if (!o.lib) { const L = id => j.S.lib.find(m => m.id === id), set = (id, t, p) => { if (o[t]) L(id).t = o[t]; if (o[p] !== undefined) L(id).price = o[p]; }; set('birch34', 'T', 'pCase'); set('birch14', 'B', 'pBack'); set('birch12', 'Td', 'pBox'); set('maple34', 'Tf', 'pFront'); set('maple14', 'B', 'pPanel'); set('hard', 'Tframe', 'pBf'); if (o.sheetL) ['birch34', 'birch14', 'birch12', 'maple34', 'maple14'].forEach(i => { L(i).L = o.sheetL; L(i).W = o.sheetW; }); } Cab.freshPrices(j.S, o.priced); j.done = j.done || {}; j.got = j.got || {}; j.cabs.forEach(Cab.upgrade); if (!j.walls?.length) j.walls = [{ n: 'Wall 1', w: 144, h: 96 }]; j.cabs.forEach(c => { if (!((c.wall | 0) < j.walls.length)) c.wall = 0; }); return j; };
let job = sample(), sel = 0, tab = 'room', wi = 0, bsel = null, roomView = 'front', mode = 'closed', cat = 'All', sec = '', libStyle = 'ff', libFront = 'shaker', libFit = 'over', libQ = '', libMax = 24, libKey = '', mine = {}, R, hist = [], db = null, dl = null, jobs = {}, dirty = false, saving = false, timer, dbState = 'wait';

// Tables stand on their own, so they go in a group called Tables that sits after the real walls. It comes and goes with the tables in it.
const isFree = i => !!job.walls[i]?.free, freeAt = j => j.walls.findIndex(w => w.free);
const putWall = (j, i, w) => { j.walls.splice(i, 0, w); j.cabs.forEach(c => { if ((c.wall | 0) >= i) c.wall = (c.wall | 0) + 1; }); };
const freeWall = j => { let i = freeAt(j); if (i < 0) i = j.walls.push({ n: 'Tables', w: 240, h: 96, free: true }) - 1; return i; };
const tidy = j => { const i = freeAt(j); if (i < 0 || j.cabs.some(c => (c.wall | 0) === i)) return; j.walls.splice(i, 1); j.cabs.forEach(c => { if ((c.wall | 0) > i) c.wall--; }); wi = Math.min(wi, j.walls.length - 1); };
let lastWall = 0;

// ---------- saving ----------
let toastT; // Saving news sits quietly in the header. Everything else, and any trouble saving, pops up at the bottom for a few seconds.
const state = (t, loud) => { $('saved').textContent = t; if (loud) say(t); }, say = t => { $('toast').textContent = t; $('toast').hidden = false; clearTimeout(toastT); toastT = setTimeout(() => $('toast').hidden = true, Math.max(3500, t.length * 70)); };
const local = () => { try { localStorage.setItem('cabjob', JSON.stringify({ job, dirty })); return true; } catch { return false; } };
async function flush() {
  if (!db || !dirty || saving) return;
  saving = true; const snap = clone(job); dirty = false; state('Saving…');
  try { await db.doc('jobs/' + snap.id).set(snap); jobs[snap.id] = snap; state(dirty ? 'Saving…' : 'Saved'); if (!$('jobbox').hidden) drawJobs(); }
  catch (e) { if (job.id === snap.id) dirty = true; state('Not saved. Will try again on your next change.', true); saving = false; local(); return; }
  saving = false; local(); if (dirty) flush();
}
function touch() { dirty = true; job.updated = Date.now(); const ok = local(); if (db) { clearTimeout(timer); timer = setTimeout(flush, 700); } else if (dbState === 'none') state(ok ? 'Saved on this device' : 'Not saved. Open this page signed in to keep your work.', !ok); }
function edit(fn, keepForm) {
  hist.push(clone(job)); if (hist.length > 60) hist.shift(); fn(job); sync(job); tidy(job); const on = job.cabs[sel]; Cab.arrange(job.cabs); if (on) sel = job.cabs.indexOf(on); delete job.sample; touch(); render(keepForm);
}
async function leave() { clearTimeout(timer); await flush(); return !(db && dirty); }
async function open(j) {
  if (!await leave()) return; job = fix(clone(j)); sel = 0; wi = 0; hist = []; dirty = false; $('jobbox').hidden = true; state(''); render();
}

// ---------- 3D ----------
let three = null, yaw = -.6, pitch = .3, zoom = 1;
function init3() {
  if (!window.THREE) { $('view').innerHTML = '<p>The 3D view could not load. Everything else still works.</p>'; return; }
  try {
    const T = THREE, r = new T.WebGLRenderer({ antialias: true, alpha: true }), sc = new T.Scene(), cam = new T.PerspectiveCamera(32, 1, 1, 2000);
    r.setPixelRatio(Math.min(devicePixelRatio, 2)); $('view').append(r.domElement);
    sc.add(new T.HemisphereLight(0xffffff, 0x8899bb, .75)); const l = new T.DirectionalLight(0xffffff, .6); l.position.set(-60, 90, 110); sc.add(l);
    three = { r, sc, cam, g: null };
    const size = () => { const w = $('view').clientWidth, h = $('view').clientHeight; if (!w) return; r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); shot(); };
    const viewRO = new ResizeObserver(size); viewRO.observe($('view'));
    let p = null; const v = $('view');
    v.onpointerdown = e => { p = [e.clientX, e.clientY]; v.setPointerCapture(e.pointerId); };
    v.onpointermove = e => { if (!p) return; yaw += (e.clientX - p[0]) * .009; pitch = Math.max(-.3, Math.min(1.4, pitch + (e.clientY - p[1]) * .007)); p = [e.clientX, e.clientY]; shot(); };
    v.onpointerup = v.onpointercancel = () => p = null;
    v.addEventListener('wheel', e => { if (!e.ctrlKey) return; e.preventDefault(); zoom = Math.max(.5, Math.min(2.5, zoom * (1 - e.deltaY * .005))); shot(); }, { passive: false });
  } catch { three = null; $('view').innerHTML = '<p>This device can’t show the 3D view. Everything else still works.</p>'; }
}
// ---------- shaped wood ----------
// Streaks that run with the grain. Drawn once and shared.
let grainMap = null, shadeMap = null; const canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
function grain(T) {
  if (grainMap) return grainMap; const k = canvas(512, 128), x = k.getContext('2d'); let s = 11; const r = () => (s = s * 16807 % 2147483647) / 2147483647; x.fillStyle = '#f4f4f4'; x.fillRect(0, 0, 512, 128);
  for (let i = 0; i < 150; i++) { const y = r() * 128, a = r() * 3, n = 1 + (r() * 2 | 0); x.strokeStyle = `rgba(${r() < .7 ? '70,45,20' : '255,255,255'},${.03 + r() * .1})`; x.lineWidth = .4 + r() * 1.8; x.beginPath(); for (let u = 0; u <= 512; u += 16) x.lineTo(u, y + Math.sin(u / 512 * 2 * Math.PI * n) * a); x.stroke(); }
  grainMap = new T.CanvasTexture(k); grainMap.wrapS = grainMap.wrapT = T.RepeatWrapping; return grainMap;
}
// The real shape of a piece, centered on its box. Tables only; cabinet parts are plain boxes.
function shapeOf(T, x) {
  const [X, Y, Z, w, h, d] = x, s = x.s, c = [X + w / 2, Y + h / 2, Z + d / 2]; let geo, P = [];
  if (!s) { geo = new T.BoxGeometry(w, h, d).toNonIndexed(); }
  else if (s.k === 'lathe') { geo = new T.LatheGeometry([[s.p[0][0], .01], ...s.p, [s.p[s.p.length - 1][0], .01]].map(([y, r]) => new T.Vector2(Math.max(r, .01), y - c[1])), 28); }
  else {
    const lo = s.k === 'loft', a = lo ? s.b : s.p, b = lo ? s.t : s.p, at = lo ? (p, e) => [p[0], e ? Y + h : Y, p[1]] : s.k === 'x' ? (p, e) => [e ? X + w : X, p[1], p[0]] : (p, e) => [p[0], p[1], e ? Z + d : Z];
    const flip = a.reduce((t, p, i) => { const q = a[(i + 1) % a.length]; return t + p[0] * q[1] - q[0] * p[1]; }, 0) < 0 !== (s.k !== 'z'), put = (...v) => { if (flip) v.reverse(); v.forEach(q => P.push(q[0] - c[0], q[1] - c[1], q[2] - c[2])); }, V = a.map(p => new T.Vector2(p[0], p[1]));
    a.forEach((p, i) => { const j = (i + 1) % a.length; put(at(p, 0), at(a[j], 0), at(b[j], 1)); put(at(p, 0), at(b[j], 1), at(b[i], 1)); });
    const area = T.ShapeUtils.area(V); T.ShapeUtils.triangulateShape(V, []).forEach(t => { const [i, j, k] = T.ShapeUtils.area(t.map(n => V[n])) < 0 === area < 0 ? t : [...t].reverse(); put(at(b[i], 1), at(b[j], 1), at(b[k], 1)); put(at(a[k], 0), at(a[j], 0), at(a[i], 0)); });
    geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(P, 3)); geo.computeVertexNormals();
  }
  // Lay the grain along the longest way of the piece, or along g when it is set at an angle
  const p = geo.attributes.position, uv = new Float32Array(p.count * 2), g = x.g, k = [w, h, d].indexOf(Math.max(w, h, d)), off = (X * 7.3 + Y * 3.1 + Z * 5.7) % 9;
  for (let i = 0; i < p.count; i++) { const q = [p.getX(i), p.getY(i), p.getZ(i)], u = g ? q[1] * g[1] + q[2] * g[2] : q[k], v = g ? q[0] + q[1] * g[2] - q[2] * g[1] : q[0] + q[1] + q[2] - q[k]; uv[2 * i] = u / 44 + off / 9; uv[2 * i + 1] = v / 9 + off; }
  geo.setAttribute('uv', new T.BufferAttribute(uv, 2)); return geo;
}
// One piece of wood, ready to place
function piece(T, p, x) {
  const line = (geo, a, m) => new T.LineSegments(new T.EdgesGeometry(geo, a), new T.LineBasicMaterial(m)), off = { polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 };
  if (!p.tint) { const geo = new T.BoxGeometry(x[3], x[4], x[5]), me = new T.Mesh(geo, new T.MeshLambertMaterial({ color: p.color, ...off })); me.add(line(geo, 1, { color: 0x5b4220 })); return me; }
  const geo = shapeOf(T, x), me = new T.Mesh(geo, new T.MeshLambertMaterial({ color: p.paint ? p.color : vary(p.color, x.v), map: p.paint ? null : grain(T), ...off }));
  if (x.s?.k !== 'lathe') me.add(line(geo, 24, { color: 0x1c1208, transparent: true, opacity: p.group === 'top' ? .28 : .4 })); return me;
}
// A soft shadow on the floor under a table
function shadow(T, c) {
  if (!shadeMap) { const k = canvas(128, 128), x = k.getContext('2d'), g = x.createRadialGradient(64, 64, 10, 64, 64, 64); g.addColorStop(0, 'rgba(0,0,0,.34)'); g.addColorStop(.6, 'rgba(0,0,0,.16)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); shadeMap = new T.CanvasTexture(k); }
  const me = new T.Mesh(new T.PlaneGeometry(c.W * 1.25, (c.shape === 'round' ? c.W : c.D) * 1.35), new T.MeshBasicMaterial({ map: shadeMap, transparent: true, depthWrite: false })); me.rotation.x = -Math.PI / 2; me.position.y = -c.H / 2 - .02; return me;
}
const wipe = g => g.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });
// A still picture of a table for the library, the base picker and the build sheet. Made once for each design.
let snap = null; const photos = new Map();
function photo(c, b = Cab.build(c, job.S)) {
  if (!window.THREE || !three || b.bad) return ''; const { id, name, note, tip, cat: _, sec: __, wall, gap, qty, style, front, fit, back, ...o } = c, key = JSON.stringify([o, b.parts.map(p => p.color)]); if (photos.has(key)) return photos.get(key);
  try {
    const T = THREE; if (!snap) { const r = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }), sc = new T.Scene(); r.setPixelRatio(1); r.setSize(560, 420, false); sc.add(new T.HemisphereLight(0xffffff, 0x8899bb, .78)); const l = new T.DirectionalLight(0xffffff, .55); l.position.set(-60, 90, 110); sc.add(l); snap = { r, sc, cam: new T.PerspectiveCamera(24, 4 / 3, 1, 3000) }; }
    const { r, sc, cam } = snap, g = new T.Group(), D = c.shape === 'round' ? c.W : c.D; g.add(shadow(T, c));
    b.parts.forEach(p => p.boxes.forEach(q => (q.multi || [q]).forEach(x => { const me = piece(T, p, x); me.position.set(x[0] + x[3] / 2 - c.W / 2, x[1] + x[4] / 2 - c.H / 2, x[2] + x[5] / 2 - D / 2); g.add(me); })));
    const dir = new T.Vector3(Math.sin(-.55) * Math.cos(.27), Math.sin(.27), Math.cos(-.55) * Math.cos(.27)), side = new T.Vector3(0, 1, 0).cross(dir).normalize(), up = dir.clone().cross(side), th = Math.tan(12 * Math.PI / 180); let far = 0;
    for (const i of [-1, 1]) for (const j of [-1, 1]) for (const k of [-1, 1]) { const v = new T.Vector3(i * c.W / 2, j * c.H / 2, k * D / 2), z = v.dot(dir); far = Math.max(far, z + Math.abs(v.dot(side)) / th * .75, z + Math.abs(v.dot(up)) / th); }
    cam.position.copy(dir).multiplyScalar(far * 1.05); cam.lookAt(0, 0, 0); sc.add(g); r.render(sc, cam); const url = r.domElement.toDataURL('image/png'); sc.remove(g); wipe(g);
    if (photos.size > 160) photos.delete(photos.keys().next().value); photos.set(key, url); return url;
  } catch { return ''; }
}
const vary = (h, v) => !v ? h : '#' + [1, 3, 5].map(i => Math.max(0, Math.min(255, Math.round(parseInt(h.slice(i, i + 2), 16) * (1 + v * 1.6)))).toString(16).padStart(2, '0')).join('');
// The picture where there is one, or the front drawing
const face = (c, b) => { const u = c.tbl && photo(c, b); return u ? `<img src="${u}" alt="Picture of ${esc(c.name || 'this table')}" width="560" height="420">` : svg(elevation(c, b, false)); };
function model(b, c, many) {
  if (!three) return; const T = THREE, { sc } = three;
  if (three.g) { sc.remove(three.g); wipe(three.g); }
  const root = three.g = new T.Group(), was = mode; if (many && mode !== 'open') mode = 'closed'; const k = mode === 'exploded' ? .55 : 0;
  (many || [{ b, c, x: 0, y: 0, z: c.corner === 'ell' ? (c.D - c.W2) / 2 : 0 }]).forEach(({ b, c, x: ax, y: ay, z: az }) => { const g = new T.Group(); g.position.set(ax, ay, az); root.add(g); if (c.tbl && !k) g.add(shadow(T, c));
  b.parts.forEach(p => {
    if (mode === 'nofront' && p.group === 'front') return;
    p.boxes.forEach(q => {
      const all = q.multi || [q], m = all[0], cx = m[0] + m[3] / 2 - c.W / 2, cy = m[1] + m[4] / 2 - c.H / 2, cz = m[2] + m[5] / 2 - c.D / 2;
      const push = p.group === 'front' ? 16 : p.group === 'frame' ? 8 : p.group === 'drawer' ? 4 : 0;
      all.forEach(x => {
        const me = piece(T, p, x);
        const u = mode === 'open' && q.u, sw = u && b.units.swing[u];
        if (sw) { const a = sw.dir * 1.75, px = sw.x - c.W / 2, pz = c.D / 2, X = x[0] + x[3] / 2 - c.W / 2 - px, Z = x[2] + x[5] / 2 - c.D / 2 - pz; me.rotation.y = a; me.position.set(px + X * Math.cos(a) + Z * Math.sin(a), x[1] + x[4] / 2 - c.H / 2, pz - X * Math.sin(a) + Z * Math.cos(a)); g.add(me); return; }
        const dw = u && (u[0] === 'p' ? b.units.pulls : b.units.drawers)[+u.slice(1)], out = !dw ? 0 : u[0] === 'p' ? dw.len * .8 : dw.len * (.75 - .6 * (1 - dw.fy / c.H));
        me.position.set(x[0] + x[3] / 2 - c.W / 2 + cx * k, x[1] + x[4] / 2 - c.H / 2 + cy * k * .6, x[2] + x[5] / 2 - c.D / 2 + cz * k + (k ? push : 0) + out); g.add(me);
      });
    });
  });
  (b.units.rods || []).forEach(u => { const me = new T.Mesh(new T.CylinderGeometry(.65, .65, u.len, 16), new T.MeshLambertMaterial({ color: '#c9ced8' })); me.rotation.z = Math.PI / 2; const cx = u.x + u.len / 2 - c.W / 2, cy = u.y - c.H / 2, cz = u.z - c.D / 2; me.position.set(cx + cx * k, cy + cy * k * .6, cz + cz * k); g.add(me); });
  });
  mode = was; three.many = !!many;
  if (!many && mode !== 'exploded') (b.plumb || []).forEach(o => { const y0 = Math.max(0, o.y0), me = new T.Mesh(new T.BoxGeometry(o.x1 - o.x0, o.y1 - y0, o.z), new T.MeshLambertMaterial({ color: '#3b8fe0' })); me.position.set((o.x0 + o.x1 - c.W) / 2, (y0 + o.y1 - c.H) / 2, (o.z - c.D) / 2); root.add(me); });
  three.rad = Math.hypot(c.W, c.H, c.corner === 'ell' ? c.W2 : c.D) / 2 * (k ? 1.6 : mode === 'open' ? 1.35 : 1); sc.add(root); shot();
}
function shot() {
  if (!three || !three.g || !$('view').clientWidth) return; const { cam, r, sc, rad } = three, d = rad / Math.sin(16 * Math.PI / 180) / Math.min(1, cam.aspect) * .96 / zoom;
  cam.position.set(Math.sin(yaw) * Math.cos(pitch) * d, Math.sin(pitch) * d, Math.cos(yaw) * Math.cos(pitch) * d); cam.lookAt(0, 0, 0); r.render(sc, cam);
}

// ---------- drawing the page ----------
const opt = (o, v) => o.map(([k, t]) => `<option value="${k}"${String(k) === String(v) ? ' selected' : ''}>${t}</option>`).join('');
const nums = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => [a + i, a + i]);
const fsel = (id, l, o, v) => `<label>${l}<select id="${id}">${opt(o, v)}</select></label>`;
const ftxt = (id, l, v) => `<label>${l}<input id="${id}" autocomplete="off" value="${esc(v)}"></label>`;
// Fields in a titled box. more() is one that opens and closes, with what is set inside it shown while it is closed.
const grp = (t, h, note) => `<div class="grp"><h3>${t}</h3><div class="form">${h}</div>${note ? `<p class="mut" style="margin-top:10px">${note}</p>` : ''}</div>`, openBox = {};
const boxSum = {
  mats: c => { const n = Object.values(c.mat || {}).filter(Boolean).length; return n ? `${n} changed for this cabinet` : 'Job defaults'; },
  extra: c => [c.hooks && `${c.hooks} hooks`, c.board && 'hook board', c.casters && `${c.casters} casters`].filter(Boolean).join(', ') || 'None'
};
const more = (id, t, c, h) => `<details class="grp" data-box="${id}"${openBox[id] ? ' open' : ''}><summary><h3>${t}</h3><span>${esc(boxSum[id](c))}</span></summary><div class="form wide">${h}</div></details>`;
document.addEventListener('toggle', e => { const k = e.target.dataset?.box; if (k) openBox[k] = e.target.open; }, true);
function form() {
  const c = job.cabs[sel]; if (!c) { $('form').innerHTML = $('bays').innerHTML = ''; return; }
  if (c.tbl) return tableForm(c); if (c.type === 'desk') return deskForm(c);
  const O = c.open, B = c.built, K = c.corner;
  const about = B ? 'Measure the opening in a few spots and enter the smallest number. The cut list leaves out the cabinet itself and gives you the boxes, fronts and shelves.' : K ? K === 'ell' ? 'Lengths are measured from the corner along each wall. Depth is front to back, without the doors.' : 'Width runs all the way to the corner. The covered end tucks behind the first cabinet on the other wall.' : c.fit === 'inset' ? 'Depth includes the back and any face frame. Inset doors sit flush, so they add nothing.' : 'Depth includes the back and any face frame, but not the doors.';
  const qty = K ? '' : fsel('c-qty', 'How many', nums(1, 20), c.qty), kind = K ? fsel('c-side', 'The corner is at', [['right', 'Right end of wall'], ['left', 'Left end of wall']], c.side) : fsel('c-built', 'This cabinet is', [['false', 'New, cut it all'], ['true', 'Already built']], !!B) + fsel('c-type', 'Type', Object.entries(TYPES).map(([k, v]) => [k, v[0]]), c.type);
  const mats = [['case', B ? 'Cabinet side material' : 'Box'], c.front === 'slab' ? ['front', 'Doors and fronts'] : ['panel', 'Door panels'], ['solid', c.style === 'ff' ? 'Face frame wood' : 'Solid wood'], ...(K === 'ell' ? [] : [['back', 'Back']]), ...(K ? [] : [['box', 'Drawer boxes']])];
  $('form').innerHTML = grp(B ? 'Measure the opening' : 'Size', ftxt('c-name', 'Name', c.name) + qty
      + (B ? ftxt('c-ow', 'Opening width', val(O.w)) + ftxt('c-oh2', 'Opening height', val(O.h)) + ftxt('c-od', 'Clear depth, front edge to back', val(O.d)) + (c.type === 'upper' ? '' : ftxt('c-of', 'Bottom of opening above floor', val(O.f)))
        : ftxt('c-W', K === 'ell' ? 'Length along this wall' : 'Width', val(c.W)) + (K === 'ell' ? ftxt('c-W2', 'Length along the other wall', val(c.W2)) : '') + ftxt('c-H', 'Height', val(c.H)) + ftxt('c-D', 'Depth', val(c.D)) + (c.type === 'upper' ? '' : ftxt('c-toeH', 'Toe kick height', val(Cab.resolve(c, job.S).toeH))) + (K === 'blind' ? ftxt('c-nb', 'Depth of the cabinet beside it, on the other wall', val(c.nb)) + ftxt('c-fill', 'Corner filler, so doors clear', val(c.fill)) : '')), about)
    + grp('Style', kind + fsel('c-style', 'Construction', [['ff', 'Face frame'], ['fl', 'Frameless']], c.style) + (B && c.style === 'ff' ? fsel('c-rails', 'Frame rails between rows', [['false', 'No, one tall opening'], ['true', 'Yes']], !!c.rails) : '')
      + fsel('c-front', 'Front style', [['shaker', 'Shaker'], ['slab', 'Slab']], c.front) + fsel('c-fit', 'Doors and fronts', FIT, c.fit || 'over') + (B || K === 'ell' ? '' : fsel('c-back', 'Back', [['groove', 'Slid into a groove'], ['flat', 'Glued on']], c.back)))
    + more('mats', 'Materials', c, mats.map(([k, l]) => roleSel(c, k, l)).join(''))
    + (K ? '' : more('extra', 'Hooks and casters', c, fsel('c-hooks', 'Coat hooks', nums(0, 16), c.hooks | 0) + (c.type === 'upper' ? bool('c-board', 'Hook board under it', c.board) : fsel('c-casters', 'Casters', [[0, 'None'], [4, 4], [5, 5], [6, 6], [8, 8]], c.casters | 0))));
  const kinds = Object.entries(ROWS).filter(([k]) => !K || k === 'door' || k === 'open' || K === 'blind' && k === 'false');
  $('bays').innerHTML = plumbForm(c) + c.bays.map((q, i) => `<div class="bay"><div class="row"><h3 style="flex:1">${c.bays.length > 1 ? 'Opening ' + (i + 1) + ' from the left' : 'Inside the cabinet'}</h3>${c.bays.length > 1 ? `<button data-a="delbay" data-b="${i}">Remove opening</button>` : ''}</div>${c.bays.length > 1 ? `<div class="form">${ftxt(`b-${i}-w`, 'Opening width, blank to fill', q.w ? val(q.w) : '')}</div>` : ''}`
    + q.rows.map((w, n) => { const id = `r-${i}-${n}-`; return `<div class="rw">${fsel(id + 't', n ? 'Then' : K === 'ell' ? 'Front' : 'Top row', kinds, w.t)}${K === 'ell' ? '' : ftxt(id + 'h', w.t === 'open' ? 'Opening height' : 'Front height', w.h ? val(w.h) : '').replace('<input', '<input placeholder="fills"')}`
      + (w.t === 'drawer' ? fsel(id + 'file', 'Hanging file rails', [[0, 'No'], [1, 'Yes']], w.file | 0) : '') + (w.t === 'pull' ? fsel(id + 'sh', 'Shelves above the bottom', nums(0, 5), w.sh | 0) + ftxt(id + 'cl', 'Room for pipes behind', val(w.cl || 0)) : '') + (w.t === 'door' && K !== 'ell' ? fsel(id + 'n', 'Doors', nums(1, 2), w.n || 1) : '') + (w.t === 'door' || w.t === 'open' ? fsel(id + 'fx', 'Fixed shelves', nums(0, 6), w.fx | 0) + fsel(id + 'adj', 'Adjustable', nums(0, 8), w.adj | 0) + (K === 'ell' ? '' : fsel(id + 'rod', 'Closet rod', [[0, 'No'], [1, 'Yes']], w.rod | 0)) : '')
      + (K === 'ell' ? '</div>' : `<span class="row acts"><button data-a="up" data-b="${i}" data-n="${n}"${n ? '' : ' disabled'}>Move up</button><button data-a="delrow" data-b="${i}" data-n="${n}"${q.rows.length > 1 ? '' : ' disabled'}>Remove</button></span></div>`); }).join('')
    + `${K === 'ell' ? '' : `<button data-a="addrow" data-b="${i}">Add a row</button>`}</div>`).join('') + (c.bays.length < 4 && !K ? '<button data-a="addbay">Add an opening beside this</button>' : '');
}
const PL = [['x', 'Drain center from the cabinet’s left side'], ['pw', 'Total width of the pipes'], ['pf', 'Front of the trap from the cabinet back'], ['pb', 'Lowest pipe above the floor'], ['bd', 'Sink depth below the cabinet top'], ['bw', 'Sink bowl width'], ['bf', 'Sink bowl from the cabinet front'], ['vh', 'Sink height above the top'], ['vt', 'Vanity top thickness'], ['clr', 'Clearance to leave all around'], ['x2', 'Second drain, if there is one']];
function plumbForm(c) {
  if (c.type === 'upper' || c.corner) return ''; const p = { ...Cab.PLUMB, ...c.plumb };
  return `<div class="bay"><h3>Plumbing</h3><div class="form">${fsel('pl-on', 'Shape drawers around plumbing', YES, p.on)}${p.on ? fsel('pl-kind', 'Sink type', [['under', 'Undermount or drop-in'], ['vessel', 'Vessel, sits on top']], p.kind) + PL.filter(([k]) => !(p.kind === 'vessel' ? ['bd', 'bw', 'bf'] : ['vh', 'vt']).includes(k)).map(([k, l]) => ftxt('pl-' + k, l, k[0] === 'x' ? p[k] ? val(p[k]) : '' : val(p[k])).replace('<input', `<input placeholder="${k === 'x' ? 'centered' : k === 'x2' ? 'none' : ''}"`)).join('') : ''}</div>${p.on ? '<p class="mut">These start as typical guesses, so replace them with your own. Measure with the trap, drain and shutoffs in place, all from where the cabinet will sit. For pipes that come up through the floor, enter 0 for the lowest pipe.</p><div id="plres"></div>' : ''}</div>`;
}
function plumbResult(c, b) {
  if (!$('plres')) return; const u = b.units.drawers, p = { ...Cab.PLUMB, ...c.plumb };
  $('plres').innerHTML = `<div class="two"><div class="draw">${svg(elevation(c, b, true))}</div><div>${b.warn.filter(w => /^Drawer \d/.test(w)).map(w => `<div class="warn">${esc(w)}</div>`).join('')}<ul>${u.map((d, i) => `<li><b>${d.bay ? d.bay[0].toUpperCase() + d.bay.slice(1) + ' opening: ' : ''}${fmt(d.fh)} front:</b> ${d.notch ? `U-shaped. The notch is ${fmt(d.notch.w)} wide × ${fmt(d.notch.d)} deep, with ${fmt(d.notch.pocket)} of drawer in front of it.` : 'standard box.'}${d.low ? ` Sides kept to ${fmt(d.bh)} to pass under the sink.` : ''}</li>`).join('')}</ul>${p.kind === 'vessel' ? `<p><b>Sink rim: ${fmt(c.H + p.vt + p.vh)} off the floor.</b> That is ${fmt(c.H)} of cabinet, ${fmt(p.vt)} of top and ${fmt(p.vh)} of sink. If that feels tall, lower the cabinet height.</p>` : ''}</div></div>`;
}
const FIT = [['over', 'Overlay'], ['inset', 'Inset, flush']];
const DNUM = ['edgeH', 'oh', 'ohEnd', 'towerW', 'tBase'], bool = (id, l, v) => fsel(id, l, YES, !!v);
function deskForm(c) {
  $('form').innerHTML = grp('Size', ftxt('c-name', 'Name', c.name) + ftxt('c-W', 'Width', val(c.W)) + ftxt('c-H', 'Height', val(c.H)) + ftxt('c-D', 'Depth', val(c.D)) + fsel('c-qty', 'How many', nums(1, 20), c.qty));
  const legs = Object.entries(Cab.LEGS).map(([k, [n, t]]) => { const b = Cab.build({ ...c, leg: k, W: 60, D: 28, H: 30, tower: false }, job.S); return `<button data-leg="${k}" aria-pressed="${k === c.leg}">${b.bad ? '' : svg(legPic(b))}<b>${n}</b><small>${t}</small></button>`; }).join('');
  $('bays').innerHTML = `<div class="bay"><h3>Legs</h3><div class="legs">${legs}</div><div class="form">${c.leg === 'panel' ? '' : msel('c-blank', 'Glue up pairs of', 'stick', c.blank)}${fsel('c-rails', 'Support rails', [['both', 'Front and back'], ['back', 'Back only'], ['none', 'None']], c.rails)}${ftxt('c-oh', 'Top past the front', val(c.oh || 0))}${ftxt('c-ohEnd', 'Top past each end', val(c.ohEnd === undefined ? c.oh || 0 : c.ohEnd))}</div></div>
    <div class="bay"><h3>Top</h3><div class="form">${msel('c-topMat', 'Top material', 'sheet', c.topMat)}${fsel('c-topB', 'How it is built up', TOPB, c.topB)}${c.topB === 'single' ? '' : msel('c-subMat', c.topB === 'ply' ? 'Layer under it' : 'Strip material', 'sheet', c.subMat || (c.topB === 'ply' ? 'shop34' : 'mel34'))}${fsel('c-edge', 'Edging', TOPE, c.edge)}${c.edge === 'solid' ? roleSel(c, 'solid', 'Edging wood') : ''}${c.edge === 'solid' && c.topB === 'single' ? ftxt('c-edgeH', 'Edge height', val(c.edgeH || 1.5)) : ''}${bool('c-edgeBack', 'Edge the back too', c.edgeBack)}</div></div>
    <div class="bay"><h3>Shelf unit</h3><div class="form">${bool('c-tower', 'Add a shelf unit', c.tower)}${c.tower ? fsel('c-towerPos', 'Where', [['left', 'Left end, in place of a leg'], ['center', 'Center'], ['right', 'Right end, in place of a leg']], c.towerPos) + ftxt('c-towerW', 'Unit width', val(c.towerW)) + fsel('c-tShelves', 'Shelves, counting the bottom', nums(1, 5), c.tShelves) + ftxt('c-tBase', 'Bottom shelf off the floor', val(c.tBase)) + bool('c-towerBack', 'Add a back', c.towerBack) : ''}${roleSel(c, 'case', 'Shelf, rail and panel material')}${c.tower && c.towerBack ? roleSel(c, 'back', 'Back material') : ''}</div></div>`;
}
// Tables: pick a shape and a base from pictures, then the wood. Sizes nobody typed follow the table's length.
const TNUM = { legS: [.5, 8], apH: [1.5, 10], lowY: [1, 30], leaf: [0, 20], cr: [0, 24] };
function tableForm(c) {
  const s = Cab.tableSpec(c), four = ['turned', 'square', 'taper', 'splay'].includes(s.tbl), ped = s.tbl === 'pedestal' || s.tbl === 'double', curved = s.shape === 'round' || s.shape === 'oval', woods = Object.entries(Cab.WOODS).map(([k, v]) => [k, v[0]]), fins = p => Object.entries(Cab.FINISH).filter(([k]) => p || !Cab.painted(k)).map(([k, v]) => [k, v[0]]);
  const pickBtn = (k, v, on, pic, t, sub) => `<button data-tk="${k}" data-tv="${v}" aria-pressed="${on}">${pic}<b>${t}</b>${sub ? `<small>${sub}</small>` : ''}</button>`;
  $('form').innerHTML = grp('Size', ftxt('c-name', 'Name', c.name) + ftxt('c-W', s.shape === 'round' ? 'Across' : 'Length', val(c.W)) + (s.shape === 'round' ? '' : ftxt('c-D', 'Width', val(c.D))) + ftxt('c-H', 'Height', val(c.H)) + fsel('c-qty', 'How many', nums(1, 20), c.qty));
  const shapeBtns = Object.entries(Cab.SHAPES).map(([k, t]) => { const W = k === 'round' ? 40 : 64, D = 40, p = Cab.topShape({ shape: k, W, D, cr: 6 }).pts; return pickBtn('shape', k, k === s.shape, `<svg viewBox="-34 -3 68 46" aria-hidden="true"><path transform="translate(${-W / 2} 0)" d="M${p.map(q => q.map(v => v.toFixed(1)).join(' ')).join('L')}Z" fill="#dfb878" stroke="#5b4220"/></svg>`, t); }).join('');
  const ex = k => { const one = k === 'pedestal' || s.shape === 'round'; return { type: 'desk', tbl: k, W: one ? 44 : 66, D: one ? 44 : 36, H: k === 'hairpin' ? 29.25 : 30, shape: k === 'pedestal' && s.shape !== 'round' ? 'soft' : s.shape, wood: s.wood, base: s.base, fin: s.fin, paint: s.paint, name: Cab.BASES[k][0] }; };
  const baseBtns = Cab.basesFor(s.shape).map(k => pickBtn('tbl', k, k === s.tbl, face(ex(k), Cab.build(ex(k), job.S)), ...Cab.BASES[k])).join('');
  const legName = ped ? 'Post thickness' : s.tbl === 'trestle' ? 'Post width' : s.tbl === 'xbase' ? 'Leg width' : 'Leg thickness', fixedLeg = s.tbl === 'slab' || s.tbl === 'hairpin' || s.tbl === 'trestle' && s.posts < 2;
  $('bays').innerHTML = `<div class="bay"><h3>Shape of the top</h3><div class="legs">${shapeBtns}</div></div><div class="bay"><h3>Base</h3><div class="legs pics">${baseBtns}</div></div>`
    + `<div class="bay"><h3>Top</h3><div class="form">${fsel('c-wood', 'Wood', woods, s.wood)}${s.pine ? '' : fsel('c-topT', 'Thickness', [[4, fmt(.75)], [6, fmt(1.25)], [8, fmt(1.75)]], s.topT)}${fsel('c-fin', 'Finish', fins(false), s.fin)}${fsel('c-edge', 'Edge', [['eased', 'Rounded over a little'], ['bevel', 'Beveled underneath'], ['square', 'Square']], s.edge)}${curved || s.shape === 'race' || s.leaf ? '' : bool('c-bread', 'Breadboard ends', s.bread)}${s.shape === 'soft' ? ftxt('c-cr', 'Corner radius', val(s.cr)) : ''}${four && s.tbl !== 'splay' && !curved ? ftxt('c-leaf', 'Drop leaf on each side, 0 for none', val(s.leaf)) : ''}</div></div>`
    + `<div class="bay"><h3>Base details</h3><div class="form">${s.tbl === 'hairpin' ? '' : fsel('c-base', 'Wood', woods, s.base) + fsel('c-paint', 'Finish', fins(true), s.paint)}${fixedLeg ? '' : ftxt('c-legS', legName, val(s.legS))}${ped ? fsel('c-col', 'Post', [['turned', 'Turned'], ['square', 'Square']], s.col) : ''}${s.tbl === 'trestle' ? fsel('c-posts', 'Posts at each end', nums(1, 2), s.posts) : ''}${four ? ftxt('c-apH', 'Apron height', val(s.apH)) : ''}${ped ? '' : ftxt('c-oh', curved ? 'Legs in from the edge' : 'Top past the base, each side', val(s.oh)) + (curved ? '' : ftxt('c-ohEnd', 'Top past the base, each end', val(s.ohEnd)))}${four && s.tbl !== 'turned' ? fsel('c-low', 'Down low', [['none', 'Nothing'], ['box', 'Rails all around'], ['h', 'Rails like an H'], ['shelf', 'Slatted shelf']], s.low) + (s.low === 'none' ? '' : ftxt('c-lowY', 'Low rails off the floor', val(s.lowY))) : ''}</div></div>`;
}
const DIMS = ['legS', 'apH', 'lowY', 'oh', 'ohEnd'];
function tablePick(k, v) {
  edit(j => { const x = j.cabs[sel], was = Cab.tableSpec(x), clear = () => DIMS.forEach(d => delete x[d]); x[k] = v;
    if (k === 'tbl') { clear(); if (v === 'hairpin' && Math.abs(x.H - 29.5) < 1.6) x.H = 28 + Cab.tableSpec(x).t; }
    if (k === 'shape') { delete x.oh; delete x.ohEnd; if (v === 'round' && was.shape !== 'round') x.W = Math.max(30, Math.min(60, Math.round(Math.sqrt(was.W * was.D) / 6) * 6)); if (v !== 'round' && was.shape === 'round') { x.D = Math.min(x.W, 42); x.W = Math.max(x.W, v === 'rect' || v === 'soft' ? x.D : Math.round(x.D * 1.6 / 2) * 2); } if (!Cab.basesFor(v).includes(was.tbl)) { x.tbl = v === 'round' ? 'pedestal' : 'double'; clear(); } if (v === 'round') x.D = x.W; } });
}
const ROWS = { drawer: 'Drawer', pull: 'Pull-out shelves', door: 'Door', false: 'False front', open: 'Open space' };
$('bays').addEventListener('change', e => {
  if (e.target.id.startsWith('c-')) return cabChange(e);
  if (e.target.id.startsWith('pl-')) {
    const k = e.target.id.slice(3); if (k === 'on' || k === 'kind') return edit(j => j.cabs[sel].plumb = { ...Cab.PLUMB, ...j.cabs[sel].plumb, [k]: k === 'on' ? e.target.value === 'true' : e.target.value });
    const t = e.target.value.trim(), v = t || k[0] !== 'x' ? parse(t) : 0, ok = v >= (k === 'pw' || k === 'bw' ? 1 : 0) && v <= 120; e.target.setAttribute('aria-invalid', !ok); if (!ok) return say(use('12 or 12 1/2', 305));
    e.target.value = k[0] === 'x' && !v ? '' : val(v); return edit(j => j.cabs[sel].plumb = { ...j.cabs[sel].plumb, [k]: v }, true);
  }
  const [k, i, n, f] = e.target.id.split('-'); let v = e.target.value;
  if (k === 'b' || f === 'h' || f === 'cl') { v = v.trim() === '' ? 0 : parse(v); const ok = v >= 0 && v <= 120; e.target.setAttribute('aria-invalid', !ok); if (!ok) return say(use('6 or 6 1/2', 150) + ' Or leave it blank to fill.'); e.target.value = v ? val(v) : ''; }
  else if (f !== 't') v = +v;
  edit(j => { const q = j.cabs[sel].bays[i]; if (k === 'b') q.w = v; else { q.rows[n][f] = v; if (f === 't' && v === 'door') q.rows[n].n = q.rows[n].n || 1; } }, f !== 't');
});
$('bays').onclick = e => {
  const tp = e.target.closest('[data-tk]')?.dataset; if (tp) return tablePick(tp.tk, tp.tv); const leg = e.target.closest('[data-leg]')?.dataset.leg; if (leg) return edit(j => j.cabs[sel].leg = leg);
  const { a, b, n } = e.target.dataset; if (!a) return;
  edit(j => { const B = j.cabs[sel].bays, q = B[b]; if (a === 'addbay') B.push({ w: 0, rows: clone(B[B.length - 1].rows) }); if (a === 'delbay') B.splice(b, 1); if (a === 'addrow') q.rows.push(j.cabs[sel].corner ? { t: 'open', h: 0 } : { t: 'drawer', h: 0 }); if (a === 'delrow') q.rows.splice(n, 1); if (a === 'up') q.rows.splice(n - 1, 0, q.rows.splice(n, 1)[0]); });
};
function cabChange(e) {
  const id = e.target.id.slice(2), c = job.cabs[sel]; let v = e.target.value;
  if (id.startsWith('m-')) { const k = id.slice(2); return edit(j => { const x = j.cabs[sel]; x.mat = { ...x.mat }; if (v) x.mat[k] = v; else delete x.mat[k]; }, true); }
  if (['ow', 'oh2', 'od', 'of'].includes(id)) { v = parse(v); const ok = v >= (id === 'of' ? 0 : 3) && v <= 120; e.target.setAttribute('aria-invalid', !ok); if (!ok) return say(use('23.5 or 23 1/2', 600) + upTo(120)); e.target.value = val(v); return edit(j => { const x = j.cabs[sel]; x.open = { ...x.open, [id[1]]: v }; }, true); }
  if (id === 'built') return edit(j => { const x = j.cabs[sel]; x.built = v === 'true'; if (x.built) x.open = Cab.openingOf(x, j.S); else delete x.toeH; });
  if (id === 'toeH') { v = parse(v); const ok = v >= 0 && v <= 12; e.target.setAttribute('aria-invalid', !ok); if (!ok) return say(use('4', 100) + upTo(12)); e.target.value = val(v); }
  else if (id === 'nb' || id === 'fill') { v = parse(v); const ok = id === 'nb' ? v >= 6 && v <= 36 : v >= 1.5 && v <= 8; e.target.setAttribute('aria-invalid', !ok); if (!ok) return say(id === 'nb' ? `Use a depth from ${fmt(6)} to ${fmt(36)}.` : `Use a filler from ${fmt(1.5)} to ${fmt(8)}.`); e.target.value = val(v); }
  else if (['W', 'W2', 'H', 'D', ...DNUM].includes(id)) { v = parse(v); const ok = v >= (DNUM.includes(id) ? 0 : 1) && v <= (id === 'W' ? 188 : 120); e.target.setAttribute('aria-invalid', !ok); if (!ok) { say(use('23.5 or 23 1/2', 600) + upTo(id === 'W' ? 188 : 120)); return; } e.target.value = val(v); }
  else if (TNUM[id]) { v = parse(v); const [lo, hi] = TNUM[id], ok = v >= lo && v <= hi; e.target.setAttribute('aria-invalid', !ok); if (!ok) return say(`Use a size from ${fmt(lo)} to ${fmt(hi)}.`); e.target.value = val(v); }
  else if (['qty', 'tShelves', 'hooks', 'casters', 'topT', 'posts'].includes(id)) v = +v;
  else if (v === 'true' || v === 'false') v = v === 'true';
  else if (id === 'name') v = v.trim().slice(0, 40) || 'Cabinet';
  if (c[id] === v) return;
  edit(j => { const x = j.cabs[sel]; x[id] = v; if (x.tbl && x.shape === 'round') x.D = x.W; if (id === 'topB') delete x.subMat; if (id === 'type' && !x.built) { x.H = TYPES[v][1]; x.D = TYPES[v][2]; } }, !['type', 'style', 'front', 'fit', 'topB', 'edge', 'tower', 'towerBack', 'wood', 'base', 'fin', 'paint', 'low', 'leaf', 'posts'].includes(id));
}
$('form').addEventListener('change', cabChange);
const SET = [
  ['Table saw', [['kerf', 'Blade kerf'], ['trim', 'Trim off each sheet edge']]],
  ['Joinery', [['dado', 'Dado depth'], ['groove', 'Back groove depth'], ['grooveIn', 'Back groove, in from the back edge'], ['backOver', 'Extra on glued-on backs, for flush trimming'], ['domEdge', 'First Domino from edge'], ['domGap', 'Most space between Dominos']]],
  ['Glued-up legs', [['millT', 'Thickness lost milling each 2x'], ['millW', 'Width lost milling a glue-up'], ['legRough', 'Extra length on rough boards']]],
  ['Construction', [['toeH', 'Toe kick height'], ['toeD', 'Toe kick depth'], ['stile', 'Frame stile width'], ['rail', 'Frame rail width'], ['overlay', 'Face frame door overlay'], ['gap', 'Gap between fronts'], ['reveal', 'Gap around inset fronts'], ['shStile', 'Shaker stile and rail width'], ['tongue', 'Shaker tongue length'], ['slide', 'Slide clearance, each side'], ['stretch', 'Stretcher and nailer width'], ['shelfBack', 'Shelf setback from front']]],
  ['Prices', [['pHinge', 'Hinge, each'], ['pSlide', 'Slides, per pair'], ['pPull', 'Pull, each'], ['pPin', 'Shelf pin, each'], ['pDom', 'Domino, each'], ['pClip', 'Top clip, each'], ['pRod', 'Closet rod, per foot'], ['pCup', 'Rod end cups, per pair'], ['pHook', 'Coat hook, each'], ['pCaster', 'Caster, each'], ['pFile', 'File rails, per pair'], ['pBand', 'Edge banding, per foot'], ['waste', 'Solid wood waste, %'], ['hours', 'Labor hours per cabinet'], ['rate', 'Labor rate, per hour'], ['markup', 'Markup, %']]]];
const POS = ['T', 'B', 'Td', 'Tf', 'Tframe', 'sheetL', 'sheetW', 'stile', 'rail', 'shStile', 'stretch', 'dado', 'rabbet', 'domEdge', 'domGap'], money = k => SET[SET.length - 1][1].some(a => a[0] === k);
const priceList = () => $('psrc').innerHTML = SET[SET.length - 1][1].filter(a => Cab.PRICES.hw[a[0]]).map(([k, l]) => `<li>${l}: ${esc(srcText(Cab.PRICES.hw[k], job.S[k]))}</li>`).join('');
function settings() {
  $('settings').innerHTML = `<label class="row"><input type="checkbox" id="s-grain" style="width:24px;min-height:24px;margin:0"${job.S.grain ? ' checked' : ''}> Keep grain running along each part’s length</label><label class="row"><input type="checkbox" id="s-dadoBottom" style="width:24px;min-height:24px;margin:0"${job.S.dadoBottom ? ' checked' : ''}> Set cabinet bottoms in dadoes</label><div class="form">${fsel('s-domCase', 'Domino for case joints (mm)', Object.keys(DOM).map(k => [k, k]), job.S.domCase)}${fsel('s-domFrame', 'Domino for face frames (mm)', Object.keys(DOM).map(k => [k, k]), job.S.domFrame)}${fsel('s-domLeg', 'Domino for glued-up legs (mm)', [['8 × 50', '8 × 50'], ['10 × 50', '10 × 50']], job.S.domLeg)}</div>` + SET.map(([t, a]) => `<h3 style="margin-top:20px">${t}</h3><div class="form">${a.map(([k, l]) => ftxt('s-' + k, l, money(k) ? job.S[k] : val(job.S[k]))).join('')}</div>`).join('') + `<h3 style="margin-top:20px">Where these prices came from</h3><ul class="mut" id="psrc"></ul>`; priceList();
}
$('settings').addEventListener('change', e => {
  const k = e.target.id.slice(2); if (e.target.type === 'checkbox') return edit(j => j.S[k] = e.target.checked, true); if (e.target.tagName === 'SELECT') return edit(j => j.S[k] = e.target.value, true);
  const n = e.target.value.replace(/[$,%]/g, '').trim(), v = money(k) ? parseFloat(n) : parse(n), ok = v >= (POS.includes(k) ? .1 : 0) && v <= (money(k) ? 1e5 : 144) && !(k === 'trim' && v > 3) && !((k === 'kerf' || k === 'reveal') && v > .5) && !(['dado', 'groove'].includes(k) && v > Cab.resolve({}, job.S).T - .2);
  e.target.setAttribute('aria-invalid', !ok); if (!ok) return say('That number does not work here, so it was not saved.');
  e.target.value = money(k) ? v : val(v); if (v !== job.S[k]) edit(j => j.S[k] = v, true); if (money(k)) priceList();
});
$('mats').addEventListener('change', e => {
  const [k, i, f] = e.target.id.split('-'); let v = e.target.value; if (k === 'u') return edit(j => j.S.use = { ...j.S.use, [i]: v }, true);
  if (k !== 'm') return; const m = job.S.lib[i];
  if (f === 'name') v = v.trim().slice(0, 40) || m.name; else if (f === 'grain') v = v === 'true';
  else if (f !== 'c') { v = v.replace(/[$,]/g, '').trim(); v = f === 'price' ? parseFloat(v) : parse(v); const ok = f === 'price' ? v >= 0 && v < 1e5 : f === 't' ? v >= .1 && v <= 4 : v >= 1 && v <= 240; e.target.setAttribute('aria-invalid', !ok); if (!ok) return say('That number does not work here, so it was not saved.'); }
  edit(j => j.S.lib[i][f] = v, true); if (f === 'name') e.target.closest('details').querySelector('b').textContent = v; if (f === 'price') e.target.closest('details').querySelector('summary span').textContent = usd(v); if (f === 'price' || f === 'name') $(`m-${i}-src`).textContent = Cab.storeOf(job.S.lib[i]) ? srcText(Cab.storeOf(job.S.lib[i]), job.S.lib[i].price) : 'No store price for this one. Enter your own.'; if (f === 'c') e.target.closest('details').querySelector('i').style.background = v;
});
$('mats').onclick = e => {
  const { madd, mdel } = e.target.dataset;
  if (madd) { edit(j => j.S.lib.push({ id: uid(), kind: madd, name: madd === 'sheet' ? 'New sheet' : madd === 'stick' ? 'New 2x board' : 'New solid wood', price: 0, c: '#d9b47c', t: madd === 'stick' ? 1.5 : .75, ...(madd === 'sheet' ? { L: 96, W: 48, grain: false } : madd === 'stick' ? { L: 96, W: 3.5 } : {}) })); const d = [...$('mats').querySelectorAll('details')].find(x => x.querySelector(`#m-${job.S.lib.length - 1}-name`)); d.open = true; d.scrollIntoView({ block: 'center' }); }
  if (mdel !== undefined) { const m = job.S.lib[mdel]; if (JSON.stringify([job.cabs, job.S.use, job.walls]).includes(`"${m.id}"`) || R.mats.some(x => x.k === m.id)) return say(`${m.name} is in use in this job, so it was kept.`); if (job.S.lib.filter(x => x.kind === m.kind).length < 2) return say('Keep at least one of each kind.'); edit(j => j.S.lib.splice(mdel, 1)); say(`${m.name} removed. Undo brings it back.`); }
};
const warnHtml = () => R.warn.map(w => `<div class="warn">${esc(w.cab)}: ${esc(w.w)}</div>`).join('');
const EMPTY = '<p class="mut" style="padding-block:20px">Place a cabinet in step 1 to see this.</p>';
const boardText = (b, i) => `Board ${i + 1}: ${b.cuts.map(r => `${fmt(r.L)} (${r.code})`).join(', ')}. Left over: ${fmt(Math.max(0, b.left))}.`;
const boards = m => `<div class="mat"><h3>${esc(m.name)}</h3><span>${m.amount}</span></div>` + m.pack.big.map(r => `<div class="warn">${r.code} ${r.name} (${fmt(r.L)}) is longer than this board, so it is not laid out. The price counts it as pieces you join. You can set a longer board in Materials.</div>`).join('') + `<ul class="boards">${m.pack.boards.map((b, i) => { let x = 0; return `<li><svg viewBox="0 0 ${m.L} 5" aria-hidden="true"><rect width="${m.L}" height="5" fill="var(--fill)" stroke="var(--mut)" stroke-width=".3"/>${b.cuts.map(r => { const s = `<rect x="${x}" width="${r.L}" height="5" fill="#e6c48f" stroke="#5b4220" stroke-width=".25"/><text x="${x + r.L / 2}" y="3.7" text-anchor="middle" font-size="3.4" font-weight="600" fill="#33230b">${r.code}</text>`; x += r.L + job.S.kerf; return s; }).join('')}</svg>${boardText(b, i)}</li>`; }).join('')}</ul>`;
const matOpts = (kind, v, dflt) => (dflt ? `<option value="">${esc(dflt)} (job default)</option>` : '') + job.S.lib.filter(m => m.kind === kind && !(m.tbl && (m.kind === 'stick' || m.t > 1))).map(m => `<option value="${esc(m.id)}"${m.id === v ? ' selected' : ''}>${esc(m.name)}</option>`).join('');
const msel = (id, l, kind, v, dflt) => `<label>${l}<select id="${id}">${matOpts(kind, v, dflt)}</select></label>`;
const roleSel = (c, k, l) => msel('c-m-' + k, l, ROLE[k][1], c.mat?.[k], Cab.resolve({}, job.S).ids[k].name);
const shopTotal = L => `<b>${usd(L.left)}</b>${L.left < L.total - .001 ? `left to buy, of ${usd(L.total)}` : 'to buy, before tax and shipping'}`;
// Where the prices came from, and a way back to them
const priceNote = () => { const n = Cab.ownPrices(job.S).length; return `<p class="mut">Store prices were looked up ${PDATE} and do not update by themselves. The store for each one is under Materials and Shop settings.${n ? ` ${n} ${n === 1 ? 'price here is' : 'prices here are'} your own.` : ''}</p>${n ? '<button id="usestore">Go back to store prices</button>' : ''}`; };
$('cost').addEventListener('click', e => { if (e.target.id === 'usestore') { edit(j => Cab.useStore(j.S)); say('Store prices are back. Undo returns yours.'); } });
// One part, big enough to read from the bench. With a tick box in the cut list, without one on a build sheet.
const partRow = (r, qty, tick) => { const on = tick && job.done[r.key], T = tick ? 'label' : 'div'; return `<${T} class="pt${tick ? '' : ' nock'}${on ? ' done' : ''}">${tick ? `<input type="checkbox" data-k="${esc(r.key)}"${on ? ' checked' : ''}>` : ''}<span class="pc">${r.code}</span><b class="pn">${r.name}</b><span class="ps">${fmt(r.L)} × ${fmt(r.W)}</span><span class="pb">${tick ? esc(r.cab) : ''}</span><span class="pq">Cut ${qty}</span>${r.note ? `<span class="pnote">${r.note}</span>` : ''}</${T}>`; };
const DRAW = {
  mats(keep) {
    if (keep) return; const S = job.S, f = (m, i, k, l) => `<label>${l}<input id="m-${i}-${k}" autocomplete="off" value="${esc(k === 'price' ? m[k] : k === 'name' ? m[k] : val(m[k]))}"></label>`, unit = { sheet: 'Price per sheet', solid: 'Price per board foot', stick: 'Price per board' };
    $('mats').innerHTML = `<div class="form">${Object.entries(ROLE).map(([k, [l, kind]]) => msel('u-' + k, l, kind, Cab.resolve({}, S).ids[k].id)).join('')}</div><p class="mut">You can override any of these on a single cabinet in step 2.</p>`
      + [['sheet', 'Sheet goods'], ['stick', '2x lumber'], ['solid', 'Solid wood for frames and edging'], ['solid', 'Hardwood for tables', true]].map(([kind, t, tbl]) => `<div class="mat"><h3>${t}</h3></div>` + S.lib.map((m, i) => m.kind !== kind || kind === 'solid' && !!m.tbl !== !!tbl ? '' : `<details class="mrow"><summary><i style="background:${esc(m.c)}"></i><b>${esc(m.name)}</b><span>${usd(m.price)}</span></summary><div class="form">${f(m, i, 'name', 'Name')}${f(m, i, 'price', unit[kind])}${f(m, i, 't', 'Real thickness')}${kind === 'solid' ? '' : f(m, i, 'L', 'Length') + f(m, i, 'W', kind === 'stick' ? 'Real width' : 'Width')}<label>Color shown<input type="color" id="m-${i}-c" value="${esc(m.c)}"></label>${kind === 'sheet' ? fsel(`m-${i}-grain`, 'Has grain', YES, !!m.grain) : ''}</div><p class="mut" id="m-${i}-src">${Cab.storeOf(m) ? esc(srcText(Cab.storeOf(m), m.price)) : 'No store price for this one. Enter your own.'}</p><button data-mdel="${i}">Remove from library</button></details>`).join('') + (tbl ? '' : `<button data-madd="${kind}" style="margin-top:10px">Add ${kind === 'sheet' ? 'a sheet good' : kind === 'stick' ? 'a 2x board' : 'a solid wood'}</button>`)).join('');
  },
  cabinets(keep) {
    const c = job.cabs[sel];
    $('cabs').innerHTML = job.cabs.map((c, i) => `<button data-i="${i}" aria-pressed="${i === sel}">${i + 1}. ${esc(c.name)}${c.qty > 1 ? ' × ' + c.qty : ''}<small>${sizeX(c)}</small></button>`).join('') + '<button id="addcab" class="main">Add cabinet</button>';
    $('slotB').append($('view')); $('dup').disabled = $('del').disabled = $('keep').disabled = !c;
    $('mode').innerHTML = (c?.tbl ? [['closed', 'Together'], ['exploded', 'Exploded']] : [['closed', 'Closed'], ['open', 'Open'], ['nofront', 'No fronts'], ['exploded', 'Exploded']]).map(([k, t]) => `<button data-m="${k}" aria-pressed="${k === (c?.tbl && mode !== 'exploded' ? 'closed' : mode)}">${t}</button>`).join(''); $('adjsay').textContent = c?.tbl ? 'Change the size, shape, base and wood. The picture follows along.' : 'Pick a cabinet, then change its size, drawers, doors and shelves.';
    if (!keep) form();
    const b = c && R.builds[sel]; if (b) plumbResult(c, b); $('dim').textContent = c ? c.corner === 'ell' ? `${fmt(c.W)} and ${fmt(c.W2)} W × ${fmt(c.H)} H × ${fmt(c.D)} D` : c.tbl ? size3(c) : `${fmt(c.W)} W × ${fmt(c.H)} H × ${fmt(c.D)} D` : 'No cabinets yet';
    $('warn').innerHTML = b ? b.warn.map(w => `<div class="warn">${esc(w)}${b.bad ? ' It is left out of the cut list until this is fixed.' : ''}</div>`).join('') + (seamText(b).length ? `<p class="mut" id="seamnote">${seamText(b).join(' ')}</p>` : '') + (b.facts?.length ? `<p id="facts">${b.facts.map(esc).join(' ')}</p>` : '') : '';
    model(b || { parts: [], units: {} }, c || { W: 30, H: 30, D: 24 });
  },
  parts() {
    $('cutsay').textContent = `Sizes are length × width in ${isMm() ? 'millimeters' : 'inches'}. Length runs with the grain. Tick parts off as you cut.`;
    $('parts').innerHTML = R.mats.length ? warnHtml() + R.mats.map(m => `<div class="mat"><h3>${esc(m.name)}</h3><span>${m.amount}</span></div>${m.rows.map(r => partRow(r, r.qty, true)).join('')}`).join('') : warnHtml() + EMPTY;
  },
  sheets() {
    $('sheets').innerHTML = R.mats.some(m => m.pack) ? R.mats.filter(m => m.pack).map(m => { if (!m.sheet) return boards(m); const S = m.S; return `<div class="mat"><h3>${esc(m.name)}</h3><span>${m.pack.big.length ? `${m.n} to buy, ${m.pack.sheets.length} laid out` : m.n + (m.n === 1 ? ' sheet' : ' sheets')}, ${Math.round(m.pack.yield * 100)}% used</span></div>` + m.pack.big.map(r => `<div class="warn">${r.code} ${r.name} (${fmt(r.L)} × ${fmt(r.W)}) is bigger than your sheet, so it is not laid out. The price counts it as pieces you join.</div>`).join('')
      + `<div class="sheets">${m.pack.sheets.map((s, i) => `<div class="sheet"><h3>Sheet ${i + 1}</h3>${left(s, S)}<svg viewBox="0 0 ${S.sheetL} ${S.sheetW}" role="img" aria-label="Layout of sheet ${i + 1}"><rect width="${S.sheetL}" height="${S.sheetW}" fill="none" stroke="var(--mut)" stroke-width=".5"/>${s.strips.flatMap(t => t.segs.flatMap(g => g.pcs)).map(p => `<rect x="${p.x + S.trim}" y="${p.y + S.trim}" width="${p.l}" height="${p.w}" fill="#e6c48f" stroke="#5b4220" stroke-width=".25"/>${p.w >= 3.4 && p.l >= 5 ? `<text x="${p.x + S.trim + p.l / 2}" y="${p.y + S.trim + p.w / 2 + 1.25}" text-anchor="middle" font-size="3.6" font-weight="600" fill="#33230b">${p.it.code}${`${p.it.code} · ${fmt(p.it.L)} × ${fmt(p.it.W)}`.length * 1.95 < p.l - 1 ? ` · ${fmt(p.it.L)} × ${fmt(p.it.W)}` : ''}</text>` : ''}`).join('')}</svg>${steps(s, S)}</div>`).join('')}</div>`; }).join('') : EMPTY;
  },
  room(keep) {
    const w = job.walls[wi] || job.walls[wi = 0], S = job.S, p = Cab.place(job, wi), here = p.out.length, c = job.cabs[sel], on = c && (c.wall | 0) === wi, free = !!w.free; if (!free) lastWall = wi;
    $('walls').innerHTML = job.walls.map((x, i) => `<button data-w="${i}" aria-pressed="${i === wi}">${esc(x.n)}</button>`).join('') + '<button data-w="add">Add wall</button>' + (job.walls.filter(x => !x.free).length > 1 && !here ? '<button data-w="del">Remove this wall</button>' : '');
    $('rview').innerHTML = [['front', 'Front'], ['3d', '3D']].map(([k, t]) => `<button data-v="${k}" aria-pressed="${k === roomView}">${t}</button>`).join('');
    const show3 = roomView === '3d' && here; $('wall').hidden = !!show3; $('slotA').hidden = !show3;
    const wide = free ? Math.max(84, p.floor) : w.w, f = Math.max(wide / 27, 3.8), ch = free ? Math.max(46, ...p.out.map(o => o.c.H + 10)) : w.h, lab = (x, y, t, col) => `<text x="${x}" y="${y}" font-size="${f}" text-anchor="middle" font-weight="600" fill="${col}">${t}</text>`;
    const end = Math.max(wide, p.floor, p.upper);
    let h = `<rect x="0" y="0" width="${wide}" height="${ch}" fill="#dfe6f2"/>`, prev = {};
    const lg = w.ledge && w.ledge.h > 0 && w.ledge.d > 0 ? w.ledge : null, tp = R.items.map((c, i) => ({ c, i })).filter(o => o.c.isTop && o.c.wall === wi);
    if (lg) { h += `<rect x="0" y="${ch - lg.h}" width="${w.w}" height="${lg.h}" fill="#aab1bf"/>`; for (let y = 0, r = 0; y < lg.h; y += 8, r++) { h += `<path d="M0 ${ch - y}H${w.w}" stroke="#8089a0" stroke-width=".3"/>`; for (let x = r % 2 * 8 + 8; x < w.w; x += 16) h += `<path d="M${x} ${ch - y}V${ch - Math.min(lg.h, y + 8)}" stroke="#8089a0" stroke-width=".3"/>`; } }
    // Space taken by a corner cabinet that belongs to the wall next door
    ['floor', 'upper'].forEach(k => p.claims[k].forEach((q, e) => { if (!q) return; const y = k === 'upper' ? ch - Math.max(S.upperY, S.upperY + 30 - q.c.H) - q.c.H : ch - q.c.H, x = e ? w.w - q.len : 0; h += `<rect x="${x}" y="${y}" width="${q.len}" height="${q.c.H}" fill="#b9c2d3" stroke="#7f8aa3" stroke-width=".4" stroke-dasharray="2 1.4"/>` + lab(x + q.len / 2, y + q.c.H / 2, 'Corner', '#33405c') + (k === 'floor' ? lab(x + q.len / 2, ch + f * 1.15, fmt(q.len), '#fff') : ''); }));
    p.out.forEach(o => {
      const b = R.builds[o.i], y = ch - o.y - o.c.H, on = o.i === sel;
      const gp = o.c.gap || 0; if (gp > 4 && prev[o.up] !== o.i) h += lab(o.x - gp / 2, o.up ? ch - S.upperY - 12 : ch - 14, fmt(gp), '#56617c');
      prev[o.up] = o.i;
      h += `<g data-i="${o.i}" data-x="${o.x}" transform="translate(${o.x} ${y})">${shapes(elevation(o.c, b, false))}${boardPic(o.c, b)}<rect width="${o.c.W}" height="${o.c.H}" fill="${b.bad ? '#b3261e88' : '#0000'}"${on ? ' stroke="#1b4b9e" stroke-width="1.6"' : ''}/>${on ? `<rect x="1" y="1" width="${o.c.W - 2}" height="${o.c.H - 2}" fill="none" stroke="#ffd84a" stroke-width="1.2"/>` : ''}</g>`;
            h += o.up ? lab(o.x + o.c.W / 2, y - f * .35, fmt(o.c.W), '#33405c') : lab(o.x + o.c.W / 2, ch + f * 1.15, fmt(o.c.W), '#fff');
    });
    tp.forEach(o => { if (!R.builds[o.i].bad) h += `<g pointer-events="none" transform="translate(${o.c.x} ${ch - o.c.on - o.c.H})">${shapes(elevation(o.c, R.builds[o.i], false))}</g>`; });
    $('wall').innerHTML = `<svg viewBox="-1 -1 ${end + 2} ${ch + f * 1.6 + 1}" role="img" aria-label="Front view of ${esc(w.n)}">${h}<path d="M-1 ${ch}H${end + 1}" stroke="#fff" stroke-width=".8"/>${end > wide ? `<path d="M${w.w} 0V${ch}" stroke="#ff8d80" stroke-width="1"/>` : ''}${here ? '' : lab(w.w / 2, ch / 2, 'Tap a cabinet below to place it', '#33405c')}</svg>`;
    if (show3) { $('slotA').append($('view')); const W = Math.max(24, ...p.out.map(o => o.x + o.c.W)), top = Math.max(24, ...p.out.map(o => o.y + o.c.H)); model(null, { W, H: top, D: 24 }, p.out.filter(o => !R.builds[o.i].bad).map(o => ({ b: R.builds[o.i], c: o.c, x: o.x + o.c.W / 2 - W / 2, y: o.y + o.c.H / 2 - top / 2, z: free ? 0 : o.c.D / 2 - 12 + (lg && !o.up && o.c.type !== 'desk' && o.c.H > lg.h ? lg.d : 0) })).concat(tp.filter(o => !R.builds[o.i].bad).map(o => ({ b: R.builds[o.i], c: o.c, x: o.c.x + o.c.W / 2 - W / 2, y: o.c.on + o.c.H / 2 - top / 2, z: o.c.D / 2 - 12 })), lg ? [{ b: { parts: [{ color: '#8e96a6', group: 'case', boxes: [[0, 0, 0, w.w, lg.h, lg.d]] }], units: { drawers: [], swing: {} } }, c: { W: w.w, H: lg.h, D: lg.d }, x: w.w / 2 - W / 2, y: lg.h / 2 - top / 2, z: lg.d / 2 - 12 }] : [])); }
    const left = (n, t) => n > w.w + .01 && !free ? `<div class="warn">${t} run ${fmt(n - w.w)} past the end of the wall.</div>` : '';
    $('fit').innerHTML = left(p.floor, 'Floor cabinets') + left(p.upper, 'Wall cabinets') + p.out.filter((o, i, a) => R.builds[o.i].bad && a.findIndex(q => q.i === o.i) === i).map(o => `<div class="warn">${esc(o.c.name)}: ${esc(R.builds[o.i].warn[0])}</div>`).join('') + (!free && p.out.some(o => o.y + o.c.H > ch) ? '<div class="warn">A cabinet is taller than the wall.</div>' : '') + tp.filter(o => R.builds[o.i].bad).map(o => `<div class="warn">${esc(o.c.name)}: ${esc(R.builds[o.i].warn[0])}</div>`).join('') + (lg && !tp.length && p.out.some(o => o.c.type === 'base' && o.c.H > lg.h) ? `<div class="warn">Cabinets stand ${fmt(lg.d)} off the wall in front of the block. Add a worktop so the top reaches back to the wall.</div>` : '') + (lg && p.out.some(o => o.c.type === 'tall' && o.c.H > lg.h) ? `<div class="warn">Tall cabinets leave a ${fmt(lg.d)} gap to the wall above the block. Close it with a filler, and anchor through blocking.</div>` : '');
    { const row = (up, side) => job.cabs.filter(x => x.corner && (x.wall | 0) === wi && (x.type === 'upper') === up && x.side === side), msg = [], hint = new Set();
      [false, true].forEach(up => { const cl = p.claims[up ? 'upper' : 'floor'], list = p.out.filter(o => o.up === up).sort((a, b) => a.x - b.x), kind = up ? 'wall' : 'floor';
        ['left', 'right'].forEach((side, e) => { const a = row(up, side), q = cl[e], nx = job.walls[wi + (e ? 1 : -1)]?.free ? null : job.walls[wi + (e ? 1 : -1)];
          if (a.length > 1) msg.push(`Two ${kind} corner cabinets are set to the ${side} end of this wall. Move one to the other end or another wall.`);
          if (a.length && q) msg.push(`A ${kind} corner cabinet on ${job.walls[q.from].n} already fills the corner at the ${side} end. Remove one of them.`);
          if (a.length && !nx) hint.add(e ? 'The wall to the right of this one shares the corner. Tap Add wall to lay it out.' : 'This is the first wall, so nothing is drawn around its left corner. Put the corner at a right end to lay out both walls.');
          const o = q && q.c.corner === 'blind' && list[e ? list.length - 1 : 0]; if (o && Math.abs((e ? w.w - o.x - o.c.W : o.x) - q.len) < .01 && Math.abs(o.c.D - q.c.nb) > .01) msg.push(`${o.c.name} is ${fmt(o.c.D)} deep, but ${q.c.name} on ${job.walls[q.from].n} is set for a ${fmt(q.c.nb)} deep neighbor. Make them match.`); }); });
      $('fit').innerHTML += msg.map(t => `<div class="warn">${esc(t)}</div>`).join('') + [...hint].map(t => `<p class="mut">${t}</p>`).join(''); }
    $('left').textContent = here && !free ? `Room left: ${feet(Math.max(0, w.w - p.floor))} on the floor, ${feet(Math.max(0, w.w - p.upper - p.out.reduce((t, o) => t + (!o.up && o.c.H > S.upperY && o.x >= p.upper - .01 ? o.c.W : 0), 0)))} up top.` : '';
    $('samplenote').hidden = !job.sample; $('wallbox').hidden = free; $('roomsay').textContent = free ? 'Tables stand on their own, so they have no wall to fit. Tap one to change it, or add another from the library below.' : 'Set your wall size, then tap cabinets below to place them. Drag one sideways to move it.';
    $('p-edit').textContent = c?.tbl ? 'Adjust this table' : 'Adjust this cabinet'; $('pform').hidden = !!c?.tbl || free;
    $('picked').hidden = !on;
    if (on) { $('pname').textContent = c.tbl ? `${c.name}, ${size3(c)}` : `${c.name}, ${fmt(c.W)} wide`; if (!keep) { $('p-gap').value = c.gap ? val(c.gap) : ''; $('p-wall').innerHTML = opt(job.walls.map((x, i) => [i, esc(x.n), x.free]).filter(x => !x[2] || c.type === 'desk'), c.wall | 0); } $('pwallbox').hidden = $('p-wall').options.length < 2; $('poverbox').hidden = !(c.gap > 0 && c.type === 'base' && w.top?.on); $('p-over').value = String(!!c.over); const a = peers(), n = a.reduce((t, i) => t + job.cabs[i].qty, 0); $('p-left').hidden = $('p-right').hidden = !!c.corner; $('p-fill').hidden = free || !!c.built || !!c.corner; $('p-equal').hidden = free || n < 2 || !!c.built || !!c.corner; $('p-equal').textContent = `Make all ${n} equal`; $('p-share').hidden = free || !!c.built || !!c.corner || new Set(a.map(i => job.cabs[i].W)).size < 2; }
    if (!keep) { $('w-w').value = feet(w.w); $('w-h').value = feet(w.h); $('w-n').value = w.n; $('w-u').value = val(S.upperY); $('w-lh').value = w.ledge?.h ? val(w.ledge.h) : ''; $('w-ld').value = w.ledge?.d ? val(w.ledge.d) : '';
      const t = w.top || {}; $('topform').innerHTML = fsel('t-on', 'Worktop', [['false', 'No worktop'], ['true', 'Add a worktop']], !!t.on) + (t.on ? msel('t-m', 'Top material', 'sheet', t.m) + fsel('t-b', 'How it is built up', TOPB, t.b) + (t.b === 'single' ? '' : msel('t-s', t.b === 'ply' ? 'Layer under it' : 'Strip material', 'sheet', t.s || (t.b === 'ply' ? 'shop34' : 'mel34'))) + fsel('t-e', 'Edging', TOPE, t.e) + (t.e === 'solid' ? msel('t-solid', 'Edging wood', 'solid', t.solid, Cab.resolve({}, S).ids.solid.name) : '') + ftxt('t-oh', 'Past the cabinet front', val(t.oh)) : ''); }
    $('pfit').hidden = ['p-fill', 'p-equal', 'p-share'].every(i => $(i).hidden); $('wallmore').querySelector('span').textContent = `Wall cabinets at ${val(S.upperY)}${w.ledge?.h ? ', block ledge' : ''}`;
    DRAW.library();
  },
  library() {
    // A search looks through everything, whatever category is picked
    const q = libQ.toLowerCase().split(/\s+/).filter(Boolean), hit = l => { const t = [l.name, l.cat, l.note, l.tip, l.tbl ? [Cab.WOODS[l.wood || 'pine'][0], ...Cab.BASES[l.tbl], Cab.SHAPES[l.shape || 'rect'], 'kitchen dining table seats ' + Cab.seatsOf(l)].join(' ') : '', Cab.SETS.includes(l) ? 'whole wall ' + l.items.map(i => i[0]).join(' ') : ''].join(' ').toLowerCase(); return q.every(w => t.includes(w)); };
    const rooms = ['All', 'Whole walls', 'My library', ...Cab.CATS], own = !q.length && cat === 'My library', mineList = Object.values(mine).sort((a, b) => a.name.localeCompare(b.name)); if (!rooms.includes(cat)) cat = 'All';
    // Groups of cards under a heading: [heading, whole walls or builds]
    const walls = Cab.SETS.filter(s => s.cat === cat), names = [...Cab.SHELF.filter(s => s.room === cat).map(s => s.name), ...(walls.length ? ['Whole walls'] : [])]; if (!names.includes(sec)) sec = '';
    const groups = (q.length ? [['', [...mineList.filter(hit), ...Cab.LIB.filter(hit), ...Cab.SETS.filter(hit)]]] : own ? [['', mineList]] : cat === 'Whole walls' ? Cab.CATS.map(r => [r, Cab.SETS.filter(s => s.cat === r)])
      : cat === 'All' ? Cab.SHELF.map(s => [`${s.room}: ${s.name.toLowerCase()}`, s.items.filter(l => l.cat === s.room && l.sec === s.name)]) : [...Cab.SHELF.filter(s => s.room === cat).map(s => [s.name, s.items]), ['Whole walls', walls]].filter(g => !sec || g[0] === sec)).filter(g => g[1].length);
    $('roomsel').innerHTML = rooms.map(k => `<option value="${esc(k)}"${k === cat ? ' selected' : ''}>${k === 'All' ? 'All rooms' : esc(k)}</option>`).join(''); $('secsel').innerHTML = `<option value="">Everything</option>` + names.map(k => `<option${k === sec ? ' selected' : ''}>${esc(k)}</option>`).join(''); $('secsel').disabled = !names.length;
    $('libopts').hidden = own || groups.length > 0 && groups.every(g => g[1].every(l => l.type === 'desk')); $('l-style').value = libStyle; $('l-front').value = libFront; $('l-fit').value = libFit; $('libsum').textContent = `${libStyle === 'ff' ? 'Face frame' : 'Frameless'}, ${libFront}, ${libFit === 'over' ? 'overlay' : 'inset'}`;
    const look = { style: libStyle, front: libFront, fit: libFit }, key = JSON.stringify([libQ, cat, sec, libMax, look, isMm(), job.S, q.length || own ? mine : 0]); if (key === libKey) return; libKey = key;
    const n = groups.reduce((t, g) => t + g[1].length, 0), tip = (l, shared) => [l.note, l.tip === shared ? '' : l.tip].filter(Boolean).map(t => `<small>${esc(t)}</small>`).join('');
    $('libn').textContent = q.length ? `${n} ${n === 1 ? 'match' : 'matches'} for “${libQ.trim()}”` : n ? `${n} to choose from` : '';
    const setCard = s => `<div class="card wide"><button data-s="${Cab.SETS.indexOf(s)}">${setPic(s, look)}<b>${esc(s.name)}</b><small>${s.w.length > 1 ? `Two walls, ${s.w.map(feet).join(' and ')}` : `${feet(s.w[0])} wall`}, ${s.items.length} cabinets</small>${tip(s)}</button></div>`;
    const card = (l, shared) => { const my = !!mine[l.id] && mine[l.id] === l, c = my ? l : { ...l, ...look, back: 'flat', qty: 1 }, b = Cab.build(c, job.S); return `<div class="card"><button data-l="${my ? esc(l.id) : Cab.LIB.indexOf(l)}">${face(c, b)}<b>${esc(l.name)}</b><small>${sizeX(l)}</small>${l.tbl && Cab.seatsOf(l) ? `<small>${/bench/i.test(l.name) ? 'Room for' : 'Seats'} ${Cab.seatsOf(l)}, ${Cab.WOODS[l.wood || 'pine'][0].toLowerCase()} top</small>` : ''}${q.length ? `<small>${my ? 'My library' : `${l.cat}: ${l.sec.toLowerCase()}`}</small>` : ''}${tip(l, shared)}</button>${own ? `<button data-rm="${esc(l.id)}">Remove</button>` : ''}</div>`; };
    let room = libMax; $('lib').innerHTML = groups.map(([h, a]) => { if (room <= 0) return ''; const s = a.slice(0, room); room -= s.length;
      // A tip most of the section shares is said once, under the heading
      const shared = h && a.map(l => l.tip).find((t, i, all) => t && all.filter(x => x === t).length > Math.max(2, a.length / 2)); return (h ? `<h3>${esc(h)}<small>${a.length}</small></h3>${shared ? `<p class="mut">${esc(shared)}</p>` : ''}` : '') + s.map(l => Cab.SETS.includes(l) ? setCard(l) : card(l, shared)).join(''); }).join('') || `<p class="mut">${q.length ? 'Nothing matches that. Try one word, like drawers, bench or closet.' : 'Nothing saved yet. Open a cabinet and tap Save to my library.'}</p>`;
    $('libmore').hidden = n <= libMax; $('libmore').textContent = `Show more (${n - libMax} left)`;
  },
  build() {
    const at = bsel !== null && R.items[bsel]?.isTop ? bsel : sel, c = R.items[at], b = c && R.builds[at];
    $('bpick').innerHTML = R.items.map((x, i) => `<button data-i="${i}" aria-pressed="${i === at}">${x.isTop ? '' : i + 1 + '. '}${esc(x.name)}</button>`).join('');
    if (!c || b.bad) { $('build').innerHTML = c ? b.warn.map(w => `<div class="warn">${esc(w)}</div>`).join('') : EMPTY; return; }
    const d = sheet(at), tb = (h, rows, cls) => `<table class="${cls || 'plain'}"><thead><tr>${h.map(x => `<th>${x}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((x, n) => `<td${n ? '' : ' class="size" style="white-space:normal"'}>${x}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
    const pt = g => d.parts(g).map(r => partRow(r, r.each)).join('');
    const H = t => `<div class="mat"><h3>${t}</h3></div>`;
    $('build').innerHTML = `<div class="two"><div class="draw">${c.tbl ? face(c, b) : ''}${svg(elevation(c, b, true))}</div><div><h3>${esc(c.name)}</h3><p>${size3(c)}, ${c.isTop ? 'worktop' : c.type === 'desk' ? 'top and base' : c.style === 'ff' ? 'face frame' : 'frameless'}${c.fit === 'inset' && c.type !== 'desk' ? ', inset fronts' : ''}.${c.built ? ` Already built, with a ${fmt(c.open.w)} × ${fmt(c.open.h)} opening ${fmt(c.open.d)} deep.` : ''}${c.qty > 1 ? ` Make ${c.qty}. Quantities below are for one.` : ''}</p>${c.tip ? `<p><b>Remember:</b> ${esc(c.tip)}</p>` : ''}${b.warn.map(w => `<div class="warn">${esc(w)}</div>`).join('')}${d.facts?.length ? `<ul>${d.facts.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}${d.hard.length ? `<h3 class="jh">Hardware for one</h3><ul>${d.hard.map(h => `<li>${h}</li>`).join('')}</ul>` : ''}</div>${c.corner ? `<div class="draw"><h3>Top view</h3>${svg(planPic(c, b))}</div>` : ''}${c.tbl ? `<div class="draw"><h3>End view</h3>${svg(tablePic(c, b, 'e'))}</div><div class="draw"><h3>Top view, base dashed</h3>${svg(tablePic(c, b, 't'))}</div>` : d.desk && c.leg !== 'none' ? `<div class="draw">${svg(legPic(b, true))}</div>` : ''}${d.legs?.length ? `<div><h3>${c.tbl ? 'Finished sizes of the thick pieces' : 'Finished leg sizes'}</h3><ul>${d.legs.map(x => `<li>${x}</li>`).join('')}</ul></div>` : ''}</div>`
      + d.pre.map(([t, g]) => d.parts(g).length ? H(t) + pt(g) : '').join('')
      + (b.units.seam ? H('Back seams') + `<div class="two"><div class="draw">${svg(backPic(c, b))}</div><ul>${seamText(b).map(x => `<li>${x}</li>`).join('')}</ul></div>` : '')
      + d.drawers.map(u => H(u.title) + `<div class="two"><div class="draw">${svg(drawerPic(u, d.S))}</div><div>${tb(['Part', 'Qty', `Length × width, ${isMm() ? 'mm' : 'in'}`], u.cuts)}<ul>${u.facts.map(x => `<li>${x}</li>`).join('')}</ul></div></div>`).join('')
      + (d.parts('front').length ? H('Doors and fronts') + pt('front') + `<ul>${d.doors.map(x => `<li>${x}</li>`).join('')}</ul>` : '')
      + (d.dado.length ? H('Dadoes and grooves') + `<div class="two">${sidePics(c, b, d.S).map(p => `<div class="draw"><h3>${p.title}</h3>${svg(p)}</div>`).join('')}</div><p class="mut">Numbers on the right are from the bottom end up to the lower edge of each dado. Make the second side a mirror image.</p>` + tb(['Part', 'Cut', 'Position'], d.dado, 'stack') : '') + (d.dom.length ? H('Domino joints') + tb(['Joint', 'Domino', 'Mortise centers from one edge'], d.dom, 'stack') : '')
      + H('Build order') + `<ol class="steps">${d.steps.map(x => `<li>${x}</li>`).join('')}</ol>`;
  },
  cost() {
    const line = (a, b, c) => `<tr><td>${a}</td><td class="r">${b}</td><td class="r">${usd(c)}</td></tr>`;
    $('cost').innerHTML = R.n ? `<div id="total"><b>${usd(R.total)}</b>${R.n} ${(t => R.n === 1 ? t : t + 's')(job.cabs.every(c => c.tbl) ? 'table' : job.cabs.some(c => c.tbl) ? 'piece' : 'cabinet')}, before tax and finish</div>${warnHtml()}<table><thead><tr><th>Item</th><th class="r">Amount</th><th class="r">Cost</th></tr></thead><tbody>${R.mats.map(m => line(esc(m.name) + (m.pack?.big.length ? `<small>Some parts are bigger than one ${m.sheet ? 'sheet' : 'board'}, so they are counted as pieces you join.</small>` : ''), m.pack ? `${m.n} × ${usd(m.price)}` : `${m.bf.toFixed(1)} bf × ${usd(m.price)}`, m.cost)).join('')}${R.hard.map(h => line(h.name, `${h.n} × ${usd(h.p)}`, h.cost)).join('')}${line('Labor', `${+R.hours.toFixed(2)} h × ${usd(job.S.rate)}`, R.labor)}${line('Markup', job.S.markup + '%', R.mark)}</tbody></table>${priceNote()}` : EMPTY;
  },
  shop() {
    const L = Cab.shopping(job, R); $('shopcopy').hidden = !L.items.length; if (!L.items.length) return $('shop').innerHTML = EMPTY;
    $('shop').innerHTML = `<div id="shoptotal">${shopTotal(L)}</div>${warnHtml()}` + L.stores.map(g => `<div class="mat"><h3>${esc(g.name)}</h3><span>${usd(g.cost)}</span></div><table><tbody>${g.items.map(x => `<tr class="${x.got ? 'done' : ''}"><td class="ck"><input type="checkbox" data-g="${esc(x.key)}" data-n="${x.covers}" aria-label="Have ${esc(x.name)}"${x.got ? ' checked' : ''}></td><td><b>${esc(x.name)}</b><small>${esc(x.uses)}</small>${x.what ? `<small>${esc(x.what)}</small>` : ''}${x.own ? '<small>Uses your own price</small>' : ''}${x.note ? `<small class="nt">${esc(x.note)}</small>` : ''}${x.had && !x.got ? '<small class="nt">The job grew since you ticked this. Check the amount.</small>' : ''}</td><td>${esc(x.buy)}<small>${usd(x.cost)}</small></td></tr>`).join('')}</tbody></table>`).join('')
      + `<p class="mut" style="margin-top:20px">Not on this list: glue, screws, sandpaper, finish, sales tax and shipping. This total can be higher than the materials in your estimate, because you pay for whole packs and boards. Prices were looked up ${PDATE}.</p>`;
  },
  settings(keep) { if (!keep) settings(); }
};
// ---------- drawings: lists of shapes that go to the screen or the PDF ----------
// {b:[x,y,w,h,color]} box, {t:[x,y,text,size,turned]} centered text, {l:[x1,y1,x2,y2]} line
const svg = d => `<svg viewBox="${d.box.join(' ')}" role="img" aria-label="${esc(d.alt)}">${shapes(d)}</svg>`;
// The hook board shows on the wall, just under its cabinet
const boardPic = (c, b) => !b.units.board ? '' : `<rect y="${c.H}" width="${c.W}" height="${b.units.board.h}" fill="${Cab.resolve(c, job.S).ids.solid.c}" stroke="#5b4220" stroke-width=".4"/>` + b.units.board.at.map(x => `<rect x="${x - .5}" y="${c.H + 1.5}" width="1" height="3.5" fill="#33230b"/>`).join('');
function shapes(d) {
  return d.s.map(o => o.p ? `<path d="M${o.p.map(q => +q[0].toFixed(2) + ' ' + +q[1].toFixed(2)).join('L')}Z" ${o.dash ? `fill="#ffffff8c" stroke="#0b3f7a" stroke-width="${d.lw * 1.4}" stroke-dasharray="${d.lw * 5}"` : `fill="${o.c}" stroke="#3b2a14" stroke-opacity=".6" stroke-width="${d.lw * .8}"`} stroke-linejoin="round"/>` : o.d ? `<rect x="${o.d[0]}" y="${o.d[1]}" width="${o.d[2]}" height="${o.d[3]}" fill="#1f7fd633" stroke="#0b5cad" stroke-width="${d.lw * 2}" stroke-dasharray="${d.lw * 6}"/>` : o.b ? `<rect x="${o.b[0]}" y="${o.b[1]}" width="${o.b[2]}" height="${o.b[3]}" fill="${o.b[4]}" stroke="#5b4220" stroke-width="${d.lw}"/>` : o.l ? `<path d="M${o.l[0]} ${o.l[1]}L${o.l[2]} ${o.l[3]}" stroke="currentColor" stroke-width="${d.lw}"/>` : `<text x="${o.t[0]}" y="${o.t[1]}" font-size="${o.t[3]}" text-anchor="middle" font-weight="600" fill="${o.t[5] || 'currentColor'}"${o.t[4] ? ` transform="rotate(-90 ${o.t[0]} ${o.t[1]})"` : ''}>${esc(o.t[2])}</text>`).join('');
}
const shade = h => '#' + [1, 3, 5].map(i => Math.round(parseInt(h.slice(i, i + 2), 16) * .64).toString(16).padStart(2, '0')).join('');
function elevation(c, b, dims) {
  const { W, H } = c, m = Math.max(W, H), f = m * .05, s = [], all = [];
  b.parts.forEach(p => { if (/^Back|Nailer|cleat|^U-drawer|^Pull-out (end|shelf|bottom)|^Drawer (side|bottom|front\/back)/.test(p.name)) return; p.boxes.forEach(q => (q.multi || [q]).forEach(x => all.push([x[2] + x[5], x, p.color]))); });
  (b.units.rods || []).forEach(u => all.push([u.z, [u.x, u.y - .65, 0, u.len, 1.3], '#c9ced8']));
  if (!b.bad && c.type !== 'desk') { const y0 = c.type === 'upper' ? 0 : Cab.resolve(c, job.S).toeH; s.push({ b: [0, 0, W, H - y0, shade(Cab.resolve(c, job.S).ids.case.c)] }); }
  all.sort((p, q) => p[0] - q[0]).forEach(([, x, mat]) => s.push(c.tbl ? { p: Cab.flat(x, 'f').map(([u, v]) => [u, H - v]), c: vary(mat, x.v) } : { b: [x[0], H - x[1] - x[4], x[3], x[4], mat] }));
  b.units.drawers.forEach(u => { const cx = u.cx; s.push({ b: [cx - 2, H - u.fy - u.fh / 2 - .3, 4, .6, '#33230b'] }); });
  (b.units.pulls || []).forEach(u => s.push({ b: [u.cx - .3, H - u.fy - u.fh + 3, .6, 4, '#33230b'] }));
  Object.values(b.units.swing).forEach(w => { const x = w.x - w.dir * (w.w - 1.4); s.push({ b: [x - .3, H - (c.type === 'upper' || w.fy > 40 ? w.fy + 6 : w.fy + w.h - 2), .6, 4 > w.h / 2 ? w.h / 3 : 4, '#33230b'] }); });
  if (dims) {
    (b.plumb || []).forEach(o => { const y0 = Math.max(0, o.y0); s.push({ d: [o.x0, H - o.y1, o.x1 - o.x0, o.y1 - y0] }); });
    s.push({ l: [0, H + f * .8, W, H + f * .8] }, { t: [W / 2, H + f * 2.1, fmt(W), f] }, ...(H < f * 3 ? [] : [{ l: [-f * .8, 0, -f * .8, H] }, { t: [-f * 1.3, H / 2, fmt(c.H), f, 1] }]));
    const t = (cx, cy, str, w, h) => str.length * f * .4 < w && h > f * 1.1 && s.push({ t: [cx, cy + f * .27, str, f * .8, 0, '#33230b'] });
    (b.units.pulls || []).forEach(u => t(u.cx, H - u.fy - u.fh / 2, `${fmt(u.fw)} × ${fmt(u.fh)}`, u.fw, u.fh)); b.units.drawers.forEach((u, i) => t(u.cx, H - u.fy - u.fh / 2 + Math.min(f * 1.1, u.fh * .3), `${fmt(u.fw)} × ${fmt(u.fh)}`, u.fw, u.fh)); b.units.doors.forEach(u => u.cx.forEach(x => t(x, H - u.fy - u.h / 2, `${fmt(u.w)} × ${fmt(u.h)}`, u.w - 4, u.h)));
  }
  const pad = dims ? f * 2.6 : m * .04, sq = m + pad * 2;
  return { s, lw: m * .004, alt: 'Front view of ' + c.name, box: dims ? [-pad, -f * .4, W + pad + f * .4, H + pad + f * .4] : [W / 2 - sq / 2, H - m - pad, sq, sq] };
}
// A table from the end ('e') or from above ('t'). From above, the base shows as a dashed outline.
function tablePic(c, b, view) {
  const top = view === 't', w = top ? c.W : b.spec.D, h = top ? b.spec.D : c.H, f = Math.max(w, h) * .05, s = [], all = b.parts.flatMap(p => p.boxes.flatMap(q => (q.multi || [q]).map(x => [top ? x[1] + x[4] : x[0] + x[3], x, p]))).sort((m, n) => m[0] - n[0]);
  all.forEach(([, x, p]) => { if (top && p.group !== 'top') return; s.push({ p: Cab.flat(x, view).map(([u, v]) => [u, top ? v : h - v]), c: vary(p.color, x.v) }); });
  if (top) all.forEach(([, x, p]) => { if (/^(Leg|Post|Foot|Short foot|X leg|End board|Hairpin leg)$/.test(p.name)) s.push({ p: Cab.flat(x, view), dash: true }); });
  s.push({ l: [0, h + f * .8, w, h + f * .8] }, { t: [w / 2, h + f * 2.1, fmt(w), f] }, { l: [-f * .8, 0, -f * .8, h] }, { t: [-f * 1.3, h / 2, fmt(h), f, 1] });
  return { s, lw: Math.max(w, h) * .004, alt: (top ? 'Top view of ' : 'End view of ') + c.name, box: [-f * 2.6, -f * .4, w + f * 3, h + f * 3] };
}
// A whole wall from the library, drawn from the front. Two walls sit side by side.
function setPic(set, look) {
  const cabs = Cab.arrange(Cab.expand(set, look, 0)), j = { S: job.S, cabs, walls: set.w.map(w => ({ w, h: 96 })) }; let x = 0, h = '';
  set.w.forEach((w, i) => { const p = Cab.place(j, i), top = Math.max(...p.out.map(o => o.y + o.c.H));
    ['floor', 'upper'].forEach(k => p.claims[k].forEach((q, e) => { if (q) h += `<rect x="${x + (e ? w - q.len : 0)}" y="${90 - q.c.H - (k === 'upper' ? Math.max(job.S.upperY, job.S.upperY + 30 - q.c.H) : 0)}" width="${q.len}" height="${q.c.H}" fill="#b9c2d3"/>`; }));
    p.out.forEach(o => { const b = Cab.build(o.c, job.S); h += `<g transform="translate(${x + o.x} ${90 - o.y - o.c.H})">${shapes(elevation(o.c, b, false))}${boardPic(o.c, b)}</g>`; });
    h += `<path d="M${x} 90H${x + w}" stroke="currentColor" stroke-width=".8"/>`; x += w + 14; });
  return `<svg viewBox="-2 0 ${x - 10} 92" role="img" aria-label="Front view of ${esc(set.name)}">${h}</svg>`;
}
// Where the seams go in a back that is too big for one sheet, and how to avoid them when it is close
const seamText = b => { const m = b.units && b.units.seam; if (!m) return []; const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
  return [`The back is too big for one sheet, so it is cut as ${m.n} pieces.` + (m.at.length ? ` ${m.at.length > 1 ? 'Seams' : 'The seam'} ${m.at.length > 1 ? 'are' : 'is'} ${list(m.at.map(s => fmt(s.x)))} from the cabinet’s left side, seen from the front${m.at.every(s => s.solid) ? `, on the middle of ${m.at.length > 1 ? 'the dividers' : 'a divider'}` : ''}.` : '') + (m.rows.length ? ` Level ${m.rows.length > 1 ? 'seams are' : 'seam is'} ${list(m.rows.map(v => fmt(v)))} up from the cabinet’s bottom edge.` : ''),
    m.loose && `Where a seam has no divider behind it, glue a strip of scrap about ${fmt(3)} wide over it inside the cabinet.`,
    m.trim && `Make the cabinet ${isMm() ? Math.ceil(m.trim * 25.4) : fmt(m.trim)} narrower and the back fits in one piece.${m.groove ? ' Or keep the width and change Back to “Slid into a groove”.' : ''}`].filter(Boolean); };
function backPic(c, b) {
  const { W, H } = c, f = Math.max(W, H) * .045, s = [], P = b.parts.filter(p => /^Back, /.test(p.name)), y0 = Math.min(...P.map(p => p.boxes[0][1]));
  P.forEach(p => { const [x, y, , w, h] = p.boxes[0]; s.push({ b: [x, H - y - h, w, h, p.color] }, { t: [x + w / 2, H - y - h / 2, fmt(p.W), Math.min(f, w / 5), 0, '#33230b'] }, { t: [x + w / 2, H - y - h / 2 + f * 1.3, '× ' + fmt(p.L), Math.min(f, w / 5), 0, '#33230b'] }); });
  b.units.seam.at.forEach((m, i) => { const y = H - y0 + f * (1 + i * 1.7); s.push({ l: [0, y, m.x, y] }, { t: [m.x / 2, y + f * 1.05, fmt(m.x), f * .9] }); });
  return { s, lw: Math.max(W, H) * .004, alt: 'Back pieces of ' + c.name, box: [-f, -f * .4, W + f * 2, H - y0 + f * (1.6 + b.units.seam.at.length * 1.7)] };
}
// A corner cabinet from above, with the corner at the top and the fronts below
function planPic(c, b) {
  const ell = c.corner === 'ell', { W, D } = c, L = ell ? c.W2 : D + c.fill + 12, left = c.side === 'left', f = Math.max(W, L) * .045, s = [], dk = '#33230b';
  b.parts.filter(p => /^(Bottom|Side|Back|Blind|Frame (corner )?stile|Door|False)/.test(p.name)).forEach(p => p.boxes.forEach(q => (q.multi || [q]).forEach(x => s.push({ b: [x[0], x[2], x[3], x[5], p.color] }))));
  s.push({ t: [W / 2, -f * .6, fmt(W), f] });
  if (ell) s.push({ t: [left ? -f * .6 : W + f * 1.3, L / 2, fmt(L), f, 1] }, { t: [left ? W - (W - D) / 2 : (W - D) / 2, D / 2, fmt(D), f, 0, dk] }, { t: [left ? D / 2 : W - D / 2, D + (L - D) / 2, fmt(D), f, 0, dk] });
  else { const x = left ? 0 : W - c.nb; s.push({ d: [x, D + c.fill, c.nb, 12] }, { t: [x + c.nb / 2, D + c.fill + 6, 'Next cabinet', Math.min(f, c.nb / 7)] }, { t: [x + c.nb / 2, D + c.fill / 2 + f * .35, fmt(c.fill) + ' filler', Math.min(f, c.fill * .7)] }, { t: [left ? -f * .6 : W + f * 1.3, D / 2, fmt(D), f, 1] }); }
  return { s, lw: .12, alt: 'Top view of ' + c.name, box: [-f * 2, -f * 1.9, W + f * 4, L + f * 2.8] };
}
// Inside face of a side panel with its dadoes, back groove and toe notch
function sidePics(c, b, S) {
  const p = b.parts.find(q => q.name === 'Side' || q.name === 'Unit side'), all = b.dado.filter(d => /side/i.test(d.part)); if (!p || !all.length) return [];
  const H = p.L, D = p.W, f = H * .045, desk = c.type === 'desk', one = side => all.filter(d => /^Both/.test(d.part) || d.part.startsWith(side));
  const pic = (title, set) => {
    const s = [{ b: [0, 0, D, H, p.color] }], dk = shade(p.color);
    if (b.grv) s.push({ b: [b.grv.in, 0, b.grv.w, H, dk] });
    set.forEach(d => d.at.forEach(v => { s.push({ b: [0, H - v - S.T, D, S.T, dk] }, { t: [D + f * 2.4, H - v + f * .1, v < .01 ? 'bottom edge' : fmt(v), v < .01 ? f * .7 : f] }, { l: [D, H - v, D + f * .6, H - v] }); }));
    if (!desk && c.type !== 'upper') { const n = Math.max(0, S.toeD - (c.style === 'ff' ? S.Tframe : 0)); if (n) s.push({ b: [D - n, H - S.toeH, n, S.toeH, '#ffffff'] }); }
    s.push({ t: [D / 2, H + f * 1.4, fmt(D) + ' deep', f] }, { t: [-f * .7, H / 2, fmt(H) + ' long', f, 1] }, { t: [Math.min(f * 1.2, D * .24), -f * .5, 'Back', Math.min(f * .8, D / 6)] }, { t: [Math.max(D - f * 1.3, D * .74), -f * .5, 'Front', Math.min(f * .8, D / 6)] });
    return { title, s, lw: .12, alt: title, box: [-f * 2, -f * 1.6, D + f * 6.8, H + f * 3.6] };
  };
  const L = one('Left'), R = one('Right'), same = JSON.stringify(L.map(d => d.at)) === JSON.stringify(R.map(d => d.at));
  return same ? [pic('Both sides, inside face', L)] : [pic('Left side', L), pic('Right side, drawn mirrored', R)];
}
// Pull-out from the side
function pullPic(u, S) {
  const f = Math.max(1.4, u.ph * .05), H = u.ph, L = u.len, T = u.T, cc = S.ids.case.c, oc = S.ids.box.c, s = [{ b: [0, 0, T, H, cc] }, { b: [L - T, 0, T, H, cc] }];
  u.ys.forEach((v, i) => { const h = i ? 2.5 : 4; s.push({ b: [T, H - v - T, u.il, T, cc] }, { b: [T, H - v - T - h, u.il, h, oc] }); if (v) s.push({ t: [L + f * 2.4, H - v + f * .1, fmt(v), f] }, { l: [L, H - v, L + f * .6, H - v] }); });
  s.push({ t: [L / 2, H + f * 1.4, fmt(L) + ' long', f] }, { t: [-f * .7, H / 2, fmt(H) + ' high', f, 1] }, { t: [f * 1.1, -f * .5, 'Back', f * .8] }, { t: [L - f * 1.2, -f * .5, 'Front', f * .8] });
  return { s, lw: .12, alt: 'Pull-out from the side', box: [-f * 2.2, -f * 1.6, L + f * 7, H + f * 3.8] };
}
function drawerPic(u, S) {
  if (u.pull) return pullPic(u, S);
  const T = S.Td, f = Math.max(1.5, (u.bw + u.bh + 9) * .045), s = [], x2 = u.bw + f * 5, L = u.len;
  s.push({ b: [T, T, u.iw, L - 2 * T, S.ids.back.c] }, { b: [0, 0, T, L, S.ids.box.c] }, { b: [u.bw - T, 0, T, L, S.ids.box.c] }, { b: [T, 0, u.iw, T, S.ids.box.c] }, { b: [T, L - T, u.iw, T, S.ids.box.c] });
  if (u.notch) { const n = u.notch, x = n.left, bc = S.ids.back.c, oc = S.ids.box.c, dk = '#33230b'; s.length = 0;
    s.push({ b: [T, T, n.wl, n.d, bc] }, { b: [x + n.w + T, T, n.wr, n.d, bc] }, { b: [T, n.d + T, u.iw, L - n.d - 2 * T, bc] }, { b: [0, 0, T, L, oc] }, { b: [u.bw - T, 0, T, L, oc] }, { b: [T, L - T, u.iw, T, oc] },
      { b: [T, 0, n.wl, T, oc] }, { b: [x + n.w + T, 0, n.wr, T, oc] }, { b: [x - T, 0, T, n.d, oc] }, { b: [x + n.w, 0, T, n.d, oc] }, { b: [x - T, n.d, n.w + 2 * T, T, oc] });
    const g = Math.min(f, n.w / 4.6); s.push({ t: [x + n.w / 2, n.d / 2, fmt(n.w), g] }, { t: [x + n.w / 2, n.d / 2 + g * 1.2, '× ' + fmt(n.d), g] }, { t: [x + n.w / 2, -f * .5, 'Back, open for pipes', f * .85] }, { t: [T + n.wl / 2, n.d / 2, fmt(n.wl), Math.min(f, n.wl / 3), 0, dk] }, { t: [x + n.w + T + n.wr / 2, n.d / 2, fmt(n.wr), Math.min(f, n.wr / 3), 0, dk] }, { t: [u.bw / 2, L - T - n.pocket / 2 + f * .3, fmt(n.pocket) + ' deep at the front', Math.min(f, n.pocket * .7, u.iw / 11), 0, dk] });
  } else s.push({ t: [u.bw / 2, L / 2, 'Top view', f, 0, '#33230b'] });
  s.push( { t: [u.bw / 2, L + f * 1.4, fmt(u.bw) + ' wide', f] }, { t: [-f * .6, L / 2, fmt(L) + ' long', f, 1] });
  s.push({ b: [x2, 0, u.bh, L, S.ids.box.c] }, { b: [x2 + u.bh - .5 - S.B, 0, S.B, L, shade(S.ids.box.c)] }, { t: [x2 + u.bh / 2, L + f * 1.4, fmt(u.bh) + ' high', f] }, { t: [x2 - f * .6, L / 2, 'Side, groove dark', Math.min(f * .85, L / 9), 1] });
  return { s, lw: .1, alt: 'Drawer box, top view and side', box: [-f * 2.2, -f * (u.notch ? 1.6 : .4), x2 + u.bh + f * 4, L + f * (u.notch ? 3.8 : 2.6)] };
}
const melTip = m => /melamine/i.test(m.name) && 'Melamine chips, so use a sharp blade and score or tape the cut line. Glue does not grip its face: rely on dadoes, Dominos and screws there.';
// One leg from the side, for the leg library and the build sheet
function legPic(b, dims) {
  const L = b.parts.filter(p => p.group === 'leg'), x0 = Math.min(...L.flatMap(p => p.boxes.map(q => q[0]))), bs = L.flatMap(p => p.boxes.filter(q => Math.abs(q[0] - x0) < .1).map(q => [q, p.color])), z0 = Math.min(...bs.map(q => q[0][2])), z1 = Math.max(...bs.map(q => q[0][2] + q[0][5])), H = Math.max(...bs.map(q => q[0][1] + q[0][4])), D = z1 - z0, f = H * .07;
  const s = bs.map(([q, c]) => ({ b: [z1 - q[2] - q[5], H - q[1] - q[4], q[5], q[4], c] })), l = b.legs[0];
  if (dims) { s.push({ t: [D / 2, H + f * 1.5, fmt(D) + ' deep', f] }, { t: [-f * .7, H / 2, fmt(H) + ' high', f, 1] }); if (l) s.push({ t: [D / 2, H / 2, `${fmt(l.t)} × ${fmt(l.w)} finished`, Math.min(f * .8, D / 19)] }); }
  return { s, lw: .15, alt: 'Leg from the side', box: dims ? [-f * 2, -.5, D + f * 2.5, H + f * 2.2] : [-1, -1, D + 2, H + 2] };
}
function deskSheet(i) {
  const c = R.items[i], b = R.builds[i], S = Cab.resolve(c, job.S), rows = R.rows.filter(r => r.ci === i).map(r => ({ ...r, each: r.qty / c.qty })), j = joinery(i), hw = b.hw, none = c.leg === 'none', solid = c.edge !== 'band', mel = /melamine/i.test(b.top.m.name);
  const hard = [hw.dom && `${hw.dom} Dominos`, hw.clip && `${hw.clip} clips or brackets to hold the top down`, hw.band && `${Math.ceil(hw.band * 1.1)} feet of edge banding`].filter(Boolean);
  const steps = ['Cut the parts and label them with their codes.', melTip(b.top.m) || melTip(S.ids.case),
    b.legs.length && `Glue the 2x boards in pairs, faces together. Once dry, joint or plane them square to ${fmt(b.legs[0].t)} × ${fmt(b.legs[0].w)}, then cut to finished length.`,
    b.legs.length && 'Mortise the leg joints for Dominos, dry fit, check for square, then glue up each leg frame.',
    c.leg === 'panel' && (solid ? 'Glue the solid edging to the front of the leg panels and flush trim it.' : 'Band the front edges of the leg panels.'),
    c.tower && `Cut the shelf dadoes in a mirrored pair of unit sides. Assemble the unit${solid ? ' and glue on its front edging' : ', band the front edges'}${c.towerBack ? ', then glue, pin and flush trim the back' : ''}.`,
    b.seams && 'Join the top pieces with Dominos along the seam.',
    c.topB === 'ply' && 'Screw the plywood layer to the underside of the top, with its seams away from the top’s seams.', c.topB === 'strips' && `Screw the strips to the underside of the top, flush with the edges.${b.seams ? ' Put one across each seam.' : ''}`,
    solid ? `Glue the solid edging to the raw edges of the top${mel ? ', where the core is bare' : ''}, and trim it flush. Tape the ${mel ? 'melamine' : 'face'} first so the bit does not mark it.` : 'Iron the banding onto the exposed edges and trim it flush.',
    none && c.ledge && 'Screw the wall cleat to the studs above the block, level with the cabinet tops.', none && 'Set the top on the cabinets and screw up through the stretchers.',
    !none && 'Join the legs' + (c.tower ? ' and shelf unit' : '') + ' with the support rails, then fasten the top down from below.'].filter(Boolean);
  return { S, desk: true, pre: [['Top', 'top'], ['Legs', 'leg'], ['Shelf unit', 'tower'], ['Support rails', 'rail']], parts: g => rows.filter(r => r.group === g), drawers: [], hard, doors: [], legs: b.legs.map(l => `${l.name}: ${l.qty}, finished ${fmt(l.t)} × ${fmt(l.w)} × ${fmt(l.L)}`), steps, dado: j.dado, dom: j.dom };
}
function tableSheet(i) {
  const c = R.items[i], b = R.builds[i], s = b.spec, S = Cab.resolve(c, job.S), rows = R.rows.filter(r => r.ci === i).map(r => ({ ...r, each: r.qty / c.qty })), j = joinery(i), hw = b.hw, has = n => rows.some(r => r.name === n), n = (v, a, z) => v && `${v} ${v === 1 ? a : z || a + 's'}`;
  const hard = [n(hw.dom, 'Domino'), n(hw.clip, 'tabletop clip'), hw.leaf && `${hw.leaf * 2} drop leaf hinges, in ${hw.leaf} pairs`, hw.sup && `${hw.sup * 2} spring supports for the leaves, in ${hw.sup} pairs`, hw.hair && `One set of four ${fmt(28)} hairpin legs, with screws`].filter(Boolean);
  const { W, D, tbl } = s, a = W / 2, r = D / 2, c0 = Math.sqrt(Math.max(0, a * a - r * r)), curvy = s.shape !== 'rect', size = `${fmt(W - (s.bread ? 2 * (s.pine ? 5 : 4.5) : 0) + (s.bread ? 2 : 0))} × ${fmt(D - 2 * s.leaf)}`;
  const steps = ['Let the wood sit in your shop for a week or two, then cut the parts and label them with their codes.',
    `Glue up the top${s.leaf ? ' and both leaves' : ''} from the boards. Clamp from above and below so it stays flat. Once it is dry, plane or sand it flat, then trim ${s.leaf ? 'the center' : 'it'} to ${size}${s.bread ? ', which includes the two tongues' : ''}.`,
    s.bread && `Cut a ${fmt(1)} long tongue across both ends of the top and a matching groove in the breadboard ends. Glue only the middle few inches, and pin the outer ends with pegs through slotted holes in the tongue.`,
    { round: `Cut the circle with a router on a trammel, set to a ${fmt(a)} radius.`, oval: `Draw the oval with a string: put two nails ${fmt(2 * c0)} apart along the center line, and use a loop ${fmt(2 * a + 2 * c0)} around. Cut outside the line and sand to it.`, race: `Draw each end with a ${fmt(Math.min(W, D) / 2)} radius, cut outside the line and sand to it.`, soft: `Round the corners to a ${fmt(s.cr)} radius.` }[s.shape],
    s.edge === 'bevel' && `Bevel the underside, ${fmt(Math.min(1, s.t * .8))} in from the edge, leaving about ${fmt(Math.round(s.t * .4 * 16) / 16)} of flat edge. A track saw or a bevel router bit works.`, s.edge === 'eased' && 'Round over the edges a little so they feel soft.',
    b.legs.length && 'Glue up the thick pieces from the boards, faces together. Once they are dry, mill them square and cut them to finished size.',
    tbl === 'turned' && 'Cut the Domino mortises while the legs are still square, then turn them. Leave the square block at the top alone.', tbl === 'taper' && 'Cut the Domino mortises first, then taper the two inside faces with a jig on the table saw.', tbl === 'square' && 'Cut the Domino mortises in the legs and the ends of the rails.',
    tbl === 'splay' && 'Taper the legs and cut both ends at the angle. Make a test joint from scrap to check that angle before you cut the aprons.',
    ...(tbl === 'trestle' ? ['Shape the feet and top bars, then join a post frame for each end.', s.posts > 1 ? 'Dry fit the long rail between the two ends and check that they stand straight.' : 'Cut the tenons on the long rail and fit them through the posts. Mark each wedge slot so it sits slightly inside the post face. That way the wedge pulls the joint tight.'] : []),
    ...(tbl === 'xbase' ? ['Lay two legs over each other at full size, mark where they cross, and cut half laps so each X sits flush.', 'Join each X to its top bar, then join the two ends with the long rail.'] : []),
    ...(tbl === 'pedestal' || tbl === 'double' ? ['Cut the half laps in the feet and arms first, while the pieces are square. Then shape them.', `Join ${tbl === 'double' ? 'each post' : 'the post'} to its feet and arms. Add lag screws from below, because this joint carries all the load.`] : []),
    tbl === 'slab' && 'Glue up the two ends with the grain running up and down, then join them with the long rails.', tbl === 'hairpin' && 'Screw the battens under the top through slotted holes. Mark and drill pilot holes, then screw the steel legs straight into the top.',
    ['turned', 'square', 'taper', 'splay'].includes(tbl) && 'Glue the two end frames first. Then join them with the long aprons, and measure corner to corner to check it is square.', has('Shelf slat') && 'Screw the slats down to the low rails. Use a spacer to keep the gaps even.',
    s.leaf > 0 && 'Lay the top and leaves face down with a thin card between them, and screw on the hinges. Fit the spring supports to the aprons.',
    'Finish both faces of the top with the same number of coats, so it stays flat. Use a finish made for tabletops.', tbl !== 'hairpin' && 'Fasten the top with clips in slots. Do not glue it to the base, because a solid top grows and shrinks with the seasons.'].filter(Boolean);
  return { S, facts: b.facts, pre: [['Top', 'top'], ['Legs and base', 'leg'], ['Aprons and rails', 'rail'], ['Shelf', 'shelf']], parts: g => rows.filter(r => r.group === g), drawers: [], hard, doors: [], legs: b.legs.map(l => `${l.name}: ${l.qty}, finished ${fmt(l.t)} × ${fmt(l.w)} × ${fmt(l.L)}`), steps, dado: [], dom: j.dom };
}
// Everything the build sheet needs for one cabinet
function sheet(i) {
  if (R.items[i].tbl) return tableSheet(i); if (R.items[i].type === 'desk') return deskSheet(i);
  const c = R.items[i], b = R.builds[i], S = Cab.resolve(c, job.S), rows = R.rows.filter(r => r.ci === i).map(r => ({ ...r, each: r.qty / c.qty })), j = joinery(i), ff = c.style === 'ff';
  const inset = c.fit === 'inset', ell = c.corner === 'ell', gap = fmt(S.reveal), tk = Math.max(S.Tf, S.Tframe);
  const code = (n, L, W) => (rows.find(r => r.name === n && Math.abs(r.L - L) < .01 && Math.abs(r.W - W) < .01) || {}).code || '';
  const groups = []; b.units.drawers.forEach((u, n) => { const g = groups.find(x => ['bw', 'bh', 'len', 'fw', 'fh'].every(k => Math.abs(x[k] - u[k]) < .01) && JSON.stringify([x.notch, x.file]) === JSON.stringify([u.notch, u.file])); g ? g.all.push([n + 1, u]) : groups.push({ ...u, all: [[n + 1, u]] }); });
  const drawers = groups.map(u => { const cut = (n, q, L, W) => [`${code(n, L, W)} ${n}`, q * u.all.length, `<span class="size">${fmt(L)} × ${fmt(W)}</span>`], n = u.all.length;
    return { ...u, title: `${u.notch ? 'U-shaped drawer' : 'Drawer'}${n > 1 ? 's' : ''} ${u.all.map(a => a[0]).join(', ')}${n > 1 ? `, make ${n}` : ''}`, cuts: u.notch ? [cut('Drawer side', 2, u.len, u.bh), cut('U-drawer front', 1, u.iw, u.bh), ...(Math.abs(u.notch.wl - u.notch.wr) < .01 ? [cut('U-drawer back piece', 2, u.notch.wl, u.bh)] : [cut('U-drawer back piece', 1, u.notch.wl, u.bh), cut('U-drawer back piece', 1, u.notch.wr, u.bh)]), cut('U-drawer notch side', 2, u.notch.d, u.bh), cut('U-drawer notch front', 1, u.notch.w + 2 * S.Td, u.bh), cut('U-drawer bottom', 1, u.bL, u.bW)] : [cut('Drawer side', 2, u.len, u.bh), cut('Drawer front/back', 2, u.iw, u.bh), cut('Drawer bottom', 1, u.bW, u.bL)],
      facts: [`Box is ${fmt(u.bw)} wide × ${fmt(u.bh)} high × ${fmt(u.len)} long, from ${fmt(S.Td)} plywood.`, ...(u.low ? [`The sides are kept ${fmt(u.bh)} high so the box passes under the sink bowl.`] : []),
        ...(u.notch ? [`Notch opening: ${fmt(u.notch.w)} wide × ${fmt(u.notch.d)} deep from the back. It starts ${fmt(u.notch.left)} from the outside of the left side, as you face the cabinet.`, `Cut a ${fmt(S.B)} wide × ${fmt(.25)} deep groove, ${fmt(.5)} up from the bottom, in every piece on the side facing the drawer. Groove both ends of the notch front too.`, `Bottom: cut it ${fmt(u.bW)} wide × ${fmt(u.bL)} deep, then notch the back edge ${fmt(u.notch.bottom.w)} wide × ${fmt(u.notch.bottom.d)} deep, starting ${fmt(u.notch.bottom.left)} from the left.`, 'Glue the two notch sides and notch front into a U first. Slide it onto the bottom, add the back pieces and front, then the outer sides. Check for square.']
          : [`Front/back pieces fit between the sides. Glue and screw or staple the corners.`, `Cut a ${fmt(S.B)} wide × ${fmt(.25)} deep groove, ${fmt(.5)} up from the bottom, on all four pieces.`]), `Slides: one pair, ${slideLen(u.len)} long, side mount.`,
        ...(u.block && c.built ? ['Block the slides out so they sit flush with the frame opening.'] : u.block ? [`Block the slides out ${u.all.map(([, d]) => d.block.map(fmt)).map(a => a[0] === a[1] ? a[0] + ' each side' : `${a[0]} left and ${a[1]} right`).filter((x, k, a) => a.indexOf(x) === k).join('; ')}.`] : []),
        ...(u.file ? [`Hanging file rails: one pair for each drawer, cut ${fmt(u.file.len)} long. Run them ${u.file.wide ? 'side to side, so the files face the end of the cabinet' : 'front to back along the sides'}. Hang a folder on them to set the spacing before you fasten them.`] : []),
        ...u.all.map(([k, d]) => `Drawer ${k}${d.bay ? ` (${d.bay})` : ''}: bottom of box ${fmt(d.y)} above the ${c.type === 'upper' ? 'cabinet bottom' : 'floor'}.`), ...(inset ? [`Set the slides back so the box stops ${fmt(tk)} behind the face of the cabinet.`] : []), `${inset ? 'Inset' : 'Applied'} front: ${fmt(u.fw)} × ${fmt(u.fh)}.`] }; });
  (b.units.pulls || []).forEach((u, k) => { const cut = (n, q, L, W) => [`${code(n, L, W)} ${n}`, q, `<span class="size">${fmt(L)} × ${fmt(W)}</span>`];
    drawers.push({ ...u, pull: true, title: `Pull-out${b.units.pulls.length > 1 ? ' ' + (k + 1) : ''}`, cuts: [cut('Pull-out end', 2, u.ph, u.bw), cut('Pull-out shelf', u.n, u.il + 2 * u.dd, u.bw), cut('Pull-out bottom rail', 2, u.il, 4), ...(u.n > 1 ? [cut('Pull-out shelf rail', 2 * (u.n - 1), u.il, 2.5)] : [])],
      facts: [`It is ${fmt(u.bw)} wide × ${fmt(u.ph)} high × ${fmt(u.len)} long, open on both sides.`, `Shelves sit in ${fmt(S.dado)} deep dadoes across both ends. The numbers in the drawing are up from the bottom to the lower edge of each dado.`, `Rails sit on top of the shelf edges, flush with the outside. Usable width between them is ${fmt(u.bw - 2 * S.Td)}.`, `Slides: one pair, ${slideLen(u.len)} long, side mount, screwed to the bottom rails. Use full-extension slides rated for 100 pounds or more.`, 'Add a guide or a second pair of slides near the top so it does not sway.', `Bottom of the pull-out: ${fmt(u.y)} above the ${c.type === 'upper' ? 'cabinet bottom' : 'floor'}.`, ...(inset ? [`Set the slides back so the pull-out stops ${fmt(tk)} behind the face of the cabinet.`] : []), `${inset ? 'Inset' : 'Applied'} front: ${fmt(u.fw)} × ${fmt(u.fh)}.`] }); });
  const lens = [...new Set([...b.units.drawers, ...(b.units.pulls || [])].map(d => d.len))];
  const tally = a => Object.entries(a.reduce((m, u) => { const t = fmt(u.len); m[t] = (m[t] || 0) + 1; return m; }, {})), rods = tally(b.units.rods || []), files = tally(b.units.drawers.map(u => u.file).filter(Boolean));
  const hw = b.hw, hard = [hw.slide && `${hw.slide} pair of ${lens.map(slideLen).join(' and ')} side-mount slides`, hw.hinge && (ell ? `${hw.hinge / 2} wide-opening ${inset ? 'inset' : fmt(ff ? S.overlay : S.T - S.gap / 2) + ' overlay'} hinges, and ${hw.hinge / 2} pie-cut corner hinges to join the two doors` : `${hw.hinge} ${inset ? `inset hinges${ff ? ' for a face frame' : ''}` : `hinges, ${fmt(ff ? S.overlay : S.T - S.gap / 2)} overlay`}`), hw.pull && `${hw.pull} ${hw.pull === 1 ? 'pull' : 'pulls'}`, hw.pin && `${hw.pin} shelf pins`, hw.dom && `${hw.dom} Dominos`, ...rods.map(([t, n]) => `${n} closet ${n === 1 ? 'rod' : 'rods'}, cut ${t} long, with end cups`), hw.hook && `${hw.hook} coat ${hw.hook === 1 ? 'hook' : 'hooks'}`, hw.caster && `${hw.caster} casters`, ...files.map(([t, n]) => `${n} ${n === 1 ? 'pair' : 'pairs'} of hanging file rails, cut ${t} long`)].filter(Boolean);
  const doors = b.units.doors.map(d => d.fold ? `Folding door ${d.bay}: ${fmt(d.w)} × ${fmt(d.h)}.` : `${d.n === 2 ? 'Pair of doors' : 'One door'}${d.bay ? ` (${d.bay})` : ''}: ${fmt(d.w)} × ${fmt(d.h)}${d.n === 2 ? ' each' : ''}, ${d.hinges} hinges${d.n === 2 ? ' each' : ''}.`);
  const has = n => rows.some(r => r.name === n), nd = b.units.drawers.length, seam = b.units.seam;
  const steps = ['Cut the parts and label them with their codes.', melTip(S.ids.case), `Cut the dadoes${b.grv ? ' and back grooves' : ''} in a mirrored pair of sides${has('Divider') ? ', the bottom and the divider' : ''}.${c.type === 'upper' || !(S.toeH > 0) ? '' : ' Then notch the toe kick corners.'}`,
    'Mortise the butt joints for Dominos. Dry fit the whole case.', `Glue up the case: bottom${has('Fixed shelf') ? ', fixed shelves' : ''}${has('Divider') ? ', divider' : ''} and ${has('Top') ? 'top' : 'top stretchers'}${b.grv && b.grv.behind ? '' : ', plus the nailers'}. Measure corner to corner both ways until they match.`,
    seam ? (b.grv ? `Slide the back pieces up into the grooves.${seam.at.some(s => s.solid) ? ' Pin both edges of each seam to the middle of the divider.' : ''}${b.grv.behind ? ` Then fasten the nailer${c.type === 'upper' ? 's' : ''} behind them.` : ''}` : `Glue and pin the back pieces to the case, starting at the seam${seam.at.length > 1 ? 's' : ''}.${seam.at.some(s => s.solid) ? ' Both edges meet on the middle of the divider.' : ''} Then run a flush trim bit around the outside.`) + (seam.loose ? ' Glue a strip of scrap over any seam with no divider behind it.' : '') : b.grv ? `Slide the back up into the grooves.${b.grv.behind ? ` Then fasten the nailer${c.type === 'upper' ? 's' : ''} behind it.` : ''}` : 'Glue and pin the oversize back to the case, then run a flush trim bit around it.', ff ? 'Join the face frame with Dominos, then glue it to the case flush with the outside.' : 'Edge band the front edges of the case.',
    b.plumb?.length && 'Before building any U-shaped drawer, cut its bottom shape from cardboard and slide it past the real plumbing. Then ' + (c.plumb.kind === 'vessel' ? 'cut the back for the pipes and shutoffs, and drill the drain and faucet holes in the top from the makers’ templates.' : 'notch the top stretchers for the sink and the back for the pipes and shutoffs.'),
    nd && 'Build the drawer boxes. Slide the bottom in before the last side goes on, and check for square.', nd && `Mount the slides${ff ? ' on blocking' : ''} and hang the boxes. Set the applied fronts last so you can even out the gaps.`,
    hw.hinge && `Hang the doors and set a ${fmt(S.gap)} gap between fronts.`, has('Adjustable shelf') && 'Drill shelf pin holes and drop in the adjustable shelves.', c.type === 'upper' && 'Hang it with cabinet screws through both nailers into studs.', c.type === 'tall' && 'Fasten it to a stud through the nailer so it cannot tip.'].filter(Boolean);
  if (inset) { const i = steps.findIndex(t => /^Hang the doors/.test(t)); if (i >= 0) steps[i] = `Hang the ${ell ? 'folding door' : 'doors'} flush with the ${ff ? 'frame' : 'case edges'}, with a ${gap} gap all around. Check the opening for square first, and add a stop or catch so ${ell ? 'it does' : 'they do'} not swing in.`; const k = steps.findIndex(t => /^Mount the slides/.test(t)); if (k >= 0) steps[k] = `Mount the slides${ff ? ' on blocking' : ''}, set back so the fronts finish flush. Set the fronts last with a ${gap} gap all around.`; if (rows.some(r => /^False front/.test(r.name))) steps.push(`Screw cleats inside the opening and fasten the false front to them, flush, with a ${gap} gap all around.`); }
  if (c.corner === 'blind') steps.push(`Before the ${ff ? 'face frame' : 'blind cover'} goes on, put in any full-width shelves. They may not fit through the door opening later.`, `Set this cabinet first. Leave ${fmt(c.fill)} between its face and the first cabinet on the other wall, and close that space with the corner filler.`);
  if (ell) steps.splice(0, steps.length, ...['Cut the parts and label them with their codes.', melTip(S.ids.case), 'Cut the bottom, top and shelves as rectangles, then cut the corner out of each to make an L. Stop the saw short of the inside corner and finish with a jigsaw. Keep the offcuts for small parts.',
    `Cut matching dadoes across the sides and both backs so they line up all the way around.${c.type === 'upper' || !(S.toeH > 0) ? '' : ' Then notch the toe kick corners of the sides.'}`, 'Mortise the butt joints for Dominos. Dry fit the whole case.', 'Glue back B to back A, slide in the bottom and any fixed shelves, then add the sides and the top. Check that the backs are square to each other.', c.type !== 'upper' && S.toeH > 0 && 'Join the two toe kicks in the corner and fit them under the bottom.', has('Adjustable shelf') && 'Drill shelf pin holes and put the adjustable shelves in now. They will not fit through the opening later.',
    ff ? 'Join each half of the face frame with Dominos, then glue both to the case so they meet at the inside corner.' : 'Edge band the front edges of the case.', hw.hinge && 'Join the two doors with the pie-cut hinges, then hang the pair from one side with the wide-opening hinges.', hw.hinge && (inset ? `Set the doors flush with a ${gap} gap all around, and add a catch.` : `Set a ${fmt(S.gap)} gap where the two doors meet.`), 'Set this cabinet in the corner before the ones beside it. Screw through both backs into the studs.'].filter(Boolean));
  if (c.built) steps.splice(0, steps.length, ...['Check the opening for square. Measure the width at the top, bottom, front and back, and use the smallest number.', 'Cut the parts and label them with their codes.', melTip(S.ids.case),
    b.plumb?.length && 'Before building any U-shaped drawer, cut its bottom shape from cardboard and slide it past the real plumbing.',
    nd && 'Build one drawer box first and try it in the cabinet with its slides before you cut the rest.', nd && 'Build the other boxes. Check each one for square.', b.units.pulls?.length && 'Dado the pull-out ends as a matched pair, glue in the shelves, then add the rails.',
    hw.slide && `Mount the slides${ff ? ' on blocking' : ''} level and parallel, then hang the boxes.`, 'Set the applied fronts last so you can even out the gaps.', hw.hinge && `Hang the doors and set a ${fmt(S.gap)} gap between fronts.`, has('Adjustable shelf') && 'Drill shelf pin holes and drop in the shelves.'].filter(Boolean));
  else if (b.units.pulls?.length) steps.push('Build the pull-out: dado its two ends as a matched pair, glue in the shelves, add the rails, then mount it on its slides.');
  (b.units.rods || []).forEach(u => steps.push(`Mount the rod${u.bay ? ` in the ${u.bay}${/^opening/.test(u.bay) ? '' : ' opening'}` : ''} with its center ${fmt(u.y)} above the ${c.type === 'upper' ? 'cabinet bottom' : 'floor'} and ${fmt(u.z)} from the back of the cabinet. Check the cut length against your end cups first.`));
  if (b.units.board) steps.push(`Level the hook board right under the cabinet and screw it to the studs.${b.units.board.at.length ? ` Hook centers from its left end: ${b.units.board.at.map(fmt).join(', ')}. ` : ' '}Shift a hook a little if it lands on a screw.`);
  if (hw.caster) steps.push('Screw solid blocking under the bottom at each corner, then bolt the casters to it.');
  return { S, pre: [[c.built ? 'Shelves' : 'Case', 'case'], ['Face frame', 'frame']], parts: g => rows.filter(r => r.group === g), drawers, hard, doors, steps, dado: j.dado, dom: j.dom };
}
// Plain joinery rows
function joinery(i) {
  const b = R.builds[i]; if (!b || b.bad) return null; const S = Cab.resolve(R.items[i], job.S); const f = a => a.map(fmt).join(', ');
  const dado = b.dado.map(d => [d.part, `${fmt(S.T)} wide × ${fmt(S.dado)} deep${d.at[0] < .01 ? ' rabbet' : ''}, for the ${d.what}`, d.at[0] < .01 ? 'Right at the bottom end' : `Near edge at ${f(d.at)} from the ${d.from}`]);
  if (b.grv) { const g = `Groove ${fmt(b.grv.w)} wide × ${fmt(b.grv.d)} deep, for the back`, at = `Near edge ${fmt(b.grv.in)} in from the back edge, full length`; dado.push(['Both sides, inside face', g, at]); if (b.grv.top) dado.push(['Top, underside', g, at]); }
  const dom = b.dom.map(d => { const z = d.leg ? S.domLeg : d.frame ? S.domFrame : S.domCase, m = DOM[z] || DOM['6 × 40'], half = parseInt(z.split('×')[1]) / 2;
    return [d.name, `${z} mm, ${d.at.length} per joint, ${d.ends} joints. ` + (d.frame || d.leg ? `${Math.ceil(half / 5) * 5} mm deep both sides` : `${m[0]} mm into the face, ${m[1]} mm into the end`), `Centers at ${f(d.at)}`]; });
  return { dado, dom };
}
function stepList(s, S) {
  return [...(S.trim ? [`Trim ${fmt(S.trim)} off the edges so they are square.`] : []), ...s.strips.map(t => `Rip ${fmt(t.w)} wide. Crosscut ` + t.segs.map(g => `${fmt(g.l)} (${g.pcs.map(p => p.it.code + (p.w < t.w - .01 ? `, rip to ${fmt(p.w)}` : '') + (p.l < g.l - .01 ? `, trim to ${fmt(p.l)} long` : '')).join('; ')})`).join(', ') + '.')];
}
const left = (s, S) => { const w = S.sheetW - 2 * S.trim - s.used - S.kerf; return w >= 3 ? `<p class="mut">Full-length offcut to keep: ${fmt(S.sheetL - 2 * S.trim)} × ${fmt(Math.floor(w * 16) / 16)}</p>` : ''; };
const steps = (s, S) => `<ol>${stepList(s, S).map(x => `<li>${x}</li>`).join('')}</ol>`;
let memo = '';
function render(keep) {
  Cab.setUnit(units[area()]);
  const key = JSON.stringify([units[area()], job.cabs, job.S, job.walls]); if (key !== memo) { R = Cab.all(job); memo = key; }
  sel = Math.max(0, Math.min(sel, job.cabs.length - 1));
  if (document.activeElement !== $('jobname')) $('jobname').value = job.name; $('undo').disabled = !hist.length;
  $('unit').innerHTML = `<span>${area() === 'layout' ? 'Layout sizes' : 'Shop sizes'}</span><span class="seg" role="group" aria-label="${area() === 'layout' ? 'Layout' : 'Shop'} sizes in">${[['in', 'in'], ['mm', 'mm']].map(([k, t]) => `<button data-u="${k}" aria-pressed="${units[area()] === k}">${t}</button>`).join('')}</span>`;
  const step = tab === 'sheets' ? 'parts' : tab === 'shop' ? 'cost' : tab;
  $('nav').innerHTML = STEPS.map(([k, t], i) => `<button data-t="${k}"${k === step ? ' aria-current="step"' : ''}><b>${i + 1}</b>${t}</button>`).join('');
  TABS.forEach(k => $('t-' + k).hidden = k !== tab); document.querySelectorAll('.setseg').forEach(x => x.innerHTML = [['mats', 'Materials'], ['settings', 'Shop settings']].map(([k, t]) => `<button data-t="${k}" aria-pressed="${k === tab}">${t}</button>`).join('')); document.querySelectorAll('.cutseg').forEach(x => x.innerHTML = [['parts', 'Parts list'], ['sheets', 'Sheet layouts']].map(([k, t]) => `<button data-t="${k}" aria-pressed="${k === tab}">${t}</button>`).join('')); document.querySelectorAll('.costseg').forEach(x => x.innerHTML = [['cost', 'Estimate'], ['shop', 'Shopping list']].map(([k, t]) => `<button data-t="${k}" aria-pressed="${k === tab}">${t}</button>`).join('')); DRAW[tab](keep);
  ['cabs', 'bpick'].forEach(i => { const n = $(i), x = n.querySelector('[aria-pressed=true]'); if (x && n.clientWidth && (x.offsetLeft - n.offsetLeft < n.scrollLeft || x.offsetLeft - n.offsetLeft + x.offsetWidth > n.scrollLeft + n.clientWidth)) n.scrollLeft = x.offsetLeft - n.offsetLeft - 12; });
  // Some edits keep the form as it is, so the closed boxes get their one-line summary here
  if (job.cabs[sel]) document.querySelectorAll('#form [data-box]').forEach(d => d.querySelector('summary span').textContent = boxSum[d.dataset.box](job.cabs[sel]));
  document.querySelectorAll('.pdf').forEach(b => b.hidden = !dl); $('csv').hidden = $('backup').hidden = !dl;
}
function drawJobs() {
  const a = Object.values({ ...jobs, [job.id]: job }).sort((a, b) => b.updated - a.updated);
  $('joblist').innerHTML = a.map(j => `<div><button class="o" data-o="${esc(j.id)}">${esc(j.name)}${j.id === job.id ? ' (open)' : ''}, ${(j.cabs || []).length} ${(j.cabs || []).length === 1 ? 'cabinet' : 'cabinets'}</button>${j.id !== job.id ? `<button data-x="${esc(j.id)}">Delete</button>` : ''}</div>`).join('');
}

// ---------- events ----------
const go = t => { tab = t; render(); scrollTo(0, 0); };
document.addEventListener('click', e => { const t = e.target.closest('[data-t]')?.dataset.t; if (t) go(t); });
$('unit').onclick = e => { const u = e.target.dataset.u, a = area(); if (!u || units[a] === u) return; units[a] = u; try { localStorage.setItem('cabunits', JSON.stringify(units)); } catch { } render(); const w = { in: 'inches', mm: 'millimeters' }; say(a === 'layout' ? `Layout is in ${w[u]}. Cabinets and cut lists are in ${w[units.shop]}.` : `Cabinets and cut lists are in ${w[u]}. Layout is in ${w[units.layout]}.`); };
$('walls').onclick = e => {
  const w = e.target.dataset.w; if (!w) return;
  if (w === 'add') edit(j => { const f = freeAt(j), at = f < 0 ? j.walls.length : f; putWall(j, at, { n: 'Wall ' + (at + 1), w: 144, h: j.walls[0].h }); wi = at; });
  else if (w === 'del') edit(j => { j.walls.splice(wi, 1); j.cabs.forEach(c => { if ((c.wall | 0) > wi) c.wall--; }); wi = 0; });
  else { wi = +w; const f = job.cabs.findIndex(c => (c.wall | 0) === wi); if (f >= 0) sel = f; render(); }
};
$('rview').onclick = e => { const v = e.target.dataset.v; if (v) { roomView = v; render(true); } };
$('topform').addEventListener('change', e => {
  const k = e.target.id.slice(2); let v = e.target.value; if (v === 'true' || v === 'false') v = v === 'true';
  if (k === 'oh') { v = parse(v); const ok = v >= 0 && v <= 12; e.target.setAttribute('aria-invalid', !ok); if (!ok) return say(use('1 1/2', 38) + upTo(12)); }
  edit(j => { const w = j.walls[wi]; w.top = { on: false, m: 'mel34', b: 'strips', e: 'solid', solid: 'pine34', oh: 1.5, ...w.top }; w.top[k] = v; if (k === 'b') delete w.top.s; });
});
$('wallform').addEventListener('change', e => {
  const k = e.target.id;
  if (k === 'w-lh' || k === 'w-ld') { const t = e.target.value.trim(), v = t ? parse(t) : 0, ok = v >= 0 && v <= (k === 'w-lh' ? 60 : 16); e.target.setAttribute('aria-invalid', !ok); if (!ok) return say('That block size does not work here. ' + use('16', 406)); return edit(j => { const w = j.walls[wi]; w.ledge = { h: 0, d: 0, ...w.ledge }; w.ledge[k === 'w-lh' ? 'h' : 'd'] = v; }, true); } if (k === 'w-n') return edit(j => j.walls[wi].n = e.target.value.trim().slice(0, 24) || 'Wall ' + (wi + 1), true);
  const v = parse(e.target.value), ok = k === 'w-u' ? v >= 36 && v <= 90 : v >= 24 && v <= 480; e.target.setAttribute('aria-invalid', !ok); if (!ok) return say('That size does not work here. ' + (isMm() ? use('', 3000) : `Use inches like 126, or feet like 10' 6".`));
  e.target.value = k === 'w-u' ? val(v) : feet(v); edit(j => { if (k === 'w-u') j.S.upperY = v; else j.walls[wi][k === 'w-w' ? 'w' : 'h'] = v; }, true);
});
// Move the picked cabinet past its neighbour in the same row
const row = () => { const u = job.cabs[sel].type === 'upper'; return job.cabs.map((c, i) => i).filter(i => (job.cabs[i].wall | 0) === wi && (job.cabs[i].type === 'upper') === u); };
const moveTo = n => { const a = row(), at = a.indexOf(sel); n = Math.max(0, Math.min(a.length - 1, n)); if (n === at) return render(true); const target = a[n]; edit(j => { const [c] = j.cabs.splice(sel, 1); j.cabs.splice(target, 0, c); sel = target; }); };
$('p-left').onclick = () => moveTo(row().indexOf(sel) - 1); $('p-right').onclick = () => moveTo(row().indexOf(sel) + 1);
$('p-edit').onclick = () => go('cabinets'); $('p-copy').onclick = () => $('dup').onclick(); $('p-del').onclick = () => $('del').onclick();
$('p-gap').onchange = e => { const t = e.target.value.trim(), v = t ? parse(t) : 0, ok = v >= 0 && v <= 240; e.target.setAttribute('aria-invalid', !ok); if (!ok) return say(use('30 or 30 1/4', 760)); edit(j => j.cabs[sel].gap = v, true); };
$('p-over').onchange = e => edit(j => j.cabs[sel].over = e.target.value === 'true', true);
$('p-wall').onchange = e => { const v = +e.target.value; edit(j => { j.cabs[sel].wall = v; wi = v; }); };
// Space the picked cabinet's row can still take. Wall cabinets also lose the width of any tall cabinet.
const space = () => { const q = Cab.place(job, wi), p = q.out, u = job.cabs[sel].type === 'upper', ids = row(); let t = job.walls[wi].w - q.ends[u ? 'upper' : 'floor']; ids.forEach(i => t -= (job.cabs[i].gap || 0) + job.cabs[i].W * job.cabs[i].qty); if (u) p.forEach(o => { if (!o.up && o.c.H > job.S.upperY) t -= o.c.W; }); return t; };
// Only cabinets of the picked one's type change, so a pantry keeps its width when you size the bases
const peers = () => row().filter(i => job.cabs[i].type === job.cabs[sel].type && !job.cabs[i].built && !job.cabs[i].corner);
const down16 = v => Math.floor(v * 16 + 1e-6) / 16;
function resize(sizes, done) {
  if (sizes.some(([i]) => job.cabs[i].built)) return say('That cabinet is already built, so its width stays put.');
  if (sizes.some(([i, W]) => W < 9 || W > (job.cabs[i].type === 'desk' ? 188 : 96))) return say(`That would make a cabinet ${fmt(Math.max(0, sizes.find(([i, W]) => W < 9 || W > (job.cabs[i].type === 'desk' ? 188 : 96))[1]))} wide. Add or remove a cabinet first.`);
  const t = clone(job); sizes.forEach(([i, W]) => t.cabs[i].W = W); const q = Cab.place(t, wi);
  if ((job.cabs[sel].type === 'upper' ? q.upper : q.floor) > job.walls[wi].w + .01) return say('Those sizes will not fit around the tall cabinet. Stretch one cabinet at a time instead.');
  edit(j => sizes.forEach(([i, W]) => j.cabs[i].W = W)); const l = space(); say(done + (l > .03 ? ` ${fmt(l)} is left over, so use a filler or scribe.` : ''));
}
$('p-fill').onclick = () => { const c = job.cabs[sel], l = space(); if (Math.abs(l) < .05) return say('That row already fills the wall.'); const W = down16(c.W + l / c.qty); resize([[sel, W]], `${c.name} is now ${fmt(W)} wide.`); };
$('p-equal').onclick = () => { const a = peers(), n = a.reduce((t, i) => t + job.cabs[i].qty, 0), W = down16((space() + a.reduce((t, i) => t + job.cabs[i].W * job.cabs[i].qty, 0)) / n); if (a.every(i => Math.abs(job.cabs[i].W - W) < .01)) return say('These are already equal and fill the wall.'); resize(a.map(i => [i, W]), `All ${n} are now ${fmt(W)} wide.`); };
$('p-share').onclick = () => { const a = peers(), n = a.reduce((t, i) => t + job.cabs[i].qty, 0), l = space(); if (Math.abs(l) < .05) return say('That row already fills the wall.'); const d = l / n; resize(a.map(i => [i, down16(job.cabs[i].W + d)]), `Each one changed by about ${fmt(d)}.`); };
{ // Drag a cabinet sideways to reorder it; a tap picks it
  let d = null; const el = $('wall');
  el.addEventListener('pointerdown', e => { const g = e.target.closest('g[data-i]'); if (!g) return; const v = el.querySelector('svg'); d = { g, i: +g.dataset.i, x: e.clientX, k: v.getScreenCTM().a, x0: +g.dataset.x, t: g.getAttribute('transform').match(/ ([\d.-]+)\)/)[1], dx: 0 }; });
  el.addEventListener('pointermove', e => { if (!d) return; d.dx = (e.clientX - d.x) / d.k; if (Math.abs(e.clientX - d.x) > 6 && !d.on) { d.on = true; el.setPointerCapture(e.pointerId); d.g.parentNode.append(d.g); } if (d.on) d.g.setAttribute('transform', `translate(${d.x0 + d.dx} ${d.t})`); });
  el.addEventListener('pointerup', () => { if (!d) return; const q = d; d = null; sel = q.i; if (!q.on) return render();
    const c = job.cabs[sel], mid = q.x0 + q.dx + c.W / 2, p = Cab.place(job, wi).out, others = row().filter(i => i !== sel); moveTo(others.filter(i => { const o = p.find(z => z.i === i); return o.x + o.c.W * o.c.qty / 2 < mid; }).length); });
  el.addEventListener('pointercancel', () => { if (d) { d = null; render(true); } });
}
$('mode').onclick = e => { const m = e.target.dataset.m; if (m) { mode = m; render(true); } };
$('cabs').onclick = e => {
  bsel = null;
  const b = e.target.closest('button'); if (!b) return;
  if (b.id === 'addcab') { tab = 'room'; render(); $('libhead').scrollIntoView(); }
  else { sel = +b.dataset.i; wi = job.cabs[sel].wall | 0; const x = $('cabs').scrollLeft; render(); $('cabs').scrollLeft = x; }
};
const shelf = (k, s = '') => { cat = k; sec = s; libQ = $('libq').value = ''; libMax = 24; DRAW.library(); };
$('roomsel').onchange = e => shelf(e.target.value); $('secsel').onchange = e => shelf(cat, e.target.value);
$('libq').oninput = e => { libQ = e.target.value; libMax = 24; DRAW.library(); };
$('libmore').onclick = () => { libMax += 48; DRAW.library(); };
// Puts a whole wall in the job: on this wall if it is empty, otherwise on new ones
function placeSet(s) {
  const n = s.w.length, busy = i => !isFree(i) && job.cabs.some(c => (c.wall | 0) === i), here = !isFree(wi) && Array.from({ length: n }, (_, k) => wi + k).every(i => !busy(i)), at = here ? wi : freeAt(job) < 0 ? job.walls.length : freeAt(job);
  edit(j => {
    s.w.forEach((w, k) => { const i = at + k; if (!j.walls[i] || j.walls[i].free) putWall(j, i, { n: n > 1 || j.walls.some(x => x.n === s.name) ? 'Wall ' + (i + 1) : s.name.slice(0, 24), w, h: j.walls[0].h }); if (s.top) j.walls[i].top = { m: 'mel34', b: 'strips', e: 'solid', solid: 'pine34', oh: 1.5, ...j.walls[i].top, on: true }; });
    const add = Cab.expand(s, { style: libStyle, front: libFront, fit: libFit }, at).map(c => cab({ ...c, id: uid() })); sel = j.cabs.length; j.cabs.push(...add); wi = at;
  });
  sel = job.cabs.findIndex(c => (c.wall | 0) === at); render(); scrollTo(0, 0); const w = job.walls[at].w, d = s.w[0] - w;
  say(`${s.name} placed on ${job.walls[at].n}. ` + (d > .01 ? `It needs ${feet(s.w[0])}, so it runs past this wall. Undo takes it back off.` : d < -.01 && n === 1 ? 'Tap a cabinet, then Stretch all, to fill the wall.' : 'Undo takes it back off.'));
}
$('l-style').onchange = e => { libStyle = e.target.value; render(); }; $('l-front').onchange = e => { libFront = e.target.value; render(); }; $('l-fit').onchange = e => { libFit = e.target.value; render(); };
$('lib').onclick = async e => {
  const x = e.target.closest('button'); if (!x) return; const { l, rm, s } = x.dataset; if (s !== undefined) return placeSet(Cab.SETS[s]);
  if (rm) { if (!x.dataset.sure) { x.dataset.sure = 1; x.textContent = 'Remove for good?'; return; } try { if (db) await db.doc('library/' + rm).delete(); delete mine[rm]; keepMine(); render(); } catch { say('That could not be removed.'); } return; }
  if (l === undefined) return; const src = mine[l] || Cab.LIB[l], { cat: _, sec: __, note, ...o } = clone(src);
  edit(j => { wi = o.tbl ? freeWall(j) : !j.walls[wi].free ? wi : j.walls[lastWall] && !j.walls[lastWall].free ? lastWall : 0; const n = cab({ ...(mine[l] ? {} : { style: libStyle, front: libFront, fit: libFit }), ...o, id: uid(), qty: 1, wall: wi, gap: 0 }); if (n.corner) n.side = freeEnd(j, n); j.cabs.push(n); sel = j.cabs.length - 1; }); say(o.tbl ? `${src.name} added. Tables have their own tab beside your walls.` : `${src.name} placed on ${job.walls[wi].n}.`);
};
// A new corner cabinet goes to whichever end of the wall has no corner yet, right end first
const freeEnd = (j, n) => { const has = s => j.cabs.some(c => c.corner && c.side === s && (c.wall | 0) === (n.wall | 0) && (c.type === 'upper') === (n.type === 'upper')); return has('right') && !has('left') ? 'left' : 'right'; };
const keepMine = () => { try { localStorage.setItem('cablib', JSON.stringify(mine)); } catch { } };
$('keep').onclick = async () => {
  const c = clone(job.cabs[sel]); c.id = uid(); if (dbState === 'wait') return say('Still connecting. Try again in a moment.');
  try { if (db) await db.doc('library/' + c.id).set(c); mine[c.id] = c; keepMine(); say(`${c.name} is in your library.`); } catch { say('That could not be saved to your library.'); }
};
$('bpick').onclick = e => { const i = e.target.dataset.i; if (i !== undefined) { bsel = +i < job.cabs.length ? null : +i; if (bsel === null) sel = +i; const x = $('bpick').scrollLeft; render(); $('bpick').scrollLeft = x; } };
const nextName = n => { const b = n.replace(/( copy)+$| \d+$/, '').slice(0, 36); let k = 2; while (job.cabs.some(c => c.name === `${b} ${k}`)) k++; return `${b} ${k}`; };
$('dup').onclick = () => edit(j => { const n = { ...clone(j.cabs[sel]), id: uid(), name: nextName(j.cabs[sel].name) }; if (n.corner) n.side = freeEnd(j, n); j.cabs.splice(sel + 1, 0, n); sel++; });
$('del').onclick = () => { const n = job.cabs[sel].name; edit(j => j.cabs.splice(sel, 1)); say(`${n} deleted. Undo brings it back.`); };
$('undo').onclick = () => { if (hist.length) { job = hist.pop(); wi = Math.min(wi, job.walls.length - 1); touch(); render(); } };
$('jobname').onchange = e => { const v = e.target.value.trim().slice(0, 60) || 'Untitled job'; e.target.value = v; edit(j => j.name = v, true); };
$('parts').addEventListener('change', e => { const k = e.target.dataset.k; if (!k) return; if (e.target.checked) job.done[k] = 1; else delete job.done[k]; e.target.closest('.pt').classList.toggle('done', e.target.checked); delete job.sample; touch(); });
$('shop').addEventListener('change', e => { const { g, n } = e.target.dataset; if (!g) return; if (e.target.checked) job.got[g] = +n; else delete job.got[g]; e.target.closest('tr').classList.toggle('done', e.target.checked); $('shoptotal').innerHTML = shopTotal(Cab.shopping(job, R)); delete job.sample; touch(); });
$('shopcopy').onclick = async () => {
  const L = Cab.shopping(job, R), t = [job.name + ': shopping list', ...L.stores.map(g => [g.name, g.items.filter(x => !x.got)]).filter(g => g[1].length).map(([n, a]) => `\n${n}\n` + a.map(x => `- ${x.name}: ${x.buy}, ${usd(x.cost)}`).join('\n')), `\nLeft to buy: ${usd(L.left)}, before tax and shipping`].join('\n');
  try { await navigator.clipboard.writeText(t); say('List copied. Paste it into Notes or a message.'); } catch { say('The list could not be copied here.'); }
};
$('jobs').onclick = () => { $('jobbox').hidden = !$('jobbox').hidden; drawJobs(); };
$('newjob').onclick = async () => { await open({ id: uid(), name: 'New job', S: job.S, done: {}, got: {}, updated: Date.now(), cabs: [], walls: [{ n: 'Wall 1', w: 144, h: 96 }] }); touch(); tab = 'room'; render(); };
$('copyjob').onclick = async () => { await open({ ...clone(job), id: uid(), name: (job.name + ' copy').slice(0, 60), done: {}, got: {}, updated: Date.now() }); touch(); };
$('joblist').onclick = async e => {
  const { o, x } = e.target.dataset; if (o) { if (o !== job.id && jobs[o]) open(jobs[o]); else $('jobbox').hidden = true; }
  if (x) { if (!e.target.dataset.sure) { e.target.dataset.sure = 1; e.target.textContent = 'Delete for good?'; return; } try { await db.doc('jobs/' + x).delete(); delete jobs[x]; } catch { say('That job could not be deleted.'); } drawJobs(); }
};

// ---------- files ----------
const fname = () => (job.name.replace(/[^\w .-]+/g, '').trim() || 'Cabinet job');
async function save(filename, data) { try { await dl.save({ filename, data }); } catch { say('The file was not saved.'); } }
$('csv').onclick = () => { const q = s => { s = String(s); if (/^[=+@-]/.test(s)) s = "'" + s; return '"' + s.replace(/"/g, '""') + '"'; }; save(fname() + ' cut list.csv', new Blob([[['Code', 'Part', 'Cabinet', 'Material', 'Qty', `Length (${isMm() ? 'mm' : 'in'})`, `Width (${isMm() ? 'mm' : 'in'})`, 'Length (decimal in)', 'Width (decimal in)', 'Length (exact mm)', 'Width (exact mm)', 'Notes'], ...R.mats.flatMap(m => m.rows.map(r => [r.code, r.name, r.cab, m.name, r.qty, fmt(r.L), fmt(r.W), +r.L.toFixed(4), +r.W.toFixed(4), +(r.L * 25.4).toFixed(1), +(r.W * 25.4).toFixed(1), r.note]))].map(a => a.map(q).join(',')).join('\r\n')], { type: 'text/csv' })); };
const lib = () => window.jspdf ? Promise.resolve() : new Promise((ok, no) => { const s = document.createElement('script'); s.src = window.JSPDF_URL || 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js'; s.onload = ok; s.onerror = no; document.head.append(s); });
// The same picture on white, small enough for a PDF
async function flatPhoto(u) { const i = new Image(); i.src = u; await i.decode(); const k = canvas(560, 420), x = k.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 560, 420); x.drawImage(i, 0, 0); return k.toDataURL('image/jpeg', .85); }
async function makePdf() {
  const pics = await Promise.all(R.items.map((c, i) => c.tbl && !R.builds[i].bad ? Promise.resolve(photo(c, R.builds[i])).then(u => u && flatPhoto(u)).catch(() => '') : ''));
  const d = new jspdf.jsPDF({ unit: 'in', format: 'letter' }), tx = s => String(s).replace(/×/g, 'x').replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[^\x20-\xff]/g, '?'); let y = .7;
  const head = t => { d.setFont('helvetica', 'bold').setFontSize(16).text(tx(t), .6, y); y += .35; }, need = h => { if (y + h > 10.4) { d.addPage(); y = .7; } };
  head(job.name + ': cut list'); d.setFont('helvetica', 'normal').setFontSize(10).text(`All sizes are in ${isMm() ? 'millimeters' : 'inches'}.`, .6, y - .1); y += .1;
  R.mats.forEach(m => {
    need(.8); y += .1; d.setFont('helvetica', 'bold').setFontSize(12).text(tx(`${m.name}: ${m.amount}`), .6, y); y += .24;
    m.rows.forEach(r => { need(.24); d.setDrawColor(90).setLineWidth(.01).rect(.6, y - .12, .13, .13); d.setFont('helvetica', 'normal').setFontSize(10); d.text(r.code, .85, y); d.text(tx(r.name), 1.3, y); d.text('' + r.qty, 3.3, y); d.setFont('helvetica', 'bold').text(tx(`${fmt(r.L)} x ${fmt(r.W)}`), 3.7, y); d.setFont('helvetica', 'normal').text(tx(r.cab), 5.4, y); y += .22; if (r.note) { const a = d.setFontSize(8.5).splitTextToSize(tx(r.note), 6.6); need(.06 + a.length * .14); d.setTextColor(90).text(a, 1.3, y - .04); d.setTextColor(0); y += .01 + a.length * .14; } });
  });
  R.mats.filter(m => m.sheet).forEach(m => m.pack.sheets.forEach((s, i) => {
    const S = m.S, k = Math.min(7.3 / S.sheetL, 5 / S.sheetW), st = stepList(s, S).flatMap((x, n) => d.setFont('helvetica', 'normal').setFontSize(10).splitTextToSize(tx(`${n + 1}. ${x}`), 7.3)), h = .5 + S.sheetW * k + .25 + st.length * .18;
    if (i === 0 && m === R.mats.find(q => q.sheet)) { d.addPage(); y = .7; } else need(h);
    head(`${m.name}, sheet ${i + 1} of ${m.pack.sheets.length}`); y -= .15; d.setLineWidth(.015).setDrawColor(60).rect(.6, y, S.sheetL * k, S.sheetW * k);
    s.strips.forEach(t => t.segs.forEach(g => g.pcs.forEach(p => { const X = .6 + (p.x + S.trim) * k, Y = y + (p.y + S.trim) * k; d.setFillColor(243, 226, 192).setLineWidth(.008).rect(X, Y, p.l * k, p.w * k, 'FD'); if (p.w >= 2.2) { d.setFont('helvetica', 'bold').setFontSize(8).text(p.l > 18 ? `${p.it.code}  ${fmt(p.it.L)} x ${fmt(p.it.W)}` : p.it.code, X + p.l * k / 2, Y + p.w * k / 2 + .04, { align: 'center' }); } })));
    y += S.sheetW * k + .25; d.setFont('helvetica', 'normal').setFontSize(10); st.forEach(l => { need(.18); d.text(l, .6, y); y += .18; }); y += .35;
  }));
  R.mats.filter(m => m.kind === 'stick').forEach(m => { need(1); head(`${m.name}: ${m.amount}`); d.setFont('helvetica', 'normal').setFontSize(10); m.pack.boards.forEach((b, i) => d.splitTextToSize(tx(boardText(b, i)), 7.3).forEach(l => { need(.18); d.text(l, .6, y); y += .18; })); y += .3; });
  const pic = (p, x, w, hmax) => {
    const k = Math.min(w / p.box[2], hmax / p.box[3]), X = v => x + (v - p.box[0]) * k, Y = v => y + (v - p.box[1]) * k; d.setLineWidth(.006).setDrawColor(70);
    p.s.forEach(o => { if (o.p) { const a = o.p.map(q => [X(q[0]), Y(q[1])]); if (o.dash) d.setDrawColor(11, 63, 122).setLineDashPattern([.05, .04], 0).setFillColor(236, 228, 214); else d.setFillColor(o.c); d.lines(a.slice(1).map((q, n) => [q[0] - a[n][0], q[1] - a[n][1]]), a[0][0], a[0][1], [1, 1], 'FD', true); if (o.dash) d.setLineDashPattern([], 0); d.setDrawColor(70); } else if (o.d) { d.setDrawColor(11, 92, 173).setLineWidth(.015).rect(X(o.d[0]), Y(o.d[1]), o.d[2] * k, o.d[3] * k); d.setLineWidth(.006).setDrawColor(70); } else if (o.b) d.setFillColor(o.b[4]).rect(X(o.b[0]), Y(o.b[1]), o.b[2] * k, o.b[3] * k, 'FD'); else if (o.l) d.line(X(o.l[0]), Y(o.l[1]), X(o.l[2]), Y(o.l[3])); else { d.setFont('helvetica', 'bold').setFontSize(Math.max(6, o.t[3] * k * 72)); const t = tx(o.t[2]), h = d.getTextWidth(t) / 2; o.t[4] ? d.text(t, X(o.t[0]), Y(o.t[1]) + h, { angle: 90 }) : d.text(t, X(o.t[0]) - h, Y(o.t[1])); } });
    return p.box[3] * k;
  };
  const strip = v => tx(String(v).replace(/<[^>]+>/g, '')), sub = t => { need(.7); y += .12; d.setFont('helvetica', 'bold').setFontSize(12).text(tx(t), .6, y); y += .22; };
  const cols = (r, x, w) => { d.setFontSize(9.5); const a = r.map((v, n) => { d.setFont('helvetica', n ? 'normal' : 'bold'); return d.splitTextToSize(strip(v), w[n]); }), h = Math.max(...a.map(v => v.length)) * .155; need(h); a.forEach((v, n) => { d.setFont('helvetica', n ? 'normal' : 'bold').setFontSize(9.5).text(v, x[n], y); }); y += h + .06; };
  R.items.forEach((c, i) => {
    const b = R.builds[i]; if (b.bad) return; const q = sheet(i), P3 = [[.6, 2.7, 3.2], [2, .4, 4.6]], part = g => q.parts(g).forEach(r => cols([`${r.code} ${r.name}`, r.each, `${fmt(r.L)} x ${fmt(r.W)}${r.note ? '.  ' + r.note : ''}`], ...P3));
    d.addPage(); y = .7; head(`Build sheet ${i + 1}: ${c.name}`); d.setFont('helvetica', 'normal').setFontSize(10).text(tx(`${size3(c)}, ${c.isTop ? 'worktop' : c.type === 'desk' ? 'top and base' : c.style === 'ff' ? 'face frame' : 'frameless'}${c.fit === 'inset' && c.type !== 'desk' ? ', inset fronts' : ''}. Make ${c.qty}. Quantities are for one. Sizes in ${isMm() ? 'mm' : 'inches'}.`), .6, y - .08); y += .1; if (c.tip) { const a = d.splitTextToSize(tx('Remember: ' + c.tip), 7.3); d.text(a, .6, y); y += a.length * .17 + .1; }
    const top = y, ph = pic(elevation(c, b, true), .6, 3.6, 3.3); y = top + .15; d.setFont('helvetica', 'bold').setFontSize(11).text('Hardware', 4.6, y); y += .2; d.setFont('helvetica', 'normal').setFontSize(10); [...q.hard, ...(q.legs || []), ...q.doors].forEach(h => { const a = d.splitTextToSize(tx(h), 3.2); d.text(a, 4.6, y); y += a.length * .17 + .03; }); y = Math.max(y, top + ph) + .15;
    if (c.corner) { need(3.2); sub('Top view'); y += pic(planPic(c, b), .6, 3.6, 2.6) + .1; }
    if (c.tbl) { need(3); const t = y; d.setFont('helvetica', 'bold').setFontSize(10).text('End view', .6, y + .05).text('Top view, base dashed', 3.3, y + .05); y += .15; const h = Math.max(pic(tablePic(c, b, 'e'), .6, 2.4, 2.2), pic(tablePic(c, b, 't'), 3.3, 4.4, 2.2)), u = pics[i]; y += h + .1; if (u) { need(2.6); d.addImage(u, 'JPEG', .6, y, 3.2, 2.4); const f = d.setFont('helvetica', 'normal').setFontSize(10).splitTextToSize(tx(q.facts.join(' ')), 3.2); d.text(f, 4.2, y + .4); y += 2.5; } }
    if (q.desk && c.leg !== 'none') { need(2.7); y += pic(legPic(b, true), .6, 3.6, 2.4) + .1; }
    q.pre.forEach(([t, g]) => { if (q.parts(g).length) { sub(t); part(g); } });
    q.drawers.forEach(u => { need(3.1); sub(u.title); const t = y; const h = pic(drawerPic(u, q.S), .6, 3, 2.5); y = t + .1; u.cuts.forEach(r => cols(r, [3.9, 6, 6.35], [2, .3, 1.6])); u.facts.forEach(f => cols(['', f], [3.9, 3.9], [.1, 4])); y = Math.max(y, t + h) + .1; });
    if (q.parts('front').length) { sub('Doors and fronts'); part('front'); }
    if (q.dado.length) { const sp = sidePics(c, b, q.S); need(sp.length ? 4 : .7); sub('Dadoes and grooves'); let h = 0; sp.forEach((p, n) => { d.setFont('helvetica', 'bold').setFontSize(10).text(tx(p.title), .6 + n * 3.6, y + .05); const t = y; y += .15; h = Math.max(h, pic(p, .6 + n * 3.6, 3.4, 2.9)); y = t; }); y += h + (h ? .4 : 0); } q.dado.forEach(r => cols(r, [.6, 2.6, 5.4], [1.9, 2.7, 2.5])); if (q.dom.length) sub('Domino joints'); q.dom.forEach(r => cols(r, [.6, 2.6, 5.4], [1.9, 2.7, 2.5]));
    sub('Build order'); q.steps.forEach((t, n) => cols([n + 1 + '.', t], [.6, .9], [.3, 6.9]));
  });
  return d.output('blob');
}
document.querySelectorAll('.pdf').forEach(b => b.onclick = async () => { b.disabled = true; try { await lib(); await save(fname() + ' cut sheets.pdf', await makePdf()); } catch { say('The PDF could not be made.'); } b.disabled = false; });
window.makePdf = makePdf; window.pdfLib = lib;

// ---------- backups: every job and saved cabinet in one file ----------
$('backup').onclick = async () => { await flush(); const all = { ...jobs, [job.id]: job }; save('Cabinet backup ' + new Date().toLocaleDateString('en-CA') + '.json', new Blob([JSON.stringify({ app: 'cabinet-shop-planner', jobs: Object.values(all), library: Object.values(mine) })], { type: 'application/json' })); };
$('restore').onclick = () => $('restorefile').click();
$('restorefile').onchange = async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return; let d; try { d = JSON.parse(await f.text()); } catch { }
  if (d?.app !== 'cabinet-shop-planner' || !Array.isArray(d.jobs)) return say('That is not a backup from this app.');
  if (!db) return say('Still connecting. Try again in a moment.'); await flush(); let n = 0, m = 0, bad = 0;
  for (const j of d.jobs) { if (!j || typeof j.id !== 'string' || !/^\w+$/.test(j.id) || !Array.isArray(j.cabs)) { bad++; continue; } const have = jobs[j.id]; if (have && have.updated >= (j.updated || 0)) continue; try { await db.doc('jobs/' + j.id).set(j); n++; } catch { bad++; } }
  for (const c of d.library || []) { if (!c || !/^\w+$/.test(c.id || '') || mine[c.id]) continue; try { await db.doc('library/' + c.id).set(c); m++; } catch { bad++; } }
  await reload(); say(`Restored ${n} ${n === 1 ? 'job' : 'jobs'} and ${m} saved ${m === 1 ? 'cabinet' : 'cabinets'}.${bad ? ` ${bad} could not be read.` : ' Anything newer here was kept.'}`);
};
// Pick up jobs that arrived from a backup or another device
async function reload() {
  if (!db) return; const [s, l] = await Promise.all([db.collection('jobs').get(), db.collection('library').get()]);
  jobs = {}; s.docs.forEach(x => { const j = x.data(); if (j && Array.isArray(j.cabs)) jobs[x.id] = clone(j); }); mine = {}; l.docs.forEach(x => { const c = x.data(); if (c && (Array.isArray(c.bays) || c.type === 'desk')) mine[x.id] = Cab.upgrade(clone(c)); });
  const k = jobs[job.id], last = Object.values(jobs).sort((a, b) => b.updated - a.updated)[0];
  if (!dirty && k && k.updated > job.updated) { job = fix(clone(k)); hist = []; render(); } else if (!dirty && !k && job.sample && last) { job = fix(clone(last)); hist = []; sel = 0; wi = 0; render(); } else if (tab === 'room') render(true);
  if (!$('jobbox').hidden) drawJobs();
}
addEventListener('cab-refresh', () => reload().catch(() => { }));

// ---------- start ----------
let started = false;
function start(d) {
  if (started) return; started = true; let hot = false;
  if (d && d.job) { ({ job, sel, tab, mode, dirty, wi = 0, roomView = 'front', cat = 'All', libStyle = 'ff', libFront = 'shaker' } = d); hist = d.hist || []; hot = true; }
  else try { const l = JSON.parse(localStorage.getItem('cabjob')); if (l?.job?.cabs && !l.job.sample) { job = l.job; dirty = l.dirty; } } catch { }
  try { mine = JSON.parse(localStorage.getItem('cablib')) || {}; } catch { }
  if (!TABS.includes(tab)) tab = 'room'; hist.forEach(fix); fix(job); init3(); render(); state('Loading jobs…'); connect(hot);
}
async function connect(hot) {
  const use = window.claude?.use; const slow = setTimeout(() => { if (dbState === 'wait') state('Still connecting. Your changes are kept on this device for now.'); }, 10000);
  const d = use ? await claude.use('db').catch(() => null) : null;
  if (use) claude.use('downloads').then(x => { dl = x; render(true); }).catch(() => { });
  if (!d) { clearTimeout(slow); dbState = 'none'; state('Saved on this device'); return; }
  try {
    const [s, lb] = await Promise.all([d.collection('jobs').get(), d.collection('library').get()]); mine = {}; lb.docs.forEach(x => { const c = x.data(); if (c && (Array.isArray(c.bays) || c.type === 'desk')) mine[x.id] = Cab.upgrade(clone(c)); }); s.docs.forEach(x => { const j = x.data(); if (j && Array.isArray(j.cabs)) jobs[x.id] = clone(j); });
    clearTimeout(slow); db = d; dbState = 'ok'; state('');
    const kept = jobs[job.id], last = Object.values(jobs).sort((a, b) => b.updated - a.updated)[0];
    if (dirty && !(kept && kept.updated > job.updated)) flush();
    else if (last && !hot) { dirty = false; job = fix(clone(last)); hist = []; render(); }
    if (!$('jobbox').hidden) drawJobs(); if (tab === 'room') render(true);
  } catch { clearTimeout(slow); dbState = 'none'; state('Saved on this device'); say('Saved jobs could not be loaded. Changes stay on this device. Reopen the page to try again.'); }
}
window.claude?.hot?.snapshot?.(() => ({ job, sel, tab, wi, roomView, mode, cat, libStyle, libFront, dirty, hist: hist.slice(-10) }));
window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data);
}
