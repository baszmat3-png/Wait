'use strict';
const PIN_KEY = 'staffPin';
const A = $('#app'); let timer, known = null;

async function Host() {
  clearInterval(timer); applyLang();
  const P = await api('/api/public'); applyBrand(P);
  const head = () => h('header', { class: 'th' }, h('div', { class: 'gbrand' }, logoEl(P), P.name),
    h('div', { class: 'tools', style: 'position:relative' }, h('button', { class: 'ib', onclick: () => { toggleDark(); Host(); } }, ic(document.body.classList.contains('dark') ? 'sun' : 'moon')), langMenu(Host)));
  if (!await pinGate(A, 'staffPin', '/api/auth/staff', head())) return;
  const main = h('main', { class: 'wrap' }); A.replaceChildren(head(), main);
  let q;

  const devOn = () => localStorage.devnotif === '1';
  const draw = async () => {
    try { q = await api('/api/host/queue'); } catch (e) { if (e.status === 401) { localStorage.removeItem('staffPin'); return Host(); } return; }
    const ids = new Set(q.entries.map(e => e.id));
    if (known && devOn()) for (const e of q.entries) if (!known.has(e.id)) pushNote(t('newGuest'), `${e.name} · ${e.seats}`, 'g' + e.id, 'soft', P.logo);
    known = ids;
    const s = q.stats;
    const sub = q.open ? (q.until ? t('untilT', fmtHM(q.until)) : t('openT'))
      : !q.enabled ? t('stopped') : t('outside') + (q.next ? ' · ' + t('opensAt', q.next.off === 0 ? t('today') : q.next.off === 1 ? t('tomorrow') : new Intl.DateTimeFormat(loc(), { timeZone: TZ, weekday: 'long' }).format(nowS() + q.next.off * 864e5), fmtHM(q.next.from)) : '');
    main.replaceChildren(
      h('div', { class: 'pg-h' }, h('span', { class: 'icbox' }, ic('list')), h('div', { class: 'grow' }, h('h1', {}, t('queue')), h('p', {}, t('queueSub'))),
        h('a', { class: 'ib', href: '/admin', title: t('dash') }, ic('gear'))),
      h('div', { class: 'cta' }, h('button', { class: 'btn', onclick: () => addGuestModal(P, draw) }, ic('userplus'), t('add')), h('button', { class: 'btn green', onclick: () => scanModal(draw) }, ic('qr'), t('scan'))),
      h('label', { class: 'card tg' }, h('div', { class: 'grow' }, h('b', {}, h('i', { class: 'dot' + (q.open ? '' : ' off') }), q.enabled ? t('openT') : t('closedT')), h('small', {}, sub)),
        toggle(q.enabled, async v => { await api('/api/host/open', { open: v }); draw(); })),
      h('label', { class: 'card tg' }, h('div', { class: 'grow' }, h('b', {}, ic('bell', 18), t('devNotif')), h('small', {}, t('devNotifSub'))),
        toggle(devOn(), async v => { if (v) { const r = await askNotify(); if (r === 'denied') toast(t('notifNo')); beep([660, 880]); } localStorage.devnotif = v ? '1' : '0'; draw(); })),
      h('div', { class: 'card stats' }, [[s.waiting, t('inq')], [s.seated, t('seatedT')], [s.noshow, t('nos')], [s.avg == null ? '–' : t('min', s.avg), t('avg')]].map(([n, k]) => h('div', {}, h('b', {}, n), h('small', {}, k)))),
      ...(q.entries.length ? q.entries.map(e => h('div', { class: 'card ent' }, h('span', { class: 'code' }, e.code),
        h('div', { class: 'i grow' }, h('b', {}, e.name), h('small', {}, `${e.seats} ${t('partySize')} · ${t('joinedT')} ${fmt(e.joined)} · ${t('ago', timeAgoMin(e))}`),
          e.status === 'called' ? h('small', {}, h('span', { class: 'cd', 'data-cd': e.graceEnd }, clockMS(e.graceEnd - nowS())), ' · ' + t('before', fmt(e.graceEnd, true))) : h('small', {}, `${t('eta')}: `, h('span', { class: 'num' }, fmt(e.eta))),
          e.phone ? h('small', { class: 'ph' }, e.phone) : ''),
        statusBadge(e), staffActs(e, P, draw)))
        : [h('div', { class: 'card empty' }, h('span', { class: 'icbox' }, ic('users', 26)), h('b', {}, t('empty')), h('br'), h('small', {}, t('emptyS')))]));
  };
  await draw(); timer = setInterval(draw, 3000);
}
Host().catch(e => A.append(h('p', { class: 'wrap c' }, errMsg(e))));
