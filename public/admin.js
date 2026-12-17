'use strict';
const PIN_KEY = 'adminPin';
const A = $('#app');
let P, S, timer, mainEl, sideEl, scrimEl, navLinks = [];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const NAV = [['/admin', 'home', 'navHome'], ['/admin/history', 'history', 'navHist'], ['/admin/settings', 'gear', 'navSet']];
const go = p => { history.pushState({}, '', p); route(); };
const rerender = () => { shell(); route(); };

async function boot() {
  applyLang(); P = await api('/api/public'); applyBrand(P);
  if (!await pinGate(A, 'adminPin', '/api/auth/admin', null)) return;
  shell(); route();
}

function shell() {
  const closeSide = () => { sideEl.classList.remove('open'); scrimEl.classList.remove('open'); };
  navLinks = NAV.map(([p, icn, k]) => h('a', { href: p, 'data-p': p, onclick: e => { e.preventDefault(); closeSide(); go(p); } }, ic(icn), t(k)));
  sideEl = h('aside', { class: 'side' },
    h('div', { class: 'who' }, h('span', { class: 'av' }, P.logo ? h('img', { src: P.logo, alt: '' }) : (P.name[0] || 'Q').toUpperCase()), h('div', {}, h('b', {}, t('dash')), h('small', {}, P.name))),
    h('nav', { class: 'nav' }, navLinks), h('div', { class: 'sp' }),
    h('a', { class: 'ib', href: '/host', style: 'justify-content:flex-start;height:46px;gap:12px' }, ic('ext'), t('openHost')),
    h('button', { class: 'ib', style: 'justify-content:flex-start;height:46px;gap:12px', onclick: () => { localStorage.removeItem('adminPin'); location.reload(); } }, ic('logout'), t('logout')));
  scrimEl = h('div', { class: 'scrim', onclick: closeSide });
  mainEl = h('div', { class: 'pg', id: 'pg' });
  A.replaceChildren(h('div', { class: 'app' }, sideEl, scrimEl,
    h('div', { class: 'main' },
      h('div', { class: 'tb' },
        h('div', { class: 'l' }, h('button', { class: 'ib', onclick: () => { sideEl.classList.toggle('open'); scrimEl.classList.toggle('open'); } }, ic('menu')), h('span', { class: 'chip' }, ic('building', 18), h('span', { class: 't' }, P.name), ic('down', 14))),
        h('div', { class: 'r', style: 'position:relative' }, h('button', { class: 'ib', onclick: () => { toggleDark(); rerender(); } }, ic(document.body.classList.contains('dark') ? 'sun' : 'moon')), langMenu(rerender))),
      mainEl)));
}

function route() {
  clearInterval(timer); applyLang();
  const p = location.pathname.replace(/\/$/, '') || '/admin';
  navLinks.forEach(a => a.classList.toggle('on', a.dataset.p === p));
  const fn = p === '/admin/settings' ? Settings : p === '/admin/history' ? History : Home;
  Promise.resolve(fn()).catch(e => { if (e.status === 401) { localStorage.removeItem('adminPin'); location.reload(); } else mainEl.replaceChildren(h('p', { class: 'c' }, errMsg(e))); });
}
addEventListener('popstate', route);

const head = (title, sub, crumb) => [crumb ? h('a', { class: 'crumb', href: crumb, onclick: e => { e.preventDefault(); go(crumb); } }, h('span', { class: 'flip' }, ic('back', 16)), t('queue')) : '', h('h1', {}, title), h('p', { class: 'sub' }, sub)];

