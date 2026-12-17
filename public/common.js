'use strict';
const $ = (s, r = document) => r.querySelector(s), sleep = ms => new Promise(r => setTimeout(r, ms));
const PROPS = new Set(['value', 'checked', 'disabled', 'selected', 'readOnly']);
const h = (tag, a = {}, ...c) => {
  const e = document.createElement(tag), later = [];
  for (const k in a) {
    const v = a[k]; if (v == null || v === false) continue;
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'class') e.className = v;
    else if (k === 'html') e.innerHTML = v;
    else if (PROPS.has(k)) later.push([k, v]);
    else e.setAttribute(k, v === true ? '' : v);
  }
  (function add(x) { for (const y of x) { if (Array.isArray(y)) add(y); else if (y != null && y !== false) e.append(y.nodeType ? y : String(y)); } })(c);
  for (const [k, v] of later) e[k] = v;
  return e;
};

/* ───── icons ───── */
const IC = {
  plus: '<path d="M5 12h14M12 5v14"/>', minus: '<path d="M5 12h14"/>', x: '<path d="M18 6 6 18M6 6l12 12"/>', check: '<path d="M20 6 9 17l-5-5"/>',
  copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
  printer: '<path d="M6 9V2h12v7"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>',
  upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>',
  userplus: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M19 8v6M22 11h-6"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
  qr: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3M21 14v.01M14 21h3M21 17v4h-4"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
  home: '<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  history: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/>',
  bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>',
  link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
  moon: '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',
  menu: '<path d="M3 12h18M3 6h18M3 18h18"/>', down: '<path d="m6 9 6 6 6-6"/>', back: '<path d="M5 12h14m-7-7 7 7-7 7"/>',
  image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/>',
  palette: '<circle cx="13.5" cy="6.5" r=".5"/><circle cx="17.5" cy="10.5" r=".5"/><circle cx="8.5" cy="7.5" r=".5"/><circle cx="6.5" cy="12.5" r=".5"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.93 0 1.65-.75 1.65-1.69 0-.44-.18-.84-.44-1.13-.29-.29-.44-.65-.44-1.12a1.64 1.64 0 0 1 1.67-1.67h2c3.05 0 5.55-2.5 5.55-5.55C21.97 6 17.46 2 12 2z"/>',
  type: '<path d="M4 7V4h16v3M9 20h6M12 4v16"/>',
  building: '<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M9 22v-4h6v4M8 6h.01M16 6h.01M12 6h.01M12 10h.01M12 14h.01M16 10h.01M16 14h.01M8 10h.01M8 14h.01"/>',
  globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
  phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/>',
  wa: '<path d="M21 11.5a8.4 8.4 0 0 1-12.4 7.4L3 21l2.1-5.5A8.4 8.4 0 1 1 21 11.5z"/>',
  ext: '<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14 21 3"/>',
  seat: '<path d="M20 9V7a3 3 0 0 0-3-3H7a3 3 0 0 0-3 3v2"/><path d="M2 12a2 2 0 0 1 4 0v3h12v-3a2 2 0 0 1 4 0v5a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2z"/>',
  ban: '<circle cx="12" cy="12" r="10"/><path d="m4.9 4.9 14.2 14.2"/>', file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/>'
};
const ic = (n, s) => h('span', { class: 'ic-w', style: 'display:inline-flex', html: `<svg class="ic" viewBox="0 0 24 24"${s ? ` style="width:${s}px;height:${s}px"` : ''}>${IC[n] || ''}</svg>` });

