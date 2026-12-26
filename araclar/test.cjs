// Bütün düğmeleri tıklayıp etkisini ölçer (playwright gerekir): node araclar/test.cjs sekil|boya|raf|kamera <port> [klasör]
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');const part=process.argv[2],port=+process.argv[3],D=process.argv[4]||path.join(__dirname,'..');
const T=require('os').tmpdir()+'/';const M={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.woff2':'font/woff2'};
(async()=>{const s=http.createServer((q,r)=>{const f=path.join(D,q.url==='/'?'index.html':q.url);try{const b=fs.readFileSync(f);r.setHeader('content-type',M[path.extname(f)]||'text/plain');r.end(b)}catch{console.log('404',q.url);r.statusCode=404;r.end()}}).listen(port);
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const cx=await b.newContext({viewport:{width:393,height:852},isMobile:true,hasTouch:true,acceptDownloads:true}),p=await cx.newPage();p.setDefaultTimeout(20000);p.on('pageerror',e=>console.log(part,'SAYFA HATASI',e.message));p.on('request',q=>{if(!/localhost|^data|^blob/.test(q.url()))console.log('DIŞ İSTEK',q.url())});
let bad=0;const ok=(n,c,x='')=>{if(!c)bad++;console.log(part,c?'✓':'✗ HATA',n,x)};
const go=async()=>{await p.goto('http://localhost:'+port);await p.waitForSelector('#splash',{state:'detached'})},html=s=>p.$eval(s,e=>e.innerHTML),attr=(s,a)=>p.getAttribute(s,a),coin=()=>p.textContent('#coins');
const draft=()=>p.evaluate(()=>{Object.defineProperty(document,'hidden',{value:true,configurable:true});document.dispatchEvent(new Event('visibilitychange'));delete document.hidden;return JSON.parse(localStorage['comlek.draft']||'null')});
const db=()=>p.evaluate(()=>new Promise(r=>{const q=indexedDB.open('emukil',1);q.onsuccess=()=>{const g=q.result.transaction('kv').objectStore('kv').get('shelf');g.onsuccess=()=>r((g.result||[]).map(x=>x.name))}}));
const drag=async(a,b,c,d)=>{await p.mouse.move(a,b);await p.mouse.down();await p.mouse.move((a+c)/2,(b+d)/2,{steps:3});await p.waitForTimeout(400);await p.mouse.move(c,d,{steps:3});await p.waitForTimeout(400);await p.mouse.up()};
const R=Array.from({length:81},(_,i)=>.6+.15*Math.sin(i/14)),seed=(d,prof)=>p.addInitScript(([d,f])=>{if(!localStorage.x){localStorage.x=1;if(d)localStorage['comlek.draft']=JSON.stringify(d);if(f)localStorage['comlek.prof']=JSON.stringify(f)}},[d,prof]);
if(part==='sekil'){await go();const d0=await draft();ok('ipucu eli görünüyor',!await p.$eval('#hand',e=>e.hidden));
 await drag(262,470,300,470);const d1=await draft();ok('kil genişliyor',Math.max(...d1.R)>.76);await drag(200,440,200,380);const d2=await draft();ok('kil uzuyor',d2.Ht>d1.Ht,d2.Ht);
 await p.click('#undo');ok('geri al',(await draft()).Ht===d1.Ht);await p.click('#smooth');ok('düzelt',JSON.stringify((await draft()).R)!==JSON.stringify(d1.R));
 let h=await html('#finger');await p.click('#finger');ok('parmak',h!==await html('#finger'));await p.click('#reset');ok('baştan',(await draft()).Ht===.95);
 await p.click('#ord');ok('sipariş aç',await p.isVisible('#order'));await p.click('#fire');ok('uymayan sipariş reddi',/en az %60/.test(await p.textContent('#toast')),await p.textContent('#toast'));await p.click('#ord');ok('sipariş kapat',!await p.isVisible('#order'));
 for(const a of ['Yağmur','Gece','Şafak']){await p.click('#amb');ok('ortam '+a,(await attr('#amb','title')).includes(a))}
 await p.click('#snd');const s1=await attr('#snd','title');await p.click('#snd');ok('ses',s1!==await attr('#snd','title'),s1);
 await p.click('#shelfBtn');ok('raf boş açılıyor',await p.isVisible('#shelf'));await p.click('summary');ok('gizlilik',await p.isVisible('details p'));await p.screenshot({path:T+'b_raf0.png'});await p.click('#closeShelf');ok('raf kapanıyor',!await p.isVisible('#shelf'));await p.screenshot({path:T+'b_sekil.png'});
 await p.click('#fire');await p.waitForSelector('#save',{timeout:60000});ok('fırın boyamaya geçiriyor',true)}
if(part==='boya'){await seed({stage:'paint',R,Ht:1.7,glaze:1,paint:null},{coins:200,order:0,open:[],count:0,amb:0,snd:true});await go();
 const pic=async()=>(await draft()).paint;let a=await pic(),c;
 for(let i=0;i<14;i++){await p.click('#c'+i);if(await attr('#c'+i,'aria-pressed')!=='true')ok('renk '+i,false)}ok('14 renk',true);await p.click('#c0');
 for(const t of ['brush','band','nokta','dalga','zikzak','yaprak','lale','yildiz','balik']){const k0=await coin();await p.click('#t-'+t);const k1=await coin();await drag(190,400,205,425);c=await pic();ok('araç '+t,c!==a&&await attr('#t-'+t,'aria-pressed')==='true',k0===k1?'':k0+'→'+k1);a=c}
 await p.click('#undo');c=await pic();ok('geri al',c!==a);let h=await html('#size');await p.click('#size');ok('boyut',h!==await html('#size'));for(const g of ['Parlak','Mat','Saten']){await p.click('#glaze');ok('sır '+g,(await attr('#glaze','title')).includes(g))}
 h=await html('#spin');await p.click('#spin');ok('çark durdur',h!==await html('#spin'));await p.click('#spin');await p.screenshot({path:T+'b_boya.png'});
 await p.click('#fill');ok('doldur',c!==await pic());await p.click('#undo');await p.click('#reset');ok('yeni kil onay istiyor',/Onayla/.test(await attr('#reset','title')));await p.click('#reset');await p.waitForSelector('#fire');ok('yeni kil',true)}
if(part==='raf'){await seed({stage:'paint',R,Ht:1.7,glaze:2,paint:null},null);await go();await p.click('#c0');await p.click('#t-yaprak');await drag(190,400,205,425);
 await p.click('#save');await p.waitForSelector('#nm');ok('kaydet +5',await coin()==='5');await p.fill('#nm','Mavi vazo');await p.press('#nm','Enter');ok('Enter klavyeyi kapatır',await p.evaluate(()=>document.activeElement.id!=='nm'));await p.waitForTimeout(1200);ok('ad kaydı',(await db())[0]==='Mavi vazo');
 const [dl]=await Promise.all([p.waitForEvent('download'),p.click('#photo')]);await dl.saveAs(T+'b_foto.png');ok('fotoğraf',fs.statSync(T+'b_foto.png').size>50000);
 await p.click('#again');await p.click('#c3');await p.click('#fill');await p.click('#save');await p.waitForSelector('#nm');await p.waitForTimeout(400);ok('yeniden boya kopya/altın yok',(await db()).length===1&&await coin()==='5');
 await p.click('#new');await p.waitForSelector('#fire');ok('yeni vazo',true);await go();await p.click('#shelfBtn');ok('yenileyince raf duruyor',await p.$$eval('#items button',e=>e.length)===1);await p.screenshot({path:T+'b_raf.png'});await p.click('#items button');await p.waitForSelector('#del');await p.click('#del');await p.click('#del');await p.waitForTimeout(600);ok('sil',(await db()).length===0)}
if(part==='kamera'){await seed({stage:'paint',R,Ht:1.9,glaze:1,paint:null},{coins:0,order:0,open:[],count:0,amb:0,snd:true});await go();
 const cdp=await cx.newCDPSession(p),bg=()=>p.$eval('#bg',e=>e.style.transform),un=()=>p.isEnabled('#undo');
 const touch=async(type,...q)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:q.map(([x,y],id)=>({x,y,id}))}),pin=async(a,b)=>{await touch('touchStart',a[0]);await touch('touchStart',...a);for(let i=1;i<=6;i++)await touch('touchMove',...a.map((q,j)=>[q[0]+(b[j][0]-q[0])*i/6,q[1]+(b[j][1]-q[1])*i/6]));await touch('touchEnd');await p.waitForTimeout(3000)};
 const sc=t=>+(/scale\((.+?)\)/.exec(t)?.[1]||1);
 await pin([[170,420],[220,420]],[[120,420],[270,420]]);const t1=await bg();ok('iki parmakla yaklaşıyor',sc(t1)>1.3,t1);ok('kıstırma boya bırakmıyor',!await un());await p.screenshot({path:T+'k1.png'});
 await pin([[150,300],[250,300]],[[150,480],[250,480]]);ok('iki parmakla yukarıdan bakış',await bg()!==t1);await p.screenshot({path:T+'k2.png'});
 await pin([[100,420],[290,420]],[[180,420],[210,420]]);await pin([[150,480],[250,480]],[[150,250],[250,250]]);ok('uzaklaşıyor',sc(await bg())<1.15,await bg());
 await p.click('#cam');await p.waitForTimeout(4000);ok('göz düğmesi başa döndürüyor',await bg()==='',await bg());
 for(const n of ['yakın','içeri']){await p.click('#cam');await p.waitForTimeout(4000);await p.screenshot({path:T+'k_'+n+'.png'})}await drag(190,470,205,490);ok('yukarıdan boyanıyor',await un());
 await p.click('#cam');await p.waitForTimeout(4000);await drag(60,150,60,260);await p.waitForTimeout(2000);ok('boş yerden tek parmakla bakış',await bg()!=='')}
console.log(part,bad?bad+' HATA':'HEPSİ GEÇTİ');await b.close();s.close()})().catch(e=>{console.log(part,'ÇÖKTÜ',e.message.slice(0,300));process.exit(1)})
