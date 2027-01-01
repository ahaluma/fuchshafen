const {chromium}=require('/opt/node-tools/node_modules/playwright');const http=require('http'),fs=require('fs');
const srv=http.createServer((q,r)=>{const f='/home/user/fuchshafen'+q.url.split('?')[0].replace(/\/$/,'/index.html');try{const b=fs.readFileSync(f);r.setHeader('content-type',f.endsWith('.js')?'text/javascript':'text/html');r.end(b)}catch{r.statusCode=404;r.end()}}).listen(8200+ +process.argv[2]%97);
const ok=(w,c,m)=>{if(!c)console.log('FAIL',w,m)};
(async()=>{const b=await chromium.launch();fs.mkdirSync('/tmp/play',{recursive:true});
await Promise.all([[+process.argv[2],+process.argv[3]]].map(async([w,h])=>{const pg=await b.newPage({viewport:{width:w,height:h}});pg.on('pageerror',e=>console.log(w,'ERR',e.stack.slice(0,400)));
const snap=n=>pg.screenshot({path:`/tmp/play/${n}-${w}.png`});const W=ms=>pg.waitForTimeout(ms/4);const tap=async p=>{await pg.mouse.click(p.x??p[0],p.y??p[1])};
const until=(f,a)=>pg.waitForFunction(f,a,{timeout:9000});const name=()=>pg.evaluate(()=>T.G.scene.constructor.name);
const btn=async id=>{const p=await pg.evaluate(id=>{const q=T.G.scene.buttons().find(b=>b.id===id);return q&&[q.x,q.y]},id);ok(w,p,'Knopf '+id);await tap(p)};
const at=s=>until(s=>!T.G.wipe&&T.G.scene.constructor.name===s,s).catch(async()=>ok(w,0,'Szene '+s+' statt '+await name()));
await pg.goto(`http://localhost:${8200+w%97}/?test=5`);await until(()=>window.T);await btn('s1');await at('SeaMap');
const solve=async(wrong)=>{for(let i=0;i<wrong;i++){await btn('ok');await W(200);if(!i)await snap('falsch'+await name());await until(()=>!T.G.scene.busy);}
 let q=await pg.evaluate(()=>JSON.stringify(T.G.scene.q));for(const end=Date.now()+15000;Date.now()<end;){const s=await pg.evaluate(()=>{const s=T.G.scene;return s.won?'won':s.busy||s.fly?.length?'wait':s.hint(true)});if(s==='won')break;if(s==='wait'){await W(50);continue}ok(w,s.x>0&&s.x<w&&s.y>0&&s.y<h,'Hand außerhalb '+JSON.stringify(s)+q);await tap(s);await W(30)}
 const r=await pg.evaluate(()=>[!!T.G.scene.won,T.G.P[T.G.scene.kind].solved,T.G.P[T.G.scene.kind].l]);ok(w,r[0],'nicht gelöst '+q);const s=(await pg.evaluate(()=>{const t=T.G.scene.tools().find(t=>t.id==='ok');return [t.x,t.y]}));await tap(s);await tap(s);ok(w,(await pg.evaluate(()=>T.G.P[T.G.scene.kind].solved))===r[1],'doppelt gezählt');await W(900);await snap('gut'+await name()+q.length%7);return r};
for(const id of ['cargo','cubes']){const i=await pg.evaluate(id=>{const a=T.G.scene.at(id);return [a.x,a.y]},id);await tap(i);await at('Isle');
 for(let n=0;n<9;n++){
  // zum Arbeitsplatz laufen: bei Bedarf mehrmals tippen
  for(let k=0;k<30&&(await name())==='Isle';k++){const p=await pg.evaluate(()=>{const s=T.G.scene;if(!s.px)return null;const [x,y]=s.px(330,.28);return [Math.max(8,Math.min(innerWidth-8,x)),y]});if(p&&!(await pg.evaluate(()=>T.G.wipe||T.G.scene.to?.act==='work')))await tap(p);await W(700)}
  await until(()=>!T.G.wipe&&T.G.scene.kind).catch(()=>ok(w,0,'kein Arbeitsplatz'));await pg.evaluate(n=>{},n);
  const r=await solve(n===5?2:0);if(w===390)console.log(id,n,r.join());await at('Isle');
  if(await pg.evaluate(id=>T.G.P[id].solved%3===0,id)){for(let k=0;k<30&&(await name())==='Isle';k++){const p=await pg.evaluate(()=>{const s=T.G.scene;if(!s.px)return null;const [x,y]=s.px(1130,-.04);return x>innerWidth-10?[innerWidth-12,s.px(0,.6)[1]]:x<10?[12,s.px(0,.6)[1]]:[x,y-15]});if(p&&!(await pg.evaluate(()=>T.G.wipe||T.G.scene.to?.act==='dock')))await tap(p);await W(700)}
   await at('Unpack');await W(300);await tap([w/2,h/2]);await W(700);if(!n)await snap('kran');await until(()=>T.G.scene.step===2);for(let k=0;k<3;k++){await tap([w/2,h/2]);await W(120)}await W(700);await snap('auspacken'+id+n);await btn('ok');await at('Isle');await W(500);
   if(await pg.evaluate(()=>!!T.G.scene.carry)){await snap('tragen');const p=await pg.evaluate(()=>{const s=T.G.scene;return [innerWidth/2,s.px(0,.75)[1]]});await tap(p);ok(w,await pg.evaluate(()=>!T.G.scene.carry),'nicht aufgestellt')}
   await W(1200);await snap('insel'+id+n);if(await pg.evaluate(()=>!!T.G.scene.run)){await W(1500);await snap('bahn');await until(()=>!T.G.scene.run)}}}
 if(id==='cargo'){for(let k=0;k<30&&!(await pg.evaluate(()=>T.G.scene.ride));k++){const p=await pg.evaluate(()=>{const s=T.G.scene;if(!s.px)return null;const [x,y]=s.px(590,.3);return [Math.max(8,Math.min(innerWidth-8,x)),y-30]});await tap(p);await W(500)}ok(w,await pg.evaluate(()=>!!T.G.scene.ride),'keine Rutschfahrt');await W(700);await snap('rutsche');await until(()=>!T.G.scene.ride)}
 await btn('bBag');await at('Shelf');await snap('regal'+id);await btn('bBack');await at('Isle');await btn('bMap');await at('SeaMap')}
await pg.reload();await until(()=>window.T);ok(w,await pg.evaluate(()=>Object.keys(T.store.slots[1].bag).length)===6,'Speicher '+await pg.evaluate(()=>JSON.stringify(T.store.slots[1].bag)));await snap('titel');
await btn('bParents');const t=await pg.textContent('#parents p');const[a,c]=t.match(/\d+/g);await pg.fill('input',String(a*c));await pg.keyboard.press('Enter');await snap('eltern');ok(w,(await pg.textContent('#parents')).includes('9 gelöst'),'Elternbereich');console.log(w,'fertig');
}));await b.close();srv.close()})().catch(e=>{console.log(e);process.exit(1)});
