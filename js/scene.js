// Arka plan resmi ve hava efektleri (2B tuval)
const AMB = [
  { name: 'Şafak', sky: ['#5f8fc4', '#f7a98f', '#ffe0a3'], hill: ['#d98f86', '#b8666a', '#7d4456'], wall: '#1b6b75', wall2: '#0f4a55', key: 0xffe0b8, fill: 0x8fd0e0, k: 2.6, f: 1.0 },
  { name: 'Yağmur', sky: ['#4c6a7d', '#7f9ba6', '#b5c6c8'], hill: ['#738b92', '#536d76', '#38505b'], wall: '#245a66', wall2: '#123c47', key: 0xffd9a8, fill: 0x9cc3d6, k: 2.0, f: 1.0 },
  { name: 'Gece', sky: ['#0b1440', '#26357c', '#6a5aa0'], hill: ['#343c78', '#232a5c', '#151a40'], wall: '#143f55', wall2: '#0a2638', key: 0xffc98a, fill: 0x6f8be0, k: 2.3, f: .7 }
];
const Back = (() => {
  const bg = document.getElementById('bg'), fx = document.getElementById('fx');
  const c = bg.getContext('2d'), x = fx.getContext('2d');
  let W, H, win, m = 0, parts = [];
  // Peri bacası: gövde + şapka
  function chimney(px, base, h, col, cap) {
    const w = h * .3;
    c.fillStyle = col; c.beginPath(); c.moveTo(px - w, base);
    c.bezierCurveTo(px - w * .6, base - h * .4, px - w * .4, base - h * .6, px - w * .35, base - h * .8);
    c.lineTo(px + w * .35, base - h * .8); c.bezierCurveTo(px + w * .4, base - h * .6, px + w * .6, base - h * .4, px + w, base); c.fill();
    c.fillStyle = cap; c.beginPath(); c.moveTo(px - w * .55, base - h * .77); c.quadraticCurveTo(px - w * .1, base - h * 1.2, px + w * .55, base - h * .77); c.fill();
  }
  function balloon(px, py, r, a, b) {
    c.save(); c.beginPath(); c.moveTo(px - r * .25, py + r * 1.35);
    c.bezierCurveTo(px - r * 1.5, py + r * .2, px - r, py - r, px, py - r); c.bezierCurveTo(px + r, py - r, px + r * 1.5, py + r * .2, px + r * .25, py + r * 1.35);
    c.fillStyle = a; c.fill(); c.clip(); c.fillStyle = b;
    for (const q of [-.62, 0, .62]) { c.beginPath(); c.ellipse(px + q * r, py + r * .1, r * .15, r * 1.4, 0, 0, 7); c.fill(); }
    c.restore(); c.fillStyle = '#6d3f2a'; c.fillRect(px - r * .2, py + r * 1.55, r * .4, r * .28);
  }
  function pot(px, y, s, k, col) {
    const p = [[.5, .9, .35, .5], [.35, .5, .75, .3], [.7, .75, .55, .6]][k % 3];
    for (const [o, f] of [[0, col], [.45, '#ffffff22']]) {
      c.fillStyle = f; c.beginPath(); c.moveTo(px - s * p[0] * .7 * (1 - o), y); c.bezierCurveTo(px - s * p[1] * (1 - o), y - s * .5, px - s * p[2] * (1 - o), y - s * .9, px - s * p[3] * .7 * (1 - o), y - s * 1.35);
      if (o) c.lineTo(px - s * .1, y - s * 1.35), c.lineTo(px - s * .1, y);
      else { c.lineTo(px + s * p[3] * .7, y - s * 1.35); c.bezierCurveTo(px + s * p[2], y - s * .9, px + s * p[1], y - s * .5, px + s * p[0] * .7, y); }
      c.fill();
    }
  }
  function arch(cx, top, w, bot) { c.beginPath(); c.moveTo(cx - w, bot); c.lineTo(cx - w, top + w); c.arc(cx, top + w, w, Math.PI, 0); c.lineTo(cx + w, bot); c.closePath(); }
  function draw(horizon) {
    const d = Math.min(devicePixelRatio || 1, 2), A = AMB[m]; W = innerWidth; H = innerHeight;
    for (const e of [bg, fx]) { e.width = W * d; e.height = H * d; }
    c.setTransform(d, 0, 0, d, 0, 0); x.setTransform(d, 0, 0, d, 0, 0);
    let g = c.createRadialGradient(W / 2, horizon * .5, 0, W / 2, horizon * .5, Math.max(W, H) * .75);
    g.addColorStop(0, A.wall); g.addColorStop(1, A.wall2); c.fillStyle = g; c.fillRect(0, 0, W, H);
    const w = Math.min(W * .4, horizon * .5, 330), cx = W / 2, top = Math.max(58, horizon * .12), sill = horizon - 6;
    win = { cx, top, w, sill };
    // çini çerçeve
    const b = Math.max(16, w * .13);
    arch(cx, top - b, w + b, sill); c.fillStyle = m === 2 ? '#bccbe0' : '#f1f5f0'; c.fill();
    const n = 15, tile = (px, py, a, i) => { c.save(); c.translate(px, py); c.rotate(a); c.fillStyle = i % 2 ? '#17a3a8' : '#1f4fa8'; const s = b * .36;
      c.beginPath(); c.moveTo(0, -s); c.lineTo(s, 0); c.lineTo(0, s); c.lineTo(-s, 0); c.fill(); c.fillStyle = '#e8452f'; c.beginPath(); c.arc(0, 0, s * .3, 0, 7); c.fill(); c.restore(); };
    for (let i = 0; i <= n; i++) { const a = Math.PI + Math.PI * i / n; tile(cx + Math.cos(a) * (w + b / 2), top + w + Math.sin(a) * (w + b / 2), a, i); }
    for (let y = top + w + b, i = 1; y < sill; y += b, i++) { tile(cx - w - b / 2, y, 0, i); tile(cx + w + b / 2, y, 0, i); }
    // manzara
    c.save(); arch(cx, top, w, sill); c.clip();
    g = c.createLinearGradient(0, top, 0, sill); A.sky.forEach((s, i) => g.addColorStop(i / 2, s)); c.fillStyle = g; c.fillRect(cx - w, top, w * 2, sill - top);
    const vh = sill - top;
    if (m === 0) { c.fillStyle = '#fff3cf'; c.beginPath(); c.arc(cx + w * .5, top + vh * .58, w * .13, 0, 7); c.fill(); }
    if (m === 2) { c.fillStyle = '#f7efcf'; c.beginPath(); c.arc(cx - w * .5, top + vh * .3, w * .13, 0, 7); c.fill(); c.fillStyle = '#17205a'; c.beginPath(); c.arc(cx - w * .44, top + vh * .28, w * .11, 0, 7); c.fill();
      c.fillStyle = '#fff'; for (let i = 0; i < 60; i++) c.fillRect(cx - w + (i * 97.3 % (w * 2)), top + (i * 53.7 % (vh * .6)), i % 5 ? 1.3 : 2.4, i % 5 ? 1.3 : 2.4); }
    A.hill.forEach((col, i) => {
      const y = top + vh * (.66 + i * .12); c.fillStyle = col; c.beginPath(); c.moveTo(cx - w, sill);
      for (let q = -w; q <= w + 8; q += 8) c.lineTo(cx + q, y + Math.sin(q / w * 3 + i * 2) * vh * .035); c.lineTo(cx + w, sill); c.fill();
      for (let k = 0; k < 6; k++) { const q = ((k * .37 + i * .21) % 1) * 2 - 1; chimney(cx + q * w, y + vh * .06, vh * (.13 + .05 * (k % 3) + i * .03), col, A.hill[Math.min(2, i + 1)]); }
    });
    if (m === 0) { balloon(cx - w * .62, top + vh * .36, w * .13, '#e8452f', '#ffd35c'); balloon(cx + w * .66, top + vh * .3, w * .085, '#1f6fb8', '#f3fbfa'); balloon(cx - w * .1, top + vh * .14, w * .06, '#7b4a9e', '#ffb0a0'); }
    c.restore();
    c.fillStyle = m === 2 ? '#91a5c4' : '#d5e3e0'; c.fillRect(cx - w - b * 1.4, sill - 8, (w + b * 1.4) * 2, 14);
    // yan raflar
    const cols = ['#e8a05f', '#17a3a8', '#f1f5f0', '#1f4fa8', '#e8452f', '#c97b4a'], sx = w + b * 2.4, len = W / 2 - sx - 12;
    if (len > 60) for (const side of [-1, 1]) for (let r = 0; r < 2; r++) {
      const y = top + (sill - top) * (.42 + r * .4), L = Math.min(len, 330), x0 = side < 0 ? cx - sx - L : cx + sx, s = Math.min(46, (sill - top) * .13);
      c.fillStyle = '#0006'; c.fillRect(x0 + 4, y + 10, L, 8); c.fillStyle = '#b8753f'; c.fillRect(x0, y, L, 11); c.fillStyle = '#e0a066'; c.fillRect(x0, y, L, 3);
      const q = Math.floor(L / (s * 1.75)); for (let i = 0; i < q; i++) pot(x0 + (i + .5) * L / q, y, s * (.75 + (i * 7 + r * 3) % 4 * .1), i + r, cols[(i * 2 + r + (side > 0 ? 3 : 0)) % 6]);
    }
    parts = Array.from({ length: m === 1 ? 70 : 26 }, () => ({ x: Math.random(), y: Math.random(), s: .4 + Math.random() }));
  }
  function anim(t) {
    if (!win) return; x.clearRect(0, 0, W, H); const { cx, top, w, sill } = win;
    if (m === 1) {
      x.save(); x.beginPath(); x.moveTo(cx - w, sill); x.lineTo(cx - w, top + w); x.arc(cx, top + w, w, Math.PI, 0); x.lineTo(cx + w, sill); x.clip();
      x.strokeStyle = '#e6f4f8aa'; x.lineWidth = 1.3; x.beginPath();
      for (const p of parts) { const y = top + ((p.y + t * p.s * .9) % 1) * (sill - top), px = cx - w + p.x * w * 2; x.moveTo(px, y); x.lineTo(px - 2, y + 15 * p.s); } x.stroke(); x.restore();
    } else for (const p of parts) {
      const px = (p.x + Math.sin(t * .1 * p.s + p.y * 9) * .05) * W, py = (1 - (p.y + t * .012 * p.s) % 1) * sill;
      x.globalAlpha = (.3 + .3 * Math.sin(t * p.s * 1.6 + p.x * 20)); x.fillStyle = m === 2 ? '#ffe27a' : '#fff4d6'; x.beginPath(); x.arc(px, py, 1.2 + p.s, 0, 7); x.fill(); x.globalAlpha = 1;
    }
  }
  return { draw, anim, set(i) { m = i; }, canvas: bg };
})();
