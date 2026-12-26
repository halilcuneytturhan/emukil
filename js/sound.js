// Sesler gerçek kayıtlardır (ses/, kaynaklar ses/KAYNAK.md): atölyenin havası, çark, ıslak kil, fırça ve seramik.
const Sound = (() => {
  // döngü dosyaları: [süre, en yüksek ses]; dosyanın sonunda 0,2 sn'lik tekrar var, dikiş duyulmaz
  const LOOP = { cark: [6, .3], kil: [6, .9], firca: [5, .75], ates: [6, .9], sabah: [13.6, .55], yagmur: [13.6, .6], gece: [13.6, .6] };
  const ONE = { dokun: .3, kibrit: .5, raf: .7, para: .5, firin: .8, baykus: .22 }, AIR = ['sabah', 'yagmur', 'gece'];
  let ac, master, on = false, mood = 0, owl = 0; const gain = {}, now = {}, buf = {}, rate = {};
  const get = n => fetch(`ses/${n}.mp3`).then(r => r.arrayBuffer()).then(b => new Promise((ok, no) => ac.decodeAudioData(b, ok, no)));
  function start() {
    ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.gain.value = .9; master.connect(ac.destination);
    for (const n in LOOP) { gain[n] = ac.createGain(); gain[n].gain.value = 0; gain[n].connect(master); get(n).then(b => { const s = ac.createBufferSource(); s.buffer = b; s.loop = true; s.loopStart = .1; s.loopEnd = .1 + LOOP[n][0]; s.connect(gain[n]); s.start(0, .1); rate[n] = s.playbackRate; }).catch(() => {}); }
    for (const n in ONE) get(n).then(b => buf[n] = b).catch(() => {});
  }
  function level(n, v, k, t = .12) { v = Math.min(1, Math.max(0, v)); if (!ac || Math.abs((now[n] || 0) - v) < .015 && (v || !now[n])) return; now[n] = v; gain[n].gain.setTargetAtTime(v * LOOP[n][1], ac.currentTime, t); if (k && rate[n]) rate[n].setTargetAtTime(k, ac.currentTime, .15); }
  function air() { AIR.forEach((n, i) => level(n, i === mood ? 1 : 0, 0, .6)); }
  document.addEventListener('visibilitychange', () => { if (ac && on) document.hidden ? ac.suspend() : ac.resume(); });
  addEventListener('pointerdown', () => { if (ac && on && ac.state !== 'running') ac.resume(); }); // arama gelip kesilince geri dön
  return {
    toggle() { on = !on; if (on && !ac) start(); if (on) { ac.resume(); air(); } else ac.suspend(); return on; },
    mood(m) { mood = m; if (ac) air(); },
    wheel(v) { level('cark', v, .75 + v * .35, .3); if (on && mood === 2 && performance.now() > owl) { if (owl) this.play('baykus'); owl = performance.now() + 25e3 + Math.random() * 4e4; } },
    clay(v) { level('kil', v, .8 + v * .35); }, brush(v) { level('firca', v, .85 + v * .3, .07); }, fire(v) { level('ates', v, 0, .3); },
    play(n, k) { if (!on || !buf[n]) return; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf[n]; s.playbackRate.value = k || .96 + Math.random() * .08; g.gain.value = ONE[n]; s.connect(g).connect(master); s.start(); },
    levels: () => ({ ...now, hazir: Object.keys(rate).length + Object.keys(buf).length })
  };
})();