/* ───── i18n ───── */
let L = localStorage.lang || 'ar', TZ = 'Asia/Baghdad', SKEW = 0;
const T = {
  ar: {
    join: 'انضم إلى الطابور', none: 'لا أحد في الانتظار. ستكون الأول.', waiting: n => `${n} في الانتظار`, open: 'الطابور مفتوح', closed: 'الطابور مغلق حالياً',
    opensAt: (d, tm) => `يفتح ${d} الساعة ${tm}`, today: 'اليوم', tomorrow: 'غداً', untilT: tm => `يمكن للضيوف الجدد الانضمام حتى ${tm}`, outside: 'خارج ساعات العمل', stopped: 'متوقف يدوياً — لا ضيوف جدد',
    step: n => `الخطوة ${n} من 2`, name: 'الاسم', yname: 'اسمك', seats: 'كم عدد الأشخاص؟', cont: 'متابعة', back: 'رجوع', phone: 'رقم الجوال', waNote: 'سنراسلك على واتساب عند وصول دورك، وسيصلك تنبيه في هذه الصفحة.',
    place: 'ترتيبك في الطابور', first: 'أنت الأول. سينادي عليك المضيف قريباً، يرجى البقاء بالقرب.', ahead: n => `${n} قبلك. سنُنبّهك عند وصول دورك.`, showqr: 'أظهر هذا الرمز عند منصة الاستقبال',
    ticket: 'التذكرة', leaveQ: 'تغادر الطابور؟ ستفقد مكانك.', yes: 'نعم، غادر', stay: 'ابقَ في الطابور', leave: 'مغادرة الطابور',
    called: n => `طاولتك جاهزة! تفضّل إلى منصة الاستقبال خلال ${n} دقائق.`, seated: 'نتمنى لك وجبة هنيئة!', noshow: 'فات دورك وتم تحرير مكانك.', left: 'غادرت الطابور.', again: 'انضم من جديد', host: 'المضيف', you: 'أنت',
    eta: 'الوقت المتوقع للدخول', etaIn: n => `بعد نحو ${n} دقيقة`, etaNow: 'الآن', joinedAt: 'وقت انضمامك', est: 'الدخول المتوقع إن انضممت الآن', timeLeft: 'الوقت المتبقي للوصول', before: tm => `قبل الساعة ${tm}`, partySize: 'الأشخاص',
    notifOn: 'تفعيل التنبيهات', notifOk: 'التنبيهات مفعّلة على هذا الجهاز ✓', notifNo: 'التنبيهات محظورة من إعدادات المتصفح — ستصلك تنبيهات داخل الصفحة فقط.', notifHint: 'فعّل التنبيهات ليصلك إشعار وصوت واهتزاز عند ندائك، وعند منتصف العد وقبل نهايته بدقيقة. أبقِ هذه الصفحة مفتوحة.',
    nCalledT: 'طاولتك جاهزة!', nCalledB: (g, tm) => `بدأ العد: لديك ${g} دقائق. تفضّل إلى منصة الاستقبال قبل ${tm}.`,
    nMidT: 'مرّ نصف المهلة', nMidB: (r, tm) => `تبقّى ${r}. تفضّل إلى منصة الاستقبال قبل ${tm}.`,
    nLastT: 'تبقّت دقيقة واحدة!', nLastB: tm => `سيُحرَّر مكانك الساعة ${tm} إن لم تصل.`,
    nNearT: 'اقترب دورك', nNearB: p => p === 1 ? 'أنت التالي. ابقَ قريباً من المنصة.' : `قبلك ${p - 1} فقط.`, nExpT: 'انتهت المهلة', nExpB: 'تم تحرير مكانك في الطابور.',
    badLink: 'هذا الرابط غير صحيح.', menu: 'قائمة الطعام', ticketEdit: 'التذكرة', zoom: 'اعرض هذا الرمز للمضيف', close: 'إغلاق',
    /* staff */
    queue: 'الطابور', queueSub: 'الضيوف المنتظرون لطاولة', add: 'إضافة ضيف', addSub: 'لشخص عند المدخل. رقم الجوال اختياري.', scan: 'مسح التذكرة', scanSub: 'وجّه الكاميرا نحو رمز QR الخاص بالضيف.',
    openT: 'مفتوح — يمكن للضيوف الانضمام', closedT: 'متوقف — لا ضيوف جدد', devNotif: 'التنبيهات على هذا الجهاز', devNotifSub: 'صوت وإشعار عند انضمام ضيف جديد', inq: 'في الانتظار', seatedT: 'أُجلسوا اليوم', nos: 'لم يحضروا اليوم', avg: 'متوسط الانتظار',
    empty: 'لا أحد في الانتظار', emptyS: 'يظهر الضيوف الجدد هنا فور انضمامهم عبر رمز QR. ويمكنك أيضاً إضافة ضيف بنفسك.', callB: 'نداء', seatB: 'إجلاس', nosB: 'لم يحضر', rm: 'إزالة', waTicket: 'إرسال التذكرة', pin: 'رمز الدخول', pinSub: 'أدخل الرمز للمتابعة', enter: 'دخول', wrong: 'الرمز غير صحيح',
    code: 'رمز التذكرة', opt: '(اختياري)', save: 'حفظ التغييرات', saved: 'تم الحفظ', cancel: 'تجاهل', unsaved: 'لديك تغييرات غير محفوظة', guest: 'ضيف', party: 'عدد الأشخاص', yguest: 'اسم الضيف', phoneHint: 'مع الرقم تصله رسائل واتساب.',
    newGuest: 'ضيف جديد', added: tm => `تمت الإضافة · الدخول المتوقع ${tm}`, seatedOk: n => `تم إجلاس ${n}`, min: n => `${n} د`, mins: n => `${n} دقائق`, ago: n => `منذ ${n} د`, joinedT: 'الانضمام', gap: 'دقيقة لكل ضيف',
    msgCall: (n, r, tm, c, g) => `مرحباً ${n}، طاولتك في ${r} جاهزة ✅\nتفضّل إلى منصة الاستقبال قبل الساعة ${tm} (خلال ${g} دقائق).\nرقم تذكرتك: ${c}`,
    msgTicket: (n, r, link, tm) => `مرحباً ${n}، تم تسجيلك في طابور ${r}.\nالدخول المتوقع: ${tm} تقريباً.\nتابع دورك من هنا: ${link}`,
    /* admin */
    dash: 'لوحة التحكم', navHome: 'الرئيسية', navHist: 'السجل', navSet: 'إعداد الطابور', openHost: 'تطبيق المضيف', logout: 'تسجيل الخروج', homeSub: 'نظرة مباشرة على الطابور اليوم',
    setT: 'إعداد الطابور', setSub: 'رابط الضيوف وطريقة عمل الطابور', linkT: 'رابط الضيوف', linkD: 'يمسح الضيوف رمز QR عند الباب أو يفتحون الرابط. اطبع الملصق أو شارك الرابط.', copy: 'نسخ الرابط', copied: 'تم النسخ', print: 'طباعة', dl: 'تنزيل',
    slug: 'عنوان الرابط', slugD: 'حروف إنجليزية صغيرة وأرقام وشرطات، من 3 إلى 60 خانة.', accept: 'استقبال الضيوف', acceptD: 'الإيقاف يمنع الانضمام الجديد فقط؛ من في الطابور يبقى فيه.', graceT: 'مهلة الوصول', graceD: 'المدة المتاحة للضيف بعد ندائه قبل تحرير مكانه تلقائياً.',
    dname: 'الاسم الظاهر للضيوف', dnameD: 'يظهر أعلى صفحة الضيف.', hoursT: 'ساعات العمل', hoursD: 'خارج هذه الساعات لا يمكن لضيوف جدد الانضمام؛ من في الطابور يبقى في مكانه.', always: 'بلا جدول (مفتوح حتى الإيقاف المؤقت)', sched: 'تحديد أيام وساعات العمل',
    dayClosed: 'مغلق', addHours: 'إضافة ساعات', nextDay: 'اليوم التالي', colorT: 'اللون الرئيسي', colorD: 'الأزرار والتمييز في صفحة الضيف.', color: 'اللون', logo: 'الشعار', logoChange: 'غيّر الشعار', logoRm: 'إزالة الشعار', logoUp: 'رفع شعار',
    btnT: 'زر للضيوف المنتظرين', btnD: 'يراه الضيوف أثناء الانتظار. استخدمه لقائمة الطعام مثلاً.', btnLabel: 'اسم الزر', btnUrl: 'الرابط', timeT: 'الوقت والتوقعات', timeD: 'تُحسب الأوقات المتوقعة للدخول حسب هذه الإعدادات وسرعة الإجلاس الفعلية.', tz: 'المنطقة الزمنية', avgMin: 'متوسط الدقائق لكل ضيف', avgMinD: 'يُستخدم قبل توفر بيانات كافية؛ بعدها يُحسب تلقائياً من الإجلاس الفعلي.',
    days: ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'],
    sJoined: 'انضموا اليوم', sGap: 'دقيقة بين كل إجلاسين', chartT: 'الانضمام خلال 7 أيام', liveT: 'الطابور الآن', colName: 'الاسم', colSeats: 'الأشخاص', colPhone: 'الجوال', colJoined: 'الانضمام', colEta: 'الدخول المتوقع', colCalled: 'النداء', colEnd: 'الإجلاس / الانتهاء', colWait: 'مدة الانتظار', colStatus: 'الحالة',
    stWaiting: 'ينتظر', stCalled: 'تم النداء', stSeated: 'أُجلس', stNoshow: 'لم يحضر', stLeft: 'غادر', day: 'اليوم', exportCsv: 'تصدير CSV', histSub: 'كل الضيوف وأوقاتهم بالتفصيل', noData: 'لا توجد بيانات لهذا اليوم',
    e_name_required: 'الاسم مطلوب', e_closed: 'الطابور مغلق حالياً', e_phone_required: 'رقم الجوال مطلوب', e_too_many: 'محاولات كثيرة، حاول لاحقاً', e_ticket_used: 'التذكرة غير موجودة أو استُخدمت', e_not_found: 'غير موجود', e_slug_bad: 'العنوان: 3–60 حرفاً إنجليزياً صغيراً أو أرقاماً أو شرطات', e_color_bad: 'لون غير صحيح', e_hours_bad: 'ساعات العمل غير صحيحة', e_tz_bad: 'منطقة زمنية غير صحيحة', e_logo_bad: 'الشعار غير صالح', e_url_bad: 'الرابط يجب أن يبدأ بـ https://', e_bad_pin: 'الرمز غير صحيح', e_server: 'حدث خطأ، حاول مجدداً'
  },
  en: {
    join: 'Join the queue', none: 'No one is waiting. You would be first.', waiting: n => `${n} waiting`, open: 'The queue is open', closed: 'The queue is closed right now',
    opensAt: (d, tm) => `Opens ${d} at ${tm}`, today: 'today', tomorrow: 'tomorrow', untilT: tm => `New guests can join until ${tm}`, outside: 'Outside working hours', stopped: 'Paused manually — no new guests',
    step: n => `Step ${n} of 2`, name: 'Name', yname: 'Your name', seats: 'How many seats?', cont: 'Continue', back: 'Back', phone: 'Phone number', waNote: "We'll WhatsApp you when it's your turn, and alert you on this page.",
    place: 'Your place in line', first: "You're first. The host will call you shortly, so please stay close.", ahead: n => `${n} ahead of you. We'll alert you when it's your turn.`, showqr: 'Show this at the host stand',
    ticket: 'Ticket', leaveQ: "Leave the queue? You'll lose your place.", yes: 'Yes, leave', stay: 'Stay in line', leave: 'Leave the queue',
    called: n => `Your table is ready! Please come to the host stand within ${n} minutes.`, seated: 'Enjoy your meal!', noshow: 'Your turn passed and your place was released.', left: 'You left the queue.', again: 'Join again', host: 'HOST', you: 'You',
    eta: 'Expected entry time', etaIn: n => `in about ${n} min`, etaNow: 'now', joinedAt: 'You joined at', est: 'Expected entry if you join now', timeLeft: 'Time left to arrive', before: tm => `before ${tm}`, partySize: 'Seats',
    notifOn: 'Enable alerts', notifOk: 'Alerts are on for this device ✓', notifNo: 'Alerts are blocked in browser settings — you will only get in-page alerts.', notifHint: 'Enable alerts to get a notification, sound and vibration when you are called, at the halfway mark and one minute before time runs out. Keep this page open.',
    nCalledT: 'Your table is ready!', nCalledB: (g, tm) => `The countdown started: you have ${g} minutes. Come to the host stand before ${tm}.`,
    nMidT: 'Halfway through', nMidB: (r, tm) => `${r} left. Come to the host stand before ${tm}.`,
    nLastT: 'One minute left!', nLastB: tm => `Your place is released at ${tm} if you have not arrived.`,
    nNearT: 'Almost your turn', nNearB: p => p === 1 ? "You're next. Stay close to the stand." : `Only ${p - 1} ahead of you.`, nExpT: 'Time is up', nExpB: 'Your place in the queue was released.',
    badLink: 'This link is not valid.', menu: 'Menu', ticketEdit: 'Ticket', zoom: 'Show this code to the host', close: 'Close',
    queue: 'Queue', queueSub: 'Guests waiting for a table', add: 'Add guest', addSub: 'For someone at the door. Phone is optional.', scan: 'Scan ticket', scanSub: "Point the camera at the guest's QR code.",
    openT: 'Open — guests can join', closedT: 'Paused — no new guests', devNotif: 'Alerts on this device', devNotifSub: 'Sound and notification when a guest joins', inq: 'In queue', seatedT: 'Seated today', nos: 'No-shows today', avg: 'Avg wait',
    empty: 'No one is waiting', emptyS: 'New guests appear here as they join by QR. You can also add one yourself.', callB: 'Call', seatB: 'Seat', nosB: 'No-show', rm: 'Remove', waTicket: 'Send ticket', pin: 'Access code', pinSub: 'Enter the code to continue', enter: 'Enter', wrong: 'Wrong code',
    code: 'Ticket code', opt: '(optional)', save: 'Save changes', saved: 'Saved', cancel: 'Discard', unsaved: 'You have unsaved changes', guest: 'Guest', party: 'Party size', yguest: 'Guest name', phoneHint: 'This number receives WhatsApp messages.',
    newGuest: 'New guest', added: tm => `Added · expected entry ${tm}`, seatedOk: n => `${n} seated`, min: n => `${n}m`, mins: n => `${n} minutes`, ago: n => `${n}m ago`, joinedT: 'Joined', gap: 'min per party',
    msgCall: (n, r, tm, c, g) => `Hi ${n}, your table at ${r} is ready ✅\nPlease come to the host stand before ${tm} (within ${g} minutes).\nYour ticket: ${c}`,
    msgTicket: (n, r, link, tm) => `Hi ${n}, you are in the queue at ${r}.\nExpected entry: about ${tm}.\nFollow your turn here: ${link}`,
    dash: 'Dashboard', navHome: 'Home', navHist: 'History', navSet: 'Queue setup', openHost: 'Host app', logout: 'Log out', homeSub: 'Live view of today’s queue',
    setT: 'Queue setup', setSub: 'Guest link and how the queue works', linkT: 'Guest link', linkD: 'Guests scan the QR at the door or open the link. Print the poster or share the link.', copy: 'Copy link', copied: 'Copied', print: 'Print', dl: 'Download',
    slug: 'Link address', slugD: 'Lowercase letters, digits and hyphens, 3 to 60 characters.', accept: 'Accepting guests', acceptD: 'Pausing blocks new joins only; guests already in line stay.', graceT: 'Arrival window', graceD: 'Time a guest has after being called before the spot is released automatically.',
    dname: 'Name shown to guests', dnameD: 'Shown at the top of the guest page.', hoursT: 'Working hours', hoursD: 'Outside these hours new guests cannot join; guests in line keep their place.', always: 'No schedule (open until paused)', sched: 'Set days and hours',
    dayClosed: 'Closed', addHours: 'Add hours', nextDay: 'Next day', colorT: 'Main color', colorD: 'Buttons and accents on the guest page.', color: 'Color', logo: 'Logo', logoChange: 'Change logo', logoRm: 'Remove logo', logoUp: 'Upload logo',
    btnT: 'Button for waiting guests', btnD: 'Guests see it while waiting. Use it for your menu, for example.', btnLabel: 'Button label', btnUrl: 'Link', timeT: 'Time and estimates', timeD: 'Expected entry times use these settings and your real seating pace.', tz: 'Time zone', avgMin: 'Average minutes per party', avgMinD: 'Used until there is enough data; then it is measured from real seatings.',
    days: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    sJoined: 'Joined today', sGap: 'min between seatings', chartT: 'Joins over 7 days', liveT: 'Queue now', colName: 'Name', colSeats: 'Seats', colPhone: 'Phone', colJoined: 'Joined', colEta: 'Expected entry', colCalled: 'Called', colEnd: 'Seated / ended', colWait: 'Wait', colStatus: 'Status',
    stWaiting: 'Waiting', stCalled: 'Called', stSeated: 'Seated', stNoshow: 'No-show', stLeft: 'Left', day: 'Day', exportCsv: 'Export CSV', histSub: 'Every guest with detailed times', noData: 'No data for this day',
    e_name_required: 'Name is required', e_closed: 'The queue is closed', e_phone_required: 'Phone number is required', e_too_many: 'Too many attempts, try later', e_ticket_used: 'Ticket not found or already used', e_not_found: 'Not found', e_slug_bad: 'Address: 3–60 lowercase letters, digits or hyphens', e_color_bad: 'Bad color', e_hours_bad: 'Bad working hours', e_tz_bad: 'Bad time zone', e_logo_bad: 'Invalid logo', e_url_bad: 'Link must start with https://', e_bad_pin: 'Wrong code', e_server: 'Something went wrong, try again'
  }
};
const t = (k, ...a) => { const v = T[L][k] ?? T.en[k] ?? k; return typeof v === 'function' ? v(...a) : v; };
const errMsg = e => T[L]['e_' + e.message] || T.en['e_' + e.message] || e.message;
const applyLang = () => { document.documentElement.lang = L; document.documentElement.dir = L === 'ar' ? 'rtl' : 'ltr'; };
const setLang = l => { L = l; localStorage.lang = l; applyLang(); };
if (localStorage.dark) document.body.classList.add('dark');
const toggleDark = () => { document.body.classList.toggle('dark'); localStorage.dark = document.body.classList.contains('dark') ? 1 : ''; };