/* ───────── Home: live queue ───────── */
async function Home() {
  const draw = async () => {
    const [q, sm] = await Promise.all([api('/api/host/queue'), api('/api/admin/summary')]);
    const s = q.stats, max = Math.max(1, ...sm.days.map(d => d.joined));
    const stat = (v, k) => h('div', { class: 'stat' }, h('small', {}, k), h('b', {}, v));
    const wd = d => new Intl.DateTimeFormat(loc(), { weekday: 'short', timeZone: 'UTC' }).format(new Date(d + 'T00:00:00Z'));
    const rows = q.entries.map(e => h('tr', {},
      h('td', {}, h('b', {}, e.code)), h('td', {}, e.name), h('td', {}, e.seats), h('td', { class: 'ph' }, e.phone || '–'),
      h('td', { class: 'num' }, fmt(e.joined, true)),
      h('td', { class: 'num' }, e.status === 'called' ? h('span', {}, h('span', { class: 'cd', 'data-cd': e.graceEnd }, clockMS(e.graceEnd - nowS())), ' → ' + fmt(e.graceEnd, true)) : fmt(e.eta)),
      h('td', {}, statusBadge(e)), h('td', {}, staffActs(e, P, draw))));
    mainEl.replaceChildren(...head(t('navHome'), t('homeSub')),
      h('div', { class: 'stat-grid' }, stat(s.waiting, t('inq')), stat(s.joined, t('sJoined')), stat(s.seated, t('seatedT')), stat(s.noshow, t('nos')), stat(s.avg == null ? '–' : t('min', s.avg), t('avg')), stat(s.gap, t('sGap'))),
      h('div', { class: 'two' },
        h('div', { class: 'sec' }, h('div', { class: 'between' }, h('b', { style: 'font-size:17px' }, t('liveT')), h('label', { class: 'row' }, h('small', {}, q.enabled ? t('openT') : t('closedT')), toggle(q.enabled, async v => { await api('/api/host/open', { open: v }); draw(); }))),
          h('div', { class: 'row', style: 'margin:12px 0' }, h('button', { class: 'btn sm', onclick: () => addGuestModal(P, draw) }, ic('userplus', 18), t('add')), h('button', { class: 'btn sm green', onclick: () => scanModal(draw) }, ic('qr', 18), t('scan'))),
          q.entries.length ? h('div', { class: 'tw compact' }, h('table', {}, h('thead', {}, h('tr', {}, ['#', t('colName'), t('colSeats'), t('colPhone'), t('colJoined'), t('colEta'), t('colStatus'), ''].map(x => h('th', {}, x)))), h('tbody', {}, rows)))
            : h('div', { class: 'empty' }, h('span', { class: 'icbox' }, ic('users', 26)), h('b', {}, t('empty')), h('br'), h('small', {}, t('emptyS')))),
        h('div', { class: 'sec' }, h('b', { style: 'font-size:17px' }, t('chartT')), h('div', { class: 'chart' }, sm.days.map(d => h('div', {}, h('span', {}, d.joined), h('i', { style: `height:${Math.round(d.joined / max * 100)}%` }), h('span', {}, wd(d.day))))))));
  };
  await draw(); timer = setInterval(() => draw().catch(() => { }), 4000);
}

