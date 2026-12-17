'use strict';
let timers = [];
const clearTimers = () => { timers.forEach(clearInterval); timers = []; keepAwake(false); };
const A = $('#app');
const go = (p, rep) => { history[rep ? 'replaceState' : 'pushState']({}, '', p); route(); };

const FIG = '<svg viewBox="0 0 30 44" fill="currentColor"><circle cx="15" cy="8" r="6"/><path d="M3 44V26a12 12 0 0 1 24 0v18z"/></svg>';
const person = (cls, label) => h('div', { class: 'p ' + cls }, h('div', { html: FIG }), label ? h('span', {}, label) : '');
const NP = () => 'Notification' in window ? Notification.permission : 'unsupported';

function Header(P, rerender) {
  return h('header', { class: 'gh' }, h('div', { class: 'gbrand' }, logoEl(P), P.name),
    h('div', { class: 'gtools' }, h('button', { class: 'ib', onclick: () => { toggleDark(); rerender(); } }, ic(document.body.classList.contains('dark') ? 'sun' : 'moon')), langMenu(rerender)));
}
function closedLine(P) {
  if (P.open) return h('small', { class: 'ok' }, '● ' + t('open') + (P.until ? ' · ' + t('untilT', fmtHM(P.until)) : ''));
  const n = P.next, d = n ? (n.off === 0 ? t('today') : n.off === 1 ? t('tomorrow') : new Intl.DateTimeFormat(loc(), { timeZone: TZ, weekday: 'long' }).format(nowS() + n.off * 864e5)) : '';
  return h('small', { class: 'bad' }, '● ' + t('closed') + (n ? ' · ' + t('opensAt', d, fmtHM(n.from)) : ''));
}

async function Join(A, slug) {
  const P = await api('/api/public'); applyBrand(P);
  if (P.slug !== slug) return A.replaceChildren(h('div', { class: 'gwrap' }, h('div', { class: 'gcard c' }, t('badLink'))));
  const id = localStorage.tid;
  if (id) { try { const k = await api('/api/ticket/' + id); if (k.status === 'waiting' || k.status === 'called') return go(`/q/${P.slug}/t/${id}`, 1); } catch { } }
  const f = { name: '', seats: 2, cc: '+964', phone: '' }; let step = 1; const card = h('div', { class: 'gcard' });
  const draw = () => {
    const dots = h('div', { class: 'dots' }, h('i', { class: step === 1 ? 'on' : '' }), h('i', { class: step === 2 ? 'on' : '' }));
    if (step === 1) {
      const b = h('button', { class: 'btn brand', disabled: !f.name.trim(), onclick: () => { step = 2; draw(); } }, t('cont'));
      card.replaceChildren(h('div', { class: 'between' }, dots, h('small', {}, t('step', 1))),
        h('label', { class: 'l' }, t('name')), h('input', { class: 'in', placeholder: t('yname'), value: f.name, oninput: e => { f.name = e.target.value; b.disabled = !f.name.trim(); } }),
        h('label', { class: 'l' }, t('seats')), stepper(f.seats, 1, 20, v => v, v => f.seats = v), b);
    } else {
      const err = h('small', { class: 'bad' });
      const b = h('button', { class: 'btn brand', disabled: true, onclick: async () => { b.disabled = true; try { const k = await api('/api/join', { name: f.name, seats: f.seats, phone: fullPhone(f) }); localStorage.tid = k.id; go(`/q/${P.slug}/t/${k.id}`); } catch (e) { err.textContent = errMsg(e); b.disabled = false; } } }, t('join'));
      f.ch = () => { b.disabled = !P.open || fullPhone(f).replace(/\D/g, '').length < 9; };
      card.replaceChildren(h('div', { class: 'between' }, h('a', { href: '#', onclick: e => { e.preventDefault(); step = 1; draw(); }, style: 'text-decoration:none;color:var(--ink);display:inline-flex;gap:6px;align-items:center;font-weight:600' }, h('span', { class: 'flip' }, ic('back')), t('back')), h('small', {}, t('step', 2))),
        h('label', { class: 'l' }, t('phone')), phoneRow(f), h('small', { style: 'display:block;margin-top:8px' }, t('waNote')), err, b);
    }
  };
  draw();
  A.replaceChildren(Header(P, route), h('main', { class: 'gwrap' }, h('h1', {}, t('join')),
    h('div', { class: 'gcard' }, h('b', {}, P.waiting ? t('waiting', P.waiting) : t('none')), h('br'), closedLine(P),
      P.open ? h('div', { style: 'margin-top:10px;display:flex;gap:8px;align-items:center' }, ic('clock'), h('small', {}, t('est') + ': '), h('b', { class: 'num' }, fmt(P.eta))) : ''),
    card));
}

