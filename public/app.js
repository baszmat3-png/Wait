const $=s=>document.querySelector(s),sleep=ms=>new Promise(r=>setTimeout(r,ms));
const h=(tag,a={},...c)=>{const e=document.createElement(tag);for(const k in a){const v=a[k];if(k.startsWith('on'))e.addEventListener(k.slice(2),v);else if(k==='class')e.className=v;else if(v!==false&&v!=null)e.setAttribute(k,v===true?'':v)}c.flat(9).forEach(x=>{if(x!=null&&x!==false)e.append(x.nodeType?x:String(x))});return e};
const T={en:{join:'Join the queue',none:'No one is waiting. You would be first.',waiting:n=>`${n} waiting`,open:'The queue is open',closed:'The queue is closed right now',step:n=>`Step ${n} of 2`,name:'Name',yname:'Your name',seats:'How many seats?',cont:'Continue',back:'Back',phone:'Phone number',wa:"We'll WhatsApp you on this number when it's your turn.",place:'Your place in line',first:"You're first. The host will call you shortly, so please stay close.",ahead:n=>`${n} ahead of you. We'll WhatsApp you when it's your turn.`,show:'Show this at the host stand',ticket:'Ticket',leaveQ:"Leave the queue? You'll lose your place.",yes:'Yes, leave',stay:'Stay in line',leave:'Leave the queue',called:n=>`Your table is ready. Please come to the host stand within ${n} minutes.`,seated:'Enjoy your meal!',noshow:'Your turn passed and your place was released.',left:'You left the queue.',again:'Join again',host:'HOST',you:'You',queue:'Queue',add:'Add guest',scan:'Scan ticket',openT:'Open — guests can join',closedT:'Closed — no new guests',inq:'In queue',seatedT:'Seated today',nos:'No-shows today',avg:'Avg wait (min)',empty:'No one is waiting',emptyS:'New guests appear here as they join by QR. You can also add one yourself.',callB:'Call',seatB:'Seat',nosB:'No-show',rm:'Remove',pin:'Staff PIN',enter:'Enter',wrong:'Wrong PIN',code:'Ticket code',point:'Point the camera at the guest QR code, or type the code.',opt:'(optional)',save:'Save changes',saved:'Saved',close:'Close',guest:'Guest',setup:'Queue setup',link:'Guest link',copy:'Copy link',copied:'Copied',print:'Print',dl:'Download',slug:'Link address',dname:'Name shown to guests',grace:'Arrival window (minutes)',always:'No schedule (open until paused)',sched:'Set days and hours',color:'Main color',hours:'Working hours',accept:'Accepting guests',days:['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],seatedOk:n=>`${n} seated`,msg:(n,r,g)=>`Hi ${n}, your table at ${r} is ready. Please come to the host stand within ${g} minutes.`},
ar:{join:'انضم إلى الطابور',none:'لا أحد في الانتظار. ستكون الأول.',waiting:n=>`${n} في الانتظار`,open:'الطابور مفتوح',closed:'الطابور مغلق حالياً',step:n=>`الخطوة ${n} من 2`,name:'الاسم',yname:'اسمك',seats:'كم عدد المقاعد؟',cont:'متابعة',back:'رجوع',phone:'رقم الجوال',wa:'سنراسلك على واتساب عند وصول دورك.',place:'ترتيبك في الطابور',first:'أنت الأول. سينادي عليك المضيف قريباً، يرجى البقاء بالقرب.',ahead:n=>`${n} قبلك. سنراسلك على واتساب عند وصول دورك.`,show:'أظهر هذا الرمز عند منصة الاستقبال',ticket:'التذكرة',leaveQ:'تغادر الطابور؟ ستفقد مكانك.',yes:'نعم، غادر',stay:'ابقَ في الطابور',leave:'مغادرة الطابور',called:n=>`طاولتك جاهزة. تفضّل إلى منصة الاستقبال خلال ${n} دقائق.`,seated:'نتمنى لك وجبة هنيئة!',noshow:'فات دورك وتم تحرير مكانك.',left:'غادرت الطابور.',again:'انضم من جديد',host:'المضيف',you:'أنت',queue:'الطابور',add:'إضافة ضيف',scan:'مسح التذكرة',openT:'مفتوح — يمكن للضيوف الانضمام',closedT:'مغلق — لا ضيوف جدد',inq:'في الانتظار',seatedT:'أُجلسوا اليوم',nos:'لم يحضروا اليوم',avg:'متوسط الانتظار (د)',empty:'لا أحد في الانتظار',emptyS:'يظهر الضيوف الجدد هنا فور انضمامهم عبر رمز QR. ويمكنك أيضاً إضافة ضيف بنفسك.',callB:'نداء',seatB:'إجلاس',nosB:'لم يحضر',rm:'إزالة',pin:'رمز الموظفين',enter:'دخول',wrong:'الرمز غير صحيح',code:'رمز التذكرة',point:'وجّه الكاميرا نحو رمز QR الخاص بالضيف، أو اكتب الرمز.',opt:'(اختياري)',save:'حفظ التغييرات',saved:'تم الحفظ',close:'إغلاق',guest:'ضيف',setup:'إعداد الطابور',link:'رابط الضيوف',copy:'نسخ الرابط',copied:'تم النسخ',print:'طباعة',dl:'تنزيل',slug:'عنوان الرابط',dname:'الاسم الظاهر للضيوف',grace:'مهلة الوصول (دقائق)',always:'بلا جدول (مفتوح حتى الإيقاف المؤقت)',sched:'تحديد أيام وساعات العمل',color:'اللون الرئيسي',hours:'ساعات العمل',accept:'استقبال الضيوف',days:['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'],seatedOk:n=>`تم إجلاس ${n}`,msg:(n,r,g)=>`مرحباً ${n}، طاولتك في ${r} جاهزة. تفضّل إلى منصة الاستقبال خلال ${g} دقائق.`}};
let L=localStorage.lang||(navigator.language.startsWith('ar')?'ar':'en'),timer;
const t=(k,...a)=>{const v=T[L][k]??T.en[k]??k;return typeof v==='function'?v(...a):v};
const lang=()=>{document.documentElement.lang=L;document.documentElement.dir=L==='ar'?'rtl':'ltr'};
if(localStorage.dark)document.body.classList.add('dark');
async function api(p,b,m){const r=await fetch(p,{method:m||(b===undefined?'GET':'POST'),headers:{'content-type':'application/json','x-pin':localStorage.pin||''},body:b===undefined?undefined:JSON.stringify(b)});const j=await r.json().catch(()=>({}));if(!r.ok){const e=new Error(j.error||r.status);e.status=r.status;throw e}return j}
const brand=P=>{document.documentElement.style.setProperty('--brand',P.color);document.title=P.name};
const toast=m=>{const e=h('div',{class:'toast'},m);document.body.append(e);setTimeout(()=>e.remove(),2200)};
const go=(p,rep)=>{history[rep?'replaceState':'pushState']({},'',p);route()};
const nav=e=>{e.preventDefault();go(e.currentTarget.getAttribute('href'))};
const poll=(fn,ms)=>{timer=setInterval(fn,ms)};
const Head=(P,extra)=>h('header',{},h('b',{class:'brand'},h('span',{class:'logo'}),P.name),h('div',{class:'hr'},extra,h('button',{class:'ib',onclick:()=>{document.body.classList.toggle('dark');localStorage.dark=document.body.classList.contains('dark')?1:''}},'◐'),h('button',{class:'ib',onclick:()=>{L=L==='ar'?'en':'ar';localStorage.lang=L;route()}},L==='ar'?'EN':'ع')));
function modal(title,onclose,...c){const o=h('div',{class:'ov'},h('div',{class:'sheet'},h('div',{class:'sh'},h('b',{},title),h('button',{class:'ib',onclick:()=>close()},'✕')),...c));const close=()=>{onclose&&onclose();o.remove()};o.addEventListener('click',e=>e.target===o&&close());document.body.append(o);return close}
function Pin(A,P){let inp;A.replaceChildren(Head(P),h('main',{class:'wrap narrow'},h('div',{class:'card'},h('label',{},t('pin')),inp=h('input',{type:'password',inputmode:'numeric'}),localStorage.pin?h('small',{class:'bad'},t('wrong')):'',h('button',{class:'btn brand',onclick:()=>{localStorage.pin=inp.value;route()}},t('enter')))))}
const ord=n=>L==='ar'?String(n):n+(['th','st','nd','rd'][~~(n/10%10)===1?0:n%10]||'th');
const phoneRow=f=>{const cc=h('select',{onchange:e=>f.cc=e.target.value},['+971','+966','+965','+974','+973','+968','+20','+962','+44','+1'].map(c=>h('option',{value:c,selected:c===f.cc},c)));return h('div',{class:'phone'},cc,h('input',{type:'tel',inputmode:'tel',placeholder:'50 123 4567',oninput:e=>{f.phone=e.target.value;f.ch&&f.ch()}}))};
const full=f=>f.cc+f.phone.replace(/\D/g,'').replace(/^0/,'');

async function Join(A){
 const P=await api('/api/public');brand(P);const id=localStorage.tid;
 if(id){try{const k=await api('/api/ticket/'+id);if(k.status==='waiting'||k.status==='called')return go(`/q/${P.slug}/t/${id}`,1)}catch{}}
 const f={name:'',seats:2,cc:'+971',phone:''};let step=1;const card=h('div',{class:'card'});
 const draw=()=>{const dots=h('div',{class:'dots'},h('i',{class:step===1?'on':''}),h('i',{class:step===2?'on':''}));
  if(step===1){const sn=h('b',{},f.seats),b=h('button',{class:'btn brand',disabled:!f.name.trim(),onclick:()=>{step=2;draw()}},t('cont'));
   card.replaceChildren(h('div',{class:'between'},dots,h('small',{},t('step',1))),h('label',{},t('name')),h('input',{placeholder:t('yname'),value:f.name,oninput:e=>{f.name=e.target.value;b.disabled=!f.name.trim()}}),h('label',{},t('seats')),
    h('div',{class:'stepper'},h('button',{onclick:()=>{f.seats=Math.max(1,f.seats-1);sn.textContent=f.seats}},'−'),sn,h('button',{onclick:()=>{f.seats=Math.min(20,f.seats+1);sn.textContent=f.seats}},'+')),b)}
  else{const err=h('small',{class:'bad'}),b=h('button',{class:'btn brand',disabled:true,onclick:async()=>{b.disabled=true;try{const k=await api('/api/join',{name:f.name,seats:f.seats,phone:full(f)});localStorage.tid=k.id;go(`/q/${P.slug}/t/${k.id}`)}catch(e){err.textContent=e.message;b.disabled=false}}},t('join'));
   f.ch=()=>{b.disabled=!P.open||full(f).length<9};
   card.replaceChildren(h('div',{class:'between'},h('a',{href:'#',onclick:e=>{e.preventDefault();step=1;draw()}},'← '+t('back')),h('small',{},t('step',2))),h('label',{},t('phone')),phoneRow(f),h('small',{},t('wa')),err,b)}};
 draw();A.append(Head(P),h('main',{class:'wrap narrow'},h('h1',{class:'c'},t('join')),h('div',{class:'card'},h('b',{},P.waiting?t('waiting',P.waiting):t('none')),h('br'),h('small',{class:P.open?'ok':'bad'},'● '+(P.open?t('open'):t('closed')))),card))}

async function Ticket(A,id){
 const P=await api('/api/public');brand(P);const main=h('main',{class:'wrap narrow'});A.append(Head(P),main);let ask=false;
 const draw=async()=>{let k;try{k=await api('/api/ticket/'+id)}catch{localStorage.tid='';return go(`/q/${P.slug}`,1)}
  const act=k.status==='waiting'||k.status==='called';if(!act)localStorage.tid='';
  const msg={seated:t('seated'),noshow:t('noshow'),left:t('left')}[k.status];
  main.replaceChildren(h('div',{class:'card'},
   act?[h('div',{class:'big'},ord(k.pos)),h('p',{class:'c'},t('place')),h('div',{class:'note'},k.status==='called'?t('called',k.grace):k.pos===1?t('first'):t('ahead',k.pos-1)),
    h('div',{class:'qr',innerHTML:QR.svg(k.id,220)}),h('p',{class:'c'},h('small',{},t('show'))),
    h('div',{class:'line'},h('div',{class:'p host'},h('i'),t('host')),Array.from({length:Math.min(k.pos-1,12)},()=>h('div',{class:'p'},h('i'))),h('div',{class:'p me'},h('i'),t('you')))]
   :[h('div',{class:'note'},msg),h('button',{class:'btn brand',onclick:()=>go(`/q/${P.slug}`)},t('again'))]),
   act&&h('div',{class:'card tk'},h('div',{},h('b',{},k.name),h('br'),h('small',{},`${t('seats').replace('?','')}: ${k.seats}`),h('br'),h('small',{dir:'ltr'},k.phone)),h('div',{class:'c'},h('small',{},t('ticket')),h('br'),h('code',{},k.code))),
   act&&h('div',{class:'card'},ask?[h('b',{},t('leaveQ')),h('div',{class:'row2'},h('button',{class:'btn ghost',onclick:async()=>{await api(`/api/ticket/${id}/leave`,{});draw()}},t('yes')),h('button',{class:'btn brand',onclick:()=>{ask=false;draw()}},t('stay')))]:h('button',{class:'btn ghost',style:'margin:0',onclick:()=>{ask=true;draw()}},t('leave'))))};
 await draw();poll(()=>{if(!ask)draw()},4000)}

async function scanner(onCode){const v=h('video',{autoplay:true,playsinline:true,muted:true});let stop=false,st;
 if('BarcodeDetector' in window){try{st=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}});v.srcObject=st;const d=new BarcodeDetector({formats:['qr_code']});(async()=>{while(!stop){try{const r=await d.detect(v);if(r[0]){onCode(r[0].rawValue);await sleep(2500)}}catch{}await sleep(300)}})()}catch{}}
 return{v,stop:()=>{stop=true;st&&st.getTracks().forEach(x=>x.stop())}}}

