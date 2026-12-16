// QR encoder (byte mode, ECC level M, versions 1-10) - no dependencies
const QR=(()=>{
const EC=[0,10,16,26,18,24,16,18,22,22,26],NB=[0,1,1,2,2,4,4,4,5,5,5];
const raw=v=>{let r=(16*v+128)*v+64;if(v>=2){const n=(v/7|0)+2;r-=(25*n-10)*n-55;if(v>=7)r-=36}return r};
const mul=(x,y)=>{let z=0;for(let i=7;i>=0;i--){z=(z<<1)^((z>>>7)*285);z^=((y>>>i)&1)*x}return z};
const div=d=>{const r=Array(d).fill(0);r[d-1]=1;let k=1;for(let i=0;i<d;i++){for(let j=0;j<d;j++){r[j]=mul(r[j],k);if(j+1<d)r[j]^=r[j+1]}k=mul(k,2)}return r};
const rem=(data,dv)=>{const r=dv.map(()=>0);for(const b of data){const f=b^r.shift();r.push(0);dv.forEach((c,i)=>r[i]^=mul(c,f))}return r};
function matrix(text){
 const bytes=[...new TextEncoder().encode(text)];let v=1;
 for(;;v++){if(v>10)throw Error('QR text too long');if(((raw(v)>>3)-EC[v]*NB[v])*8>=4+(v<10?8:16)+bytes.length*8)break}
 const cap=(raw(v)>>3)-EC[v]*NB[v],bits=[],push=(x,n)=>{for(let i=n-1;i>=0;i--)bits.push((x>>>i)&1)};
 push(4,4);push(bytes.length,v<10?8:16);bytes.forEach(b=>push(b,8));push(0,Math.min(4,cap*8-bits.length));while(bits.length%8)bits.push(0);
 const data=[];for(let i=0;i<bits.length;i+=8)data.push(parseInt(bits.slice(i,i+8).join(''),2));
 for(let p=0xEC;data.length<cap;p^=0xEC^0x11)data.push(p);
 const nb=NB[v],el=EC[v],rc=raw(v)>>3,ns=nb-rc%nb,sl=rc/nb|0,dv=div(el),blocks=[];
 for(let i=0,k=0;i<nb;i++){const d=data.slice(k,k+sl-el+(i<ns?0:1));k+=d.length;const e=rem(d,dv);if(i<ns)d.push(0);blocks.push(d.concat(e))}
 const out=[];for(let i=0;i<blocks[0].length;i++)blocks.forEach((b,j)=>{if(i!==sl-el||j>=ns)out.push(b[i])});
 const n=v*4+17,m=Array.from({length:n},()=>Array(n).fill(false)),f=Array.from({length:n},()=>Array(n).fill(false)),set=(x,y,c)=>{m[y][x]=c;f[y][x]=true};
 for(let i=0;i<n;i++){set(6,i,i%2===0);set(i,6,i%2===0)}
 const finder=(cx,cy)=>{for(let dy=-4;dy<=4;dy++)for(let dx=-4;dx<=4;dx++){const d=Math.max(Math.abs(dx),Math.abs(dy)),x=cx+dx,y=cy+dy;if(x>=0&&x<n&&y>=0&&y<n)set(x,y,d!==2&&d!==4)}};
 finder(3,3);finder(n-4,3);finder(3,n-4);
 const na=v===1?0:(v/7|0)+2,st=v===1?0:Math.ceil((v*4+4)/(na*2-2))*2,ap=[];if(v>1){ap.push(6);for(let p=n-7;ap.length<na;p-=st)ap.splice(1,0,p)}
 ap.forEach((y,i)=>ap.forEach((x,j)=>{if((i===0&&j===0)||(i===0&&j===na-1)||(i===na-1&&j===0))return;for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++)set(x+dx,y+dy,Math.max(Math.abs(dx),Math.abs(dy))!==1)}));
 const fmt=mask=>{let r=mask;for(let i=0;i<10;i++)r=(r<<1)^((r>>>9)*0x537);const b=((mask<<10)|r)^0x5412,g=i=>((b>>>i)&1)===1;
  for(let i=0;i<=5;i++)set(8,i,g(i));set(8,7,g(6));set(8,8,g(7));set(7,8,g(8));for(let i=9;i<15;i++)set(14-i,8,g(i));
  for(let i=0;i<8;i++)set(n-1-i,8,g(i));for(let i=8;i<15;i++)set(8,n-15+i,g(i));set(8,n-8,true)};
 if(v>=7){let r=v;for(let i=0;i<12;i++)r=(r<<1)^((r>>>11)*0x1F25);const b=(v<<12)|r;for(let i=0;i<18;i++){const c=((b>>>i)&1)===1,a=n-11+i%3,q=i/3|0;set(a,q,c);set(q,a,c)}}
 fmt(0);
 let i=0;for(let r=n-1;r>=1;r-=2){if(r===6)r=5;for(let vt=0;vt<n;vt++)for(let j=0;j<2;j++){const x=r-j,y=((r+1)&2)===0?n-1-vt:vt;if(!f[y][x]&&i<out.length*8){m[y][x]=((out[i>>>3]>>>(7-(i&7)))&1)===1;i++}}}
 const mk=k=>{for(let y=0;y<n;y++)for(let x=0;x<n;x++){if(f[y][x])continue;if([(x+y)%2===0,y%2===0,x%3===0,(x+y)%3===0,((x/3|0)+(y/2|0))%2===0,x*y%2+x*y%3===0,(x*y%2+x*y%3)%2===0,((x+y)%2+x*y%3)%2===0][k])m[y][x]=!m[y][x]}};
 const pen=()=>{let p=0;for(let a=0;a<n;a++)for(const g of[i=>m[a][i],i=>m[i][a]]){let run=1;for(let i=1;i<n;i++){if(g(i)===g(i-1)){run++;if(run===5)p+=3;else if(run>5)p++}else run=1}}
  for(let y=0;y<n-1;y++)for(let x=0;x<n-1;x++){const c=m[y][x];if(c===m[y][x+1]&&c===m[y+1][x]&&c===m[y+1][x+1])p+=3}
  const d=m.flat().filter(Boolean).length;return p+Math.floor(Math.abs(d*20-n*n*10)/(n*n))*10};
 let best=0,bp=1e9;for(let k=0;k<8;k++){mk(k);fmt(k);const p=pen();mk(k);if(p<bp){bp=p;best=k}}
 mk(best);fmt(best);return m}
const svg=(text,px=200)=>{const m=matrix(text),n=m.length,b=2;let d='';m.forEach((r,y)=>r.forEach((c,x)=>{if(c)d+=`M${x+b},${y+b}h1v1h-1z`}));
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n+2*b} ${n+2*b}" width="${px}" height="${px}" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="#fff"/><path d="${d}" fill="#000"/></svg>`};
return{matrix,svg}})();
if(typeof module!=='undefined')module.exports=QR;
