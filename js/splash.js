// EMU ailesinin açılışı (EmuAstro intro.dart ile aynı sıra ve süreler):
// EMU harfleri, soldan sağa çizilen altın yay, harf harf açılan ad, ince çubuk.
// Arkada burç çarkının yerine çini motifli çömlekçi çarkı döner.
const Splash = (() => {
  const el = document.getElementById('splash'), cv = el.querySelector('canvas'), c = cv.getContext('2d');
  const emu = el.querySelector('.emu'), arc = el.querySelector('.arc'), word = el.querySelector('p'), bar = el.querySelector('.bar span'), mark = el.querySelector('.mark');
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches, DUR = 1700, TAU = Math.PI * 2;
  const out = x => 1 - (1 - x) ** 3, inOut = x => x < .5 ? 4 * x ** 3 : 1 - (2 - 2 * x) ** 3 / 2;
  let v = still ? 1 : 0, ready = false, closed = false, W, H, last = 0, seed = 7;
  const phase = (a, b, f = out) => f(Math.min(1, Math.max(0, (v - a) / (b - a))));
  const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const dust = Array.from({ length: 46 }, () => [rnd(), rnd(), .6 + rnd() * 1.4, rnd(), rnd() < .25]);
  function size() { const d = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; c.setTransform(d, 0, 0, d, 0, 0); }
  function tile(i, s) { // sırayla lale, baklava, yaprak
    c.beginPath();
    if (i % 3 === 0) { c.moveTo(0, s); c.bezierCurveTo(-s, s * .8, -s * .8, -s * .3, -s * .62, -s); c.lineTo(-s * .22, -s * .3); c.lineTo(0, -s); c.lineTo(s * .22, -s * .3); c.lineTo(s * .62, -s); c.bezierCurveTo(s * .8, -s * .3, s, s * .8, 0, s); }
    else if (i % 3 === 1) { c.moveTo(0, -s); c.lineTo(s * .7, 0); c.lineTo(0, s); c.lineTo(-s * .7, 0); c.closePath(); c.moveTo(s * .2, 0); c.arc(0, 0, s * .2, 0, TAU); }
    else { c.moveTo(0, -s); c.quadraticCurveTo(s * 1.1, 0, 0, s); c.quadraticCurveTo(-s * 1.1, 0, 0, -s); c.moveTo(0, -s * .5); c.lineTo(0, s); }
    c.stroke();
  }
  function paint() {
    c.clearRect(0, 0, W, H); const w = mark.offsetWidth, r = mark.getBoundingClientRect(), cx = W / 2, cy = r.top + r.height * .55, dustIn = Math.min(1, v / .35);
    for (const [x, y, s, p, warm] of dust) {
      const tw = .35 + .65 * (.5 + .5 * Math.sin((v * 3 + p) * TAU)), near = Math.min(1, Math.max(.25, Math.hypot(x * W - cx, y * H - cy) / (w * .7)));
      c.globalAlpha = .5 * tw * dustIn * near; c.fillStyle = warm ? '#f0a57c' : '#fff'; c.beginPath(); c.arc(x * W, y * H, s, 0, TAU); c.fill();
    }
    const on = phase(0, .5), R = w * .93, I = R * .86, rot = -Math.PI / 6 * (1 - out(v)) + v * Math.PI / 40;
    c.save(); c.translate(cx, cy); c.scale(.92 + .08 * on, .92 + .08 * on); c.rotate(rot); c.strokeStyle = '#e2a93a'; c.lineJoin = 'round';
    const ring = (r, l, a) => { c.globalAlpha = a * on; c.lineWidth = l; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke(); };
    ring(R, 1.1, .4); ring(I, .8, .4); ring(R * 1.06, .6, .2);
    for (let i = 0; i < 12; i++) {
      const a = i * TAU / 12; c.globalAlpha = .4 * on; c.save(); c.rotate(a); c.lineWidth = .8; c.beginPath(); c.moveTo(I, 0); c.lineTo(R, 0); c.stroke();
      c.rotate(TAU / 24); c.translate((I + R) / 2, 0); c.rotate(Math.PI / 2); c.globalAlpha = .62 * on; c.lineWidth = 1.1; tile(i, w * .038); c.restore();
    }
    c.restore(); c.globalAlpha = 1;
  }
  function dom() {
    const e = phase(0, .32), a = phase(.26, .66, inOut), n = phase(.6, .84);
    emu.style.opacity = e; emu.style.transform = `scale(${.94 + .06 * e})`; arc.style.clipPath = `inset(0 ${100 - a * 100}% 0 0)`;
    word.style.opacity = n; word.style.transform = `translateY(${10 * (1 - n)}px)`; word.style.setProperty('--t', n); bar.style.transform = `scaleX(${out(v)})`;
  }
  function close() { if (closed) return; closed = true; el.classList.add('bye'); setTimeout(() => { el.remove(); removeEventListener('resize', size); }, still ? 0 : 480); }
  function step(t) {
    if (closed) return; const dt = last ? Math.min(60, t - last) : 0; last = t;
    v = Math.min(ready ? 1 : .9, v + dt / DUR); if (still) v = 1; // oyun hazır değilse çubuk bekler
    dom(); paint(); if (v >= 1 && ready) return void setTimeout(close, still ? 500 : 260); requestAnimationFrame(step);
  }
  size(); dom(); addEventListener('resize', size);
  Promise.all([emu, arc].map(i => i.decode().catch(() => {}))).then(() => requestAnimationFrame(step));
  // 3B açılamazsa ekran takılı kalmasın
  addEventListener('error', e => { if (ready || !(e instanceof ErrorEvent)) return; closed = true; v = 1; dom(); el.querySelector('.bar').outerHTML = '<p class="fail">Oyun bu tarayıcıda açılamadı. Tarayıcını güncelleyip tekrar dene.</p>'; });
  return { ready() { ready = true; } };
})();
