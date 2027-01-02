// Zahlenplan auf der Bauinsel: Wer genau das baut, was der Plan zeigt, hat gelöst. Dazu viele Häuser der höchsten Stufe.
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const srv=http.createServer((q,r)=>{const f=path.join(__dirname,'..')+q.url.split('?')[0].replace(/\/$/,'/index.html');try{const b=fs.readFileSync(f);r.setHeader('content-type',f.endsWith('.js')?'text/javascript':'text/html');r.end(b)}catch{r.statusCode=404;r.end()}}).listen(0);
(async()=>{fs.mkdirSync('bilder',{recursive:true});const w=+process.argv[2],h=+process.argv[3],b=await chromium.launch(),pg=await b.newPage({viewport:{width:w,height:h},hasTouch:true});let bad=0;const ok=(c,m)=>{if(!c){bad++;console.log('FAIL',w,m)}};
pg.on('pageerror',e=>{bad++;console.log('ERR',e.stack.slice(0,300))});await pg.goto(`http://localhost:${srv.address().port}/?test=5`);await pg.waitForFunction(()=>window.T);
await pg.click('#parents button.main');await pg.fill('#name','Mia');await pg.click('button:text-is("9")');await pg.click('text=4. Klasse');await pg.click('#parents button.main');if(w<h&&w<600){await pg.waitForTimeout(200);await pg.click('#turn button.main')}
await pg.waitForFunction(()=>!T.G.wipe&&T.G.scene.constructor.name==='Heimat');
const tap=async p=>{const q=await pg.evaluate(p=>T.screen(p.x,p.y),p);await pg.mouse.click(...q)};
const plan=[[3,3,3],[0,1,1],[0,0,0]];
for(let n=0;n<12;n++){await pg.evaluate(({n,plan})=>{T.G.P.cubes.l=4;const fest=n?undefined:{w:3,d:3,h:plan,n:11,top:3,plan:'zahlen',farben:0};T.G.scene=new T.WORK.cubes(()=>{},fest)},{n,plan});await pg.waitForTimeout(60);
 const q=await pg.evaluate(()=>T.G.scene.q);if(n)ok(q.w===4&&q.d===3&&q.plan==='zahlen','Größe '+JSON.stringify(q));if(n<4)await pg.screenshot({path:`bilder/zahlenplan${n}-${w}.png`});
 for(let i=0;i<150;i++){const s=await pg.evaluate(()=>{const s=T.G.scene;return s.won?'won':s.busy?'wait':s.hint(true)});if(s==='won')break;if(s!=='wait')await tap(s);await pg.waitForTimeout(25)}
 const e=await pg.evaluate(()=>({won:!!T.G.scene.won,h:T.G.scene.h}));ok(e.won&&JSON.stringify(e.h)===JSON.stringify(q.h),'nicht wie im Plan gelöst '+JSON.stringify(q.h));if(n<3){await pg.waitForTimeout(150);await pg.screenshot({path:`bilder/zahlenplangut${n}-${w}.png`})}}
// ein zu niedriger Turm wird nicht angenommen
await pg.evaluate(plan=>{T.G.scene=new T.WORK.cubes(()=>{},{w:3,d:3,h:plan,n:11,top:3,plan:'zahlen',farben:0});const s=T.G.scene;s.h=plan.map(r=>[...r]);s.h[0][2]=2;s.tint=s.h.map(r=>r.map(n=>Array(n).fill(0)))},plan);await tap(await pg.evaluate(()=>{const t=T.G.scene.tools().find(t=>t.id==='ok');return {x:t.x,y:t.y}}));await pg.waitForTimeout(100);ok(!await pg.evaluate(()=>T.G.scene.won),'falsches Haus angenommen');
console.log(w,'fertig');await b.close();srv.close();process.exit(bad?1:0)})().catch(e=>{console.log('ERR',e.message.slice(0,400));process.exit(1)});
