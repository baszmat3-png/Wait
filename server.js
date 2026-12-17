'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto');

const PORT = +process.env.PORT || 3000;
const ADMIN_PIN = String(process.env.ADMIN_PIN || '1234');
const STAFF_PIN = String(process.env.STAFF_PIN || ADMIN_PIN);
const DIR = process.env.DATA_DIR || __dirname;
const F = path.join(DIR, 'data.json');
const PUB = path.join(__dirname, 'public');
const HHMM = /^([01]\d|2[0-3]):[0-5]\d$/;

/* ───────────── data ───────────── */
const defaults = () => ({
  slug: 'tannour-thyme', name: 'Tannour & Thyme', color: '#AF6A3B', logo: '',
  open: true, grace: 5, avgMin: 5, mode: 'schedule', tz: 'Asia/Baghdad',
  hours: Array.from({ length: 7 }, () => ({ ranges: [{ from: '12:00', to: '00:30' }] })),
  button: { label: '', url: '' }
});
function migrate(s) {
  const base = defaults(); s = Object.assign({}, base, s || {});
  const old = Array.isArray(s.hours) ? s.hours : [];
  s.hours = Array.from({ length: 7 }, (_, i) => {
    const d = old[i] || {};
    const rs = Array.isArray(d.ranges) ? d.ranges
      : d.on === false ? [] : d.from && d.to ? [{ from: d.from, to: d.to }] : base.hours[i].ranges;
    return { ranges: rs.filter(x => x && HHMM.test(x.from) && HHMM.test(x.to)).slice(0, 4) };
  });
  s.button = Object.assign({ label: '', url: '' }, s.button);
  return s;
}
let db = { settings: defaults(), entries: [] };
try {
  const j = JSON.parse(fs.readFileSync(F, 'utf8'));
  db.entries = Array.isArray(j.entries) ? j.entries : [];
  db.settings = migrate(j.settings);
} catch { }
function save() { fs.writeFileSync(F + '.tmp', JSON.stringify(db)); fs.renameSync(F + '.tmp', F); }

const E = (c, m) => Object.assign(new Error(m), { c });
let origin = process.env.PUBLIC_URL || '';

/* ───────────── time (restaurant time zone) ───────────── */
const mins = s => { const [a, b] = s.split(':'); return +a * 60 + +b; };
const hhmm = m => String(m / 60 | 0).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
const dateOf = ts => new Date(ts).toLocaleDateString('en-CA', { timeZone: db.settings.tz });
function clock(ts = Date.now()) {
  const f = new Intl.DateTimeFormat('en-US', { timeZone: db.settings.tz, hourCycle: 'h23', hour: '2-digit', minute: '2-digit', weekday: 'short' }).formatToParts(new Date(ts));
  const g = k => f.find(x => x.type === k).value;
  return { min: (+g('hour') % 24) * 60 + +g('minute'), dow: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(g('weekday')) };
}
function openState() {
  const s = db.settings;
  if (!s.open) return { open: false };
  if (s.mode === 'always') return { open: true, until: null };
  const { min, dow } = clock();
  for (const [off, over] of [[0, false], [6, true]]) {
    for (const r of s.hours[(dow + off) % 7].ranges) {
      const f = mins(r.from), t = mins(r.to);
      if (t > f) { if (!over && min >= f && min < t) return { open: true, until: r.to }; }
      else if (over ? min < t : min >= f) return { open: true, until: r.to };
    }
  }
  return { open: false };
}
function nextOpen() {
  const s = db.settings;
  if (!s.open || s.mode === 'always') return null;
  const { min, dow } = clock();
  for (let off = 0; off <= 7; off++) {
    const fs_ = s.hours[(dow + off) % 7].ranges.map(r => mins(r.from)).filter(f => off > 0 || f > min).sort((a, b) => a - b);
    if (fs_.length) return { off, from: hhmm(fs_[0]) };
  }
  return null;
}

/* ───────────── queue logic ───────────── */
const active = () => db.entries.filter(e => e.status === 'waiting' || e.status === 'called').sort((a, b) => a.joined - b.joined);