async function Host(A){
 const P=await api('/api/public');brand(P);let q;try{q=await api('/api/host/queue')}catch(e){return Pin(A,P)}
 const main=h('main',{class:'wrap'});A.append(Head(P,h('a',{class:'ib',href:'/admin',onclick:nav,title:t('setup')},'⚙')),main);
 const draw=async()=>{try{q=await api('/api/host/queue')}catch{return}const s=q.stats;
  main.replaceChildren(h('h1',{},t('queue')),h('div',{class:'row2'},h('button',{class:'btn blue',onclick:addM},'＋ '+t('add')),h('button',{class:'btn green',onclick:scanM},'▣ '+t('scan'))),
   h('label',{class:'card sw'},h('input',{type:'checkbox',checked:q.open,onchange:async e=>{await api('/api/host/open',{open:e.target.checked});draw()}}),q.open?t('openT'):t('closedT')),
   h('div',{class:'card stats'},[[s.waiting,'inq'],[s.seated,'seatedT'],[s.noshow,'nos'],[s.avg??'–','avg']].map(([n,k])=>h('div',{},h('b',{},n),h('small',{},t(k))))),
   q.entries.length?q.entries.map(e=>h('div',{class:'card ent'},h('code',{},e.code),h('div',{class:'i'},h('b',{},e.name),h('br'),h('small',{},`${e.seats} · ${Math.round((Date.now()-e.joined)/6e4)}m${e.status==='called'?' · ☎':''}`)),
    h('div',{class:'acts'},h('button',{onclick:()=>act(e,'call')},t('callB')),h('button',{class:'go',onclick:()=>act(e,'seat')},t('seatB')),h('button',{onclick:()=>act(e,'noshow')},t('nosB')),h('button',{onclick:()=>act(e,'remove')},'✕')))):
    h('div',{class:'card c'},h('b',{},t('empty')),h('br'),h('small',{},t('emptyS'))))};
 const act=async(e,a)=>{if(a==='call'&&e.phone)window.open(`https://wa.me/${e.phone.replace(/\D/g,'')}?text=${encodeURIComponent(t('msg',e.name,P.name,P.grace))}`,'_blank');await api(`/api/host/${e.id}/${a}`,{});draw()};
 const addM=()=>{const f={name:'',seats:2,cc:'+971',phone:''},seg=h('div',{class:'seg'});
  const ds=()=>seg.replaceChildren(...[1,2,3,4,5,6,7].map(n=>h('button',{class:f.seats===n?'on':'',onclick:()=>{f.seats=n;ds()}},n===7?'7+':n)));ds();
  const close=modal(t('add'),0,h('label',{},t('name')),h('input',{placeholder:t('yname'),oninput:e=>f.name=e.target.value}),h('label',{},t('seats').replace('?','')),seg,h('label',{},`${t('phone')} ${t('opt')}`),phoneRow(f),
   h('button',{class:'btn blue',onclick:async()=>{await api('/api/host/add',{name:f.name.trim()||t('guest'),seats:f.seats,phone:f.phone.trim()?full(f):''});close();draw()}},t('add')))};
 const scanM=async()=>{let sc;const done=async c=>{try{const k=await api('/api/host/scan',{code:c});toast(t('seatedOk',k.name));close();draw()}catch(e){toast(e.message)}};
  const inp=h('input',{placeholder:'A-001',style:'direction:ltr'}),box=h('div');
  const close=modal(t('scan'),()=>sc&&sc.stop(),h('p',{},h('small',{},t('point'))),box,h('label',{},t('code')),inp,h('button',{class:'btn green',onclick:()=>inp.value&&done(inp.value)},t('seatB')));
  sc=await scanner(done);box.append(sc.v)};
 await draw();poll(draw,3000)}

