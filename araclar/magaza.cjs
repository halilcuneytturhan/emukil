// App Store afişleri: oyunu gerçek düğmeleriyle oynar, ekranı çeker, üstüne başlık ve çini bant koyar.
// node araclar/magaza.cjs 6.9|6.3 [port] [yalnız şu kareler: 01,04,abonelik]  (playwright gerekir) → magaza/iphone_<ekran>/
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const ekran = process.argv[2] || '6.9', port = +(process.argv[3] || 8500), yalniz = process.argv[4]?.split(',');
const [W, H] = { 6.9: [440, 956], 6.3: [402, 874] }[ekran], UST = Math.round(H * .2), BANT = Math.round(W / 11), OH = H - UST - BANT;
const D = path.join(__dirname, '..'), cikti = path.join(D, 'magaza', 'iphone_' + ekran); fs.mkdirSync(cikti, { recursive: true });
const TIP = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf', '.mp3': 'audio/mpeg' };
const sunucu = http.createServer((q, r) => {
  const f = path.join(D, q.url === '/' ? 'index.html' : q.url.split('?')[0]); let b; try { b = fs.readFileSync(f); } catch { r.statusCode = 404; return r.end(); }
  if (f.endsWith('game.js')) b = b.toString().replace('RATIOS = [2, 1.6, 1.3, 1]', 'RATIOS = [3, 3, 3, 3]').replace('innerHeight > 700', 'innerHeight > 600').replace('  rd.render(sc, cam);\n}', '  if (window.CIZ) rd.render(sc, cam);\n}'); // 3x; sahne yalnız çekilecek karede çizilir
  r.setHeader('content-type', TIP[path.extname(f)] || 'text/plain'); r.end(b);
}).listen(port);

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
function egri(a, t) { const p = t * (a.length - 1), i = Math.min(a.length - 2, p | 0), f = p - i, g = k => a[clamp(k, 0, a.length - 1)], [A, B, C, E] = [g(i - 1), g(i), g(i + 1), g(i + 2)]; return .5 * (2 * B + (C - A) * f + (2 * A - 5 * B + 4 * C - E) * f * f + (3 * B - A - 3 * C + E) * f ** 3); }
const kil = (h, r) => ({ Ht: h, R: Array.from({ length: 81 }, (_, i) => +egri(r, i / 80).toFixed(3)) });
// Renk sırası js/game.js COLORS: 0 kobalt 1 turkuaz 2 açık mavi 3 mercan 4 turuncu 5 sarı 6 yeşil 7 koyu yeşil 8 pembe 9 mor 10 kahve 11 siyah 12 krem 13 kil
// Boya adımı: [araç, renk, yükseklik 0-1, boyut 0-2]; 'fill' bütün yüzeyi boyar
const VAZO = {
  cini: { ad: 'Çini vazo', ...kil(2.25, [.5, .82, 1.02, .98, .68, .42, .38, .56]), sir: 2, boya: [['fill', 12], ['band', 0, .05, 0], ['band', 1, .11, 0], ['lale', 0, .36, 2], ['band', 3, .55, 0], ['zikzak', 1, .64, 0], ['band', 0, .72, 0], ['nokta', 3, .81, 0], ['band', 0, .95, 0]] },
  mercan: { ad: 'Mercan', ...kil(1.8, [.42, .78, 1.02, 1.05, .82, .5, .54]), sir: 2, boya: [['fill', 3], ['band', 12, .12, 0], ['yildiz', 12, .42, 1], ['band', 5, .66, 0], ['zikzak', 12, .77, 0], ['band', 12, .94, 0]] },
  deniz: { ad: 'Deniz', ...kil(1.05, [.5, .72, .95, 1.12, 1.2]), sir: 2, boya: [['fill', 1], ['band', 0, .1, 0], ['balik', 12, .5, 1], ['dalga', 0, .86, 0]] },
  gece: { ad: 'Gece', ...kil(2.4, [.4, .66, .9, .92, .7, .42, .34, .48]), sir: 2, boya: [['fill', 0], ['band', 5, .06, 0], ['yildiz', 5, .38, 1], ['band', 2, .55, 0], ['nokta', 12, .64, 0], ['zikzak', 5, .76, 0], ['band', 5, .95, 0]] },
  bahce: { ad: 'Bahçe', ...kil(1.6, [.62, .68, .74, .8, .86]), sir: 1, boya: [['fill', 12], ['band', 7, .07, 0], ['yaprak', 6, .4, 2], ['nokta', 3, .72, 0], ['band', 7, .92, 0]] },
  amfora: { ad: 'Amfora', ...kil(2.5, [.28, .48, .72, .8, .62, .32, .26, .4]), sir: 0, boya: [['band', 11, .1, 0], ['zikzak', 11, .28, 0], ['yaprak', 10, .46, 1], ['band', 11, .62, 0], ['band', 11, .95, 0]] },
  seker: { ad: 'Şeker', ...kil(1.45, [.5, .85, 1.05, 1, .74, .56, .62]), sir: 2, boya: [['fill', 8], ['band', 12, .1, 0], ['lale', 3, .42, 1], ['band', 9, .68, 0], ['nokta', 12, .8, 0]] },
  gunes: { ad: 'Güneş', ...kil(1.9, [.72, .66, .46, .36, .46, .66, .78]), sir: 2, boya: [['fill', 5], ['band', 4, .08, 0], ['dalga', 3, .24, 0], ['band', 12, .5, 0], ['yaprak', 3, .76, 1], ['band', 4, .95, 0]] },
  kase: { ad: 'Kâse', ...kil(1.05, [.45, .62, .84, 1.06, 1.22]), sir: 2, boya: [['fill', 12], ['band', 0, .12, 0], ['yaprak', 0, .52, 1], ['band', 3, .9, 0]] }
};
const TAM = { coins: 240, order: 2, open: ['lale', 'yildiz', 'balik'], count: 9, amb: 0, snd: true };