function gapMin() {                       // minutes between two seatings (measured, else the configured default)
  const today = dateOf(Date.now());
  const t = db.entries.filter(e => e.status === 'seated' && e.seatedAt && dateOf(e.seatedAt) === today)
    .map(e => e.seatedAt).sort((a, b) => a - b).slice(-8);
  if (t.length >= 3) return Math.min(30, Math.max(1, (t[t.length - 1] - t[0]) / (t.length - 1) / 6e4));
  return db.settings.avgMin;
}
function mk(e, pos, g, now) {
  const o = {
    id: e.id, code: e.code, name: e.name, seats: e.seats, phone: e.phone, status: e.status, joined: e.joined,
    calledAt: e.calledAt || null, seatedAt: e.seatedAt || null, endedAt: e.endedAt || null, pos: pos || 0, grace: db.settings.grace, now
  };
  if (e.status === 'waiting') o.eta = now + Math.round(pos * g * 6e4);
  if (e.status === 'called') o.graceEnd = e.calledAt + db.settings.grace * 6e4;
  return o;
}
const views = () => { const g = gapMin(), now = Date.now(); return active().map((e, i) => mk(e, i + 1, g, now)); };
const view = e => { const i = active().findIndex(x => x.id === e.id); return mk(e, i + 1, gapMin(), Date.now()); };

function notify(ev, e) {                  // optional webhook (n8n / Twilio / WhatsApp provider)
  const u = process.env.NOTIFY_WEBHOOK; if (!u) return;
  fetch(u, {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ event: ev, restaurant: db.settings.name, at: Date.now(), entry: { id: e.id, code: e.code, name: e.name, phone: e.phone, seats: e.seats }, ticket: `${origin}/q/${db.settings.slug}/t/${e.id}` })
  }).catch(() => { });
}
function tick() {
  const n = Date.now(), g = db.settings.grace * 6e4; let c = 0;
  for (const e of db.entries) {
    if (e.status === 'called' && n - e.calledAt > g) { e.status = 'noshow'; e.endedAt = e.calledAt + g; c++; notify('noshow', e); }
    else if (e.status === 'waiting' && n - e.joined > 16 * 36e5) { e.status = 'left'; e.endedAt = n; c++; }
  }
  if (c) save();
}
setInterval(tick, 15000);

function add(b, src) {
  const name = String(b.name || '').trim().slice(0, 60);
  const seats = Math.min(20, Math.max(1, +b.seats || 1));
  const phone = String(b.phone || '').replace(/[^\d+]/g, '').slice(0, 20);
  if (!name) throw E(400, 'name_required');
  const dup = phone && active().find(e => e.phone === phone);
  if (dup) return view(dup);
  const day = dateOf(Date.now());
  const e = {
    id: crypto.randomBytes(4).toString('hex'), code: 'A-' + String(db.entries.filter(x => x.day === day).length + 1).padStart(3, '0'),
    name, seats, phone, status: 'waiting', joined: Date.now(), day, src
  };
  db.entries.push(e); save(); notify('joined', e); return view(e);
}
const find = id => db.entries.find(e => e.id === id) || (() => { throw E(404, 'not_found'); })();

function todayStats() {
  const d = dateOf(Date.now()), t = db.entries.filter(e => e.day === d), s = t.filter(e => e.status === 'seated');
  const w = s.map(e => (e.seatedAt - e.joined) / 6e4);
  return {
    waiting: active().length, seated: s.length, noshow: t.filter(e => e.status === 'noshow').length,
    left: t.filter(e => e.status === 'left').length, joined: t.length,
    avg: w.length ? Math.round(w.reduce((a, b) => a + b, 0) / w.length) : null, gap: Math.round(gapMin() * 10) / 10
  };
}

/* ───────────── logo ───────────── */
let logoVer = '';
const setLogoVer = () => { logoVer = db.settings.logo ? crypto.createHash('sha1').update(db.settings.logo).digest('hex').slice(0, 8) : ''; };
setLogoVer();
const logoUrl = () => logoVer ? '/logo?v=' + logoVer : '';

/* ───────────── auth ───────────── */
const hash = s => crypto.createHash('sha256').update(String(s)).digest();
const same = (a, b) => crypto.timingSafeEqual(hash(a), hash(b));
const level = pin => !pin ? 0 : same(pin, ADMIN_PIN) ? 2 : same(pin, STAFF_PIN) ? 1 : 0;
const hits = new Map();
function rate(key, max, win) {
  const n = Date.now(), a = (hits.get(key) || []).filter(t => n - t < win);
  hits.set(key, a); return a.length >= max;
}
const hit = key => { (hits.get(key) || hits.set(key, []).get(key)).push(Date.now()); };

/* ───────────── routes ───────────── */
const R = [], r = (m, p, lvl, fn) => R.push({ m, re: new RegExp('^' + p + '$'), lvl, fn });