async function Ticket(A, slug, id) {
  const P = await api('/api/public'); applyBrand(P);
  const main = h('main', { class: 'gwrap' }); let K = null, ask = false;
  const seen = new Set(JSON.parse(sessionStorage['n_' + id] || '[]'));
  const once = key => { if (seen.has(key)) return false; seen.add(key); sessionStorage['n_' + id] = JSON.stringify([...seen]); return true; };
  const mark = key => { seen.add(key); sessionStorage['n_' + id] = JSON.stringify([...seen]); };
  const note = (title, body, kind, tag) => { toast(title + ' — ' + body, 'alert', 7000); pushNote(title, body, tag + id, kind, P.logo); };

  /* the three countdown alerts: start, halfway, one minute before the end */
  function alerts() {
    if (!K) return;
    if (K.status === 'waiting' && K.pos > 0 && K.pos <= 2 && once('near' + K.pos)) return note(t('nNearT'), t('nNearB', K.pos), 'soft', 'near');
    if (K.status !== 'called') return;
    const total = K.grace * 6e4, end = K.graceEnd, left = end - nowS(), endTm = fmt(end);
    if (once('start')) note(t('nCalledT'), t('nCalledB', K.grace, endTm), 'start', 'cd');
    if (left <= 0) { if (once('exp')) note(t('nExpT'), t('nExpB'), 'soft', 'cd'); return; }
    if (total > 60e3 && left <= 60e3 && once('last')) { mark('mid'); return note(t('nLastT'), t('nLastB', endTm), 'last', 'cd'); }
    if (total > 120e3 && left <= total / 2 && once('mid')) note(t('nMidT'), t('nMidB', clockMS(left), endTm), 'mid', 'cd');
  }

  const draw = () => {
    const k = K, act = k.status === 'waiting' || k.status === 'called';
    const msg = { seated: t('seated'), noshow: t('noshow'), left: t('left') }[k.status];
    const notif = NP();
    const cards = [];
    cards.push(h('div', { class: 'gcard' }, act ? [
      k.status === 'called'
        ? [h('div', { class: 'note hot' }, t('called', k.grace)),
        h('div', { class: 'cdwrap cdbig' }, h('small', {}, t('timeLeft')), h('span', { class: 'cd', 'data-cd': k.graceEnd, 'data-total': k.grace * 6e4 }, clockMS(k.graceEnd - nowS())), h('b', {}, t('before', fmt(k.graceEnd, true))), h('div', { class: 'cdbar' }, h('i', { style: 'width:100%' })))]
        : [h('div', { class: 'big' }, ordinal(k.pos)), h('p', { class: 'c', style: 'margin:6px 0' }, t('place')), h('div', { class: 'note' }, k.pos === 1 ? t('first') : t('ahead', k.pos - 1)),
        h('div', { class: 'info' }, h('div', {}, h('small', {}, t('eta')), h('b', { class: 'num' }, fmt(k.eta)), h('small', {}, ' · ' + (k.eta - nowS() < 45e3 ? t('etaNow') : t('etaIn', Math.max(1, Math.round((k.eta - nowS()) / 6e4)))))), h('div', {}, h('small', {}, t('joinedAt')), h('b', { class: 'num' }, fmt(k.joined, true))))],
      h('div', { class: 'qrbox' }, h('button', { onclick: zoom, 'aria-label': t('zoom') }, h('div', { html: QR.svg(k.id, 200) }))), h('p', { class: 'c', style: 'margin:0' }, h('small', {}, t('showqr'))),
      h('div', { class: 'line' }, person('host', t('host')), Array.from({ length: Math.min(Math.max(k.pos - 1, 0), 12) }, () => person('')), person('me', t('you')))
    ] : [h('div', { class: 'note' }, msg), h('button', { class: 'btn brand', onclick: () => go(`/q/${P.slug}`) }, t('again'))]));
    if (act) {
      cards.push(h('div', { class: 'gcard tk', style: 'padding:0' }, h('div', { class: 'a' }, h('b', {}, k.name), h('div', { class: 'meta' }, ic('users', 16), `${t('partySize')}: `, h('b', {}, k.seats)), h('div', { class: 'meta' }, ic('phone', 16), h('span', { class: 'ph' }, k.phone))), h('div', { class: 'b' }, h('small', {}, t('ticket')), h('code', {}, k.code))));
      cards.push(h('div', { class: 'gcard' }, notif === 'granted' ? h('b', { class: 'ok' }, t('notifOk')) : notif === 'denied' || notif === 'unsupported' ? h('small', {}, t('notifNo')) : h('div', {}, h('p', { style: 'margin:0 0 12px' }, t('notifHint')), h('button', { class: 'btn brand', style: 'margin:0', onclick: async () => { await askNotify(); if (NP() === 'granted') pushNote(t('notifOk'), '', 'test' + id, 'soft', P.logo); draw(); } }, ic('bell'), t('notifOn')))));
      if (P.button) cards.push(h('a', { class: 'btn ghost', style: 'text-decoration:none;margin:14px 0', href: P.button.url, target: '_blank', rel: 'noopener' }, ic('ext'), P.button.label || t('menu')));
      cards.push(h('div', { class: 'gcard' }, ask ? [h('b', {}, t('leaveQ')), h('div', { class: 'row2', style: 'margin-top:14px' }, h('button', { class: 'btn ghost', style: 'color:var(--bad)', onclick: async () => { await api(`/api/ticket/${id}/leave`, {}); ask = false; await poll(); } }, t('yes')), h('button', { class: 'btn brand', onclick: () => { ask = false; draw(); } }, t('stay')))]
        : h('button', { class: 'btn ghost', style: 'margin:0', onclick: () => { ask = true; draw(); } }, t('leave'))));
    }
    main.replaceChildren(...cards);
  };
  const zoom = () => modal(K.name, K.code, 'qr', null, h('div', { class: 'qrbox' }, h('div', { html: QR.svg(K.id, 300), style: 'background:#fff;padding:12px;border-radius:14px' })), h('p', { class: 'c' }, h('small', {}, t('zoom'))));

  const poll = async () => {
    try { K = await api('/api/ticket/' + id); } catch { localStorage.removeItem('tid'); return go(`/q/${P.slug}`, 1); }
    const act = K.status === 'waiting' || K.status === 'called'; if (!act) localStorage.removeItem('tid');
    keepAwake(K.status === 'called' || (act && NP() === 'granted'));
    if (!ask) draw(); alerts();
  };
  A.replaceChildren(Header(P, route), main);
  await poll();
  timers.push(setInterval(poll, 3000), setInterval(alerts, 1000));
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { poll(); } });
}

async function route() {
  clearTimers(); applyLang(); const p = location.pathname; A.replaceChildren(); let m;
  try {
    if (m = p.match(/^\/q\/([^/]+)\/t\/(\w+)$/)) await Ticket(A, m[1], m[2]);
    else if (m = p.match(/^\/q\/([^/]+)$/)) await Join(A, m[1]);
    else { const P = await api('/api/public'); go('/q/' + P.slug, 1); }
  } catch (e) { A.append(h('p', { class: 'gwrap c' }, errMsg(e))); }
}
addEventListener('popstate', route); route();