/* ───── time ───── */
const loc = () => L === 'ar' ? 'ar-u-nu-latn' : 'en-GB';
const fmt = (ts, sec) => new Intl.DateTimeFormat(loc(), { timeZone: TZ, hour: 'numeric', minute: '2-digit', second: sec ? '2-digit' : undefined, hour12: true }).format(ts);
const fmtHM = s => { const [a, b] = s.split(':').map(Number); return new Intl.DateTimeFormat(loc(), { timeZone: 'UTC', hour: 'numeric', minute: '2-digit', hour12: true }).format(Date.UTC(2000, 0, 1, a, b)); };
const setSkew = now => { SKEW = now - Date.now(); };
const nowS = () => Date.now() + SKEW;
const clockMS = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return String(s / 60 | 0).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };
const minsBetween = (a, b) => Math.max(0, Math.round((b - a) / 6e4));
setInterval(() => document.querySelectorAll('[data-cd]').forEach(el => {
  const left = +el.dataset.cd - nowS(); el.textContent = clockMS(left); el.classList.toggle('urgent', left < 60000);
  if (el.dataset.total) { const bar = el.closest('.cdwrap')?.querySelector('.cdbar i'); if (bar) bar.style.width = Math.max(0, Math.min(100, left / +el.dataset.total * 100)) + '%'; }
}), 1000);

