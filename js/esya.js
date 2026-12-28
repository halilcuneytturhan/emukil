// Atölye eşyaları: siparişten kazanılan altınla alınır, sahnede gerçek 3B nesne olarak durur. Aboneliğe bağlı değildir.
const Esya = (() => {
  const T = THREE, $ = i => document.getElementById(i), TAU = Math.PI * 2;
  // bak: önizleme kamerası [x, y, z, yarı boy, bakış açısı]
  const LISTE = [
    { id: 'nazar', ad: 'Nazar boncuğu', fiyat: 60, bak: [0, 0, 0, .46, .05] }, { id: 'cay', ad: 'Demli çay', fiyat: 90, bak: [0, .17, 0, .5, .3] },
    { id: 'kaktus', ad: 'Çiçekli kaktüs', fiyat: 130, bak: [0, .37, 0, .64, .2] }, { id: 'fener', ad: 'Gaz lambası', fiyat: 180, bak: [0, .58, 0, .74, .12] },
    { id: 'kilim', ad: 'Kilim', fiyat: 240, bak: [0, 0, 0, 2.1, .95] }, { id: 'ibrik', ad: 'Bakır ibrik', fiyat: 320, bak: [0, .56, 0, .76, .15] },
    { id: 'tekne', ad: 'Çini tekne', fiyat: 450, bak: [0, -.4, 0, 2.2, .42] }
  ];
  let g, grup = {}, resimler = null; const can = {}; // can: hareket eden parçalar
  const tuval = (w, h, f) => { const c = Object.assign(document.createElement('canvas'), { width: w, height: h }); f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
  const mat = (color, roughness, metalness = 0, x) => new T.MeshStandardMaterial({ color, roughness, metalness, ...x });
  const torna = (p, m, n = 48) => { const o = new T.Mesh(new T.LatheGeometry(p.map(q => new T.Vector2(...q)), n), m); o.castShadow = o.receiveShadow = true; return o; };
  const kure = (r, y, m, k = 1, n = 24) => torna(Array.from({ length: n + 1 }, (_, i) => [Math.max(.0001, Math.sin(i / n * Math.PI) * r), y - Math.cos(i / n * Math.PI) * r * k]), m, 32);
  const koy = (o, x = 0, y = 0, z = 0) => { o.position.set(x, y, z); return o; };
  const grupla = (...l) => { const o = new T.Group(); o.add(...l); return o; };
  // Duvara asılı küçük ahşap raf: üstü y = 0
  const rafcik = () => { const m = mat(0x7a4a2c, .7), t = koy(new T.Mesh(new T.BoxGeometry(.86, .06, .5), m), 0, -.031); t.castShadow = t.receiveShadow = true; return [t, ...[-.28, .28].map(x => { const k = koy(new T.Mesh(new T.BoxGeometry(.05, .2, .3), m), x, -.15, -.08); k.castShadow = true; return k; })]; };
  const YAP = {
    nazar() {
      const renk = tuval(8, 256, (c, w, h) => { for (const [v, s] of [[0, '#143a9c'], [.735, '#f4f6f2'], [.83, '#59b7e0'], [.915, '#10131a']]) { c.fillStyle = s; c.fillRect(0, 0, w, h * (1 - v)); } }), cam = new T.MeshPhysicalMaterial({ map: renk, roughness: .12, clearcoat: 1, clearcoatRoughness: .05 });
      const b = kure(.3, 0, cam, .3, 48); b.rotation.x = Math.PI / 2; const ip = koy(new T.Mesh(new T.CylinderGeometry(.009, .009, 1.7), mat(0xe9dcc2, .9)), 0, 1.13);
      const k = [[.055, .36, 0x143a9c], [.04, .45, 0xf4f6f2], [.055, .54, 0x17a3a8]].map(([r, y, c]) => kure(r, y, mat(c, .2))); return grupla(b, ip, ...k);
    },
    cay() {
      const tabak = torna([[0, .03], [.12, .03], [.24, .06], [.25, .05], [.13, 0], [0, 0]], mat(0xf6efe2, .25)), kenar = koy(new T.Mesh(new T.TorusGeometry(.243, .009, 8, 48), mat(0xc2321f, .3)), 0, .056); kenar.rotation.x = Math.PI / 2;
      const p = [[.075, .04], [.105, .1], [.1, .17], [.074, .25], [.078, .31], [.105, .4]], bardak = torna([[0, .035], ...p], new T.MeshPhysicalMaterial({ color: 0xe6f4f2, roughness: .06, emissive: 0x9fc4c4, emissiveIntensity: .12, transparent: true, opacity: .36, side: 2, depthWrite: false, clearcoat: 1 })); bardak.castShadow = false;
      const cay = torna([[0, .05], ...p.slice(0, 4).map(([r, y]) => [r - .009, y + .012]), [.074, .34], [0, .34]], mat(0x8f2c02, .15, 0, { emissive: 0x9a3000, emissiveIntensity: .25 })), kasik = new T.Mesh(new T.CylinderGeometry(.007, .007, .36), mat(0xcfd2d2, .25, 1)); koy(kasik, .19, .1, .13); kasik.rotation.z = 1.35; kasik.rotation.y = .6;
      const o = grupla(tabak, kenar, cay, bardak, kasik); o.scale.setScalar(1.35); const agiz = koy(new T.Mesh(new T.TorusGeometry(.105, .005, 8, 40), mat(0xfff6e0, .15, 0, { emissive: 0x6b6250, emissiveIntensity: .5 })), 0, .4); agiz.rotation.x = Math.PI / 2; o.add(agiz);
      // Duman: birbirini izleyen dört yumuşak tutam
      const doku = tuval(64, 128, (c, w, h) => { for (let i = 0; i < 26; i++) { const t = i / 25, x = w / 2 + Math.sin(t * 5) * 9, y = h * (.12 + .76 * t), r = 9 + 7 * Math.sin(t * 3.1), q = c.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, '#ffffff70'); q.addColorStop(1, '#ffffff00'); c.fillStyle = q; c.fillRect(0, 0, w, h); } });
      can.duman = Array.from({ length: 4 }, () => { const d = new T.Mesh(new T.PlaneGeometry(.2, .42), new T.MeshBasicMaterial({ map: doku, color: 0xfff6ea, transparent: true, opacity: 0, depthWrite: false })); d.renderOrder = 3; return d; });
      return grupla(o, ...can.duman, ...rafcik());
    },
    kaktus() {
      const saksi = torna([[0, 0], [.17, 0], [.23, .26], [.26, .27], [.27, .34], [.24, .34], [.22, .29], [0, .29]], mat(0xc4633a, .75)), kusak = torna([[.196, .1], [.216, .17], [.217, .17], [.197, .1]], mat(0xf6efe2, .6));
      const m = mat(0x4b7f45, .7), dilim = o => { const p = o.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), k = 1 + .09 * Math.cos(Math.atan2(x, z) * 11); p.setX(i, x * k); p.setZ(i, z * k); } o.geometry.computeVertexNormals(); return o; };
      const govde = dilim(kure(.19, .56, m, 1.55)), kol = koy(dilim(kure(.09, .1, m, 1.5)), .22, .5); kol.rotation.z = -.35;
      const cicek = Array.from({ length: 7 }, (_, i) => { const o = koy(new T.Mesh(new T.ConeGeometry(.032, .12, 8), mat(0xf07f9c, .6)), Math.sin(i / 7 * TAU) * .045, .87, Math.cos(i / 7 * TAU) * .045); o.rotation.set(Math.cos(i / 7 * TAU) * .8, 0, -Math.sin(i / 7 * TAU) * .8); return o; });
      return grupla(...rafcik(), saksi, kusak, govde, kol, ...cicek, kure(.03, .88, mat(0xffd35c, .6)));
    },
    fener() {
      const pirinc = mat(0xc9963f, .3, .95), taban = torna([[0, 0], [.25, 0], [.27, .04], [.23, .1], [.25, .16], [.24, .26], [.14, .34], [.12, .4], [.16, .42], [.16, .46], [0, .46]], pirinc), cam = torna([[.12, .46], [.2, .62], [.19, .74], [.11, .92], [.1, 1.06]], new T.MeshPhysicalMaterial({ color: 0xfff1d6, roughness: .05, transparent: true, opacity: .22, side: 2, depthWrite: false, clearcoat: 1 })), kapak = torna([[.1, 1.03], [.13, 1.05], [.1, 1.12], [.04, 1.16], [0, 1.16]], pirinc); cam.castShadow = false;
      // Alev dibinden büyür ve eğilir; rengi dipte mavi, ortada sarı, uçta turuncu
      const alev = koy(torna([[.012, 0], [.036, .045], [.045, .1], [.034, .17], [.016, .24], [0, .31]], new T.MeshBasicMaterial({ transparent: true, opacity: .95, map: tuval(4, 64, (c, w, h) => { const r = c.createLinearGradient(0, h, 0, 0); r.addColorStop(0, '#4a6bd8'); r.addColorStop(.16, '#ffb04a'); r.addColorStop(.42, '#fff0b8'); r.addColorStop(.75, '#ffb23c'); r.addColorStop(1, '#ff7a1e'); c.fillStyle = r; c.fillRect(0, 0, w, h); }) }), 20), 0, .47); alev.castShadow = false;
      const hale = koy(new T.Mesh(new T.PlaneGeometry(1.7, 1.7), new T.MeshBasicMaterial({ map: tuval(128, 128, c => { const r = c.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, '#ff9d3a90'); r.addColorStop(.35, '#ff8a2a38'); r.addColorStop(1, '#ff7a1a00'); c.fillStyle = r; c.fillRect(0, 0, 128, 128); }), transparent: true, depthWrite: false, blending: 2 })), 0, .62, .1);
      const kulp = koy(new T.Mesh(new T.TorusGeometry(.33, .013, 8, 48), pirinc), 0, .78); kulp.scale.y = 1.45; can.alev = alev; can.hale = hale; return grupla(taban, alev, cam, kapak, kulp, hale);
    },
    kilim() {
      const o = new T.Mesh(new T.PlaneGeometry(4.6, 4.3), mat(0xffffff, .95, 0, { map: tuval(1024, 960, (c, w, h) => {
        const e = (x, y, r, s) => { c.fillStyle = s; c.beginPath(); c.moveTo(x, y - r); c.lineTo(x + r, y); c.lineTo(x, y + r); c.lineTo(x - r, y); c.fill(); };
        c.fillStyle = '#efe0c2'; c.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 9) { c.fillStyle = '#d8c49c'; c.fillRect(x, 0, 2, h); } c.fillStyle = '#7d1f2b'; c.fillRect(0, 26, w, h - 52);
        const serit = (y, b, z, a, k) => { c.fillStyle = z; c.fillRect(0, y, w, b); for (let x = 0; x <= w; x += b * 1.28) { e(x, y + b / 2, b * .46, a); e(x, y + b / 2, b * .22, k); } };
        for (let y = 44; y < h - 90; y += 184) { serit(y, 78, '#1f3f63', '#efe0c2', '#c2321f'); serit(y + 92, 62, '#d98e2b', '#7d1f2b', '#efe0c2'); c.fillStyle = '#efe0c2'; c.fillRect(0, y - 8, w, 5); c.fillRect(0, y + 82, w, 5); c.fillRect(0, y + 158, w, 5); }
        for (let i = 0; i < 9000; i++) { c.fillStyle = i % 2 ? '#0000000e' : '#ffffff0d'; c.fillRect(Math.random() * w, Math.random() * h, 7, 2); }
      }) })); o.rotation.x = -Math.PI / 2; o.receiveShadow = true; return grupla(o);
    },
    ibrik() {
      const b = mat(0xb9683c, .27, .95), govde = torna([[0, 0], [.2, 0], [.22, .05], [.17, .1], [.3, .28], [.35, .44], [.29, .6], [.14, .74], [.1, .88], [.16, 1], [.15, 1.01], [.02, 1.1], [.045, 1.14], [0, 1.19]], b), kusak = torna([[.345, .4], [.36, .44], [.345, .48]], mat(0xd6a04a, .3, .95));
      const kulp = koy(new T.Mesh(new T.TorusGeometry(.26, .026, 10, 40, Math.PI * 1.1), b), -.2, .68); kulp.rotation.z = Math.PI * .42; kulp.castShadow = true;
      const a = [[.27, .4], [.44, .5], [.5, .68], [.58, .86], [.66, .92]], lule = a.slice(1).map(([x, y], i) => { const [u, v] = a[i], l = Math.hypot(x - u, y - v), o = koy(new T.Mesh(new T.CylinderGeometry(.05 - i * .007, .057 - i * .007, l + .03, 16), b), (x + u) / 2, (y + v) / 2); o.rotation.z = Math.atan2(u - x, y - v); o.castShadow = true; return o; });
      return grupla(govde, kusak, kulp, ...lule);
    },
    tekne() { // çarkın teknesi: aynı gövde, üstünde çini sır
      const sir = tuval(512, 2048, (c, w, h) => {
        c.fillStyle = '#f3efe2'; c.fillRect(0, 0, w, h); const Y = v => h * (1 - v), e = (x, y, a, b, s) => { c.fillStyle = s; c.beginPath(); c.moveTo(x, y - b); c.lineTo(x + a, y); c.lineTo(x, y + b); c.lineTo(x - a, y); c.fill(); };
        c.fillStyle = '#1f4fa8'; c.fillRect(0, Y(.75), w, Y(.42) - Y(.75)); c.fillRect(0, Y(.79), w, 18); c.fillRect(0, Y(.872), w, 20);
        for (const x of [0, 256, 512]) { e(x, Y(.828), 118, 74, '#1f4fa8'); e(x, Y(.828), 84, 52, '#f3efe2'); e(x, Y(.828), 52, 32, '#c2321f'); } for (const x of [128, 384]) { e(x, Y(.828), 58, 38, '#17a3a8'); e(x, Y(.828), 24, 16, '#f3efe2'); }
      }); sir.wrapS = T.RepeatWrapping; sir.repeat.set(12, 1); const o = new T.Mesh(g.tekne.geometry, new T.MeshPhysicalMaterial({ map: sir, roughness: .3, side: 2, clearcoat: 1, clearcoatRoughness: .1 })); o.castShadow = o.receiveShadow = true; return grupla(o);
    }
  };
  const YER = { nazar: [-.72, 2.42, -2.2], cay: [-1.42, .62, -2.3], kaktus: [1.3, .62, -2.3], fener: [1.36, -.7, -1.8], kilim: [0, -.6985, 1.2], ibrik: [-1.5, -.7, -1.75], tekne: [0, 0, 0] };
  // Hareketler yalnız konum, boy ve saydamlık değiştirir; gölge ve ışık haritası yeniden hesaplanmaz. Dönen değer lambanın o anki parlaklığıdır (yoksa 0)
  function canlan(t, bakis) {
    if (grup.nazar.visible) { const a = .035 * Math.sin(t * 1.1) + .015 * Math.sin(t * 1.9 + 1), [x, y] = YER.nazar, l = 1.55; grup.nazar.rotation.z = a; grup.nazar.position.x = x + Math.sin(a) * l; grup.nazar.position.y = y + (1 - Math.cos(a)) * l; }
    if (grup.cay.visible) can.duman.forEach((d, i) => { const k = (t * .16 + i / 4) % 1; d.position.set(Math.sin(t * .7 + i * 2.1) * .03 * (1 + k), .46 + k * .62, 0); d.scale.set((i % 2 ? -1 : 1) * (.6 + k * .9), .75 + k * .7, 1); d.rotation.x = -bakis; d.material.opacity = .8 * Math.sin(Math.PI * k) ** 1.4; });
    if (!grup.fener.visible) return 0;
    const f = 1 + .1 * Math.sin(t * 9.1) + .07 * Math.sin(t * 15.7 + 1.3) + .05 * Math.sin(t * 27.1 + .4) - .12 * Math.max(0, Math.sin(t * .83)) ** 12;
    can.alev.scale.set(2 - f, 1 + (f - 1) * 1.2, 2 - f); can.alev.rotation.z = .07 * Math.sin(t * 3.7) + .04 * Math.sin(t * 8.3); can.hale.material.opacity = Math.min(1, .72 * f); can.hale.scale.setScalar(.92 + (f - 1) * .9); return f;
  }
  function uygula() { const s = g.prof.esya || {}; for (const { id } of LISTE) grup[id].visible = !!s[id]; g.tekne.visible = !s.tekne; g.degisti(); }
  // Küçük resimler oyunun kendi ışığıyla bir kez çizilir
  function ciz() {
    resimler ??= g.resimle(LISTE.map(e => ({ o: grup[e.id], bak: e.bak }))); const s = g.prof.esya || {};
    $('dukkanAltin').textContent = g.prof.coins; $('dukkanAltin').setAttribute('aria-label', g.prof.coins + ' altın');
    $('esyalar').innerHTML = LISTE.map((e, i) => { const var_ = e.id in s, az = !var_ && g.prof.coins < e.fiyat; return `<div class="esya"><img alt="" src="${resimler[i]}"><b>${e.ad}</b><button id="e-${e.id}" data-e="${e.id}" class="${var_ ? s[e.id] ? 'var' : '' : 'fiyat' + (az ? ' az' : '')}" aria-label="${e.ad}: ${var_ ? s[e.id] ? 'kaldır' : 'yerine koy' : e.fiyat + ' altına al'}">${var_ ? s[e.id] ? 'Kaldır' : 'Yerine koy' : `<span class="pay">${e.fiyat}</span>`}</button></div>`; }).join('');
  }
  function ac() { ciz(); $('dukkan').hidden = false; $('dukkanKapat').focus({ preventScroll: true }); }
  function kapat() { if ($('dukkan').hidden) return; $('dukkan').hidden = true; g.kapandi(); }
  return {
    ac, kapat,
    kur(o) {
      g = o; for (const { id } of LISTE) { grup[id] = YAP[id](); grup[id].position.set(...YER[id]); g.sc.add(grup[id]); } grup.nazar.scale.setScalar(.8);
      $('dukkanKapat').innerHTML = icon('x'); $('dukkanKapat').onclick = kapat; addEventListener('keydown', e => { if (e.key === 'Escape') kapat(); });
      $('esyalar').onclick = e => {
        const b = e.target.closest('button'); if (!b) return; const id = b.dataset.e, l = LISTE.find(x => x.id === id), p = g.prof, s = p.esya ??= {};
        if (id in s) s[id] = s[id] ? 0 : 1; else { if (p.coins < l.fiyat) return g.toast(`${l.fiyat - p.coins} altın daha lazım`, 1); p.coins -= l.fiyat; s[id] = 1; g.ses('para'); g.toast(l.ad + ' atölyende'); }
        g.kaydet(); uygula(); ciz(); $('e-' + id).focus({ preventScroll: true });
      };
      return Object.values(grup);
    }, uygula, canlan, grup, lamba: YER.fener
  };
})();
