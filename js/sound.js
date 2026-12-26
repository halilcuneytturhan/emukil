// Bütün sesler WebAudio ile üretilir; ses dosyası yoktur.
const Sound = (() => {
  let ac, master, hum, rain, on = false, timer, mood = 0;
  const SCALE = [220, 261.6, 293.7, 329.6, 392, 440, 523.3, 587.3];
  function noise(type, freq, to) {
    const len = ac.sampleRate * 3, b = ac.createBuffer(1, len, ac.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = b; s.loop = true; f.type = type; f.frequency.value = freq; g.gain.value = 0;
    s.connect(f).connect(g).connect(to); s.start(); return g;
  }
  function note(freq, vol, dur, type = 'sine') {
    const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime;
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g).connect(master); o.start(); o.stop(t + dur);
  }
  function tick() {
    if (!on) return;
    const f = SCALE[Math.random() * SCALE.length | 0];
    note(f, .09, 2.6); note(f * 2.01, .025, 1.2);
    if (Math.random() < .3) note(f * 1.5, .05, 2.4);
    if (mood === 2) for (let i = 0; i < 4; i++) setTimeout(() => on && note(4100, .008, .05), i * 75);
    if (mood === 0 && Math.random() < .4) for (let i = 0; i < 3; i++) setTimeout(() => on && note(2300 + Math.random() * 900, .012, .1), i * 120);
    timer = setTimeout(tick, 700 + Math.random() * 1500);
  }
  document.addEventListener('visibilitychange', () => { if (ac && on) document.hidden ? ac.suspend() : ac.resume(); });
  addEventListener('pointerdown', () => { if (ac && on && ac.state !== 'running') ac.resume(); }); // arama gelip kesilince geri dön
  return {
    toggle() {
      on = !on;
      if (on && !ac) {
        ac = new (window.AudioContext || window.webkitAudioContext)();
        master = ac.createGain(); master.connect(ac.destination);
        hum = noise('lowpass', 150, master); rain = noise('bandpass', 1500, master);
      }
      if (on) { ac.resume(); tick(); this.mood(mood); } else { clearTimeout(timer); ac.suspend(); }
      return on;
    },
    mood(m) { mood = m; if (ac) rain.gain.setTargetAtTime(m === 1 ? .055 : 0, ac.currentTime, .4); },
    wheel(v) { if (ac) hum.gain.setTargetAtTime(v * .16, ac.currentTime, .3); },
    ding() { if (ac && on) [523.3, 659.3, 784].forEach((f, i) => setTimeout(() => note(f, .12, 1.2), i * 110)); }
  };
})();