const pub = () => {
  const s = db.settings, st = openState(), g = gapMin(), n = active().length, now = Date.now();
  return {
    slug: s.slug, name: s.name, color: s.color, logo: logoUrl(), open: st.open, until: st.until || null,
    next: st.open ? null : nextOpen(), waiting: n, grace: s.grace, tz: s.tz, now,
    button: s.button.url ? s.button : null, eta: now + Math.round((n + 1) * g * 6e4)
  };
};
r('GET', '/api/public', 0, pub);
r('POST', '/api/join', 0, (b, m, u, ip) => {
  if (rate('join:' + ip, 20, 6e5)) throw E(429, 'too_many');
  if (!openState().open) throw E(403, 'closed');
  hit('join:' + ip);
  const digits = String(b.phone || '').replace(/\D/g, '');
  if (digits.length < 8) throw E(400, 'phone_required');
  return add(b, 'qr');
});
r('GET', '/api/ticket/(\\w+)', 0, (b, m) => view(find(m[1])));
r('POST', '/api/ticket/(\\w+)/leave', 0, (b, m) => {
  const e = find(m[1]);
  if (e.status === 'waiting' || e.status === 'called') { e.status = 'left'; e.endedAt = Date.now(); save(); notify('left', e); }
  return { ok: 1 };
});

r('POST', '/api/auth/staff', 1, () => ({ ok: 1 }));
r('POST', '/api/auth/admin', 2, () => ({ ok: 1 }));

r('GET', '/api/host/queue', 1, () => {
  const st = openState(), s = db.settings;
  return { entries: views(), enabled: s.open, open: st.open, until: st.until || null, next: st.open ? null : nextOpen(), stats: todayStats(), now: Date.now() };
});
r('POST', '/api/host/add', 1, b => add(b, 'host'));
r('POST', '/api/host/open', 1, b => { db.settings.open = !!b.open; save(); return { ok: 1 }; });
r('POST', '/api/host/scan', 1, b => {
  const c = String(b.code || '').trim();
  const e = active().find(x => x.id === c || x.code === c.toUpperCase());
  if (!e) throw E(404, 'ticket_used');
  e.status = 'seated'; e.seatedAt = Date.now(); save(); notify('seated', e); return view(e);
});
r('POST', '/api/host/(\\w+)/(call|seat|noshow|remove)', 1, (b, m) => {
  const e = find(m[1]), a = m[2], n = Date.now();
  if (a === 'call') { e.status = 'called'; e.calledAt = n; notify('called', e); }
  else if (a === 'seat') { e.status = 'seated'; e.seatedAt = n; notify('seated', e); }
  else { e.status = a === 'noshow' ? 'noshow' : 'left'; e.endedAt = n; }
  save(); return { ok: 1 };
});

const adminSettings = () => ({ ...db.settings, logo: logoUrl() });
r('GET', '/api/admin/settings', 2, adminSettings);
r('PUT', '/api/admin/settings', 2, b => {
  if (!/^[a-z0-9-]{3,60}$/.test(b.slug || '')) throw E(400, 'slug_bad');
  if (!/^#[0-9a-fA-F]{6}$/.test(b.color || '')) throw E(400, 'color_bad');
  const name = String(b.name || '').trim().slice(0, 60); if (!name) throw E(400, 'name_required');
  if (typeof b.tz !== 'string') throw E(400, 'tz_bad');
  try { new Intl.DateTimeFormat('en', { timeZone: b.tz }); } catch { throw E(400, 'tz_bad'); }
  if (!Array.isArray(b.hours) || b.hours.length !== 7) throw E(400, 'hours_bad');
  const hours = b.hours.map(d => {
    const rs = Array.isArray(d && d.ranges) ? d.ranges : [];
    if (rs.length > 4 || !rs.every(x => x && HHMM.test(x.from) && HHMM.test(x.to))) throw E(400, 'hours_bad');
    return { ranges: rs.map(x => ({ from: x.from, to: x.to })) };
  });
  let logo = db.settings.logo;
  if (b.logo === '') logo = '';
  else if (b.logo && b.logo !== 'keep') {
    if (!/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(b.logo) || b.logo.length > 250000) throw E(400, 'logo_bad');
    logo = b.logo;
  }
  const bt = b.button || {}, url = String(bt.url || '').trim();
  if (url && !/^https?:\/\/\S+$/i.test(url)) throw E(400, 'url_bad');
  const clamp = (v, a, z, d) => Math.min(z, Math.max(a, +v || d));
  db.settings = {
    ...db.settings, slug: b.slug, name, color: b.color, tz: b.tz, hours, logo, open: !!b.open,
    mode: b.mode === 'always' ? 'always' : 'schedule', grace: clamp(b.grace, 1, 60, 5), avgMin: clamp(b.avgMin, 1, 60, 5),
    button: { label: String(bt.label || '').trim().slice(0, 30), url: url.slice(0, 300) }
  };
  setLogoVer(); save(); return adminSettings();
});
r('GET', '/api/admin/history', 2, (b, m, u) => {
  const days = [...new Set(db.entries.map(e => e.day))].sort().reverse().slice(0, 90);
  const day = /^\d{4}-\d\d-\d\d$/.test(u.searchParams.get('day') || '') ? u.searchParams.get('day') : (days[0] || dateOf(Date.now()));
  const g = gapMin(), now = Date.now(), A = active();
  const entries = db.entries.filter(e => e.day === day).sort((a, b) => a.joined - b.joined)
    .map(e => mk(e, A.findIndex(x => x.id === e.id) + 1, g, now));
  return { days, day, entries };
});
r('GET', '/api/admin/summary', 2, () => {
  const out = [];
  for (let i = 6; i >= 0; i--) {
    const d = dateOf(Date.now() - i * 864e5), t = db.entries.filter(e => e.day === d);
    out.push({ day: d, joined: t.length, seated: t.filter(e => e.status === 'seated').length, noshow: t.filter(e => e.status === 'noshow').length });
  }
  return { days: out, stats: todayStats() };
});

/* ───────────── http ───────────── */
const send = (s, c, o) => { s.writeHead(c, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }); s.end(JSON.stringify(o)); };
const ipOf = q => String(q.headers['x-forwarded-for'] || q.socket.remoteAddress || '').split(',')[0].trim();

