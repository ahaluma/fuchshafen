const {chromium}=require('playwright');const http=require('http'),fs=require('fs');const w=+process.argv[2],h=+process.argv[3],port=8800+w%97;
const srv=http.createServer((q,r)=>{const f=require('path').join(__dirname,'..')+q.url.split('?')[0].replace(/\/$/,'/index.html');try{const b=fs.readFileSync(f);r.setHeader('content-type',f.endsWith('.js')?'text/javascript':'text/html');r.end(b)}catch{r.statusCode=404;r.end()}}).listen(port);
const ok=(c,m)=>{if(!c)console.log('FAIL',w,m)};
(async()=>{fs.mkdirSync('bilder',{recursive:true});const b=await chromium.launch(),pg=await b.newPage({viewport:{width:w,height:h},hasTouch:w<1000,isMobile:w<1000});pg.on('pageerror',e=>console.log(w,'ERR',e.stack.slice(0,400)));
const E=(f,a)=>pg.evaluate(f,a),W=ms=>pg.waitForTimeout(ms),tap=async p=>{const q=await E(p=>T.screen(p.x??p[0],p.y??p[1]),p);await pg.mouse.click(...q)},snap=n=>pg.screenshot({path:`bilder/o-${n}-${w}.png`}),until=f=>pg.waitForFunction(f,null,{timeout:12000});
await pg.goto(`http://localhost:${port}/?test=6`);await until(()=>window.T);let VW,VH;const quer=async()=>{await pg.waitForTimeout(150);if(w<h&&w<600){await pg.click('#turn button.main');await pg.waitForFunction(()=>T.G.full>T.G.H)}[VW,VH]=await pg.evaluate(()=>[T.G.full,T.G.H])};await E(()=>{T.G.P=T.store.P;T.G.P.played=true;document.getElementById('parents').hidden=true});await quer();
const play=async(lim=9000)=>{for(const end=Date.now()+lim;Date.now()<end;){const s=await E(()=>{const s=T.G.scene;return T.fin||(!s.hint||T.G.wipe)?'fin':s.busy||s.drop?'wait':s.hint(true)});if(s==='fin')return true;if(s==='wait'||!s){await W(30);continue}ok(s.x>0&&s.x<VW&&s.y>0&&s.y<VH,'Hand außerhalb '+JSON.stringify(s));await tap(s);await W(40)}return false};
const fresh=async(k,l)=>{await E(([k,l])=>{T.fin=null;if(l!=null){T.G.P[k].l=l;T.G.P[k].fell=false}T.G.scene=new T.WORK[k](r=>{T.fin=r||'null'})},[k,l])};
const KINDS=['beet','teilen','markt'];
for(const k of KINDS)for(let l=0;l<5;l++)for(const wrong of [0,1]){await fresh(k,l);await until(()=>!T.G.wipe);await W(250);await snap(`${k}${l}`);const n=await E(k=>T.G.P[k].solved,k);
 if(wrong){const d=await E(()=>{const s=T.G.scene,p=b=>[b.x,b.y],q=s.q;if(s.kind==='teilen'&&!q.rechnen){if(!q.portion)return Array(q.n).fill(0).map(()=>{const t=s.layout().seat(0);return [t.x,t.y-50]});const c=s.cards().at(-1);return Array(3).fill([c.x+c.w/2,c.y+c.h/2])}if(s.kind==='markt'){const c=s.L.at.at(-1);return Array(Math.min(12,Math.ceil(q.goal/q.coins.at(-1))+(q.goal%q.coins.at(-1)?0:1))).fill(p(c))}if(s.kind==='beet'&&!q.p){const L=s.layout();return [[L.ox+(q.cols-.5)*L.c,L.oy+(q.rows-.5)*L.c]]}const o=p(s.tool('ok')),n=p(s.tool(q.sol[0]===1?'n2':'n1'));return q.rest?[n,o,n,o]:[n,o]});for(const p of d)await tap(p);await W(500);await snap(`falsch-${k}${l}`);await until(()=>T.fin||!T.G.scene.busy);await W(1000)}
 const q=await E(()=>JSON.stringify(T.G.scene.q));ok(await play(12000),`${k} ${l} ungelöst ${q}`);ok(await E(k=>T.G.P[k].solved,k)===n+1,`${k} ${l} zählt falsch`)}
await E(()=>{const P=T.G.P;for(const k of ['beet','teilen','markt'])Object.assign(P[k],{l:0,solved:0,streak:0,recent:[]})});
const walk=async(x,y)=>{for(let i=0;i<30;i++){const p=await E(([x,y])=>{const s=T.G.scene;if(!s.px||T.G.wipe)return null;if(s.to)return 'geht';const [a,b]=s.px(x,y);return a<20?[14,s.px(0,.62)[1]]:a>T.G.full-20?[T.G.full-14,s.px(0,.62)[1]]:[a,b-14]},[x,y]);if(!p){if(await E(()=>!T.G.scene.px))return;}else if(p!=='geht')await tap(p);await W(90)}ok(0,'Ziel nicht erreicht '+x)};
const isle=()=>until(()=>!T.G.wipe&&T.G.scene.constructor.name==='Isle').catch(()=>ok(0,'nicht zurück'));
const unpack=async n=>{await until(()=>!T.G.wipe&&T.G.scene.constructor.name==='Unpack');await tap([VW/2,VH/2]);await until(()=>T.G.scene.step===2);for(let i=0;i<3;i++)await tap([VW/2,VH/2]);await W(150);await snap('paket'+n);await isle()};
await E(()=>{T.fin=null;T.G.scene=T.nav.isle('obst')});await W(400);await snap('insel');
for(const x of [210,610,910]){await walk(x,.3);await until(()=>!T.G.wipe);ok(await play(12000),'Aufgabe auf der Insel '+x);await isle()}
await W(300);await snap('schiff');await walk(760,-.03);await unpack('schiff');
for(let i=0;i<3;i++){await walk(1120,.8);await until(()=>!T.G.wipe);await W(200);if(!i)await snap('reihen');ok(await play(50000),'Reihen '+i);if(i<2){await isle()}}
await unpack('gold');ok(await E(()=>T.G.P.bag.cake===1),'kein goldenes Geschenk');
await E(()=>{T.fin=null;T.G.scene=new T.WORK.reihen(r=>{T.fin=r||'null'})});await W(200);ok(await play(50000),'Reihen frei');
await pg.reload();await until(()=>window.T);ok(await E(()=>T.store.P.found.beete.done&&T.store.P.bag.cake===1),'Speicher');
// Andere Münzen als die gebauten zählen auch
await E(()=>{document.getElementById('parents').hidden=true});await quer();await E(()=>{T.G.P=T.store.P;T.fin=null;T.G.scene=new T.WORK.markt(r=>{T.fin=r||'null'},{fi:0,goods:[{p:5,n:1}],price:5,paid:0,goal:5,coins:[1,2,5],cent:false,sol:[5]})});
for(const i of [1,0,1]){await tap(await E(i=>T.G.scene.L.at[i],i));await W(60)}await until(()=>T.fin);
console.log(w,'obst fertig');await b.close();srv.close()})().catch(e=>{console.log(w,e.message.slice(0,500));process.exit(1)});
