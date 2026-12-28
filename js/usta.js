// Usta Kart: abonelik içeriği (haftalık koleksiyonlar) ve satış sayfası. Mağaza araclar/yerel.js'ten gelir;
// mağaza yoksa (tarayıcı, anahtarsız derleme) Usta Kart hiçbir yerde görünmez.
const Usta = (() => {
  const TAU = Math.PI * 2, KREM = '#f7f4ea', HAFTA = 7 * 864e5;
  // f: dolgu, e: üstüne krem ayrıntı, s: çizgi (kalınlığı l). Kare -50..50, y aşağı
  const ciz = ({ f, e, s, l = 7 }) => c => {
    c.save(); c.scale(.01, .01); c.lineWidth = l; c.lineCap = c.lineJoin = 'round';
    if (f) c.fill(new Path2D(f), 'evenodd'); if (s) c.stroke(new Path2D(s)); if (e) { c.fillStyle = KREM; c.fill(new Path2D(e)); } c.restore();
  };
  const daire = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`;
  const cokgen = (n, r1, r2, d = 0) => 'M' + Array.from({ length: n * 2 }, (_, i) => { const r = i % 2 ? r2 : r1, a = i * Math.PI / n + d; return `${(Math.sin(a) * r).toFixed(1)} ${(-Math.cos(a) * r).toFixed(1)}`; }).join('L') + 'z';
  const cevir = (n, r, b, f) => Array.from({ length: n }, (_, i) => { const a = i * TAU / n; return f(Math.sin(a) * r, -Math.cos(a) * r, b); }).join('');
  const m = (n, o) => ({ n, d: ciz(o) });
  const KOL = [
    { ad: 'İznik', renk: ['#12357a', '#c2321f', '#2bb3b0', '#dfeeee'], motif: {
      karanfil: m('Karanfil', { f: 'M0 8L-42 -14L-36 -22L-40 -32L-28 -32L-26 -44L-14 -38L-7 -48L0 -39L7 -48L14 -38L26 -44L28 -32L40 -32L36 -22L42 -14zM-9 8Q0 20 9 8L6 2L-6 2z', s: 'M0 14V46M0 40Q-16 38 -24 24M0 40Q16 38 24 24', l: 5 }),
      cintemani: m('Çintemani', { f: daire(0, -20, 19) + daire(-23, 19, 19) + daire(23, 19, 19), e: daire(0, -14, 9) + daire(-23, 25, 9) + daire(23, 25, 9) }),
      sumbul: m('Sümbül', { f: [[0, -40], [-11, -28], [11, -28], [-15, -14], [15, -14], [0, -18], [-12, 1], [12, 1], [0, -3]].map(([x, y]) => daire(x, y, 7.5)).join('') + 'M0 46Q-34 34 -32 4Q-12 16 0 46Q12 16 32 4Q34 34 0 46z', s: 'M0 0V44', l: 5 }) } },
    { ad: 'Kapadokya', renk: ['#c98d5a', '#8f4f33', '#f3c7a0', '#6c8ea6'], motif: {
      balon: m('Balon', { f: 'M0 -47C30 -47 40 -24 32 -5C26 8 14 16 10 24H-10C-14 16 -26 8 -32 -5C-40 -24 -30 -47 0 -47zM-9 33H9L7 47H-7z', e: 'M-5 -47Q-20 -14 -5 24H5Q20 -14 5 -47z', s: 'M-8 24V33M8 24V33', l: 3 }),
      peribacasi: m('Peri bacası', { f: 'M-22 -20Q-12 -48 0 -47Q12 -48 22 -20Q0 -12 -22 -20zM-13 -12Q0 -8 13 -12Q14 20 26 47H-26Q-14 20 -13 -12z', e: 'M-6 47V32Q0 22 6 32V47z' + daire(0, 6, 4) }),
      guvercin: m('Güvercin', { f: 'M46 -20L34 -14Q30 -30 18 -26Q8 -22 6 -8Q-8 -40 -34 -42Q-30 -18 -12 0Q-28 2 -46 18Q-22 24 -4 20Q26 20 34 -8z', e: daire(23, -17, 3.5) }) } },
    { ad: 'Kilim', renk: ['#7d1f2b', '#d98e2b', '#2f4a3c', '#efe0c2'], motif: {
      elibelinde: m('Eli belinde', { f: 'M0 -48L11 -37L0 -26L-11 -37zM0 -22L30 16H12L26 46H-26L-12 16H-30z', s: 'M-10 -8L-40 -18V8M10 -8L40 -18V8', l: 8 }),
      kocboynuzu: m('Koçboynuzu', { s: 'M0 46V-14Q0 -42 -24 -40Q-44 -36 -40 -16Q-36 0 -22 -8Q-14 -16 -24 -22M0 -14Q0 -42 24 -40Q44 -36 40 -16Q36 0 22 -8Q14 -16 24 -22M-26 30H26', l: 9 }),
      goz: m('Göz', { f: 'M0 -44L46 0L0 44L-46 0zM0 -28L-29 0L0 28L29 0zM0 -17L18 0L0 17L-18 0z' }) } },
    { ad: 'Bahçe', renk: ['#ff7f6b', '#ffe08a', '#8fb35a', '#b58ad6'], motif: {
      papatya: m('Papatya', { f: Array.from({ length: 10 }, (_, i) => { const a = i * TAU / 10, x = Math.sin(a), y = -Math.cos(a); return `M${x * 10} ${y * 10}Q${x * 34 + y * 17} ${y * 34 - x * 17} ${x * 47} ${y * 47}Q${x * 34 - y * 17} ${y * 34 + x * 17} ${x * 10} ${y * 10}z`; }).join(''), e: daire(0, 0, 13) }),
      gelincik: m('Gelincik', { f: 'M0 6C-34 14 -46 -14 -36 -34Q-24 -28 -18 -40Q-8 -46 0 -38Q8 -46 18 -40Q24 -28 36 -34C46 -14 34 14 0 6z', e: daire(0, -12, 8), s: 'M0 6Q6 26 0 46M2 32Q16 32 24 20', l: 5 }),
      kelebek: m('Kelebek', { f: 'M0 -8C-10 -42 -46 -44 -45 -18C-44 0 -20 4 -4 2C-26 6 -34 22 -24 34C-12 44 -2 24 0 10C2 24 12 44 24 34C34 22 26 6 4 2C20 4 44 0 45 -18C46 -44 10 -42 0 -8z', e: daire(-27, -18, 7) + daire(27, -18, 7) + daire(-17, 22, 5) + daire(17, 22, 5), s: 'M0 -10Q-4 -30 -13 -36M0 -10Q4 -30 13 -36', l: 3.5 }) } },
    { ad: 'Selçuklu', renk: ['#0e7c86', '#0a3d52', '#e3c27a', '#a8432c'], motif: {
      sekizkollu: m('Sekiz kollu', { f: 'M0 -47L14 -33H33V-14L47 0L33 14V33H14L0 47L-14 33H-33V14L-47 0L-33 -14V-33H-14zM0 -30L-9 -21H-21V-9L-30 0L-21 9V21H-9L0 30L9 21H21V9L30 0L21 -9V-21H9z' + daire(0, 0, 10) }),
      gecme: m('Geçme', { s: 'M-50 0C-34 -44 -16 -44 0 0S34 44 50 0M-50 0C-34 44 -16 44 0 0S34 -44 50 0', l: 9, f: daire(-25, 0, 7) + daire(25, 0, 7) }),
      servi: m('Servi', { f: 'M0 -48Q26 -6 18 20Q14 32 0 34Q-14 32 -18 20Q-26 -6 0 -48z', e: 'M0 -26Q12 0 8 16Q4 22 0 22Q-4 22 -8 16Q-12 0 0 -26z', s: 'M0 34V47M-12 47H12', l: 6 }) } },
    { ad: 'Kıyı', renk: ['#0b4f6c', '#58b4c9', '#f4e3c1', '#ff9b71'], motif: {
      yelkenli: m('Yelkenli', { f: 'M-3 -46V14H-36Q-10 -8 -3 -46zM5 -34Q30 -14 32 14H5zM-44 22H44Q36 42 22 42H-24Q-38 42 -44 22z' }),
      capa: m('Çapa', { s: 'M0 -24V42M-18 -12H18M-38 12Q-34 42 0 42Q34 42 38 12M-38 12L-45 22M-38 12L-28 20M38 12L45 22M38 12L28 20' + daire(0, -34, 9), l: 8 }),
      denizyildizi: m('Denizyıldızı', { f: cokgen(5, 48, 21), e: cevir(5, 24, 4, daire) + daire(0, 0, 5) }) } },
    { ad: 'Meyve', renk: ['#a51d3d', '#f6b93b', '#6b8e23', '#ffcab0'], motif: {
      nar: m('Nar', { f: 'M-12 -46L-5 -36L0 -47L5 -36L12 -46L10 -28C36 -24 44 0 38 18C32 38 16 46 0 46C-16 46 -32 38 -38 18C-44 0 -36 -24 -10 -28z', e: [[0, -4], [-13, 4], [13, 4], [-7, 18], [7, 18], [0, 31], [-18, 19], [18, 19]].map(([x, y]) => daire(x, y, 5)).join('') }),
      kiraz: m('Kiraz', { f: daire(-22, 26, 19) + daire(22, 22, 19) + 'M4 -40Q28 -52 42 -30Q20 -20 4 -40z', e: daire(-28, 19, 4.5) + daire(16, 15, 4.5), s: 'M-20 10Q-14 -20 4 -40Q14 -20 20 6', l: 4.5 }),
      limon: m('Limon', { f: 'M-47 8Q-38 4 -34 -4C-24 -32 16 -36 32 -12Q38 -4 47 -4Q40 4 36 12C24 38 -16 38 -32 18Q-38 12 -47 8z', e: 'M-20 -8Q-8 -20 8 -19Q-8 -13 -16 -2z' }) } },
    { ad: 'Gökyüzü', renk: ['#1b1f4b', '#ffd86b', '#8c9be0', '#f58fa0'], motif: {
      hilal: m('Hilal', { f: 'M12 -44A44 44 0 1 0 40 26A36 36 0 1 1 12 -44z' + 'M26 -22L30 -10L42 -8L33 0L35 12L25 6L15 12L18 0L9 -8L21 -10z' }),
      gunes: m('Güneş', { f: cokgen(12, 48, 31), e: daire(0, 0, 20) }),
      bulut: m('Bulut', { f: 'M-28 26A19 19 0 0 1 -30 -12A24 24 0 0 1 14 -22A20 20 0 0 1 32 26z', e: 'M-24 14Q-10 2 4 14Q-10 9 -24 14z' }) } }
  ];
  const motifler = {}; KOL.forEach((k, i) => { for (const [a, b] of Object.entries(k.motif)) motifler[a] = { ...b, kol: i }; });

  const magaza = window.Yerel?.magaza, $ = i => document.getElementById(i);
  let P = null, paket = null, secili = 'yil', mesgul = false, geriOdak = null;
  const uye = () => !!(magaza && P?.p.usta);
  // Üyelik başlayınca ilk koleksiyon açılır, sonra her hafta bir tane daha. Kaç haftalık olduğu saatten hesaplanır
  const acikSayi = () => uye() ? Math.min(KOL.length, 1 + Math.max(0, Math.floor((Date.now() - P.p.usta0) / HAFTA))) : 0;
  const acik = i => i < acikSayi();
  const renkler = () => KOL.slice(0, acikSayi()).flatMap(k => k.renk);
  const kalanGun = i => Math.max(1, Math.ceil((P.p.usta0 + i * HAFTA - Date.now()) / 864e5));
  function degisti(v) {
    if (v === !!P.p.usta) return; P.p.usta = v; if (v) P.p.usta0 ||= Date.now(); P.kaydet(); P.degisti(); dugme(); if (!$('usta').hidden) ekran();
  }
  function dugme() { const b = $('ustaBtn'); b.hidden = !magaza; b.classList.toggle('var', uye()); }

  // --- Satış sayfası: EmuTamir ve EmuFit ile aynı düzen (logo, söz, simgeler, süre seçici, kayan kartlar)
  const SURE = { ay: ['Aylık', 'ay', 'Her ay yenilenir'], yil: ['Yıllık', 'yıl', 'Yılda bir yenilenir'], hafta: ['Haftalık', 'hafta', 'Her hafta yenilenir'] };
  const MADDE = [
    ['cicek', '24 yeni motif', 'Sekiz koleksiyon hazır. İlki hemen, sonra her hafta biri açılır.'],
    ['palet', '32 yeni renk', 'Her koleksiyon kendi dört rengiyle gelir.'],
    ['g3', 'Sedef sır', 'Vazo dönerken ışıkta renk değiştirir.'],
    ['altin', 'Altınlı motifler', 'Lale, yıldız ve balık altın harcamadan açılır.']
  ];
  const az = matchMedia('(prefers-reduced-motion:reduce)').matches, q = s => $('ustaIc').querySelector(s);
  const sureli = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(Error('süre doldu')), ms))]);
  const fiyatYaz = p => `${p.fiyat} / ${SURE[p.sure][1]}`;
  function uyari(s) { q('.hata')?.remove(); q('.govde').insertAdjacentHTML('beforeend', '<p class="hata" role="alert"></p>'); const p = q('.hata'); p.textContent = s; p.scrollIntoView({ block: 'nearest' }); }
  function ekran() {
    const u = uye(), n = acikSayi(), kay = $('usta').scrollTop;
    // Simgelerdeki maddeler aşağıda açıklamasıyla yeniden okunur
    $('ustaIc').innerHTML = `<div class="mark" aria-hidden="true"><img class="emu" src="img/emu.webp" alt=""><img class="arc" src="img/arc.webp" alt=""><p><i></i><b>K</b><b>İ</b><b>L</b><i></i></p></div>
      <h1>${u ? 'Usta Kart sende. Eline sağlık usta.' : 'Usta Kart’la sekiz hafta, sekiz yeni koleksiyon. İlki hemen senin.'}</h1>
      <div class="simgeler" aria-hidden="true">${MADDE.map(([i, ad]) => `<div><i>${icon(i)}</i>${ad}</div>`).join('')}</div>
      ${u ? '' : '<div class="donem bekler" role="radiogroup" aria-label="Abonelik süresi"></div>'}
      <div class="satis"><div class="govde">${u ? '<a class="al" href="https://apps.apple.com/account/subscriptions" target="_blank" rel="noopener">Aboneliği yönet</a>' : ''}</div>
      <div class="baglar">${u ? '' : '<button class="yazi" data-is="geri">Satın alımı geri yükle</button>'}<a href="https://halilcuneytturhan.github.io/emukil/privacy.html" target="_blank" rel="noopener">Gizlilik</a><a href="https://www.apple.com/legal/internet-services/itunes/dev/stdeula/" target="_blank" rel="noopener">Kullanım koşulları</a></div>
      <h2>Kartla gelenler</h2><ul>${MADDE.map(([, ad, alt]) => `<li>${icon('check')}<b>${ad}</b><span>${alt}</span></li>`).join('')}</ul>
      <h2>Koleksiyonlar</h2><div class="kollar">${KOL.map((k, i) => `<div class="kol ${i < n ? 'acik' : ''}"><b>${k.ad}</b><small>${u ? i < n ? 'Açık' : `${kalanGun(i)} gün sonra` : i ? `${i + 1}. hafta` : 'Hemen'}</small><div>${Object.keys(k.motif).map((a, j) => `<canvas width="112" height="112" role="img" aria-label="${k.motif[a].n}" data-m="${a}" data-c="${k.renk[j]}"></canvas>`).join('')}</div></div>`).join('')}</div></div>`;
    for (const t of $('ustaIc').querySelectorAll('canvas')) { const c = t.getContext('2d'); c.translate(56, 56); c.scale(88, 88); c.fillStyle = c.strokeStyle = t.dataset.c; motifler[t.dataset.m].d(c); }
    if (!u) fiyatlar(); $('usta').scrollTop = kay;
  }
  async function fiyatlar() {
    const g = q('.govde'), d = q('.donem');
    if (!paket) {
      d.className = 'donem bekler'; g.innerHTML = '<p class="durum" role="status">Fiyatlar App Store’dan geliyor…</p>';
      try { paket = await sureli(magaza.paketler(), 15000); } catch {
        if (g.isConnected) { d.className = 'donem yok'; g.innerHTML = '<p class="durum" role="alert">App Store’a ulaşılamadı. Bağlantını denetleyip yeniden dene.</p><button class="al" data-is="tekrar">Yeniden dene</button>'; } return;
      }
      if (!g.isConnected) return;
    }
    // Yıllık ortada durur ve seçili açılır; iki yanında aylık ve haftalık görünür
    const l = Object.keys(SURE).flatMap(s => paket.filter(p => p.sure === s)), bul = s => l.find(p => p.sure === s), yil = bul('yil')?.tutar, ay = bul('ay')?.tutar;
    const kazanc = yil && ay ? Math.max(0, Math.floor((1 - yil / (ay * 12)) * 100)) : 0; // mağazadaki gerçek fiyatlardan
    d.className = 'donem'; d.innerHTML = l.map(p => `<button role="radio" data-paket="${p.sure}" aria-label="${SURE[p.sure][0]}, ${fiyatYaz(p)}">${SURE[p.sure][0]}</button>`).join('');
    // Ekran okuyucu süre seçiciyi kullanır; fiyat orada tam okunur
    g.innerHTML = `<p class="elyazi" aria-hidden="true"><span>en iyi fiyat</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5c8-1 13 4 13 13M12.500 14.500 17 18.500 20.500 13.500"/></svg></p>
      <div class="planlar" aria-hidden="true">${l.map(p => `<div class="plan" data-paket="${p.sure}"><b>${SURE[p.sure][0]}</b><hr><strong>${p.fiyat}</strong><span>/ ${SURE[p.sure][1]}</span>${p.aylik ? `<em>${p.aylik} / ay</em>` : ''}<small>${p.sure === 'yil' && kazanc ? `Aylığa göre %${kazanc} daha az` : SURE[p.sure][2]}</small></div>`).join('')}</div>
      <button class="al" data-is="al">Devam et${icon('ok')}</button><p class="kosul"></p>`;
    const plan = q('.planlar'); let hedef = null;
    const sec = p => {
      secili = p.sure; for (const x of [d, plan]) [...x.children].forEach((c, i) => c.classList.toggle('secili', l[i] === p)); [...d.children].forEach((c, i) => c.setAttribute('aria-checked', l[i] === p));
      q('.elyazi').classList.toggle('yok', !(p.sure === 'yil' && kazanc));
      q('.kosul').textContent = `Usta Kart: ${fiyatYaz(p)}, her ${SURE[p.sure][1]} yenilenir. Dönem bitmeden en az 24 saat önce iptal edilmezse yeni dönemin ücreti Apple hesabından alınır. App Store hesabındaki Abonelikler’den istediğin an iptal edebilirsin. Abonelik biterse yaptığın vazolar sende kalır.`;
    };
    // Kartı ortaya getirir; yoldan geçen kartlar seçilmez
    const getir = (i, hemen) => { const c = plan.children[i]; hedef = i; sec(l[i]); plan.scrollTo({ left: c.offsetLeft + c.offsetWidth / 2 - plan.clientWidth / 2, behavior: hemen || az ? 'auto' : 'smooth' }); };
    const diz = () => {
      const orta = plan.scrollLeft + plan.clientWidth / 2; let yakin = 0, en = Infinity;
      [...plan.children].forEach((c, i) => { const u = (c.offsetLeft + c.offsetWidth / 2 - orta) / c.offsetWidth, y = Math.max(-1, Math.min(1, u)), m = Math.abs(y); c.style.transform = `perspective(900px) rotateY(${az ? 0 : -y * 5}deg) scale(${1 - .15 * m})`; c.style.opacity = 1 - .4 * m; if (Math.abs(u) < en) { en = Math.abs(u); yakin = i; } });
      if (hedef !== null && hedef !== yakin) return; hedef = null; if (l[yakin].sure !== secili) sec(l[yakin]);
    };
    plan.onscroll = diz; plan.onpointerdown = () => { hedef = null; };
    d.onclick = plan.onclick = e => { const b = e.target.closest('[data-paket]'); if (!b || mesgul) return; if (b.dataset.paket !== secili) Sound.play('dokun'); getir(l.findIndex(p => p.sure === b.dataset.paket)); };
    getir(Math.max(0, l.findIndex(p => p.sure === secili)), true); diz();
  }
  function ac() { if (!magaza) return; geriOdak = document.activeElement; secili = 'yil'; $('usta').hidden = false; $('usta').scrollTop = 0; ekran(); $('ustaKapat').focus({ preventScroll: true }); }
  function kapat() { $('usta').hidden = true; geriOdak?.isConnected && geriOdak.focus({ preventScroll: true }); }
  // f hata fırlatırsa null döner; iş sürerken düğmeler kapalıdır
  async function yap(b, f) { q('.hata')?.remove(); mesgul = b.disabled = true; let r = null; try { r = await f(); } catch {} mesgul = b.disabled = false; return r; }
  function acildi(s) { kapat(); P.toast(s); }
  const IS = {
    tekrar: () => fiyatlar(),
    async al(b) {
      const r = await yap(b, () => magaza.al(secili)); if (r === 'oldu') return acildi('Usta Kart açıldı. Yeni motifler hazır');
      if (r !== 'vazgecti' && q('.donem')) uyari(r === 'bekliyor' ? 'Satın alma onay bekliyor. Onaylanınca kart kendiliğinden açılır.' : 'Satın alma tamamlanmadı. Ücret alınmadıysa yeniden deneyebilirsin.');
    },
    async geri(b) {
      const r = await yap(b, () => magaza.geri()); if (r) return acildi('Usta Kart geri geldi');
      if (q('.donem')) uyari(r === false ? 'Bu Apple hesabında etkin bir Usta Kart yok.' : 'App Store’a ulaşılamadı. Bağlantını denetleyip yeniden dene.');
    }
  };
  function kur(p) {
    P = p; dugme(); $('ustaBtn').innerHTML = icon('usta'); $('ustaKapat').innerHTML = icon('x'); $('ustaBtn').onclick = () => { Sound.play('dokun'); ac(); }; $('ustaKapat').onclick = kapat;
    $('usta').addEventListener('click', e => { const b = e.target.closest('button'); if (!b?.dataset.is || mesgul) return; Sound.play('dokun'); IS[b.dataset.is](b); });
    addEventListener('keydown', e => { if (e.key === 'Escape' && !$('usta').hidden) kapat(); });
    magaza?.basla(degisti); // çevrimdışıysa son bilinen durum geçerli kalır
  }
  return { motifler, var: !!magaza, uye, acik, renkler, ac, kur };
})();