function apiCall(q, s, u) {
  let body = '', over = false;
  q.on('data', d => { if (over) return; body += d; if (body.length > 3e5) { over = true; send(s, 413, { error: 'too_big' }); q.destroy(); } });
  q.on('end', () => {
    if (over) return;
    try {
      tick();
      const route = R.find(x => x.m === q.method && x.re.test(u.pathname));
      if (!route) return send(s, 404, { error: 'not_found' });
      const ip = ipOf(q), pin = q.headers['x-pin'];
      if (route.lvl) {
        if (rate('pin:' + ip, 10, 6e5)) return send(s, 429, { error: 'too_many' });
        if (level(pin) < route.lvl) { if (pin) hit('pin:' + ip); return send(s, 401, { error: 'bad_pin' }); }
      }
      if (!process.env.PUBLIC_URL) origin = (q.headers['x-forwarded-proto'] || 'http') + '://' + q.headers.host;
      let b = {}; if (body) { try { b = JSON.parse(body); } catch { throw E(400, 'bad_json'); } }
      send(s, 200, route.fn(b, route.re.exec(u.pathname), u, ip));
    } catch (e) { send(s, e.c || 500, { error: e.c ? e.message : 'server' }); if (!e.c) console.error(e); }
  });
}

const MT = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon' };
function serve(u, s) {
  const p = u.pathname;
  if (p === '/logo') {
    const m = /^data:(image\/\w+);base64,(.+)$/.exec(db.settings.logo || '');
    if (!m) { s.writeHead(404); return s.end(); }
    s.writeHead(200, { 'content-type': m[1], 'cache-control': 'public,max-age=31536000,immutable' });
    return s.end(Buffer.from(m[2], 'base64'));
  }
  let f = path.normalize(path.join(PUB, p));
  const isPage = !f.startsWith(PUB) || !fs.existsSync(f) || fs.statSync(f).isDirectory();
  if (isPage) f = path.join(PUB, p === '/admin' || p.startsWith('/admin/') ? 'admin.html' : p === '/host' || p === '/host/' ? 'host.html' : 'index.html');
  const ext = path.extname(f);
  s.writeHead(200, {
    'content-type': MT[ext] || 'application/octet-stream', 'cache-control': ext === '.html' || ext === '.js' || ext === '.css' ? 'no-cache' : 'public,max-age=3600',
    'x-content-type-options': 'nosniff', 'referrer-policy': 'same-origin', 'x-frame-options': 'SAMEORIGIN'
  });
  fs.createReadStream(f).pipe(s);
}
http.createServer((q, s) => {
  const u = new URL(q.url, 'http://x');
  if (u.pathname.startsWith('/api/')) return apiCall(q, s, u);
  serve(u, s);
}).listen(PORT, () => console.log('Queue platform on http://localhost:' + PORT));
