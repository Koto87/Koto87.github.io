// Runs the planner on its own, with no account needed.
// Jobs live in this browser. Optional syncing keeps a copy in a secret Gist on your own GitHub account.
{
const P = 'cab:', DESC = 'Cabinet shop planner sync', ls = localStorage;
const recs = () => { const o = {}; for (let i = 0; i < ls.length; i++) { const k = ls.key(i); if (/^cab:(jobs|library)\/\w+$/.test(k)) try { o[k.slice(P.length)] = JSON.parse(ls.getItem(k)); } catch { } } return o; };
const put = (path, r) => ls.setItem(P + path, JSON.stringify(r)); // throws when storage is full, so the app says "Not saved"
let timer; const later = () => { clearTimeout(timer); timer = setTimeout(sync, 3000); };
const db = {
  collection: c => ({ get: async () => ({ docs: Object.entries(recs()).filter(([k, r]) => k.startsWith(c + '/') && r && r.d).map(([k, r]) => ({ id: k.split('/')[1], data: () => r.d })) }) }),
  doc: p => ({ set: async v => { put(p, { u: v.updated || Date.now(), d: v }); later(); }, delete: async () => { put(p, { u: Date.now(), d: null }); later(); } })
};
const downloads = { save: async ({ filename, data }) => {
  const f = new File([data], filename, { type: data.type });
  if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({ files: [f] })) try { return await navigator.share({ files: [f] }); } catch (e) { if (e.name === 'AbortError') return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = filename; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
} };
window.claude = { use: async n => ({ db, downloads })[n] || null };
window.JSPDF_URL = 'lib/jspdf.umd.min.js';

// ---------- sync ----------
const $ = i => document.getElementById(i), cfg = () => { try { return JSON.parse(ls.getItem('cabsync')) || {}; } catch { return {}; } }, setCfg = c => ls.setItem('cabsync', JSON.stringify(c));
const note = t => { if ($('syncnote')) $('syncnote').textContent = t; };
async function api(path, opt = {}, token = cfg().token) {
  const r = await fetch('https://api.github.com' + path, { cache: 'no-store', ...opt, headers: { Accept: 'application/vnd.github+json', Authorization: 'Bearer ' + token } });
  if (!r.ok) throw Object.assign(new Error(r.status), { status: r.status }); return r.json();
}
const file = k => k.replace('/', '-') + '.json', path = f => { const m = f.match(/^(jobs|library)-(\w+)\.json$/); return m && m[1] + '/' + m[2]; };
let busy = false, again = false;
async function sync() {
  const c = cfg(); if (!c.token || !c.gist) return; if (busy) { again = true; return; } busy = true; note('Syncing…');
  try {
    const g = await api('/gists/' + c.gist), here = recs(), there = {}; if (g.truncated) throw Object.assign(new Error(), { status: 'full' });
    for (const [f, v] of Object.entries(g.files)) { const p = path(f); if (!p) continue; const t = v.truncated ? await (await fetch(v.raw_url)).text() : v.content; try { const r = JSON.parse(t); if (r && Number.isFinite(r.u)) there[p] = r; } catch { } }
    let got = 0; const send = {};
    for (const p in there) if (!here[p] || there[p].u > here[p].u) { put(p, there[p]); got++; }
    for (const p in here) if (!there[p] || here[p].u > there[p].u) send[file(p)] = { content: JSON.stringify(here[p]) };
    if (Object.keys(send).length) await api('/gists/' + c.gist, { method: 'PATCH', body: JSON.stringify({ files: send }) });
    if (got) dispatchEvent(new Event('cab-refresh'));
    note('Synced at ' + new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) + '.');
  } catch (e) { note(e.status === 401 ? 'GitHub did not accept the key. It may have expired. Disconnect, then add a new one.' : e.status === 404 ? 'The sync file on GitHub is missing. Disconnect, then connect again.' : e.status === 'full' ? 'There are too many jobs to sync. Delete some old ones.' : 'Not synced. Your work is saved on this device and will sync when you are back online.'); }
  busy = false; if (again) { again = false; sync(); }
}
async function connect(token) {
  note('Connecting…');
  try {
    let g = null; for (let p = 1; p < 11 && !g; p++) { const l = await api('/gists?per_page=100&page=' + p, {}, token); g = l.find(x => x.description === DESC && !x.public); if (l.length < 100) break; }
    if (!g) g = await api('/gists', { method: 'POST', body: JSON.stringify({ description: DESC, public: false, files: { 'about.json': { content: '{"note":"Saved jobs from Cabinet shop planner. Leave this here to keep syncing."}' } } }) }, token);
    setCfg({ token, gist: g.id }); draw(); await sync();
  } catch (e) { note(e.status === 401 ? 'GitHub did not accept that key. Copy it again.' : e.status === 403 || e.status === 404 ? 'That key cannot use Gists. Make one with the "gist" box ticked.' : 'Could not reach GitHub. Check your connection.'); }
}
function draw() {
  const on = !!cfg().token;
  $('syncbox').innerHTML = `<details class="mrow" style="border:0;margin-top:10px"${on ? '' : ''}><summary><b>Sync between devices</b></summary>` + (on
    ? '<p>On. This device shares its jobs through your GitHub account.</p><div class="row" style="padding-block:12px"><button id="syncnow" class="main">Sync now</button><button id="syncoff">Disconnect this device</button></div>'
    : '<p>Optional. This keeps your jobs in a secret Gist on your own GitHub account. Do this once on each device.</p><ol><li>Open <a href="https://github.com/settings/tokens/new?scopes=gist&description=Cabinet%20shop%20planner" target="_blank" rel="noopener">GitHub’s new key page</a>. Only the "gist" box should be ticked.</li><li>Pick an expiration, tap Generate token, and copy it.</li><li>Paste it here.</li></ol><label>GitHub key<input id="synckey" type="password" autocomplete="off" spellcheck="false"></label><div class="row" style="padding-block:12px"><button id="syncon" class="main">Connect</button></div><p class="mut">The key stays on this device and is only sent to GitHub. A secret Gist is unlisted, but anyone who had its link could read it.</p>') + '</details><p id="syncnote" class="mut" role="status"></p>';
  if (on) { $('syncnow').onclick = sync; $('syncoff').onclick = () => { ls.removeItem('cabsync'); draw(); note('Disconnected. Jobs stay on this device.'); }; }
  else $('syncon').onclick = () => { const k = $('synckey').value.trim(); k ? connect(k) : note('Paste the key first.'); };
}
draw(); setTimeout(sync, 1200);
addEventListener('online', sync); document.addEventListener('visibilitychange', () => { if (!document.hidden) sync(); });
navigator.storage?.persist?.().catch(() => { });
if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => { });
}
