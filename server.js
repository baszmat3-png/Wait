const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const PORT=+process.env.PORT||3000,PIN=process.env.ADMIN_PIN||'1234',F=path.join(process.env.DATA_DIR||__dirname,'data.json'),PUB=path.join(__dirname,'public');
let db={settings:{slug:'tannour-thyme',name:'Tannour & Thyme',color:'#AF6A3B',open:true,grace:5,mode:'schedule',hours:Array.from({length:7},()=>({on:true,from:'12:00',to:'00:30'}))},entries:[]};
try{db=JSON.parse(fs.readFileSync(F))}catch{}
const save=()=>fs.writeFileSync(F,JSON.stringify(db));
const E=(c,m)=>Object.assign(new Error(m),{c});
const day=()=>new Date().toLocaleDateString('en-CA'),mins=s=>{const[a,b]=s.split(':');return +a*60+ +b};
function isOpen(){const s=db.settings;if(!s.open)return false;if(s.mode==='always')return true;const n=new Date(),m=n.getHours()*60+n.getMinutes(),d=n.getDay();
 const ok=(c,over)=>{if(!c.on)return false;const f=mins(c.from),t=mins(c.to);return t>f?(!over&&m>=f&&m<t):(over?m<t:m>=f)};return ok(s.hours[d],0)||ok(s.hours[(d+6)%7],1)}
function tick(){const g=db.settings.grace*6e4,n=Date.now();let c=0;for(const e of db.entries)if(e.status==='called'&&n-e.calledAt>g){e.status='noshow';c++}if(c)save()}
const active=()=>db.entries.filter(e=>e.status==='waiting'||e.status==='called').sort((a,b)=>a.joined-b.joined);
const view=e=>({...e,pos:active().findIndex(x=>x.id===e.id)+1,grace:db.settings.grace});
function add(b){const name=String(b.name||'').trim().slice(0,60),seats=Math.min(20,Math.max(1,+b.seats||1)),phone=String(b.phone||'').replace(/[^\d+]/g,'').slice(0,20);
 if(!name)throw E(400,'Name required');const dup=phone&&active().find(e=>e.phone===phone);if(dup)return view(dup);
 const e={id:crypto.randomBytes(4).toString('hex'),code:'A-'+String(db.entries.filter(x=>x.day===day()).length+1).padStart(3,'0'),name,seats,phone,status:'waiting',joined:Date.now(),day:day()};db.entries.push(e);save();return view(e)}
const find=id=>db.entries.find(e=>e.id===id)||(()=>{throw E(404,'Not found')})();
const R=[],r=(m,p,fn,auth)=>R.push([m,new RegExp('^'+p+'$'),fn,auth]);
r('GET','/api/public',()=>{const s=db.settings;return{slug:s.slug,name:s.name,color:s.color,open:isOpen(),waiting:active().length,grace:s.grace}});
r('POST','/api/join',b=>{if(!isOpen())throw E(403,'Queue closed');return add(b)});
r('GET','/api/ticket/(\\w+)',(b,m)=>view(find(m[1])));
r('POST','/api/ticket/(\\w+)/leave',(b,m)=>{const e=find(m[1]);if(e.status==='waiting'||e.status==='called'){e.status='left';save()}return{ok:1}});
r('GET','/api/host/queue',()=>{const t=db.entries.filter(e=>e.day===day()),s=t.filter(e=>e.status==='seated'),w=s.map(e=>(e.seatedAt-e.joined)/6e4);
 return{entries:active().map(view),open:isOpen(),stats:{waiting:active().length,seated:s.length,noshow:t.filter(e=>e.status==='noshow').length,avg:w.length?Math.round(w.reduce((a,b)=>a+b)/w.length):null}}},1);
r('POST','/api/host/add',b=>add(b),1);
r('POST','/api/host/open',b=>{db.settings.open=!!b.open;save();return{ok:1}},1);
r('POST','/api/host/scan',b=>{const c=String(b.code||'').trim(),e=active().find(x=>x.id===c||x.code===c.toUpperCase());if(!e)throw E(404,'Ticket not found or already used');e.status='seated';e.seatedAt=Date.now();save();return view(e)},1);
r('POST','/api/host/(\\w+)/(call|seat|noshow|remove)',(b,m)=>{const e=find(m[1]),a=m[2];if(a==='call'){e.status='called';e.calledAt=Date.now()}else if(a==='seat'){e.status='seated';e.seatedAt=Date.now()}else e.status=a==='noshow'?'noshow':'left';save();return{ok:1}},1);
r('GET','/api/admin/settings',()=>db.settings,1);
r('PUT','/api/admin/settings',b=>{const s={...db.settings};
 if(!/^[a-z0-9-]{3,60}$/.test(b.slug))throw E(400,'Link: 3–60 lowercase letters, digits, hyphens');
 if(!/^#[0-9a-fA-F]{6}$/.test(b.color))throw E(400,'Bad color');const name=String(b.name||'').trim().slice(0,60);if(!name)throw E(400,'Name required');
 const hrs=Array.isArray(b.hours)&&b.hours.length===7&&b.hours.every(x=>/^\d\d:\d\d$/.test(x.from)&&/^\d\d:\d\d$/.test(x.to));if(!hrs)throw E(400,'Bad hours');
 Object.assign(s,{slug:b.slug,name,color:b.color,grace:Math.min(60,Math.max(1,+b.grace||5)),mode:b.mode==='always'?'always':'schedule',hours:b.hours.map(x=>({on:!!x.on,from:x.from,to:x.to})),open:!!b.open});db.settings=s;save();return s},1);
const MT={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png'};
http.createServer((q,s)=>{const u=new URL(q.url,'http://x'),send=(c,o)=>{s.writeHead(c,{'content-type':'application/json'});s.end(JSON.stringify(o))};
 if(u.pathname.startsWith('/api/')){let body='';q.on('data',d=>{body+=d;if(body.length>1e5)q.destroy()});q.on('end',()=>{try{tick();
  for(const[m,re,fn,au]of R){const x=re.exec(u.pathname);if(m===q.method&&x){if(au&&q.headers['x-pin']!==PIN)return send(401,{error:'Wrong PIN'});return send(200,fn(body?JSON.parse(body):{},x))}}send(404,{error:'Not found'})}catch(e){send(e.c||500,{error:e.message})}});return}
 let f=path.normalize(path.join(PUB,u.pathname));if(!f.startsWith(PUB)||!fs.existsSync(f)||fs.statSync(f).isDirectory())f=path.join(PUB,'index.html');
 s.writeHead(200,{'content-type':MT[path.extname(f)]||'text/html'});fs.createReadStream(f).pipe(s)}).listen(PORT,()=>console.log('Queue platform on http://localhost:'+PORT));
