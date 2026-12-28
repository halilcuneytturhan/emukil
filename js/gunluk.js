// Günün siparişi: her gün bir müşteri gelir; belli bir şekil, renk ve motif ister. Çevrimdışıdır, gün cihazın takviminden gelir.
const Gunluk = (() => {
  const $ = i => document.getElementById(i);
  const RENK = [['#1f4fa8', 'lacivert'], ['#17a3a8', 'turkuaz'], ['#7fd0d8', 'buz mavisi'], ['#e8452f', 'kırmızı'], ['#f08a3c', 'turuncu'], ['#ffd35c', 'sarı'], ['#5b8f3a', 'yeşil'], ['#1f5b46', 'koyu yeşil'], ['#f2a7b5', 'pembe'], ['#7b4a9e', 'mor'], ['#6d3f2a', 'kahverengi'], ['#22252b', 'siyah'], ['#f7f4ea', 'krem'], ['#dd9a70', 'kil rengi']];
  // Siparişler: alttan üste yarıçaplar. Oyundaki sıralı siparişler de bu listeyi döner
  const SEKIL = [
    { who: 'Ayşe Teyze', what: 'Kısa bir kâse', h: .85, r: [.45, .62, .82, .98, 1.05] },
    { who: 'Kahveci Rıza', what: 'Uzun bardak', h: 1.5, r: [.5, .52, .55, .6, .66] },
    { who: 'Çiçekçi Leyla', what: 'Lale vazosu', h: 2.1, r: [.45, .72, .8, .58, .36, .34, .5] },
    { who: 'Balıkçı Hasan', what: 'Karınlı küp', h: 1.8, r: [.42, .78, 1.02, 1.05, .82, .5, .54] },
    { who: 'Müze müdürü', what: 'İnce amfora', h: 2.5, r: [.28, .48, .72, .8, .62, .32, .26, .4] },
    { who: 'Gelin Zehra', what: 'Kum saati vazo', h: 2.2, r: [.72, .66, .42, .3, .42, .66, .78] },
    { who: 'Fırıncı Nuri', what: 'Geniş saksı', h: 1.3, r: [.6, .72, .84, .94, 1] },
    { who: 'Öğretmen Selin', what: 'Kalemlik', h: 1.1, r: [.6, .6, .6, .6, .6] },
    { who: 'Eczacı Kemal', what: 'Kavanoz', h: 1.5, r: [.6, .8, .86, .86, .8, .62, .6] },
    { who: 'Bahçıvan Osman', what: 'Uzun saksı', h: 1.9, r: [.5, .58, .66, .74, .82, .86] },
    { who: 'Ressam Defne', what: 'Damla vazo', h: 2.2, r: [.4, .8, .98, .86, .56, .32, .26] },
    { who: 'Neyzen Cem', what: 'Testi', h: 2.3, r: [.46, .8, .94, .9, .66, .4, .34, .4] },
    { who: 'Aşçı Meral', what: 'Güveç', h: 1, r: [.66, .92, 1, .98, .86, .8] },
    { who: 'Kaptan Yusuf', what: 'Fener vazo', h: 2.4, r: [.7, .62, .54, .48, .44, .5, .6] }
  ];
  const SIFAT = { nokta: 'noktalı', dalga: 'dalgalı', zikzak: 'zikzaklı', yaprak: 'yapraklı', lale: 'laleli', yildiz: 'yıldızlı', balik: 'balıklı' };
  // [müşteri, şekil, istek, teşekkür]; {} yerine "lacivert, laleli" gibi renk ve motif gelir
  const GELEN = [
    ['Hatice Nine', 2, 'Torunum evleniyor. Çeyizine {} bir vazo koymak istiyorum.', 'Torunum görünce gözleri doldu. Eline sağlık evladım.'],
    ['Berber Selim', 1, 'Dükkânda fırçalarımı koyacak yer kalmadı. {} bir bardak yapar mısın?', 'Müşteriler tıraşı bırakıp bardağı soruyor!'],
    ['Küçük Elif', 7, 'Kalemlerim hep kayboluyor. Bana {} bir kalemlik lazım.', 'Sınıfta herkes sordu, ben yaptırdım dedim!'],
    ['Pilot Emre', 5, 'Anneme sürpriz yapacağım. {} bir kum saati vazo olsun.', 'Annem telefonda beş dakika bunu anlattı.'],
    ['Turşucu Nermin', 8, 'Limonlar geldi, kavanoz yok. {} bir kavanoz ver bana.', 'Turşu bile daha güzel duruyor içinde.'],
    ['Balıkçı Tahsin', 3, 'Teknenin kıç tarafına {} bir küp istiyorum. Uğur getirsin.', 'Dün ağlar doldu taştı. Bu küpten bil!'],
    ['Kütüphaneci Aslı', 10, 'Okuma masama {} bir damla vazo çok yakışır.', 'Masanın başından kimse kalkmıyor artık.'],
    ['Muhtar Rasim', 11, 'Köy kahvesine {} bir testi gerekiyor. Su soğuk dursun.', 'Bütün köy sana selam söylüyor.'],
    ['Müzisyen Ada', 4, 'Sahnede yanımda {} bir amfora dursun istiyorum.', 'Konserden sonra herkes amforayı fotoğrafladı.'],
    ['Aşçı Bekir', 12, 'Yarın kuru fasulye var. {} bir güveç lazım bana.', 'Fasulye bitti, güveç konuşuluyor.'],
    ['Komşu Sevim', 6, 'Fesleğenim saksısına sığmıyor. {} geniş bir saksı olur mu?', 'Fesleğen iki günde boy attı, sağ ol komşu.'],
    ['Balon Kaptanı İlker', 13, 'Sepetin köşesine {} bir vazo. Kapadokya kadar renkli olsun.', 'Yolcular manzarayı bıraktı, vazoya bakıyor.'],
    ['Dede Mustafa', 0, 'Kuşlara su koyacağım. {} bir kâse yeter bana.', 'Sabah üç serçe geldi, hepsi beğendi.'],
    ['Gelin Merve', 2, 'Nikâh masama {} bir vazo istiyorum. İçine papatya koyacağım.', 'Her fotoğrafta o var. Çok teşekkür ederim!'],
    ['Bahçıvan Kadir', 9, 'Limon fidanı büyüdü. {} uzun bir saksı yapar mısın?', 'Limon çiçek açtı, saksısını sevdi.'],
    ['Doktor Zeynep', 10, 'Bekleme odası çok soğuk duruyor. {} bir vazo içini ısıtır.', 'Hastalar artık sıra beklemekten şikâyet etmiyor.'],
    ['Çaycı Halil', 1, 'Kaşıkları koyacak {} bir bardak lazım.', 'Kaşıklar ilk kez yerinde duruyor.'],
    ['Ressam Ozan', 8, 'Fırçalarım için {} bir kavanoz. Bana ilham versin.', 'Oturup kavanozun resmini yaptım.'],
    ['Postacı Nihat', 3, 'Emekli oldum, eve {} bir küp alayım dedim.', 'Hanım en güzel köşeye koydu.'],
    ['Öğrenci Can', 7, 'Yurt odama {} bir kalemlik. Ev gibi olsun.', 'Oda arkadaşım da istiyor, sıraya girdi.'],
    ['Müze rehberi Ece', 4, 'Çocuklara göstermek için {} bir amfora arıyorum.', 'Çocuklar en çok seninkini sevdi.'],
    ['Lokantacı Şükrü', 0, 'Zeytini neyle ikram edeyim? {} bir kâse olsun.', 'Zeytinden çok kâseyi övdüler.'],
    ['Teyze Gülsüm', 11, 'Bayrama misafir geliyor. {} bir testiyle ayran dökeceğim.', 'Ayran yetmedi, testi herkesin dilinde.'],
    ['Fenerci Yakup', 13, 'Gece nöbetinde yanımda {} bir vazo dursun.', 'Gece artık o kadar uzun gelmiyor.']
  ];
  const buyuk = s => s[0].toLocaleUpperCase('tr') + s.slice(1);
  const bugun = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5);
  const zar = n => { let x = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b); x ^= x >>> 13; x = Math.imul(x, 0xc2b2ae35); return (x ^ x >>> 16) >>> 0; };
  let g; // oyunun verdikleri: prof, kaydet, motifler, acikMi(motif), basla(iş), sirali(), toast, kapandi(), dukkan()
  // Bugünün işi bir kez seçilir ve kaydedilir; yalnız oyuncunun elindeki ücretsiz motifler istenir
  function is() {
    const n = bugun(), p = g.prof; if (p.gun?.n === n) return p.gun;
    const m = Object.keys(SIFAT).filter(g.acikMi); p.gun = { n, k: n % GELEN.length, r: zar(n * 3) % 13, m: m[zar(n * 7 + 1) % m.length], ok: 0 }; g.kaydet(); return p.gun;
  }
  const oku = i => { const [who, s, t, ok] = GELEN[i.k], ne = `${RENK[i.r][1]}, ${SIFAT[i.m]}`; return { who, ok, sekil: SEKIL[s], renk: RENK[i.r], motif: g.motifler[i.m], yazi: t.replace(/\{\}/, (_, at) => at ? /[.?!] $/.test(t.slice(0, at)) ? buyuk(ne) : ne : buyuk(ne)) }; };
  // İstenen vazonun küçük resmi: şekil, renk ve motif bir bakışta görünür
  function resim(cv, i) {
    const o = oku(i), c = cv.getContext('2d'), W = cv.width, H = cv.height, s = Math.min(H * .9 / o.sekil.h, W * .9 / (2 * Math.max(...o.sekil.r))), y = t => H / 2 + (o.sekil.h / 2 - t * o.sekil.h) * s, r = t => g.egri(o.sekil.r, t) * s;
    c.clearRect(0, 0, W, H); c.save(); c.beginPath(); for (let k = 0; k <= 40; k++) c.lineTo(W / 2 - r(k / 40), y(k / 40)); for (let k = 40; k >= 0; k--) c.lineTo(W / 2 + r(k / 40), y(k / 40)); c.closePath(); c.fillStyle = '#d99b73'; c.fill(); c.clip();
    const [hex] = o.renk, bant = (t, h) => { c.fillStyle = hex; c.fillRect(0, y(t) - h * H / 2, W, h * H); }; bant(.1, .05); bant(.92, .05);
    const b = Math.min(W * .27, o.sekil.h * s * .42), n = 5; for (let k = 0; k < n; k++) { c.save(); c.translate(W / 2 + (k - (n - 1) / 2) * b * 1.05, y(.5)); c.scale(b, b); c.fillStyle = c.strokeStyle = hex; o.motif.d(c); c.restore(); }
    const l = c.createLinearGradient(0, 0, W, 0); l.addColorStop(0, '#0005'); l.addColorStop(.35, '#fff2'); l.addColorStop(1, '#0006'); c.fillStyle = l; c.fillRect(0, 0, W, H); c.restore();
  }
  const motifCiz = (cv, d, renk) => { const c = cv.getContext('2d'); c.clearRect(0, 0, 96, 96); c.save(); c.translate(48, 48); c.scale(84, 84); c.fillStyle = c.strokeStyle = renk; d(c); c.restore(); };
  let onceki;
  function goster(html) { onceki = document.activeElement; $('gunIc').innerHTML = html; $('gun').hidden = false; $('gunKapat').focus({ preventScroll: true }); }
  function kapat() { if ($('gun').hidden) return; $('gun').hidden = true; if (onceki?.isConnected) onceki.focus({ preventScroll: true }); g.kapandi(); }
  // siradaki: oyun içinden açılınca olağan sipariş de seçilebilir
  function ac(siradaki) {
    const i = is(), o = oku(i);
    goster(`<canvas width="300" height="300" aria-hidden="true"></canvas><small>Günün siparişi</small><h2>${o.who}</h2><p>${o.yazi}</p>
      <div class="ister"><span><i style="background:${o.renk[0]}"></i>${buyuk(o.renk[1])}</span><span><canvas class="m" width="96" height="96"></canvas>${o.motif.n}</span><span class="pay">30-50</span></div>
      <button class="genis" id="gunYap">Yapmaya başla</button>${siradaki ? `<button class="yazi" id="gunSira">Sıradaki sipariş: ${siradaki}</button>` : ''}`);
    resim($('gunIc').querySelector('canvas'), i); motifCiz($('gunIc').querySelector('.m'), o.motif.d, '#0d3b45');
    $('gunYap').onclick = () => { kapat(); g.basla({ n: i.n, k: i.k, r: i.r, m: i.m }); }; if (siradaki) $('gunSira').onclick = () => { kapat(); g.sirali(); };
  }
  // Boyada istenen rengin payı (0-1)
  function pay(tuval, r) { const [R, G, B] = [1, 3, 5].map(k => parseInt(RENK[r][0].slice(k, k + 2), 16)), d = tuval.getContext('2d').getImageData(0, 0, tuval.width, tuval.height).data; let n = 0, t = 0; for (let i = 0; i < d.length; i += 52, t++) if (Math.abs(d[i] - R) < 32 && Math.abs(d[i + 1] - G) < 32 && Math.abs(d[i + 2] - B) < 32) n++; return n / t; }
  function teslim(i, puan, foto) {
    const p = g.prof, kac = puan >= 90 ? 50 : puan >= 78 ? 40 : 30, o = oku(i); p.coins += kac; p.mutlu = (p.mutlu || 0) + 1; if (p.gun?.n === i.n) p.gun.ok = 1; g.kaydet();
    goster(`<img alt="" src="${foto}"><small>${o.who}</small><h2>${o.ok}</h2><div class="ister"><span class="pay">+${kac}</span><span>${p.mutlu} mutlu müşteri</span></div><button class="genis" id="gunTamam">Tamam</button><button class="yazi" id="gunDukkan">Altınla atölyene eşya al</button>`);
    $('gunTamam').onclick = kapat; $('gunDukkan').onclick = () => { $('gun').hidden = true; g.dukkan(); };
  }
  return {
    renkler: RENK, sekiller: SEKIL, is, oku, ac, kapat, pay, teslim, resim, motifCiz,
    kur(o) { g = o; $('gunKapat').innerHTML = icon('x'); $('gunKapat').onclick = kapat; $('gun').onclick = e => { if (e.target.id === 'gun') kapat(); }; addEventListener('keydown', e => { if (e.key === 'Escape') kapat(); }); }
  };
})();
