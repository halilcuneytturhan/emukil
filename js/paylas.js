// Paylaşım: EmuKil markalı vazo kartı ve gerçek çömlek yaparken önüne koyacağın ölçülü tasarım kâğıdı
const Paylas = (() => {
  const $ = i => document.getElementById(i), TAU = Math.PI * 2, ADRES = 'https://apps.apple.com/app/id6852777394';
  const PETROL = '#0d3b45', KREM = '#FFF0D4', ALTIN = '#F0B23C', KIL = '#E88E64', KUCULME = .12;
  // ADRES'in QR kodu: 29 satır, her biri onaltılık (cv2 ile üretildi, okunarak doğrulandı)
  const QR = '1fc74e7f 1042b941 1758515d 1752ba5d 175fc75d 105c3541 1fd5557f 155300 17ccba7c 161043d1 18667560 d3d16da 357382c 119c83f1 8dee49c 15b68712 10ec7e2c 13010e75 17c43994 16867192 1c7239f7 1bcd1f 1fcce75c 1056a311 175159f4 175e042f 175ce37e 104d55ba 1fdbbe94'.split(' ').map(h => parseInt(h, 16));
  let g, ikon = null, v = null, tur = 'kart', dosya = null, sira = 0;
  const B = (n, k = 700) => `${k} ${n}px Baloo, Figtree, sans-serif`, F = (n, k = 600) => `${k} ${n}px Figtree, sans-serif`;
  const yuvarlak = (c, x, y, w, h, r) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
  function qr(c, x, y, k) { const n = QR.length, p = Math.round(2.5 * k); x = Math.round(x); y = Math.round(y); c.fillStyle = '#fff'; yuvarlak(c, x, y, n * k + 2 * p, n * k + 2 * p, 2 * k); c.fill(); c.fillStyle = '#0a2f38'; QR.forEach((s, j) => { for (let i = 0; i < n; i++) if (s >> (n - 1 - i) & 1) c.fillRect(x + p + i * k, y + p + j * k, k, k); }); return n * k + 2 * p; }
  function cini(c, y, w, b) { // mağaza afişlerindeki çini bant
    const n = Math.round(w / b), k = w / n, e = (x, r, s) => { c.fillStyle = s; c.beginPath(); c.moveTo(x, y + b / 2 - r); c.lineTo(x + r, y + b / 2); c.lineTo(x, y + b / 2 + r); c.lineTo(x - r, y + b / 2); c.fill(); };
    c.fillStyle = '#f3ead6'; c.fillRect(0, y, w, b); for (let i = 0; i < n; i++) { const x = (i + .5) * k; c.fillStyle = i % 2 ? '#1f7a5c' : '#2348a5'; for (const [p, q] of [[-.4, -.4], [.4, -.4], [-.4, .4], [.4, .4]]) { c.beginPath(); c.arc(x + p * k, y + b / 2 + q * b, b * .06, 0, 7); c.fill(); } e(x, b * .38, i % 2 ? '#1f7a5c' : '#2348a5'); e(x, b * .16, '#c2321f'); c.fillStyle = '#0a2f3880'; c.fillRect(i * k - .75, y, 1.5, b); }
  }
  const sigdir = (c, s, w, f, n) => { c.font = f(n); while (c.measureText(s).width > w && n > 18) c.font = f(n -= 2); };
  const yazi = (c, s, x, y, r, a = 'left') => { c.fillStyle = r; c.textAlign = a; c.fillText(s, x, y); };
  function kart() {
    const W = 1080, H = 1350, ALT = 205, BANT = 45, c2 = g.tuval(W, H), c = c2.getContext('2d'), y = H - ALT; c.drawImage(g.sahne(W, y - BANT), 0, 0);
    cini(c, y - BANT, W, BANT); c.fillStyle = PETROL; c.fillRect(0, y, W, ALT);
    c.save(); yuvarlak(c, 40, y + 40, 124, 124, 28); c.clip(); if (ikon) c.drawImage(ikon, 40, y + 40, 124, 124); c.restore();
    sigdir(c, v.ad, 600, B, 54); yazi(c, v.ad, 192, y + 92, KREM); c.font = F(29); yazi(c, 'EmuKil’de kendi elimle yaptım', 192, y + 136, ALTIN); c.font = F(23); yazi(c, 'App Store’da: EmuKil', 192, y + 172, '#b5d8d8'); qr(c, W - 205, y + 17, 5); return c2;
  }
  const cm = x => String(x < 30 ? Math.round(x * 10) / 10 : Math.round(x)).replace('.', ',') + ' cm';
  function olculer() { // pişmiş ölçüler (cm) ve hacim
    const { R, Ht, bosluk } = v, k = v.cm / Ht, n = R.length - 1, en = R.indexOf(Math.max(...R)); let h = 0; for (let i = 0; i < 200; i++) { const t = .07 + .93 * (i + .5) / 200; h += Math.PI * (bosluk(t) * k) ** 2 * .93 * v.cm / 200; }
    let boy = 0; for (let i = 1; i <= n; i++) boy += Math.hypot(R[i] - R[i - 1], Ht / n) * k; return { k, en, n, boy, agiz: 2 * R[n] * k, genis: 2 * R[en] * k, dip: 2 * R[0] * k, ceper: (R[n >> 1] - bosluk(.5)) * k, hacim: h / 1000, cevre: TAU * R[en] * k };
  }
  function renkler() { // boyada kullanılan renkler, çoktan aza
    const l = g.renkler(), q = l.map(([h]) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16))), say = l.map(() => 0); let t = 0;
    for (const s of [v.dis, v.ic].filter(Boolean)) { const d = s.getContext('2d').getImageData(0, 0, s.width, s.height).data; for (let i = 0; i < d.length; i += 52, t++) { let e = 40, b = -1; q.forEach((p, j) => { const f = Math.max(Math.abs(d[i] - p[0]), Math.abs(d[i + 1] - p[1]), Math.abs(d[i + 2] - p[2])); if (f < e) { e = f; b = j; } }); if (b >= 0) say[b]++; } }
    return l.map(([h, ad], i) => ({ h, ad: ad === 'kil rengi' ? 'boyasız kil' : ad, p: say[i] / t })).filter(x => x.p > .006).sort((a, b) => b.p - a.p).slice(0, 8);
  }
  function kagit() {
    const W = 1240, H = 1754, c2 = g.tuval(W, H), c = c2.getContext('2d'), o = olculer(), { R, Ht } = v, CIZ = '#23424a', SOL = '#55757c';
    c.fillStyle = '#fffaf0'; c.fillRect(0, 0, W, H); c.fillStyle = PETROL; c.fillRect(0, 0, W, 156); cini(c, 156, W, 40);
    c.save(); yuvarlak(c, 48, 28, 100, 100, 23); c.clip(); if (ikon) c.drawImage(ikon, 48, 28, 100, 100); c.restore(); sigdir(c, v.ad, 700, B, 54); yazi(c, v.ad, 176, 84, KREM); c.font = F(26); yazi(c, 'EmuKil tasarım kâğıdı', 176, 122, ALTIN); c.font = F(24); yazi(c, new Date().toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' }), W - 48, 92, '#b5d8d8', 'right');
    // Sol yarı kesit, sağ yarı boyalı dış yüz
    const s = Math.min(600 / Ht, 480 / (2 * Math.max(...R))), X = 425, Y0 = 290 + (600 + Ht * s) / 2, yy = t => Y0 - t * Ht * s, r = t => { const p = Math.min(1, Math.max(0, t)) * o.n, i = Math.min(o.n - 1, p | 0); return R[i] + (R[i + 1] - R[i]) * (p - i); };
    const w = Math.ceil(Math.max(...R) * s), h = Math.round(Ht * s), im = c.createImageData(w, h), tw = v.dis.width, th = v.dis.height, px = v.dis.getContext('2d').getImageData(0, 0, tw, th).data;
    for (let y = 0; y < h; y++) { const t = 1 - (y + .5) / h, q = r(t) * s, sat = Math.min(th - 1, (1 - t) * th | 0) * tw; for (let x = 0; x < q && x < w; x++) { const a = Math.asin(x / q), i = (sat + ((a / TAU + 1) % 1 * tw | 0)) * 4, j = (y * w + x) * 4, l = .5 + .5 * Math.cos(a); im.data[j] = px[i] * l; im.data[j + 1] = px[i + 1] * l; im.data[j + 2] = px[i + 2] * l; im.data[j + 3] = 255; } }
    const d2 = g.tuval(w, h); d2.getContext('2d').putImageData(im, 0, 0); c.drawImage(d2, X, yy(1));
    const kes = new Path2D(); for (let i = 0; i <= 80; i++) kes.lineTo(X - r(i / 80) * s, yy(i / 80)); for (let i = 80; i >= 0; i--) { const t = .07 + .93 * i / 80; kes.lineTo(X - v.bosluk(t) * s, yy(t)); } kes.lineTo(X, yy(.07)); kes.lineTo(X, yy(0)); kes.closePath(); c.fillStyle = '#f3c9ab'; c.fill(kes);
    c.save(); c.clip(kes); c.strokeStyle = KIL; c.lineWidth = 2; for (let i = -H; i < H; i += 13) { c.beginPath(); c.moveTo(X - 500, i); c.lineTo(X, i + 500); c.stroke(); } c.restore(); c.strokeStyle = CIZ; c.lineWidth = 3; c.lineJoin = 'round'; c.stroke(kes);
    c.beginPath(); for (let i = 0; i <= 80; i++) c.lineTo(X + r(i / 80) * s, yy(i / 80)); c.stroke(); c.beginPath(); c.moveTo(X, yy(1)); c.lineTo(X + r(1) * s, yy(1)); c.moveTo(X, yy(0)); c.lineTo(X + r(0) * s, yy(0)); c.moveTo(X, yy(1)); c.lineTo(X - v.bosluk(1) * s, yy(1)); c.stroke();
    c.setLineDash([16, 6, 3, 6]); c.lineWidth = 1.5; c.beginPath(); c.moveTo(X, yy(1) - 26); c.lineTo(X, yy(0) + 26); c.stroke(); c.setLineDash([]);
    // Ölçü çizgileri
    c.strokeStyle = c.fillStyle = SOL; c.lineWidth = 2; const uc = (x, y, dx, dy) => { c.beginPath(); c.moveTo(x, y); c.lineTo(x + dx * 12 + dy * 5, y + dy * 12 + dx * 5); c.lineTo(x + dx * 12 - dy * 5, y + dy * 12 - dx * 5); c.fill(); };
    const yatay = (t, y, m, alt) => { const a = r(t) * s; c.strokeStyle = c.fillStyle = SOL; c.beginPath(); c.moveTo(X - a, yy(t)); c.lineTo(X - a, y + (alt ? 8 : -8)); c.moveTo(X + a, yy(t)); c.lineTo(X + a, y + (alt ? 8 : -8)); c.moveTo(X - a, y); c.lineTo(X + a, y); c.stroke(); uc(X - a, y, 1, 0); uc(X + a, y, -1, 0); c.font = F(25, 700); const g2 = c.measureText(m).width + 16; c.fillStyle = '#fffaf0'; c.fillRect(X - g2 / 2, y - 15, g2, 30); yazi(c, m, X, y + 9, CIZ, 'center'); };
    yatay(1, yy(1) - 44, 'ağız ' + cm(o.agiz)); yatay(0, yy(0) + 44, 'taban ' + cm(o.dip), 1); if (o.en > 4 && o.en < o.n - 4) yatay(o.en / o.n, yy(0) + 92, 'en geniş ' + cm(o.genis), 1);
    const L = X - Math.max(...R) * s - 52; c.strokeStyle = c.fillStyle = SOL; c.beginPath(); c.moveTo(X - r(1) * s, yy(1)); c.lineTo(L - 8, yy(1)); c.moveTo(X - r(0) * s, yy(0)); c.lineTo(L - 8, yy(0)); c.moveTo(L, yy(1)); c.lineTo(L, yy(0)); c.stroke(); uc(L, yy(1), 0, 1); uc(L, yy(0), 0, -1);
    c.save(); c.translate(L, yy(.5)); c.rotate(-Math.PI / 2); c.font = F(25, 700); const hw = c.measureText(cm(v.cm)).width + 16; c.fillStyle = '#fffaf0'; c.fillRect(-hw / 2, -15, hw, 30); yazi(c, cm(v.cm), 0, 9, CIZ, 'center'); c.restore();
    c.font = F(22); yazi(c, 'kesit', X - 14, yy(0) + 150, SOL, 'right'); yazi(c, 'dış yüz', X + 14, yy(0) + 150, SOL);
    // Ölçü çizelgesi
    let y = 280; const x0 = 770, x1 = 1040, x2 = 1192; c.font = B(32); yazi(c, 'Ölçüler', x0, y, PETROL); c.font = F(21); yazi(c, 'pişmiş', x1, y, SOL, 'right'); yazi(c, 'yaş kil', x2, y, SOL, 'right'); y += 14;
    for (const [a, b] of [['Yükseklik', v.cm], ['Ağız çapı', o.agiz], ['En geniş çap', o.genis], ['Taban çapı', o.dip], ['Çeper', o.ceper], ['Çevre', o.cevre]]) { c.fillStyle = '#e4d9c2'; c.fillRect(x0, y, x2 - x0, 2); y += 41; c.font = F(24); yazi(c, a, x0, y, CIZ); c.font = F(24, 700); yazi(c, cm(b), x1, y, CIZ, 'right'); yazi(c, cm(b / (1 - KUCULME)), x2, y, CIZ, 'right'); y += 15; }
    c.fillStyle = '#e4d9c2'; c.fillRect(x0, y, x2 - x0, 2); y += 41; c.font = F(24); yazi(c, 'Hacim', x0, y, CIZ); c.font = F(24, 700); yazi(c, (o.hacim < 1 ? Math.round(o.hacim * 100) * 10 + ' ml' : o.hacim.toFixed(1).replace('.', ',') + ' litre'), x1, y, CIZ, 'right');
    y += 38; c.font = F(20); for (const l of ['Yaş ölçü, %12 küçülen kile göredir.', 'Kendi kilinin oranı farklı olabilir.']) { yazi(c, l, x0, y, SOL); y += 27; }
    if (v.ic) { // iç yüz: ağızdan dibe, üstten görünüş
      const a = 190, d = g.tuval(a, a), q = d.getContext('2d'), m = q.createImageData(a, a), p = v.ic.getContext('2d').getImageData(0, 0, tw, th).data; for (let j = 0; j < a; j++) for (let i = 0; i < a; i++) { const u = i + .5 - a / 2, z = j + .5 - a / 2, f = Math.hypot(u, z) / (a / 2); if (f > 1) continue; const k = (Math.min(th - 1, f * th | 0) * tw + ((Math.atan2(u, z) / TAU + 1) % 1 * tw | 0)) * 4, n = (j * a + i) * 4; m.data.set([p[k], p[k + 1], p[k + 2], 255], n); } q.putImageData(m, 0, 0);
      c.drawImage(d, x0, y + 8); c.strokeStyle = CIZ; c.lineWidth = 3; c.beginPath(); c.arc(x0 + a / 2, y + 8 + a / 2, a / 2, 0, 7); c.stroke(); c.font = B(26); yazi(c, 'İç yüz', x0 + a + 24, y + 96, PETROL); c.font = F(21); yazi(c, 'üstten bakış', x0 + a + 24, y + 126, SOL);
    }
    // Desenin açılımı: dış yüzün çepeçevre açılmış hâli
    y = 1110; const oran = o.boy / o.cevre, gw = Math.min(800, 400 / oran), gh = gw * oran; c.font = B(32); yazi(c, 'Desenin açılımı', 48, y, PETROL); c.drawImage(v.dis, 48, y + 22, gw, gh); c.strokeStyle = CIZ; c.lineWidth = 3; c.strokeRect(48, y + 22, gw, gh);
    c.font = F(21); yazi(c, `en geniş yerde çevre ${cm(o.cevre)}, alttan ağza ${cm(o.boy)}`, 48, y + gh + 54, SOL);
    // Renkler, motifler ve sır
    c.font = B(32); yazi(c, 'Renkler', 896, y, PETROL); renkler().forEach((e, i) => { const k = y + 22 + i * 50; c.fillStyle = e.h; c.beginPath(); c.arc(915, k + 19, 18, 0, 7); c.fill(); c.strokeStyle = '#0a2f3850'; c.lineWidth = 1.5; c.stroke(); c.font = F(23); yazi(c, e.ad || e.h.toUpperCase(), 946, k + 27, CIZ); });
    y = 1616; const m = v.motif.length ? `Motifler: ${v.motif.join(', ')}` : ''; if (m) { sigdir(c, m, 820, F, 24); yazi(c, m, 48, y, CIZ); } c.font = F(24); yazi(c, `Sır: ${v.sir.toLocaleLowerCase('tr')}`, 896, y, CIZ);
    // Alt bilgi
    c.fillStyle = PETROL; c.fillRect(0, H - 112, W, 112); c.font = B(30); yazi(c, 'EmuKil ile tasarlandı', 48, H - 62, KREM); c.font = F(21); yazi(c, 'Kendi tasarımını yap: App Store’da EmuKil', 48, H - 30, '#b5d8d8'); qr(c, W - 48 - 102, H - 107, 3); return c2;
  }
  async function hazirla() {
    const n = ++sira; dosya = null; $('payGonder').disabled = $('payYalniz').disabled = true; $('payKart').setAttribute('aria-selected', tur === 'kart'); $('payKagit').setAttribute('aria-selected', tur === 'kagit'); $('payBoy').hidden = tur !== 'kagit'; $('payCm').textContent = `${v.cm} cm boyunda`;
    ikon ??= await loadImg('img/icon.png').catch(() => null); await Promise.all([document.fonts?.load(B(30), 'EmuKil ğ'), document.fonts?.load(F(30), 'EmuKil ğ'), document.fonts?.load(F(30, 700), 'EmuKil ğ')]).catch(() => {}); if (n !== sira) return;
    const c = tur === 'kart' ? kart() : kagit(), b = await new Promise(r => c.toBlob(r, tur === 'kart' ? 'image/jpeg' : 'image/png', .92)); if (n !== sira || !v) return;
    URL.revokeObjectURL($('payResim').src); $('payResim').src = URL.createObjectURL(b); $('payResim').alt = tur === 'kart' ? `${v.ad}, paylaşım kartı` : `${v.ad}, ölçülü tasarım kâğıdı`; dosya = b; $('payGonder').disabled = $('payYalniz').disabled = false;
  }
  async function ver(yazili) {
    if (!dosya) return; const ad = tur === 'kart' ? 'emukil-vazo.jpg' : 'emukil-tasarim.png', s = tur === 'kart' ? `Bu vazoyu EmuKil’de kendi elimle yaptım. Sen de dene: ${ADRES}` : `EmuKil’de tasarladığım vazonun ölçülü çizimi. Sen de tasarla: ${ADRES}`;
    try { await g.ver(dosya, ad, yazili ? s : ''); } catch { g.toast('Paylaşılamadı, bir daha dene'); }
  }
  function boy(d) { const n = Math.min(60, Math.max(4, v.cm + d)); if (n === v.cm) return; v.cm = n; g.boyYaz(n); hazirla(); }
  function kapat() { if ($('paylas').hidden) return; $('paylas').hidden = true; sira++; v = null; g.kapandi(); }
  return {
    kur(o) {
      g = o; $('payKapat').innerHTML = icon('x'); $('payKapat').onclick = kapat; $('payAz').innerHTML = icon('eksi'); $('payCok').innerHTML = icon('plus'); $('payAz').onclick = () => boy(-1); $('payCok').onclick = () => boy(1);
      for (const [i, t] of [['payKart', 'kart'], ['payKagit', 'kagit']]) $(i).onclick = () => { if (tur !== t) { tur = t; hazirla(); } }; $('payGonder').onclick = () => ver(true); $('payYalniz').onclick = () => ver(false); addEventListener('keydown', e => { if (e.key === 'Escape') kapat(); });
    },
    // menu: iPhone paylaşım menüsü var; yoksa dosya iner ve tek düğme kalır
    ac(veri, menu) { v = veri; tur = 'kart'; $('payGonder').innerHTML = icon(menu ? 'paylas' : 'save') + (menu ? 'Gönder' : 'İndir'); $('payYalniz').hidden = !menu; $('paylas').hidden = false; $('payKapat').focus({ preventScroll: true }); return hazirla(); }, kapat
  };
})();