/* ───────── History ───────── */
async function History(day) {
  const r = await api('/api/admin/history' + (day ? '?day=' + day : ''));
  const rows = r.entries.map(e => {
    const end = e.seatedAt || e.endedAt;
    return h('tr', {}, h('td', {}, h('b', {}, e.code)), h('td', {}, e.name), h('td', {}, e.seats), h('td', { class: 'ph' }, e.phone || '–'),
      h('td', { class: 'num' }, fmt(e.joined, true)), h('td', { class: 'num' }, e.calledAt ? fmt(e.calledAt, true) : '–'), h('td', { class: 'num' }, end ? fmt(end, true) : '–'),
      h('td', { class: 'num' }, end ? t('min', minsBetween(e.joined, end)) : '–'), h('td', {}, statusBadge(e)));
  });
  const csv = () => {
    const st = e => t({ waiting: 'stWaiting', called: 'stCalled', seated: 'stSeated', noshow: 'stNoshow', left: 'stLeft' }[e.status]);
    const q = v => '"' + String(v ?? '').replace(/"/g, '""') + '"';
    const lines = [[t('colName'), t('colSeats'), t('colPhone'), t('colJoined'), t('colCalled'), t('colEnd'), t('colWait'), t('colStatus'), '#'].map(q).join(',')];
    for (const e of r.entries) { const end = e.seatedAt || e.endedAt; lines.push([e.name, e.seats, e.phone, fmt(e.joined, true), e.calledAt ? fmt(e.calledAt, true) : '', end ? fmt(end, true) : '', end ? minsBetween(e.joined, end) : '', st(e), e.code].map(q).join(',')); }
    const a = h('a', { href: URL.createObjectURL(new Blob(['\ufeff' + lines.join('\n')], { type: 'text/csv;charset=utf-8' })), download: `queue-${r.day}.csv` }); a.click();
  };
  const sel = h('select', { class: 'in', style: 'width:200px', onchange: e => History(e.target.value) }, (r.days.includes(r.day) ? r.days : [r.day, ...r.days]).map(d => h('option', { value: d, selected: d === r.day }, d)));
  mainEl.replaceChildren(...head(t('navHist'), t('histSub')),
    h('div', { class: 'sec' }, h('div', { class: 'between', style: 'margin-bottom:14px' }, h('div', { class: 'row' }, h('b', {}, t('day')), sel), h('button', { class: 'btn sm ghost', onclick: csv, disabled: !r.entries.length }, ic('download', 18), t('exportCsv'))),
      r.entries.length ? h('div', { class: 'tw' }, h('table', {}, h('thead', {}, h('tr', {}, ['#', t('colName'), t('colSeats'), t('colPhone'), t('colJoined'), t('colCalled'), t('colEnd'), t('colWait'), t('colStatus')].map(x => h('th', {}, x)))), h('tbody', {}, rows)))
        : h('p', { class: 'c mut', style: 'padding:30px' }, t('noData'))));
}

/* ───────── Settings (queue setup) ───────── */
const TZS = ['Asia/Baghdad', 'Asia/Dubai', 'Asia/Riyadh', 'Asia/Kuwait', 'Asia/Qatar', 'Asia/Bahrain', 'Asia/Muscat', 'Asia/Amman', 'Asia/Beirut', 'Asia/Damascus', 'Africa/Cairo', 'Europe/Istanbul', 'Asia/Tehran', 'Europe/London', 'UTC'];
const ORDER = [6, 0, 1, 2, 3, 4, 5];
const secHead = (icn, title, desc) => h('div', { class: 'sec-h' }, h('span', { class: 'icbox' }, ic(icn)), h('div', {}, h('b', {}, title), h('small', {}, desc)));

async function Settings() {
  S = await api('/api/admin/settings'); S.logoData = undefined;
  const bar = h('div', { class: 'savebar', hidden: true });
  const mark = () => { bar.hidden = false; };
  const url = () => location.origin + '/q/' + S.slug;

  /* link + qr */
  const qrEl = h('div', { class: 'qrs', html: QR.svg(url(), 170) });
  const urlIn = h('input', { class: 'in', readOnly: true, value: url() });
  const refreshLink = () => { qrEl.innerHTML = QR.svg(url(), 170); urlIn.value = url(); };
  const dl = () => { h('a', { href: URL.createObjectURL(new Blob([QR.svg(url(), 512)], { type: 'image/svg+xml' })), download: S.slug + '.svg' }).click(); };
  const pr = () => { const w = window.open('', '_blank'); if (w) { w.document.write(`<body style="text-align:center;font-family:sans-serif;padding:40px"><h1>${esc(S.name)}</h1>${QR.svg(url(), 360)}<p dir="ltr">${esc(url())}</p>`); w.document.close(); w.print(); } };
  const linkSec = h('div', { class: 'sec' }, secHead('qr', t('linkT'), t('linkD')),
    h('div', { class: 'linkrow' }, h('div', { class: 'grow' },
      h('div', { class: 'urlrow' }, urlIn, h('button', { class: 'btn green sm', style: 'height:48px', onclick: () => { navigator.clipboard && navigator.clipboard.writeText(url()); toast(t('copied')); } }, ic('copy', 18), t('copy')), h('button', { class: 'ib', style: 'height:48px', onclick: dl, title: t('dl') }, ic('download')), h('button', { class: 'ib', style: 'height:48px', onclick: pr, title: t('print') }, ic('printer'))),
      h('label', { class: 'l', style: 'margin-top:0' }, t('slug')), h('small', { style: 'display:block;margin-bottom:8px' }, t('slugD')),
      h('div', { class: 'slug' }, h('span', {}, location.host + '/q/'), h('input', { value: S.slug, spellcheck: false, oninput: e => { S.slug = e.target.value.toLowerCase().trim(); refreshLink(); mark(); } }))), qrEl));

  /* three small cards */
  const accept = h('div', { class: 'sec' }, secHead('building', t('accept'), t('acceptD')),
    h('label', { class: 'row card', style: 'margin:0;padding:12px 14px;box-shadow:none' }, toggle(S.open, v => { S.open = v; mark(); }), h('b', {}, t('openT'))));
  const grace = h('div', { class: 'sec' }, secHead('clock', t('graceT'), t('graceD')), stepper(S.grace, 1, 60, v => t('mins', v), v => { S.grace = v; mark(); }));
  const dname = h('div', { class: 'sec' }, secHead('type', t('dname'), t('dnameD')), h('input', { class: 'in', value: S.name, oninput: e => { S.name = e.target.value; mark(); } }));

  /* hours */
  const hoursBox = h('div', {});
  const rangeRow = (d, r, i) => h('div', { class: 'rng' },
    h('input', { type: 'time', value: r.from, onchange: e => { r.from = e.target.value || r.from; mark(); drawHours(); } }), '–',
    h('input', { type: 'time', value: r.to, onchange: e => { r.to = e.target.value || r.to; mark(); drawHours(); } }),
    r.to <= r.from ? h('span', { class: 'nextday' }, t('nextDay')) : '',
    h('button', { class: 'ib', onclick: () => { d.ranges.splice(i, 1); mark(); drawHours(); }, title: t('rm') }, ic('x', 16)));
  const drawHours = () => hoursBox.replaceChildren(...ORDER.map(dow => {
    const d = S.hours[dow];
    return h('div', { class: 'day' }, h('b', {}, t('days')[dow]),
      h('div', {}, d.ranges.length ? d.ranges.map((r, i) => rangeRow(d, r, i)) : h('div', { class: 'mut', style: 'padding:10px 0' }, t('dayClosed'))),
      d.ranges.length < 4 ? h('button', { class: 'btn sm ghost', onclick: () => { const last = d.ranges[d.ranges.length - 1]; d.ranges.push(last ? { from: '18:00', to: '23:00' } : { from: '12:00', to: '23:00' }); mark(); drawHours(); } }, ic('plus', 16), t('addHours')) : h('span'));
  }));
  const modesBox = h('div', { class: 'modes' });
  const drawModes = () => { modesBox.replaceChildren(
    h('div', { class: 'mode' + (S.mode === 'always' ? ' on' : ''), onclick: () => { S.mode = 'always'; mark(); drawModes(); } }, h('i'), t('always')),
    h('div', { class: 'mode' + (S.mode === 'schedule' ? ' on' : ''), onclick: () => { S.mode = 'schedule'; mark(); drawModes(); } }, h('i'), t('sched'))); hoursBox.style.display = S.mode === 'schedule' ? '' : 'none'; };
  drawHours(); drawModes();
  const hoursSec = h('div', { class: 'sec' }, secHead('clock', t('hoursT'), t('hoursD')), modesBox, hoursBox);

  /* color + logo */
  const hex = h('input', { class: 'in', value: S.color, maxlength: 7, oninput: e => { if (/^#[0-9a-fA-F]{6}$/.test(e.target.value)) { S.color = e.target.value; col.value = S.color; document.documentElement.style.setProperty('--brand', S.color); mark(); } } });
  const col = h('input', { type: 'color', value: S.color, oninput: e => { S.color = e.target.value; hex.value = S.color; document.documentElement.style.setProperty('--brand', S.color); mark(); } });
  const logoBox = h('div', { class: 'logo-box' }), file = h('input', { type: 'file', accept: 'image/*', hidden: true });
  const drawLogo = () => logoBox.replaceChildren(S.logo ? h('img', { src: S.logo, alt: '' }) : ic('image', 40));
  drawLogo();
  file.addEventListener('change', () => {
    const f = file.files[0]; if (!f) return; const img = new Image();
    img.onload = () => {
      const sc = Math.min(1, 256 / Math.max(img.width, img.height)), c = document.createElement('canvas'); c.width = Math.round(img.width * sc); c.height = Math.round(img.height * sc);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      let d = c.toDataURL('image/png'); if (d.length > 240000) d = c.toDataURL('image/jpeg', .85);
      S.logoData = d; S.logo = d; drawLogo(); mark(); URL.revokeObjectURL(img.src);
    };
    img.src = URL.createObjectURL(f);
  });
  const colorSec = h('div', { class: 'sec' }, secHead('palette', t('colorT'), t('colorD')),
    h('div', { class: 'linkrow', style: 'align-items:center;flex-direction:row-reverse' }, h('div', { class: 'grow' }, h('label', { class: 'l', style: 'margin-top:0' }, t('color')), h('div', { class: 'colrow' }, col, hex)),
      h('div', { style: 'text-align:center' }, logoBox, file, h('div', { class: 'row', style: 'margin-top:10px;justify-content:center' },
        h('button', { class: 'btn sm ghost', onclick: () => file.click() }, ic('upload', 16), S.logo ? t('logoChange') : t('logoUp')),
        h('button', { class: 'btn sm ghost', onclick: () => { S.logo = ''; S.logoData = ''; drawLogo(); mark(); } }, t('logoRm'))))));

  /* waiting-guest button */
  const btnSec = h('div', { class: 'sec' }, secHead('link', t('btnT'), t('btnD')),
    h('div', { class: 'row2', style: 'gap:16px' }, h('div', {}, h('label', { class: 'l', style: 'margin-top:0' }, t('btnLabel')), h('input', { class: 'in', value: S.button.label, placeholder: t('menu'), oninput: e => { S.button.label = e.target.value; mark(); } })),
      h('div', {}, h('label', { class: 'l', style: 'margin-top:0' }, t('btnUrl')), h('input', { class: 'in', style: 'direction:ltr', placeholder: 'https://', value: S.button.url, oninput: e => { S.button.url = e.target.value; mark(); } }))));

  /* time & estimates */
  const tzs = TZS.includes(S.tz) ? TZS : [S.tz, ...TZS];
  const timeSec = h('div', { class: 'sec' }, secHead('globe', t('timeT'), t('timeD')),
    h('div', { class: 'row2', style: 'gap:16px;align-items:start' }, h('div', {}, h('label', { class: 'l', style: 'margin-top:0' }, t('tz')), h('select', { class: 'in', style: 'direction:ltr', onchange: e => { S.tz = e.target.value; mark(); } }, tzs.map(z => h('option', { value: z, selected: z === S.tz }, z)))),
      h('div', {}, h('label', { class: 'l', style: 'margin-top:0' }, t('avgMin')), stepper(S.avgMin, 1, 60, v => t('mins', v), v => { S.avgMin = v; mark(); }), h('small', { style: 'display:block;margin-top:6px' }, t('avgMinD')))));

  /* save bar */
  const save = h('button', { class: 'btn', onclick: async () => {
    save.disabled = true;
    try { const r = await api('/api/admin/settings', { ...S, logo: S.logoData !== undefined ? S.logoData : 'keep' }, 'PUT'); toast(t('saved')); P = await api('/api/public'); applyBrand(P); rerender(); }
    catch (e) { toast(errMsg(e), '', 4000); save.disabled = false; }
  } }, t('save'));
  bar.append(h('span', { class: 'grow' }, t('unsaved')), h('button', { class: 'btn ghost sm', onclick: () => { rerender(); } }, t('cancel')), save);

  mainEl.replaceChildren(...head(t('setT'), t('setSub'), '/admin'), linkSec, h('div', { class: 'grid3' }, accept, grace, dname), hoursSec, colorSec, btnSec, timeSec, bar);
}

boot().catch(e => A.append(h('p', { class: 'c' }, errMsg(e))));