async function Admin(A){
 const P=await api('/api/public');brand(P);let S;try{S=await api('/api/admin/settings')}catch{return Pin(A,P)}
 const main=h('main',{class:'wrap'}),url=()=>location.origin+'/q/'+S.slug;A.append(Head(P,h('a',{class:'ib',href:'/host',onclick:nav},'☰')),main);
 const draw=()=>{const qr=h('div',{class:'qr',innerHTML:QR.svg(url(),180)});
  const hrs=S.hours.map((d,i)=>h('div',{class:'hrow'},h('label',{style:'margin:0'},h('input',{type:'checkbox',checked:d.on,onchange:e=>d.on=e.target.checked}),' '+t('days')[i]),h('span',{},'–'),h('input',{type:'time',value:d.from,onchange:e=>d.from=e.target.value}),h('input',{type:'time',value:d.to,onchange:e=>d.to=e.target.value})));
  const dl=()=>{const a=h('a',{href:URL.createObjectURL(new Blob([QR.svg(url(),512)],{type:'image/svg+xml'})),download:S.slug+'.svg'});a.click()};
  const pr=()=>{const w=window.open('','_blank');if(w){w.document.write(`<body style="text-align:center;font-family:sans-serif"><h1>${S.name}</h1>${QR.svg(url(),360)}<p>${url()}</p>`);w.document.close();w.print()}};
  main.replaceChildren(h('h1',{},t('setup')),
   h('div',{class:'card'},h('b',{},t('link')),h('div',{class:'url',style:'margin:10px 0'},h('input',{readonly:true,value:url()}),h('button',{class:'ib',onclick:()=>{navigator.clipboard&&navigator.clipboard.writeText(url());toast(t('copied'))}},t('copy')),h('button',{class:'ib',onclick:pr},t('print')),h('button',{class:'ib',onclick:dl},t('dl'))),qr,
    h('label',{},t('slug')),h('input',{value:S.slug,style:'direction:ltr',oninput:e=>{S.slug=e.target.value.toLowerCase();qr.innerHTML=QR.svg(url(),180)}})),
   h('div',{class:'card'},h('label',{},t('dname')),h('input',{value:S.name,oninput:e=>S.name=e.target.value}),h('label',{},t('grace')),h('input',{type:'number',min:1,max:60,value:S.grace,oninput:e=>S.grace=+e.target.value}),h('label',{},t('color')),h('input',{type:'color',value:S.color,oninput:e=>{S.color=e.target.value;document.documentElement.style.setProperty('--brand',S.color)}})),
   h('label',{class:'card sw'},h('input',{type:'checkbox',checked:S.open,onchange:e=>S.open=e.target.checked}),t('accept')),
   h('div',{class:'card'},h('b',{},t('hours')),h('label',{},h('input',{type:'radio',name:'m',checked:S.mode==='always',onchange:()=>S.mode='always'}),' '+t('always')),h('label',{},h('input',{type:'radio',name:'m',checked:S.mode==='schedule',onchange:()=>S.mode='schedule'}),' '+t('sched')),hrs),
   h('button',{class:'btn brand',onclick:async()=>{try{S=await api('/api/admin/settings',S,'PUT');toast(t('saved'));draw()}catch(e){toast(e.message)}}},t('save')))};
 draw()}

async function route(){clearInterval(timer);lang();const p=location.pathname,A=$('#app');A.replaceChildren();let m;
 try{if(m=p.match(/^\/q\/[^/]+\/t\/(\w+)$/))await Ticket(A,m[1]);else if(/^\/q\/[^/]+$/.test(p))await Join(A);else if(p==='/host')await Host(A);else if(p==='/admin')await Admin(A);else go('/admin',1)}catch(e){A.append(h('p',{class:'wrap'},e.message))}}
addEventListener('popstate',route);route();
