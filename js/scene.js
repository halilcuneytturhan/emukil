// Arka plan: Blender Cycles ile önceden hesaplanmış atölye (araclar/oda.py) ve hava efektleri
const AMB = [
  { name: 'Şafak', key: 0xffdcb4, fill: 0xffb48a, k: 3.6, f: 1, env: 1.1 },
  { name: 'Yağmur', key: 0xdfeaf2, fill: 0xb9d2dc, k: 2.2, f: .7, env: 1.5 },
  { name: 'Gece', key: 0xffbe82, fill: 0x6f8fe0, k: 2.4, f: .4, env: 1.1 }
];
const loadImg = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => i.decode().then(() => ok(i), () => ok(i)); i.onerror = no; i.src = src; });
const Back = (() => {
  const bg = document.getElementById('bg'), fx = document.getElementById('fx'), c = bg.getContext('2d'), x = fx.getContext('2d');
  const pics = [], envs = []; let W, H, m = 0, V = null, parts = [];
  // Işık haritası resim içinde (parlaklık/16)^(1/3) olarak saklı; yarım duyarlıklı dokuya açılır
  function envTex(im) {
    const w = im.width, h = im.height, k = Object.assign(document.createElement('canvas'), { width: w, height: h }), q = k.getContext('2d'); q.drawImage(im, 0, 0);
    const d = q.getImageData(0, 0, w, h).data, o = new Uint16Array(w * h * 4), lut = Array.from({ length: 256 }, (_, i) => THREE.DataUtils.toHalfFloat((i / 255) ** 3 * 16)), one = THREE.DataUtils.toHalfFloat(1);
    for (let y = 0; y < h; y++) for (let i = 0; i < w; i++) { const s = ((h - 1 - y) * w + (i + w / 4) % w) * 4, t = (y * w + i) * 4; o[t] = lut[d[s]]; o[t + 1] = lut[d[s + 1]]; o[t + 2] = lut[d[s + 2]]; o[t + 3] = one; }
    const t = new THREE.DataTexture(o, w, h, THREE.RGBAFormat, THREE.HalfFloatType); t.mapping = THREE.EquirectangularReflectionMapping; t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
  }
  const load = i => pics[i] ??= Promise.all([loadImg(`img/oda${i}.webp`), loadImg(`img/isik${i}.webp`)]).then(([p, e]) => { envs[i] = envTex(e); return pics[i].im = p; });
  // Resim, vazonun düzleminde 13 x 6.5 birim kaplar; (ox, oy) = kameranın baktığı nokta
  function draw(u, ox, oy) {
    const d = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; bg.width = W * d; bg.height = H * d; fx.width = W; fx.height = H; // toz ve yağmur 1x yeter
    c.setTransform(d, 0, 0, d, 0, 0); const hy = oy + 1.25 * u; u *= Math.max(.82, W / 2 / (6.5 * u), hy / (5.75 * u)); oy = hy - 1.25 * u; V = { u, ox, oy };
    const im = pics[m]?.im; if (im) { c.imageSmoothingQuality = 'high'; c.drawImage(im, ox - 6.5 * u, oy - 4.5 * u, 13 * u, 6.5 * u); }
    parts = Array.from({ length: m === 1 ? 110 : 24 }, () => ({ x: Math.random(), y: Math.random(), s: .4 + Math.random() }));
  }
  function anim(t) {
    if (!V) return; x.clearRect(0, 0, W, H); const { u, ox, oy } = V, w = 1.31 * u, top = oy - 3.03 * u, sill = oy + .5 * u;
    if (m === 1) {
      x.save(); x.beginPath(); x.moveTo(ox - w, sill); x.lineTo(ox - w, oy - 1.7 * u); x.ellipse(ox, oy - 1.7 * u, w, 1.33 * u, 0, Math.PI, 0); x.lineTo(ox + w, sill); x.clip();
      for (const p of parts) { const y = top + ((p.y + t * (.7 + p.s * .6)) % 1) * (sill - top), px = ox - w + p.x * w * 2; x.strokeStyle = `rgba(235,244,248,${.1 + p.s * .16})`; x.lineWidth = .5 + p.s * .5; x.beginPath(); x.moveTo(px, y); x.lineTo(px - 1.5, y + 12 + 16 * p.s); x.stroke(); } x.restore();
    } else for (const p of parts) { // ışıkta uçuşan toz
      x.globalAlpha = .1 + .14 * Math.sin(t * p.s + p.x * 20); if (x.globalAlpha > .3) continue; x.fillStyle = m === 2 ? '#ffd9a0' : '#fff2dc'; x.beginPath(); x.arc((p.x + Math.sin(t * .1 * p.s + p.y * 9) * .05) * W, (1 - (p.y + t * .01 * p.s) % 1) * sill, .5 + p.s * .8, 0, 7); x.fill();
    } x.globalAlpha = 1;
  }
  return { draw, anim, load, set(i) { m = i; }, env: i => envs[i], canvas: bg };
})();