(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const sayfa = async dpr => {
    const cx = await b.newContext({ viewport: { width: W, height: OH }, deviceScaleFactor: dpr, isMobile: true, hasTouch: true }), p = await cx.newPage(); p.setDefaultTimeout(90000);
    p.on('pageerror', e => { console.log('SAYFA HATASI', e.message); process.exitCode = 1; });
    // iPhone uygulamasındaki gibi mağaza bağlı görünür
    await p.addInitScript(() => { window.Yerel = { paylas() {}, magaza: { basla() {}, paketler: async () => [{ sure: 'yil', fiyat: '₺899,99', tutar: 899.99, aylik: '₺74,99' }, { sure: 'ay', fiyat: '₺109,99', tutar: 109.99 }, { sure: 'hafta', fiyat: '₺29,99', tutar: 29.99 }] } }; });
    // Oyun saati kare sayısından yürür; yavaş makinede de hareketler aynı sayıda karede biter
    await p.addInitScript(() => { const r = requestAnimationFrame.bind(window), t0 = performance.now(); let t = t0; r(function s() { t += 50; r(s); }); window.requestAnimationFrame = f => r(() => f(t)); performance.now = () => t; });
    return p;
  };
  const ac = async (p, taslak, prof = {}) => {
    if (p.url() === 'about:blank') await p.goto(`http://localhost:${port}/font/OFL.txt`);
    // Sayfa kapanırken eski taslağı yazmasın diye kayıt boş bir sayfadan yazılır
    else await p.goto(`http://localhost:${port}/font/OFL.txt`);
    await p.evaluate(([d, f]) => { d ? localStorage['comlek.draft'] = JSON.stringify(d) : localStorage.removeItem('comlek.draft'); localStorage['comlek.prof'] = JSON.stringify(f); localStorage['comlek.reh'] = '{"shape":1,"paint":1,"view":1}'; }, [taslak, { ...TAM, ...prof }]);
    await p.goto(`http://localhost:${port}/`); await p.waitForSelector('#splash', { state: 'detached' }); await p.$eval('#oyna', e => e.click()); await p.waitForSelector('#ev', { state: 'hidden' }); await p.waitForFunction(() => !document.getElementById('perde').className); await p.waitForTimeout(300);
  };
  const bas = (p, s) => p.$eval(s, e => e.click());
  const kare = (p, n) => p.evaluate(n => new Promise(r => { const f = () => n-- > 0 ? requestAnimationFrame(f) : r(); f(); }), n);
  // Yükseklik t'nin önden bakışta ekrandaki yeri (js/game.js layout + aim)
  const yer = async (p, v, t) => {
    const [ust, pan] = await p.evaluate(() => [document.querySelector('header').offsetHeight + 4, innerHeight - Math.min(...['panel', 'rail'].map(i => document.getElementById(i)).filter(e => e.id === 'panel' || e.classList.contains('yatay')).map(e => e.getBoundingClientRect().top))]);
    const bos = Math.max(160, OH - pan - ust), tan = Math.tan(14 * Math.PI / 180), d = Math.max(3.75 * OH / bos, 3.35 * OH / W) / (2 * tan), cy = ust + bos / 2, e = .17;
    const Y = t * v.Ht - 1.02, Z = v.R[Math.round(t * 80)], der = d - (Y * Math.sin(e) + Z * Math.cos(e));
    return cy - (Y * Math.cos(e) - Z * Math.sin(e)) / der * OH / 2 / tan;
  };
  const boya = async (p, v, adimlar = v.boya) => {
    let boy = 1; await bas(p, '#spin'); await kare(p, 25);
    for (const [arac, renk, t, s] of adimlar) {
      await bas(p, '#c' + renk); if (arac === 'fill') { await bas(p, '#fill'); continue; }
      await bas(p, '#t-' + arac); while (boy !== s) { await bas(p, '#size'); boy = (boy + 1) % 3; }
      const y = await yer(p, v, t); await p.mouse.move(W / 2, y); await p.mouse.down(); await kare(p, 2); await p.mouse.up();
    }
  };
  // Boyama 1x sayfada yapılır, 3x sayfa yalnız son kareyi çizer
  const al = p => p.evaluate(() => { Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); delete document.hidden; return JSON.parse(localStorage['comlek.draft']); });
  const boyali = async (v, adimlar, ek) => { const p = await sayfa(1); await ac(p, taslak(v)); await boya(p, v, adimlar); if (ek) await ek(p); await kare(p, 3); const d = await al(p); await p.context().close(); return d; };
  const taslak = v => ({ stage: 'paint', R: v.R, Ht: v.Ht, glaze: v.sir, paint: null });
  const cek = async p => { await p.evaluate(() => { window.CIZ = 1; document.getElementById('toast').style.display = 'none'; }); await kare(p, 3); await p.evaluate(() => { window.CIZ = 0; }); return (await p.screenshot({ type: 'png' })).toString('base64'); };
  const kaydet = async (p, v) => { await bas(p, '#save'); await p.waitForSelector('#nm'); await p.fill('#nm', v.ad); await p.press('#nm', 'Enter'); await kare(p, 12); await p.waitForTimeout(900); };
  const bitmis = async (v, amb, kamera = 0, prof = {}) => { const d = await boyali(v), p = await sayfa(3); await ac(p, d, { amb, ...prof }); await kaydet(p, v); for (let i = 0; i < kamera; i++) await bas(p, '#cam'); await kare(p, 45); const r = await cek(p); await p.context().close(); return r; };

  const KARELER = [
    ['01_vazo', 'mercan', 'Kendi vazonu', 'elinle yap', () => bitmis(VAZO.cini, 0)],
    ['02_sekil', 'deniz', 'Kile dokun,', 'şekil ver', async () => {
      const v = kil(2, [.5, .82, 1, .92, .62, .46, .62]), p = await sayfa(3); await ac(p, { stage: 'shape', R: v.R, Ht: v.Ht, glaze: 1, paint: null });
      const y = await yer(p, v, .4); await p.mouse.move(W / 2 + 60, y); await p.mouse.down(); await p.mouse.move(W / 2 + 74, y, { steps: 4 }); await kare(p, 30); const r = await cek(p); await p.context().close(); return r;
    }],
    ['03_firin', 'gece', 'Ateşe ver,', 'taş gibi pişsin', async () => {
      const v = kil(2.1, [.45, .72, .95, .98, .72, .44, .5]), p = await sayfa(3); await ac(p, { stage: 'shape', R: v.R, Ht: v.Ht, glaze: 1, paint: null });
      await bas(p, '#fire'); await p.waitForFunction(() => parseInt(document.getElementById('heat').textContent) > 930); const r = await cek(p); await p.context().close(); return r;
    }],
    ['04_boya', 'deniz', 'Fırçayı al,', 'çinini boya', async () => { const v = VAZO.cini, d = await boyali(v, v.boya.slice(0, 6)), p = await sayfa(3); await ac(p, d); await bas(p, '#spin'); await bas(p, '#t-lale'); await bas(p, '#c3'); await kare(p, 10); await p.waitForTimeout(300); const r = await cek(p); await p.context().close(); return r; }],
    ['05_kagit', 'mercan', 'Tasarla,', 'gerçeğini yap', async () => { // ölçülü tasarım kâğıdı
      const v = VAZO.cini, d = await boyali(v), p = await sayfa(3); await ac(p, d); await kaydet(p, v); await bas(p, '#photo'); await bas(p, '#payKagit'); await p.waitForFunction(() => !document.getElementById('payGonder').disabled && document.getElementById('payResim').alt.includes('kâğıdı'));
      await p.evaluate(() => document.activeElement.blur()); await p.waitForTimeout(400); const r = (await p.screenshot()).toString('base64'); await p.context().close(); return r;
    }],
    ['06_siparis', 'gece', 'Her gün yeni', 'bir müşteri', async () => {
      const v = kil(1.5, [.7, .72, .74, .7, .66]), p = await sayfa(3); await ac(p, { stage: 'shape', R: v.R, Ht: v.Ht, glaze: 1, paint: null }, { gun: { n: Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5), k: 0, r: 0, m: 'lale', ok: 0 } });
      await bas(p, '#ord'); await p.evaluate(() => document.activeElement.blur()); await kare(p, 12); const r = await cek(p); await p.context().close(); return r;
    }],
    ['07_atolye', 'deniz', 'Altınla atölyeni', 'donat', () => bitmis(VAZO.gece, 2, 0, { esya: { nazar: 1, cay: 1, kaktus: 1, fener: 1, kilim: 1, ibrik: 1, tekne: 1 } })],
    ['08_raf', 'mercan', 'Yaptıkça', 'rafın dolsun', async () => {
      const p = await sayfa(1); for (const k of ['kase', 'gunes', 'seker', 'amfora', 'bahce', 'gece', 'deniz', 'mercan', 'cini']) { const v = VAZO[k]; await ac(p, taslak(v)); await boya(p, v); await kaydet(p, v); }
      const st = await p.evaluate(() => new Promise(r => { const q = indexedDB.open('emukil', 1); q.onsuccess = () => { const g = q.result.transaction('kv').objectStore('kv').get('shelf'); g.onsuccess = () => r(g.result); }; }));
      const p3 = await sayfa(3); await ac(p3, null); await p3.evaluate(s => new Promise(r => { const q = indexedDB.open('emukil', 1); q.onsuccess = () => { const t = q.result.transaction('kv', 'readwrite'); t.objectStore('kv').put(s, 'shelf'); t.oncomplete = r; }; }), st);
      await ac(p3, null); await bas(p3, '#shelfBtn'); await p3.evaluate(() => document.activeElement.blur()); await p3.waitForTimeout(500); const r = (await p3.screenshot()).toString('base64'); await p.context().close(); await p3.context().close(); return r;
    }],
    ['09_ic', 'gece', 'İçini de', 'unutma', async () => {
      const icine = async p => { await bas(p, '#cam'); await bas(p, '#cam'); await kare(p, 45); };
      const v = VAZO.kase, d = await boyali(v, v.boya, async p => {
        await icine(p); await bas(p, '#c1'); await bas(p, '#fill'); await bas(p, '#c12'); await bas(p, '#t-balik'); await bas(p, '#size');
        await p.mouse.move(W / 2, OH * .335); await p.mouse.down(); await kare(p, 2); await p.mouse.up();
      }), p = await sayfa(3); await ac(p, d); await icine(p); await bas(p, '#t-balik'); await bas(p, '#c12'); const r = await cek(p); await p.context().close(); return r;
    }],
    ['10_usta', 'deniz', 'Usta Kart ile', '24 yeni desen', async () => { // abonelik içeriği: üyelik bütün koleksiyonları açacak kadar eski
      const uye = { usta: true, usta0: Date.now() - 400 * 864e5 }, v = kil(2.1, [.5, .8, 1.02, 1, .74, .46, .4, .54]), t = { stage: 'paint', R: v.R, Ht: v.Ht, glaze: 3, paint: null }, p = await sayfa(3); await ac(p, t, uye);
      await boya(p, v, [['fill', 12], ['band', 0, .06, 0], ['karanfil', 3, .35, 2], ['band', 0, .56, 0], ['cintemani', 0, .67, 0], ['band', 3, .77, 0], ['sumbul', 1, .87, 0]]);
      await bas(p, '#t-karanfil'); await kare(p, 10); await p.waitForTimeout(300); const r = await cek(p); await p.context().close(); return r;
    }]
  ];
  // Zemin, ikinci satır rengi
  const RENK = { mercan: ['#A83A22', '#FFD27A'], deniz: ['#0E6A73', '#FFD27A'], gece: ['#0D3B45', '#F2A27A'] };
  const karo = i => { // oyundaki kemerin çinileri
    const s = BANT, x = i * s, m = x + s / 2, k = i % 2 ? '#17836F' : '#1F4FA8';
    return `<g><rect x="${x + 1}" y="1" width="${s - 2}" height="${s - 2}" rx="2.5" fill="#EFE6D2"/><path d="M${m} ${s * .12}L${x + s * .88} ${s / 2}L${m} ${s * .88}L${x + s * .12} ${s / 2}z" fill="${k}"/><circle cx="${m}" cy="${s / 2}" r="${s * .13}" fill="#C8372A"/>${[[0, 0], [1, 0], [0, 1], [1, 1]].map(([a, c]) => `<circle cx="${x + s * (.13 + .74 * a)}" cy="${s * (.13 + .74 * c)}" r="${s * .05}" fill="${k}"/>`).join('')}</g>`;
  };
  const afis = async (ad, renk, s1, s2, resim) => {
    const [z, v] = RENK[renk], p = await (await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 3 })).newPage(); await p.goto(`http://localhost:${port}/font/OFL.txt`);
    await p.setContent(`<style>@font-face{font-family:B;font-weight:800;src:url(http://localhost:${port}/araclar/marka/Baloo2-800.ttf)}
*{box-sizing:border-box;margin:0}body{width:${W}px;height:${H}px;overflow:hidden;position:relative;background:${z}}
img{position:absolute;left:0;bottom:0;width:${W}px;height:${OH}px}svg{position:absolute;left:0;top:${UST}px;background:#2a1a12;box-shadow:0 5px 14px #0008}
h1{position:absolute;inset:0 0 auto;height:${UST}px;padding-top:${W * .035}px;display:flex;flex-direction:column;align-items:center;justify-content:center;font:800 ${W * .135}px/1 B;letter-spacing:-.015em;color:#FFF6E6;white-space:nowrap}h1 b{color:${v};font-weight:800}</style>
<img src="data:image/png;base64,${resim}"><svg width="${W}" height="${BANT}">${Array.from({ length: 11 }, (_, i) => karo(i)).join('')}</svg><h1><span>${s1}</span><b>${s2}</b></h1>`);
    await p.evaluate(async W => { await document.fonts.load('800 40px B'); const h = document.querySelector('h1'), en = Math.max(...[...h.children].map(e => e.getBoundingClientRect().width)); if (en > W * .9) h.style.fontSize = parseFloat(getComputedStyle(h).fontSize) * W * .9 / en + 'px'; await document.images[0].decode(); }, W);
    await p.screenshot({ path: path.join(cikti, ad + '.jpg'), type: 'jpeg', quality: 93 }); await p.context().close(); console.log(ekran, ad);
  };
  if (yalniz?.includes('abonelik')) { // App Store Connect'teki abonelik inceleme görseli
    const p = await sayfa(3); await p.setViewportSize({ width: W, height: H }); await ac(p, null);
    await bas(p, '#ustaBtn'); await p.waitForSelector('.planlar'); await p.evaluate(() => document.activeElement.blur()); await p.waitForTimeout(400); await p.screenshot({ path: path.join(D, 'magaza', 'abonelik_inceleme.png') }); await p.context().close(); console.log('abonelik görseli');
  }
  for (const [ad, renk, s1, s2, f] of KARELER) if (!yalniz || yalniz.includes(ad.slice(0, 2))) await afis(ad, renk, s1, s2, await f());
  await b.close(); sunucu.close();
})().catch(e => { console.log('ÇÖKTÜ', e.message); process.exit(1); });