/* ───── api / ui ───── */
async function api(p, b, m) {
  const pin = typeof PIN_KEY !== 'undefined' ? localStorage[PIN_KEY] || '' : '';
  const r = await fetch(p, { method: m || (b === undefined ? 'GET' : 'POST'), headers: { 'content-type': 'application/json', 'x-pin': pin }, body: b === undefined ? undefined : JSON.stringify(b) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) { const e = new Error(j.error || 'server'); e.status = r.status; throw e; }
  if (j && j.now) setSkew(j.now);
  return j;
}
const toast = (m, kind, ms) => { const e = h('div', { class: 'toast ' + (kind || '') }, m); document.body.append(e); setTimeout(() => e.remove(), ms || 2400); };
function modal(title, sub, icon, onclose, ...c) {
  const close = () => { onclose && onclose(); o.remove(); };
  const o = h('div', { class: 'ov', onclick: e => e.target === o && close() },
    h('div', { class: 'sheet' }, title ? h('div', { class: 'sh' }, icon ? h('span', { class: 'icbox' }, ic(icon)) : '', h('div', { class: 'grow' }, h('b', {}, title), sub ? h('div', {}, h('small', {}, sub)) : ''), h('button', { class: 'ib', onclick: close }, ic('x'))) : '', ...c));
  document.body.append(o); return close;
}
const toggle = (checked, onchange) => h('span', { class: 'sw' }, h('input', { type: 'checkbox', checked, onchange: e => onchange(e.target.checked) }), h('i'));
const stepper = (val, min, max, label, on) => {
  let v = val; const mid = h('b', {}, label(v));
  const set = n => { v = Math.max(min, Math.min(max, n)); mid.textContent = label(v); on(v); };
  return h('div', { class: 'stepper' }, h('button', { type: 'button', onclick: () => set(v + 1) }, '+'), mid, h('button', { type: 'button', onclick: () => set(v - 1) }, '−'));
};
const CCS = [['🇮🇶', '+964'], ['🇦🇪', '+971'], ['🇸🇦', '+966'], ['🇰🇼', '+965'], ['🇶🇦', '+974'], ['🇧🇭', '+973'], ['🇴🇲', '+968'], ['🇯🇴', '+962'], ['🇱🇧', '+961'], ['🇪🇬', '+20'], ['🇹🇷', '+90'], ['🇮🇷', '+98'], ['🇬🇧', '+44'], ['🇺🇸', '+1']];
const phoneRow = f => h('div', { class: 'phone' },
  h('select', { class: 'in', onchange: e => { f.cc = e.target.value; f.ch && f.ch(); } }, CCS.map(([fl, c]) => h('option', { value: c, selected: c === f.cc }, `${fl} ${c}`))),
  h('input', { class: 'in', type: 'tel', inputmode: 'tel', placeholder: '770 123 4567', oninput: e => { f.phone = e.target.value; f.ch && f.ch(); } }));
const fullPhone = f => { const d = f.phone.replace(/\D/g, ''); if (!d) return ''; return f.phone.trim().startsWith('+') ? '+' + d : f.cc + d.replace(/^0+/, ''); };
const waOpen = (phone, text) => window.open(`https://wa.me/${phone.replace(/\D/g, '')}?text=${encodeURIComponent(text)}`, '_blank');
const ordinal = n => { if (L === 'ar') return h('span', {}, String(n)); const s = ['th', 'st', 'nd', 'rd'][~~(n / 10 % 10) === 1 ? 0 : n % 10] || 'th'; return h('span', {}, String(n), h('sup', {}, s)); };

/* ───── sound / notifications ───── */
let AC;
const unlockAudio = () => { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); AC.resume(); } catch { } };
document.addEventListener('pointerdown', unlockAudio, { passive: true });
function beep(freqs) {
  try {
    unlockAudio(); let tm = AC.currentTime;
    for (const f of freqs) { const o = AC.createOscillator(), g = AC.createGain(); o.type = 'sine'; o.frequency.value = f; o.connect(g); g.connect(AC.destination); g.gain.setValueAtTime(.0001, tm); g.gain.exponentialRampToValueAtTime(.5, tm + .02); g.gain.exponentialRampToValueAtTime(.0001, tm + .22); o.start(tm); o.stop(tm + .25); tm += .26; }
  } catch { }
}
let flashTimer;
function flashTitle(msg) {
  const base = document.title.replace(/^🔔 .*? · /, ''); let n = 0; clearInterval(flashTimer);
  flashTimer = setInterval(() => { document.title = n++ % 2 ? base : '🔔 ' + msg + ' · ' + base; if (n > 24 || !document.hidden && n > 6) { clearInterval(flashTimer); document.title = base; } }, 1000);
}
const SOUND = { start: { beep: [660, 880, 1100], vib: [400, 150, 400, 150, 700] }, mid: { beep: [880, 880], vib: [250, 120, 250] }, last: { beep: [1200, 900, 1200, 900], vib: [300, 100, 300, 100, 300, 100, 600] }, soft: { beep: [740], vib: [200] } };
async function pushNote(title, body, tag, kind, icon) {
  const s = SOUND[kind] || SOUND.soft; beep(s.beep); try { navigator.vibrate && navigator.vibrate(s.vib); } catch { }
  flashTitle(title);
  if ('Notification' in window && Notification.permission === 'granted') {
    const o = { body, tag, renotify: true, vibrate: s.vib, requireInteraction: true, icon: icon || undefined, badge: icon || undefined, lang: L, dir: L === 'ar' ? 'rtl' : 'ltr' };
    try { const reg = 'serviceWorker' in navigator && await navigator.serviceWorker.getRegistration(); if (reg) return await reg.showNotification(title, o); new Notification(title, o); } catch { }
  }
}
async function askNotify() {
  if (!('Notification' in window)) return 'unsupported';
  unlockAudio();
  try { if ('serviceWorker' in navigator) await navigator.serviceWorker.register('/sw.js'); } catch { }
  return Notification.permission === 'default' ? await Notification.requestPermission() : Notification.permission;
}
if ('serviceWorker' in navigator && 'Notification' in window && Notification.permission === 'granted') navigator.serviceWorker.register('/sw.js').catch(() => { });
let wake;
async function keepAwake(on) {
  try { if (on && 'wakeLock' in navigator && !wake) { wake = await navigator.wakeLock.request('screen'); wake.addEventListener('release', () => { wake = null; }); } else if (!on && wake) { await wake.release(); wake = null; } } catch { }
}

/* ───── shared pieces ───── */
function applyBrand(P) {
  TZ = P.tz || TZ; document.documentElement.style.setProperty('--brand', P.color); document.title = P.name; if (P.now) setSkew(P.now);
}
const logoEl = P => h('span', { class: 'glogo' }, P.logo ? h('img', { src: P.logo, alt: '' }) : h('i'));
function langMenu(onchange) {
  const btn = h('button', { class: 'ib', onclick: e => { e.stopPropagation(); m.hidden = !m.hidden; } }, ic('globe'), L === 'ar' ? 'AR' : 'EN', ic('down', 14));
  const pick = l => () => { setLang(l); onchange(); };
  const m = h('div', { class: 'menu', hidden: true }, h('button', { onclick: pick('ar') }, '🇮🇶 العربية'), h('button', { onclick: pick('en') }, '🇬🇧 English'));
  document.addEventListener('click', () => { m.hidden = true; });
  return [btn, m];
}
const timeAgoMin = e => minsBetween(e.joined, nowS());
const statusBadge = e => h('span', { class: 'badge ' + e.status }, t({ waiting: 'stWaiting', called: 'stCalled', seated: 'stSeated', noshow: 'stNoshow', left: 'stLeft' }[e.status]));

async function pinGate(A, PIN, path, header) {
  window.PIN_KEY = PIN;
  if (localStorage[PIN]) { try { await api(path, {}); return true; } catch (e) { if (e.status !== 401) throw e; localStorage.removeItem(PIN); } }
  return new Promise(res => {
    let err; const inp = h('input', { class: 'in', type: 'password', inputmode: 'numeric', autofocus: true, style: 'text-align:center;font-size:22px;letter-spacing:6px' });
    const go = async () => { localStorage[PIN] = inp.value; try { await api(path, {}); res(true); } catch (e) { localStorage.removeItem(PIN); err.textContent = e.message === 'too_many' ? errMsg(e) : t('wrong'); inp.select(); } };
    inp.addEventListener('keydown', e => e.key === 'Enter' && go());
    A.replaceChildren(header || '', h('div', { class: 'pin' }, h('div', { class: 'card c' }, h('span', { class: 'icbox', style: 'margin:0 auto 10px' }, ic('gear')), h('b', { style: 'font-size:20px' }, t('pin')), h('p', { class: 'mut' }, t('pinSub')), inp, err = h('small', { class: 'bad' }), h('button', { class: 'btn', onclick: go }, t('enter')))));
    setTimeout(() => inp.focus(), 50);
  });
}

/* ───── staff helpers (host + admin) ───── */
const ticketLink = (P, e) => `${location.origin}/q/${P.slug}/t/${e.id}`;
function staffActs(e, P, refresh) {
  const act = async a => { try { await api(`/api/host/${e.id}/${a}`, {}); } catch (x) { toast(errMsg(x)); } refresh(); };
  const call = () => {
    if (e.phone) waOpen(e.phone, t('msgCall', e.name, P.name, fmt(nowS() + P.grace * 6e4), e.code, P.grace));
    act('call');
  };
  const b = (cls, icn, label, fn) => h('button', { class: cls, onclick: fn, title: label }, ic(icn, 16), h('span', {}, label));
  return h('div', { class: 'acts' },
    b('call', 'phone', e.status === 'called' ? t('callB') + ' ↻' : t('callB'), call),
    b('go', 'check', t('seatB'), () => act('seat')),
    e.phone ? b('wa', 'wa', t('waTicket'), () => waOpen(e.phone, t('msgTicket', e.name, P.name, ticketLink(P, e), fmt(e.eta || nowS())))) : '',
    b('', 'ban', t('nosB'), () => act('noshow')),
    h('button', { onclick: () => act('remove'), title: t('rm') }, ic('x', 16)));
}
function addGuestModal(P, done) {
  const f = { name: '', seats: 2, cc: '+964', phone: '' }, seg = h('div', { class: 'seg' }); let close;
  const ds = () => seg.replaceChildren(...[1, 2, 3, 4, 5, 6, 7].map(n => h('button', { type: 'button', class: f.seats === n || (n === 7 && f.seats > 7) ? 'on' : '', onclick: () => { f.seats = n; ds(); } }, n === 7 ? '7+' : n))); ds();
  const err = h('small', { class: 'bad' }), nm = h('input', { class: 'in', placeholder: t('yguest'), oninput: e => f.name = e.target.value });
  const ok = h('button', { class: 'btn', onclick: async () => {
    ok.disabled = true;
    try { const k = await api('/api/host/add', { name: f.name.trim() || t('guest'), seats: f.seats, phone: fullPhone(f) }); close(); toast(t('added', fmt(k.eta))); done(k); }
    catch (e) { err.textContent = errMsg(e); ok.disabled = false; }
  } }, ic('userplus'), t('add'));
  close = modal(t('add'), t('addSub'), 'userplus', null, h('label', { class: 'l' }, t('name')), nm, h('label', { class: 'l' }, t('party')), seg, h('label', { class: 'l' }, `${t('phone')} ${t('opt')}`), phoneRow(f), h('small', { style: 'display:block;margin-top:6px' }, t('phoneHint')), err, ok);
  setTimeout(() => nm.focus(), 80);
}
async function scanModal(done) {
  let stop = false, st, close;
  const fin = async c => { try { const k = await api('/api/host/scan', { code: c }); toast(t('seatedOk', k.name)); close(); done(); } catch (e) { toast(errMsg(e)); } };
  const v = h('video', { autoplay: true, playsinline: true, muted: true }), box = h('div', { class: 'scanbox' }, v), inp = h('input', { class: 'in', placeholder: 'A-001', style: 'direction:ltr' });
  close = modal(t('scan'), t('scanSub'), 'qr', () => { stop = true; st && st.getTracks().forEach(x => x.stop()); }, box, h('label', { class: 'l' }, t('code')), inp, h('button', { class: 'btn green', onclick: () => inp.value && fin(inp.value) }, ic('seat'), t('seatB')));
  if ('BarcodeDetector' in window) {
    try {
      st = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } }); v.srcObject = st;
      const d = new BarcodeDetector({ formats: ['qr_code'] });
      (async () => { while (!stop) { try { const r = await d.detect(v); if (r[0]) { await fin(r[0].rawValue); await sleep(2500); } } catch { } await sleep(300); } })();
    } catch { box.hidden = true; }
  } else box.hidden = true;
}
