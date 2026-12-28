{
const $ = i => document.getElementById(i), T = THREE, TAU = Math.PI * 2;
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
const N = 80, SEG = 80, TW = 1024, TH = 512, RMIN = .12, RMAX = 1.15, HMIN = .5, HMAX = 2.7;

// --- Kayıt -------------------------------------------------------------
const load = (k, d) => { try { return JSON.parse(localStorage.getItem('comlek.' + k)) ?? d; } catch { return d; } };
const store = (k, v) => { try { localStorage.setItem('comlek.' + k, JSON.stringify(v)); return true; } catch { return false; } };
const prof = Object.assign({ coins: 0, order: 0, open: [], amb: 0, count: 0, snd: true }, load('prof', {}));
const saveProf = () => store('prof', prof);
// Raf IndexedDB'de durur (localStorage 5 MB'ta dolar); IndexedDB yoksa localStorage'a düşer
let shelf = [], db = null, shelfTimer = 0;
const idb = (mode, f) => new Promise((ok, no) => { const t = db.transaction('kv', mode), q = f(t.objectStore('kv')); t.oncomplete = () => ok(q.result); t.onerror = t.onabort = () => no(t.error); });
const openDb = () => new Promise(ok => { setTimeout(() => ok(null), 2000); try { const q = indexedDB.open('emukil', 1); q.onupgradeneeded = () => q.result.createObjectStore('kv'); q.onsuccess = () => ok(q.result); q.onerror = () => ok(null); } catch { ok(null); } });
const oldShelf = () => { try { localStorage.removeItem('comlek.shelf'); } catch {} };
async function loadShelf() {
  db = await openDb(); const ls = load('shelf', null); let s = null; if (db) s = await idb('readonly', o => o.get('shelf')).catch(() => null);
  shelf = ls ?? s ?? []; if (ls && db) saveShelf(); navigator.storage?.persist?.().catch(() => {});
}
function saveShelf() {
  clearTimeout(shelfTimer); shelfTimer = 0;
  return (db ? idb('readwrite', o => o.put(shelf, 'shelf')).then(oldShelf) : Promise.reject()).catch(() => { if (!store('shelf', shelf)) toast('Raf dolu, önce bir vazo sil'); });
}

// --- Siparişler: alttan üste yarıçaplar --------------------------------
const ORDERS = Gunluk.sekiller;
function curve(a, t) { // Catmull-Rom
  const p = t * (a.length - 1), i = Math.min(a.length - 2, p | 0), f = p - i, g = k => a[clamp(k, 0, a.length - 1)];
  const [A, B, C, D] = [g(i - 1), g(i), g(i + 1), g(i + 2)];
  return .5 * (2 * B + (C - A) * f + (2 * A - 5 * B + 4 * C - D) * f * f + (3 * B - A - 3 * C + D) * f ** 3);
}
// gunIs: çarktaki işe bağlı günün siparişi {n gün, k müşteri, r renk, m motif, s şekil puanı}; boşsa sıradaki sipariş geçerlidir
let gunIs = null;
const curOrder = () => { if (!gunIs) return ORDERS[prof.order % ORDERS.length]; const o = Gunluk.oku(gunIs); return { ...o.sekil, who: o.who }; };

// --- Durum -------------------------------------------------------------
let stage = 'shape', R = [], Ht = .95, orderOn = false, tool = 'brush', color = '#1f4fa8', size = .35, finger = .4, glaze = 1, spin = true;
let undo = [], viewing = null, dirty = true, fireT = 0, cursorT = .5, scored = 0, fresh = true, kul = []; // kul: dış yüze basılan motifler
const lumpR = i => .74 - .1 * (i / N) ** 3 - .05 * (1 - i / N) ** 6, lump = () => { Ht = .95; R = Array.from({ length: N + 1 }, (_, i) => lumpR(i)); dirty = true; };
lump();

// --- 3B sahne ----------------------------------------------------------
const cv = $('gl'), rd = new T.WebGLRenderer({ canvas: cv, alpha: true, antialias: true });
rd.shadowMap.enabled = true; rd.shadowMap.type = T.PCFSoftShadowMap; rd.toneMapping = T.ACESFilmicToneMapping; rd.toneMappingExposure = 1.1;
rd.shadowMap.autoUpdate = false; // gölge yalnızca kil ya da ışık değişince yeniden hesaplanır
const sc = new T.Scene(), cam = new T.PerspectiveCamera(28, 1, .1, 60);
const key = new T.DirectionalLight(0xffffff, 2.5); key.position.set(-5, 4.4, 3.6); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.radius = 4; key.shadow.bias = -.0004; key.shadow.normalBias = .035;
Object.assign(key.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 16 });
const rim = new T.DirectionalLight(0xffffff, 1.4); rim.position.set(2.5, 3.2, -4);
// Fırının ışığı; fırın yanmazken gaz lambasının titreyen ışığı olur (ek ışık = ek pil)
const fireL = new T.PointLight(0xff6a1a, 0, 9); fireL.position.set(0, .8, 1.8);
sc.add(key, rim, fireL);
// Yansımalar atölyenin kendi ışık haritasından gelir
const pm = new T.PMREMGenerator(rd), envs = [];
const envMake = i => { const e = Back.env(i); return e && (envs[i] ??= pm.fromEquirectangular(e).texture); };
function envFor(i) { const e = envMake(i); if (e) sc.environment = e; }
const TL = new T.TextureLoader(), jobs = [], texs = [];
function tex(n, srgb, rx = 1, ry = 1) { let t; jobs.push(new Promise(ok => { t = TL.load(`img/${n}.webp`, ok, undefined, ok); })); texs.push(t); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; if (srgb) t.colorSpace = T.SRGBColorSpace; return t; }
const canvasOf = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
const std = (color, roughness, metalness = 0) => new T.MeshStandardMaterial({ color, roughness, metalness });
const pbr = (map, nor, rgh, x) => new T.MeshStandardMaterial({ map, normalMap: nor, roughnessMap: rgh, roughness: 1, ...x });
// masa
const table = new T.Mesh(new T.BoxGeometry(26, .3, 9), pbr(tex('wood', 1, 3.7, 1.28), tex('wood_n', 0, 3.7, 1.28), tex('wood_r', 0, 3.7, 1.28), { color: 0xd8c4b0 })); table.position.set(0, -.85, 2.35); table.receiveShadow = true; sc.add(table);
// temas gölgesi
const ag = canvasOf(128, 128), ax = ag.getContext('2d'), gr = ax.createRadialGradient(64, 64, 0, 64, 64, 64); [[0, .95], [.6, .85], [.74, .45], [.88, .12], [1, 0]].forEach(([o, a]) => gr.addColorStop(o, `rgba(12,7,4,${a})`)); ax.fillStyle = gr; ax.fillRect(0, 0, 128, 128);
const agt = new T.CanvasTexture(ag), blob = (r, y) => { const m = new T.Mesh(new T.PlaneGeometry(2, 2), new T.MeshBasicMaterial({ map: agt, transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = y; m.scale.setScalar(r); return m; };
const baseAO = blob(2.55, -.696); sc.add(baseAO);
const lathe = (pts, mat) => { const m = new T.Mesh(new T.LatheGeometry(pts.map(p => new T.Vector2(...p)), 72), mat); m.castShadow = m.receiveShadow = true; return m; };
const basin = lathe([[1.15, -.7], [1.55, -.68], [1.72, -.5], [1.8, -.16], [1.84, -.13], [1.88, -.15], [1.88, -.19], [1.8, -.55], [1.6, -.72]], pbr(tex('basin', 1, 3, 1), null, null, { roughness: .42, side: 2 }));
const wheel = new T.Group(), head = lathe([[.35, -.6], [.35, -.14], [1.37, -.12], [1.4, -.1], [1.41, -.02], [1.39, 0]], std(0x9a9a96, .38, .9)); wheel.add(head);
const top = new T.Mesh(new T.CircleGeometry(1.39, 96), pbr(tex('wheel', 1), tex('wheel_n'), null, { roughness: 1, metalness: 1, color: 0xa8a6a2 })); top.material.roughnessMap = top.material.metalnessMap = tex('wheel_m'); top.rotation.x = -Math.PI / 2; top.receiveShadow = true;
const potAO = blob(1, .004); wheel.add(top, potAO);
// Dönüş belli olsun diye çarkın yan yüzünde kil akıntıları, üstünde sıçramış kil parçaları var; hepsi çarkla döner
{
  const c = canvasOf(1024, 64), x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 1024, 64); let z = 7; const rnd = () => (z = z * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < 15; i++) { const a = rnd() * 1024, w = 6 + rnd() * 20, k = .3 + rnd() * .5; x.fillStyle = `rgba(${96 + rnd() * 40 | 0},${52 + rnd() * 22 | 0},30,${.75 + rnd() * .25})`; for (const o of [0, -1024]) { x.beginPath(); x.ellipse(a + o, 0, w, 64 * k, 0, 0, 7); x.fill(); x.fillRect(a + o - w * .12, 0, w * .24, 64 * Math.min(1, k * 1.5)); } }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = T.RepeatWrapping; t.anisotropy = 8; head.material.map = t;
  const g = new T.LatheGeometry([[0, 0], [1, 0], [.94, .34], [.62, .66], [0, .8]].map(p => new T.Vector2(...p)), 9), m = std(0x7c4327, .55);
  for (const [a, r, s] of [[.2, 1.2, .062], [.42, 1.27, .034], [1.5, 1.24, .045], [2.35, 1.13, .075], [2.5, 1.27, .03], [3.7, 1.22, .055], [4.5, 1.28, .036], [4.75, 1.17, .066], [5.6, 1.25, .042]]) { const o = new T.Mesh(g, m); o.position.set(Math.sin(a) * r, 0, Math.cos(a) * r); o.scale.set(s * 1.5, s, s); o.rotation.y = a; wheel.add(o); }
}
// masadaki aletler
const props = new T.Group(), jar = lathe([[0, 0], [.34, 0], [.4, .3], [.36, .62], [.4, .68], [.35, .68], [.3, .4]], std(0xf1f5f0, .25)); jar.position.set(2.75, -.7, .1); props.add(jar);
[[0x1f4fa8, -.12, .2], [0xe8452f, .05, -.15], [0xe0a066, .16, .1]].forEach(([c, x, a]) => { const h = new T.Mesh(new T.CylinderGeometry(.03, .025, 1.15), std(c, .5)); h.position.set(2.75 + x, .2, .1); h.rotation.z = -a; h.castShadow = true; props.add(h); const b = new T.Mesh(new T.ConeGeometry(.055, .22, 10), std(0x3a2419, .9)); b.position.set(2.75 + x + Math.sin(a) * .66, .2 + Math.cos(a) * .66, .1); b.rotation.z = -a; props.add(b); });
const bowl = lathe([[0, 0], [.3, 0], [.52, .32], [.48, .32], [.28, .06], [0, .06]], std(0x1f4fa8, .42)); bowl.position.set(-2.75, -.7, .2); jar.receiveShadow = bowl.receiveShadow = false; const b1 = blob(.62, -.695), b2 = blob(.62, -.695); b1.position.x = 2.75; b1.position.z = .1; b2.position.x = -2.75; b2.position.z = .2; props.add(bowl, b1, b2);
sc.add(basin, wheel, props);
const esyalar = Esya.kur({ sc, prof, tekne: basin, kaydet: saveProf, toast: (...a) => toast(...a), ses: n => Sound.play(n), resimle: l => resimle(l), degisti() { rd.shadowMap.needsUpdate = true; }, kapandi: () => pencereKapandi() }); Esya.uygula();

// --- Vazo --------------------------------------------------------------
const pc = canvasOf(TW, TH), px = pc.getContext('2d', { willReadFrequently: true }), ptex = new T.CanvasTexture(pc);
ptex.colorSpace = T.SRGBColorSpace; ptex.wrapS = T.RepeatWrapping; ptex.anisotropy = 8;
// İç yüzün boyası ayrı bir dokudadır: alt kenarı ağız, üst kenarı dibin ortası
const ic = canvasOf(TW, TH), ix = ic.getContext('2d', { willReadFrequently: true }), itex = new T.CanvasTexture(ic);
itex.colorSpace = T.SRGBColorSpace; itex.wrapS = T.RepeatWrapping; itex.anisotropy = 8;
const FACE = [{ cv: pc, x: px, tex: ptex }, { cv: ic, x: ix, tex: itex }]; let inner = false; // inner: içi boyandı mı
const clayImg = {}; for (const n of ['wet', 'fired']) jobs.push(loadImg(`img/${n}.webp`).then(i => clayImg[n] = i).catch(() => {}));
function clayTex(fired) {
  const im = clayImg[fired ? 'fired' : 'wet']; inner = false; kul = [];
  for (const { x, tex } of FACE) { x.globalAlpha = 1; x.fillStyle = fired ? '#d08a5f' : '#8a5a42'; x.fillRect(0, 0, TW, TH); if (im) x.drawImage(im, 0, 0, TW, TH); tex.needsUpdate = true; }
}
const wetN = tex('clay_n'), dryN = tex('dry_n'), wetM = tex('clay_m'), dryM = tex('dry_m');
// roughnessMap: G pürüz, R yüzeydeki koyulaşma; boya da yivlerde koyulaşır
const grain = m => { m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n float kr = texture2D(roughnessMap, vRoughnessMapUv).r; diffuseColor.rgb *= clamp(1.0 + (kr - .86) * 2.6, .45, 1.2);'); }; return m; };
const outM = grain(new T.MeshPhysicalMaterial({ map: ptex, normalMap: wetN, roughnessMap: wetM, clearcoatNormalMap: wetN, emissive: 0xff3c08, emissiveIntensity: 0, iridescenceIOR: 1.9, iridescenceThicknessRange: [330, 330] }));
const inM = grain(new T.MeshStandardMaterial({ map: itex, normalMap: wetN, roughnessMap: wetM, side: 2, emissive: 0xff3c08, emissiveIntensity: 0 }));
function grid(rows) {
  const g = new T.BufferGeometry(), n = (rows + 1) * (SEG + 1), idx = [];
  g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('normal', new T.BufferAttribute(new Float32Array(n * 3), 3));
  const uv = new Float32Array(n * 2);
  for (let i = 0, k = 0; i <= rows; i++) for (let j = 0; j <= SEG; j++) { uv[k++] = j / SEG; uv[k++] = i / rows; }
  for (let i = 0; i < rows; i++) for (let j = 0; j < SEG; j++) { const a = i * (SEG + 1) + j, b = a + SEG + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
  g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setIndex(idx); return g;
}
const IN = 40, WALL = 30, FLOOR = .07, outG = grid(N), inG = grid(IN), pot = new T.Group();
for (const [g, m] of [[outG, outM], [inG, inM]]) { const o = new T.Mesh(g, m); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; pot.add(o); }
wheel.add(pot);
const sin = [], cos = []; for (let j = 0; j <= SEG; j++) { sin.push(Math.sin(j / SEG * TAU)); cos.push(Math.cos(j / SEG * TAU)); }
function fillGrid(g, prof2) {
  const P = g.attributes.position.array, M = g.attributes.normal.array, n = prof2.length; let k = 0;
  for (let i = 0; i < n; i++) {
    const [r, y] = prof2[i], a = prof2[Math.max(0, i - 1)], b = prof2[Math.min(n - 1, i + 1)];
    let nr = b[1] - a[1], ny = a[0] - b[0]; const l = Math.hypot(nr, ny) || 1; nr /= l; ny /= l;
    for (let j = 0; j <= SEG; j++, k += 3) { const q = r * (1 + .007 * Math.sin(j / SEG * TAU + y * 1.4) + .004 * Math.sin(j / SEG * TAU * 2 - y * 2.3)); P[k] = q * sin[j]; P[k + 1] = y; P[k + 2] = q * cos[j]; M[k] = nr * sin[j]; M[k + 1] = ny; M[k + 2] = nr * cos[j]; }
  }
  g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true;
}
const radius = t => { const p = clamp(t, 0, 1) * N, i = Math.min(N - 1, p | 0); return mix(R[i], R[i + 1], p - i); };
let inP = []; const cavity = t => Math.max(.04, radius(t) - .09); // iç boşluğun yarıçapı
function build() {
  fillGrid(outG, R.map((r, i) => [r, i / N * Ht]));
  const e = R[N], th = Math.min(.09, e * .5), p = [[e, Ht], [e - th * .12, Ht + .025], [e - th * .5, Ht + .037], [e - th * .88, Ht + .025], [e - th, Ht]];
  for (let i = 5; i <= WALL; i++) { const t = 1 - (i - 4) / (WALL - 4) * (1 - FLOOR); p.push([cavity(t), t * Ht]); }
  for (let i = WALL + 1; i <= IN; i++) p.push([p[WALL][0] * (IN - i) / (IN - WALL), FLOOR * Ht]); inP = p; fillGrid(inG, p); potAO.scale.setScalar(R[0] * 1.42); dirty = false; rd.shadowMap.needsUpdate = true;
}
// temas halkası ve sipariş çizgisi
const ring = new T.Mesh(new T.TorusGeometry(1, .012, 8, 72), new T.MeshBasicMaterial({ color: 0xfff1c9, transparent: true, opacity: .85 })); ring.rotation.x = Math.PI / 2; ring.visible = false; sc.add(ring);
const ghostG = new T.BufferGeometry(), ghost = new T.LineSegments(ghostG, new T.LineBasicMaterial({ color: 0xffe27a, depthTest: false, transparent: true })); ghost.renderOrder = 9; sc.add(ghost);
function buildGhost() {
  const o = curOrder(), v = [], tube = .012;
  for (const s of [-1, 1]) for (let q = -1; q <= 1; q++) for (let i = 0; i < 60; i += 1) { if (i % 4 === 3) continue; const a = i / 60, b = (i + 1) / 60; v.push(s * curve(o.r, a) + q * tube / 2, a * o.h, 0, s * curve(o.r, b) + q * tube / 2, b * o.h, 0); }
  const e = curve(o.r, 1); v.push(-e, o.h, 0, e, o.h, 0); ghostG.setAttribute('position', new T.Float32BufferAttribute(v, 3));
}
function score() {
  const o = curOrder(), top = Math.max(Ht, o.h); let d = 0, s = 0;
  for (let i = 0; i <= 50; i++) { const y = i / 50 * top, a = y <= Ht ? radius(y / Ht) : 0, b = y <= o.h ? curve(o.r, y / o.h) : 0; d += Math.abs(a - b); s += b; }
  return Math.round(clamp(100 - Math.max(0, d / s - .015) * 170, 0, 100));
}
// kıvılcımlar
const spG = new T.BufferGeometry(), spA = new Float32Array(180), spk = new T.Points(spG, new T.PointsMaterial({ color: 0xffa040, size: .045, transparent: true }));
for (let i = 0; i < 60; i++) { spA[i * 3] = (Math.random() - .5) * 3; spA[i * 3 + 1] = Math.random() * 3; spA[i * 3 + 2] = (Math.random() - .5) * 2; }
spG.setAttribute('position', new T.BufferAttribute(spA, 3)); spk.visible = false; spk.frustumCulled = false; sc.add(spk);

// --- Yerleşim ----------------------------------------------------------
let vw = 1, vh = 1, ph = 0, laid = '';
// Kare hızı düşerse 3B çözünürlük basamak basamak iner (ölçüm: pace)
const RATIOS = [2, 1.6, 1.3, 1]; let q = clamp(load('q', 0) | 0, 0, 3);
const ratio = () => Math.min(devicePixelRatio || 1, RATIOS[q]);
function handAt() { const p = new T.Vector3(radius(.55) * .55, Ht * .55, 0).project(cam); $('hand').style.left = (p.x + 1) / 2 * vw + 'px'; $('hand').style.top = (1 - p.y) / 2 * vh + 'px'; }
function layout(force) {
  // Uzun ekranda araç şeridi tezgâhın üstünde yatay durur, sahnenin önü açık kalır; kısa ekranda sağda dikeydir
  const ray = $('rail'), yatay = innerHeight > 700 && innerWidth < 700; ray.classList.toggle('yatay', yatay); ray.style.bottom = yatay ? $('panel').offsetHeight + 9 + 'px' : '';
  const ev = stage === 'ev', TOP = ev ? $('ev').querySelector('.mark').getBoundingClientRect().bottom : document.querySelector('header').offsetHeight + 4, p = ev ? innerHeight - $('ev').lastElementChild.getBoundingClientRect().top : $('panel').offsetHeight ? $('panel').offsetHeight + (yatay ? ray.offsetHeight + 9 : 0) : ph, now = [innerWidth, innerHeight, p, TOP, devicePixelRatio].join();
  if (force !== true && now === laid) return handAt(); laid = now;
  vw = innerWidth; vh = innerHeight; ph = p; const avail = Math.max(160, vh - p - TOP);
  rd.setPixelRatio(ratio()); rd.setSize(vw, vh, false); cam.aspect = vw / vh;
  const tan = Math.tan(14 * Math.PI / 180), d = Math.max(3.75 * vh / avail, 3.35 * vh / vw) / (2 * tan), cy = TOP + avail / 2;
  view.d = d; view.u = vh / (2 * tan * d); view.cy = cy; cam.setViewOffset(vw, vh, 0, vh / 2 - cy, vw, vh); ray.style.top = yatay ? 'auto' : cy + 'px';
  aim(1, EL0); view.e0 = edge(); applyCam(); Back.draw(vh / (2 * tan * d), vw / 2, cy);
}
// Kamera: z yakınlık, e bakış açısı (radyan). tz/te hedefler; hareket yumuşak gelir
const EL0 = .17, EL1 = 1.15, ZMAX = 2.8, VIEWS = [[1, EL0], [1.75, .3], [1.6, 1.02]];
const view = { z: 1, e: EL0, tz: 1, te: EL0, d: 10, e0: [0, 1], bg: [1, 0, 0] };
const look = (z, e) => { view.tz = clamp(z, 1, ZMAX); view.te = clamp(e, .08, EL1); };
function aim(z, e) {
  const d = view.d / z, y = mix(1.02, Ht * mix(.52, .8, clamp((e - EL0) / .8, 0, 1)), clamp((z - 1) / .6, 0, 1));
  cam.position.set(0, y + d * Math.sin(e), d * Math.cos(e)); cam.lookAt(0, y, 0); cam.updateMatrixWorld();
}
// Masanın arka kenarının ekrandaki yeri ve ölçeği; atölye resmi bu kenara yapışık kalır
function edge() { const a = new T.Vector3(0, -.7, -2.15).project(cam), b = new T.Vector3(1, -.7, -2.15).project(cam); return [(1 - a.y) / 2 * vh, b.x - a.x]; }
function applyCam() {
  aim(view.z, view.e); const [y, k] = edge(), [y0, k0] = view.e0, m = Math.max(1, k / k0, y / y0); view.bg = [m, y, y0];
  const t = m < 1.001 && Math.abs(y - y0) < .5 ? '' : `translate(0,${y - y0}px) scale(${m})`; for (const id of ['bg', 'fx']) { const e = $(id).style; e.transformOrigin = `50% ${y0}px`; e.transform = t; }
  if (!$('hand').hidden) handAt();
}
function moveCam(dt) {
  const f = calm ? 1 : 1 - Math.exp(-dt * 11), a = view.tz - view.z, b = view.te - view.e; if (!a && !b) return;
  if (Math.abs(a) + Math.abs(b) < .001) { view.z = view.tz; view.e = view.te; } else { view.z += a * f; view.e += b * f; } applyCam();
}
const lit = []; sc.traverse(o => { if (o.material?.isMeshStandardMaterial) lit.push(o.material); });
function setAmb(i) {
  prof.amb = i; saveProf(); const A = AMB[i]; Back.set(i); $('amb').innerHTML = icon(['sun', 'rain', 'moon'][i]); label('amb', 'Ortam: ' + A.name);
  const show = () => { if (prof.amb !== i) return; key.color.set(A.key); key.intensity = A.k; rim.color.set(A.fill); rim.intensity = A.f * .9; envFor(i); for (const m of lit) m.envMapIntensity = A.env; rd.shadowMap.needsUpdate = true; layout(true); };
  Sound.mood(i); return Back.load(i).then(show, show);
}

// --- Boyama ------------------------------------------------------------
const COLORS = Gunluk.renkler.map(r => r[0]);
const poly = (c, p) => { c.beginPath(); p.forEach(([x, y]) => c.lineTo(x, y)); c.closePath(); c.fill(); };
// Her motif -0.5..0.5 karesine çizer
const MOTIFS = {
  nokta: { n: 'Nokta', d: c => { c.beginPath(); c.arc(0, 0, .26, 0, 7); c.fill(); } },
  dalga: { n: 'Dalga', w: 1, d: c => { c.lineWidth = .16; for (const y of [-.2, .2]) { c.beginPath(); for (let i = 0; i <= 20; i++) c.lineTo(i / 20 - .5, y + Math.sin(i / 20 * TAU) * .14); c.stroke(); } } },
  zikzak: { n: 'Zikzak', w: 1, d: c => { c.lineWidth = .15; c.beginPath(); c.moveTo(-.5, .3); c.lineTo(0, -.3); c.lineTo(.5, .3); c.stroke(); } },
  yaprak: { n: 'Yaprak', d: c => { for (const s of [-1, 1]) { c.beginPath(); c.moveTo(0, .45); c.quadraticCurveTo(s * .5, .2, s * .38, -.25); c.quadraticCurveTo(0, -.1, 0, .45); c.fill(); } c.beginPath(); c.moveTo(0, .1); c.quadraticCurveTo(.24, -.2, 0, -.48); c.quadraticCurveTo(-.24, -.2, 0, .1); c.fill(); } },
  lale: { n: 'Lale', cost: 25, d: c => { c.beginPath(); c.moveTo(0, .1); c.bezierCurveTo(-.42, .05, -.34, -.3, -.3, -.48); c.quadraticCurveTo(-.17, -.34, -.12, -.2); c.lineTo(0, -.5); c.lineTo(.12, -.2); c.quadraticCurveTo(.17, -.34, .3, -.48); c.bezierCurveTo(.34, -.3, .42, .05, 0, .1); c.fill(); c.lineWidth = .06; c.beginPath(); c.moveTo(0, .05); c.lineTo(0, .5); c.stroke(); for (const s of [-1, 1]) { c.beginPath(); c.moveTo(0, .48); c.quadraticCurveTo(s * .2, .4, s * .36, .12); c.quadraticCurveTo(s * .06, .2, 0, .48); c.fill(); } } },
  yildiz: { n: 'Yıldız', cost: 45, d: c => { poly(c, Array.from({ length: 16 }, (_, i) => { const r = i % 2 ? .31 : .47, a = i * TAU / 16; return [Math.sin(a) * r, Math.cos(a) * r]; })); c.globalCompositeOperation = 'source-over'; c.fillStyle = '#f7f4ea'; c.beginPath(); c.arc(0, 0, .15, 0, 7); c.fill(); } },
  balik: { n: 'Balık', cost: 70, d: c => { c.beginPath(); c.moveTo(.45, 0); c.quadraticCurveTo(.1, -.36, -.22, 0); c.lineTo(-.46, -.22); c.lineTo(-.4, 0); c.lineTo(-.46, .22); c.lineTo(-.22, 0); c.quadraticCurveTo(.1, .36, .45, 0); c.fill(); c.fillStyle = '#f7f4ea'; c.beginPath(); c.arc(.24, -.05, .045, 0, 7); c.fill(); } },
  ...Usta.motifler // kol: hangi haftalık koleksiyonda
};
// Yüzeyde bir birimin dokuda kaç piksel ettiği; böylece çizimler yamulmaz
const inAt = v => { const p = clamp(v, 0, 1) * IN, i = Math.min(IN - 1, p | 0); return [0, 1].map(k => mix(inP[i][k], inP[i + 1][k], p - i)); };
const radAt = (t, f) => f ? Math.max(.06, inAt(t)[0]) : radius(t);
function scaleAt(t, f) { if (f) { const e = .025, a = inAt(t - e), b = inAt(t + e), w = clamp(t + e, 0, 1) - clamp(t - e, 0, 1); return [TW / (TAU * radAt(t, 1)), TH * w / Math.max(.01, Math.hypot(a[0] - b[0], a[1] - b[1]))]; } const e = .02, s = (radius(t + e) - radius(t - e)) / (2 * e * Ht); return [TW / (TAU * Math.max(.1, radius(t))), TH / (Ht * Math.hypot(1, s))]; }
function dab(a, t, f = 0) { const px = FACE[f].x, [sx, sy] = scaleAt(t, f), r = .02 + size * .16, x = ((a / TAU) % 1 + 1) % 1 * TW, y = (1 - t) * TH; px.fillStyle = color; for (const o of [-TW, 0, TW]) { px.beginPath(); px.ellipse(x + o, y, r * sx, r * sy, 0, 0, 7); px.fill(); } }
function stampRing(t, f = 0) {
  const px = FACE[f].x, [, sy] = scaleAt(t, f), y = (1 - t) * TH;
  if (tool === 'band') { px.fillStyle = color; const h = (.03 + size * .4) * sy; px.fillRect(0, y - h / 2, TW, h); return; }
  if (!f && !kul.includes(tool)) kul.push(tool);
  const m = MOTIFS[tool], s = .16 + size * .5, n = Math.max(3, Math.round(TAU * radAt(t, f) / (s * (m.w ? 1 : 1.12)))), cw = TW / n;
  for (let i = 0; i < n; i++) { px.save(); px.translate((i + .5) * cw, y); px.scale((f ? -1 : 1) * cw / (m.w ? 1 : 1.12), (f ? -1 : 1) * s * sy); px.fillStyle = px.strokeStyle = color; m.d(px); px.restore(); }
}
const snap = f => { const c = canvasOf(TW, TH); c.getContext('2d').drawImage(FACE[f].cv, 0, 0); return c; };
function pushUndo(f = 0) { undo.push(stage === 'shape' ? { R: R.slice(), Ht } : { c: snap(f), f, inner, kul: kul.slice() }); if (f) inner = true; if (undo.length > 10) undo.shift(); syncUndo(); }
function doUndo() { const u = undo.pop(); if (!u) return; if (u.c) { const { x, tex } = FACE[u.f]; x.drawImage(u.c, 0, 0); tex.needsUpdate = true; inner = u.inner; kul = u.kul; } else { R = u.R; Ht = u.Ht; dirty = true; } syncUndo(); draftSoon(); }
const syncUndo = () => { const b = $('undo'); if (b) b.disabled = !undo.length; };

// --- Dokunma -----------------------------------------------------------
const ray = new T.Raycaster(), v2 = new T.Vector2();
const setRay = (x, y) => { v2.set(x / vw * 2 - 1, 1 - y / vh * 2); ray.setFromCamera(v2, cam); return ray.ray; };
function plane(x, y) { const { origin: o, direction: d } = setRay(x, y), k = -o.z / d.z; return [o.x + d.x * k, o.y + d.y * k]; }
function hit(x, y) { // ışını adım adım yürüt: kilin içine girdiği ilk nokta dış yüz (f 0) ya da iç yüz (f 1)
  const { origin: o, direction: d } = setRay(x, y), at = k => { const X = o.x + d.x * k, Y = o.y + d.y * k, Z = o.z + d.z * k, r = Math.hypot(X, Z), t = Y / Ht; return t >= 0 && t <= 1 && r < radius(t) && (t < FLOOR || r > cavity(t)) ? [X, Z, r, t] : null; };
  const c = o.length(); for (let k = c - 3; k < c + 3; k += .02) if (at(k)) {
    let a = k - .02, b = k; for (let i = 0; i < 7; i++) { const m = (a + b) / 2; at(m) ? b = m : a = m; }
    const [X, Z, r, t] = at(b), h = { a: Math.atan2(X, Z) - wheel.rotation.y, t, f: 0 }; if (r > radius(t) - .02) return h;
    h.f = 1; h.t = (t > .985 ? 4 * clamp((R[N] - r) / (R[N] - cavity(1)), 0, 1) : r < cavity(FLOOR) - .02 && t < FLOOR + .02 ? WALL + (1 - r / cavity(FLOOR)) * (IN - WALL) : 4 + (1 - t) / (1 - FLOOR) * (WALL - 4)) / IN; return h;
  }
  return null;
}
let g = null;
const SPIN = 2.4, pts = new Map(); let pinch = null;
// Kil parmağı ağırdan izler: hareketin yarısı kadar ve saniyede sınırlı hızla
const FEEL = .45, WMAX = .32, HMAXV = .4;
function knead(dt) {
  const w = clamp(g.qw || 0, -WMAX * dt, WMAX * dt), h = clamp(g.qh || 0, -HMAXV * dt, HMAXV * dt);
  if (w) { g.qw -= w; widen(cursorT, w); } if (h) { g.qh -= h; stretch(1 + h / Ht); }
}
function widen(t, dr) {
  const s = .05 + finger * .22; for (let i = 0; i <= N; i++) R[i] = clamp(R[i] + dr * Math.exp(-(((i / N - t) / s) ** 2)), i < 6 ? .24 : RMIN, RMAX);
  const lim = .055 * Ht; for (let i = 1; i <= N; i++) R[i] = clamp(R[i], R[i - 1] - lim, R[i - 1] + lim); dirty = true;
}
function stretch(f) { const h = clamp(Ht * f, HMIN, HMAX), k = (h / Ht) ** -.4; Ht = h; R = R.map((r, i) => clamp(r * k, i < 6 ? .24 : RMIN, RMAX)); dirty = true; }
cv.addEventListener('pointerdown', e => {
  pts.set(e.pointerId, [e.clientX, e.clientY]); cv.setPointerCapture(e.pointerId);
  if (pts.size === 2) { // ikinci parmak: yeni başlayan iş geri alınır, kamera devreye girer
    if (g && !g.cam && stage !== 'view') { if (performance.now() - g.t0 < 350 || Math.hypot(g.x - g.x0, g.y - g.y0) < 12) doUndo(); draftSoon(); }
    g = null; pinch = two(); hint(); return;
  }
  if (g || pts.size > 1) return;
  const p = plane(e.clientX, e.clientY), orbit = () => { g = { x: e.clientX, y: e.clientY, cam: true }; };
  if (stage === 'shape') {
    const near = p[1] > -.15 && p[1] < Ht + .25 && Math.abs(p[0]) < radius(p[1] / Ht) + .3;
    if (!near) orbit(); else pushUndo(), g = { x: e.clientX, y: e.clientY, p, side: Math.sign(p[0]) || 1, mode: null };
  } else if (stage === 'paint') { const h = hit(e.clientX, e.clientY); if (!h) orbit(); else pushUndo(h.f), g = { x: e.clientX, y: e.clientY, last: null, f: h.f, base: undo.at(-1).c }; }
  else if (stage === 'view') orbit();
  if (g) { g.id = e.pointerId; g.t0 = performance.now(); g.x0 = g.x; g.y0 = g.y; cv.style.cursor = 'grabbing'; }
});
cv.addEventListener('pointermove', e => {
  if (pts.has(e.pointerId)) pts.set(e.pointerId, [e.clientX, e.clientY]);
  if (pinch && pts.size === 2) { const n = two(); look(view.tz * n[2] / pinch[2], view.te + (n[1] - pinch[1]) * .006); wheel.rotation.y += (n[0] - pinch[0]) * .008; pinch = n; return; }
  if (!g || e.pointerId !== g.id) return;
  if (g.cam) { wheel.rotation.y += (e.clientX - g.x) * .008; look(view.tz, view.te + (e.clientY - g.y) * .005); }
  else if (stage === 'shape') {
    const p = plane(e.clientX, e.clientY);
    if (!g.mode) { const dx = Math.abs(e.clientX - g.x), dy = Math.abs(e.clientY - g.y); if (Math.hypot(dx, dy) < 6) return; g.mode = dy > dx * 1.3 ? 'h' : 'w'; fresh = false; }
    const dx = p[0] - g.p[0], dy = p[1] - g.p[1]; cursorT = clamp(p[1] / Ht, 0, 1);
    if (g.mode === 'h') g.qh = clamp((g.qh || 0) + dy * FEEL, -.12, .12); else g.qw = clamp((g.qw || 0) + dx * g.side * FEEL, -.1, .1);
    g.p = p;
  }
  g.x = e.clientX; g.y = e.clientY;
});
const two = () => { const [a, b] = [...pts.values()]; return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.max(20, Math.hypot(a[0] - b[0], a[1] - b[1]))]; };
cv.addEventListener('wheel', e => { e.preventDefault(); look(view.tz * Math.exp(-e.deltaY * (e.ctrlKey ? .01 : .0015)), view.te); }, { passive: false });
const end = e => { pts.delete(e.pointerId); if (pts.size < 2) pinch = null; if (!g || e.pointerId !== g.id) return; if (stage === 'paint') paintNow(); g = null; cv.style.cursor = ''; hint(); draftSoon(); };
cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
cv.addEventListener('keydown', e => {
  if (e.key === '+' || e.key === '-') return look(view.tz * (e.key === '+' ? 1.15 : .87), view.te);
  if (stage !== 'shape' && stage !== 'paint') return; const d = { ArrowUp: 1, ArrowDown: -1 }[e.key], w = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
  if (!d && !w && e.key !== 'Enter') return; e.preventDefault(); keyT = 90;
  if (d && !(e.shiftKey && stage === 'shape')) cursorT = clamp(cursorT + d * .03, 0, 1);
  else if (stage === 'shape' && e.key !== 'Enter') { if (!e.repeat) pushUndo(); d ? stretch(1 + d * .015) : widen(cursorT, w * .015); draftSoon(); }
  else if (stage === 'paint' && e.key === 'Enter') { pushUndo(); if (tool === 'brush') { for (let i = 0; i < 200; i++) dab(i / 200 * TAU, cursorT); } else stampRing(cursorT); ptex.needsUpdate = true; draftSoon(); }
});
let keyT = 0;
function paintNow() {
  if (!g || !g.base) return; let h = hit(g.x, g.y); const { x, tex } = FACE[g.f]; if (h && h.f !== g.f) h = null; // çizgi başladığı yüzde kalır
  if (tool === 'brush') {
    if (!h) { g.last = null; return; }
    if (g.last) { let da = h.a - g.last.a; da -= Math.round(da / TAU) * TAU; const dt = h.t - g.last.t, n = clamp(Math.ceil(Math.hypot(da * radAt(h.t, h.f), dt * (h.f ? Ht + 1 : Ht)) / .012), 1, 160); for (let i = 1; i <= n; i++) dab(g.last.a + da * i / n, g.last.t + dt * i / n, h.f); } else dab(h.a, h.t, h.f);
    g.last = h;
  } else if (h) { if (g.t === h.t) return; g.t = h.t; x.drawImage(g.base, 0, 0); stampRing(h.t, h.f); }
  tex.needsUpdate = true;
}

// --- Arayüz ------------------------------------------------------------
let tt; const toast = (s, pay) => { $('toast').textContent = s; $('toast').className = pay ? 'on pay' : 'on'; clearTimeout(tt); tt = setTimeout(() => $('toast').classList.remove('on'), 1900); };
function label(id, s) { $(id).title = s; $(id).setAttribute('aria-label', s); }
const btn = (id, ic, name, x = '') => `<button id="${id}" aria-label="${name}" title="${name}" ${x}>${ic}</button>`;
const press = on => `aria-pressed="${!!on}"`, dot = v => icon('', `<circle cx="12" cy="12" r="${3 + v * 8}" fill="currentColor" stroke="none"/>`);
const SIZES = [.1, .35, .75], FINGERS = [.12, .4, .9], GLAZE = ['Mat', 'Saten', 'Parlak', 'Sedef'], next = (a, v) => a[(a.indexOf(v) + 1) % a.length];
// Açık renkler krem karoda kaybolur, karo koyulaşır
const acik = h => { const [r, g, b] = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); return r * .3 + g * .59 + b * .11 > 168; };
function hint() { $('hand').hidden = !(stage === 'shape' && fresh); }
function coins() { $('coins').textContent = prof.coins; $('coins').setAttribute('aria-label', prof.coins + ' altın'); }
function panel() {
  const sh = stage === 'shape', pa = stage === 'paint';
  const ev = stage === 'ev'; $('ev').hidden = !ev; document.querySelector('header').hidden = ev; $('evBtn').hidden = ev || stage === 'fire'; if (ev) evCiz();
  $('order').hidden = !(sh && orderOn || pa && gunIs); $('order').classList.toggle('boya', pa); if (pa) gunCip(); ghost.visible = sh && orderOn; $('heat').hidden = stage !== 'fire'; $('panel').hidden = $('rail').hidden = ev || stage === 'fire';
  const ray = (id, ic, ad, name) => btn(id, ic + `<small>${ad}</small>`, name), camB = ray('cam', icon('eye'), 'Bakış', 'Bakış: önden, yakından, içeriden');
  // Tezgâh: yanlarda adı altında yazan küçük düğmeler, ortada asıl adım
  const yan = (id, ic, ad, name, x = '') => btn(id, icon(ic) + `<small>${ad}</small>`, name, x), ana = (id, ic, ad, name) => btn(id, icon(ic) + `<b>${ad}</b>`, name, 'class="go"');
  const geriB = yan('undo', 'undo', 'Geri al', 'Geri al');
  if (sh) {
    $('rail').innerHTML = camB + ray('smooth', icon('smooth'), 'Düzelt', 'Yüzeyi düzelt') + ray('finger', dot(finger), 'Parmak', 'Parmak genişliği');
    $('panel').innerHTML = `<div class="act">${yan('ord', 'order', 'Sipariş', 'Sipariş', press(orderOn))}${geriB}${ana('fire', 'fire', 'Fırına ver', 'Fırına ver')}${yan('reset', 'reset', 'Baştan', 'Baştan başla')}</div>`;
  }
  if (pa) {
    $('rail').innerHTML = camB + ray('size', dot(size), 'Boyut', 'Boyut') + ray('fill', icon('fill'), 'Hepsi', 'Hepsini boya') + ray('glaze', icon('g' + glaze), GLAZE[glaze], 'Sır: ' + GLAZE[glaze]) + ray('spin', icon(spin ? 'pause' : 'spin'), spin ? 'Durdur' : 'Döndür', spin ? 'Çarkı durdur' : 'Çarkı döndür');
    $('panel').innerHTML = `<div class="strip renk">${[...COLORS, ...Usta.renkler()].map((c, i) => btn('c' + i, '', Gunluk.renkler[i]?.[1] || 'Renk ' + (i + 1), `class="sw" data-c="${c}" style="--c:${c}" ${press(c === color)}`)).join('')}</div>
      <div class="strip karo${acik(color) ? ' koyu' : ''}" style="--c:${color}">${btn('t-brush', icon('brush'), 'Fırça', 'data-t="brush" ' + press(tool === 'brush'))}${btn('t-band', icon('band'), 'Bant', 'data-t="band" ' + press(tool === 'band'))}${Object.entries(MOTIFS).filter(gorunur).map(([k, m]) => btn('t-' + k, '<canvas width="112" height="112"></canvas>' + (!locked(k) ? '' : m.cost ? `<em>${m.cost}</em>` : `<em>${icon('usta')}</em>`), m.n + (!locked(k) ? '' : m.cost ? `, ${m.cost} altın` : ', Usta Kart'), `class="mo" data-t="${k}" ${press(tool === k)}`)).join('')}</div>
      <div class="act">${geriB}${ana('save', 'check', 'Rafa kaldır', 'Rafa kaldır')}${yan('reset', 'reset', 'Yeni kil', 'Yeni kil')}</div>`;
  }
  if (stage === 'view') { $('rail').innerHTML = camB; $('panel').innerHTML = `<input id="nm" type="text" maxlength="24" aria-label="Vazonun adı"><div class="act">${yan('del', 'trash', 'Sil', 'Sil')}${yan('again', 'brush', 'Boya', 'Yeniden boya')}${ana('new', 'plus', 'Yeni vazo', 'Yeni vazo')}${yan('photo', 'paylas', 'Paylaş', 'Paylaş', 'hidden')}</div>`; $('nm').value = viewing.name; $('photo').hidden = !saver; }
  // Karolar çini gibi: motif seçili renkle çizilir
  $('panel').querySelectorAll('.mo').forEach(b => { const c = b.querySelector('canvas').getContext('2d'); c.translate(56, 56); c.scale(92, 92); c.fillStyle = c.strokeStyle = color; if (locked(b.dataset.t)) c.globalAlpha = .4; MOTIFS[b.dataset.t].d(c); });
  syncUndo(); hint(); layout();
}
function drawOrder() { // istenen siluet ve çevresinde puan halkası
  const o = curOrder(), k = 15, pt = []; for (const s of [-1, 1]) for (let i = 0; i <= 20; i++) { const t = s < 0 ? i / 20 : 1 - i / 20; pt.push(`${(42 + s * curve(o.r, t) * k).toFixed(1)},${(42 + (o.h / 2 - t * o.h) * k).toFixed(1)}`); }
  const c = 2 * Math.PI * 38, ok = scored >= 60; $('order').innerHTML = `<svg viewBox="0 0 84 84"><polygon points="${pt.join(' ')}" fill="${ok ? '#f0bb45' : '#e9a07c'}"/><g fill="none" stroke-width="5" transform="rotate(-90 42 42)"><circle cx="42" cy="42" r="38" stroke="#ffffff24"/><circle cx="42" cy="42" r="38" stroke="${ok ? '#f0bb45' : '#fff'}" stroke-linecap="round" stroke-dasharray="${c * scored / 100} ${c}" ${scored ? '' : 'opacity="0"'}/></g></svg>`;
  $('order').setAttribute('aria-label', `${o.who}: ${o.what}. Benzerlik ${scored}, en az 60 gerekli`);
}
const locked = k => { const m = MOTIFS[k]; return m && (m.kol !== undefined ? !Usta.acik(m.kol) : m.cost && !prof.open.includes(k) && !Usta.uye()); };
// Üye açılan koleksiyonları görür; üye olmayan yalnız ilk koleksiyonu kilitli görür
const gorunur = ([, m]) => m.kol === undefined || (Usta.var && (Usta.uye() ? Usta.acik(m.kol) : m.kol === 0));
function repanel() { const f = document.activeElement?.id, s = [...$('panel').querySelectorAll('.strip')].map(r => r.scrollLeft); panel(); $('panel').querySelectorAll('.strip').forEach((r, i) => r.scrollLeft = s[i] || 0); if (f) $(f)?.focus({ preventScroll: true }); }
function go(s) { stage = s; undo = []; g = null; material(); panel(); draftSoon(); if (!gecis) rehber(); }
function material() {
  const fired = stage !== 'shape' && !(stage === 'fire' && fireT < .5);
  const n = fired ? dryN : wetN, k = fired ? [.75, .5, .4, .35][glaze] : .85;
  outM.normalMap = outM.clearcoatNormalMap = inM.normalMap = n; outM.roughnessMap = inM.roughnessMap = fired ? dryM : wetM; outM.normalScale.setScalar(k); outM.clearcoatNormalScale.setScalar(fired ? .16 : .8); inM.normalScale.setScalar(.8);
  outM.roughness = fired ? [1.2, .8, .6, .5][glaze] : .72; outM.clearcoat = fired ? [.001, .35, 1, .8][glaze] : .5; outM.clearcoatRoughness = fired ? [.5, .4, .07, .12][glaze] : .3; outM.iridescence = fired && glaze === 3 ? 1 : 0; outM.metalness = outM.iridescence * .45; outM.needsUpdate = true;
  inM.roughness = fired ? [1.15, .75, .42, .36][glaze] : .75;
}
// editing: raftan alınıp yeniden boyanan vazo; held: raftan vazo bakılırken bekleyen yarım iş
let editing = null, held = false;
function resume() { const d = held && (taslak || load('draft', null)); held = false; taslak = null; if (!d) return newClay(); gunAl(d); viewing = null; editing = shelf.find(s => s.id === d.edit) || null; clayTex(d.stage === 'paint'); unpack(d, () => go(d.stage)); }
// --- Ana sayfa ---------------------------------------------------------
// Açılıştan sonra gelir: çarkta raftaki son vazo (raf boşsa örnek vazo) döner. taslak: devam edilecek yarım iş
let taslak = null, gecis = false, sirim = 1;
const bos = d => !d || (!d.gun && d.stage === 'shape' && d.Ht === .95 && d.R.every((r, i) => Math.abs(r - lumpR(i)) < .002)); // el değmemiş kil yarım iş sayılmaz
const silTaslak = () => { clearTimeout(draftTimer); try { localStorage.removeItem('comlek.draft'); } catch {} };
function ornek() {
  const eski = [tool, color, size]; Ht = 2.15; R = Array.from({ length: N + 1 }, (_, i) => curve([.46, .7, .96, 1, .78, .48, .38, .52], i / N)); glaze = 2; clayTex(true);
  px.fillStyle = '#f7f4ea'; px.fillRect(0, 0, TW, TH);
  for (const [t, c, y, s] of [['band', '#1f4fa8', .05, .1], ['zikzak', '#17a3a8', .14, .08], ['band', '#e8452f', .22, 0], ['lale', '#1f4fa8', .4, .5], ['band', '#e8452f', .58, 0], ['nokta', '#17a3a8', .65, .02], ['band', '#1f4fa8', .72, .02], ['yaprak', '#1f4fa8', .84, .06], ['band', '#e8452f', .97, .04]]) { tool = t; color = c; size = s; stampRing(y); }
  ptex.needsUpdate = true; dirty = true; [tool, color, size] = eski;
}
function evGoster() {
  if (bos(taslak)) { taslak = null; silTaslak(); } clearTimeout(draftTimer); sirim = glaze; gunBirak(); g = pinch = null; pts.clear(); held = false; viewing = editing = null; look(1, EL0); view.z = 1; view.e = EL0;
  return new Promise(ok => { const son = () => { go('ev'); ok(); }; shelf[0] ? unpack(shelf[0], son) : (ornek(), son()); });
}
function evAc() {
  if (stage === 'fire' || stage === 'ev') return;
  if (stage === 'view') { taslak = held ? taslak || load('draft', null) : null; if (!taslak) silTaslak(); } else store('draft', taslak = isle());
  return evGoster();
}
function basla() {
  const d = taslak; taslak = null; if (!d) { glaze = sirim; newClay(); return; }
  gunAl(d); fresh = false; viewing = null; editing = shelf.find(s => s.id === d.edit) || null; clayTex(d.stage === 'paint'); return new Promise(ok => unpack(d, () => { go(d.stage === 'paint' ? 'paint' : 'shape'); ok(); }));
}
// Sahne perde kapalıyken değişir; kamera sıçraması görünmez
async function perde(f) {
  if (gecis) return; gecis = true; $('perde').className = 'on'; await new Promise(r => setTimeout(r, calm ? 0 : 190));
  try { await f(); } finally { requestAnimationFrame(() => requestAnimationFrame(() => { $('perde').className = ''; gecis = false; rehber(); })); }
}
// Rehber sahne yerleştikten sonra açılır
const rehber = () => { const s = stage; if (s !== 'ev' && s !== 'fire') setTimeout(() => { if (stage === s && !gecis && !g && !pencere()) Rehber.basla(s); }, 350); };
Rehber.kur(() => { // kilin ekrandaki yeri
  const at = (x, y) => { const p = new T.Vector3(x, y, 0).project(cam); return [(p.x + 1) / 2 * vw, (1 - p.y) / 2 * vh]; }, r = Math.max(...R) + .14, [x0, y0] = at(-r, Ht + .2), [x1, y1] = at(r, -.12); return [x0, y0, x1, y1];
});
$('evYardim').innerHTML = icon('soru'); $('evYardim').onclick = () => { Rehber.sifirla(); $('oyna').click(); };
function evCiz() {
  gunEv(); $('evAtolye').innerHTML = `<span class="pay">${prof.coins}</span>${icon('dukkan')}`; $('evAtolye').setAttribute('aria-label', `Atölye eşyaları, ${prof.coins} altının var`);
  $('oyna').innerHTML = icon('play') + (taslak ? 'Devam et' : 'Oyna'); $('evNot').textContent = taslak ? taslak.stage === 'paint' ? 'Vazon boyanmayı bekliyor' : 'Kilin çarkta bekliyor' : ''; $('evNot').hidden = !taslak;
  const b = (id, ic, ad, s = '') => { $(id).innerHTML = icon(ic) + `<span>${ad}</span>` + (s ? `<em>${s}</em>` : ''); };
  b('evRaf', 'shelf', 'Raf', shelf.length); b('evUsta', 'usta', 'Usta Kart'); $('evUsta').hidden = !Usta.var; b('evAmb', ['sun', 'rain', 'moon'][prof.amb], AMB[prof.amb].name); $('evAmb').setAttribute('aria-label', 'Ortam: ' + AMB[prof.amb].name);
  b('evSes', prof.snd ? 'on' : 'off', prof.snd ? 'Ses açık' : 'Ses kapalı');
}
$('evBtn').innerHTML = icon('ev'); $('evBtn').onclick = () => { Sound.play('dokun'); perde(evAc); }; $('oyna').onclick = () => { Sound.play('dokun'); perde(basla); };
$('evRaf').onclick = () => $('shelfBtn').click(); $('evUsta').onclick = () => $('ustaBtn').click();
$('evAmb').onclick = () => { $('amb').click(); evCiz(); }; $('evSes').onclick = () => { $('snd').click(); evCiz(); };
function newClay() { gunBirak(); viewing = editing = null; held = false; look(1, EL0); lump(); clayTex(false); fresh = !prof.count; go('shape'); }
$('panel').addEventListener('input', e => { if (e.target.id === 'nm') { viewing.name = e.target.value.trim() || 'Vazo'; clearTimeout(shelfTimer); shelfTimer = setTimeout(saveShelf, 600); } });
for (const box of [$('panel'), $('rail')]) box.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset; if (b.id !== 'save' && b.id !== 'fire') Sound.play('dokun');
  if (d.t) { if (locked(d.t)) { if (MOTIFS[d.t].kol !== undefined) return Usta.ac(); const c = MOTIFS[d.t].cost; if (prof.coins < c) return toast(`${c} gerekli`, 1); prof.coins -= c; prof.open.push(d.t); saveProf(); coins(); Sound.play('para'); } tool = d.t; return repanel(); }
  if (d.c) { color = d.c; return repanel(); }
  ({
    cam() { const i = VIEWS.findIndex(v => Math.abs(v[0] - view.tz) + Math.abs(v[1] - view.te) < .05); look(...VIEWS[(i + 1) % VIEWS.length]); },
    ord() { if (orderOn) { gunBirak(); orderOn = false; draftSoon(); return repanel(); } if (Gunluk.is().ok) return sirali(); const o = curOrder(); Gunluk.ac(`${o.who}, ${o.what.toLocaleLowerCase('tr')}`); },
    finger() { finger = next(FINGERS, finger); repanel(); }, size() { size = next(SIZES, size); repanel(); }, glaze() { glaze = (glaze + 1) % (Usta.uye() ? 4 : 3); material(); draftSoon(); repanel(); },
    undo: doUndo, smooth() { pushUndo(); for (let k = 0; k < 10; k++) R = R.map((r, i) => i && i < N ? (R[i - 1] + r * 2 + R[i + 1]) / 4 : r); dirty = true; draftSoon(); },
    reset() { if (stage === 'paint') return sure(b, newClay); pushUndo(); lump(); draftSoon(); },
    fire: startFire, spin() { spin = !spin; repanel(); },
    fill() { const f = view.te > .6 ? 1 : 0, { x, tex } = FACE[f]; pushUndo(f); x.fillStyle = color; x.fillRect(0, 0, TW, TH); tex.needsUpdate = true; if (!f) kul = []; Sound.play('dokun', .8); hint(); draftSoon(); },
    save: savePot, 'new': resume, photo, again() { editing = viewing; viewing = taslak = null; held = false; go('paint'); },
    del() { sure(b, () => { shelf = shelf.filter(s => s !== viewing); saveShelf(); resume(); openShelf(); }); }
  })[b.id]?.();
});
function sure(b, f) { if (b.dataset.sure) return f(); const o = b.innerHTML, l = b.title; b.dataset.sure = 1; b.innerHTML = icon('check') + '<small>Emin misin</small>'; label(b.id, 'Onayla: ' + l); setTimeout(() => { if (b.isConnected) { b.innerHTML = o; label(b.id, l); delete b.dataset.sure; } }, 2500); }

function startFire() {
  let msg = '';
  if (orderOn) {
    const s = score(), o = curOrder();
    if (s < 60) { const el = $('order'); el.classList.remove('no'); void el.offsetWidth; el.classList.add('no'); return toast(`Benzerlik %${s}, en az %60`); }
    orderOn = false; if (gunIs) gunIs.s = s; else { const c = s >= 90 ? 30 : s >= 78 ? 20 : 10; prof.coins += c; prof.order++; saveProf(); msg = `+${c}`; }
  }
  fireT = 0; look(1, EL0); go('fire'); Sound.play('firin'); setTimeout(() => Sound.play('kibrit'), 450); if (msg) { coins(); toast(msg, 1); Sound.play('para'); }
}
// Uygulama arkaya atılınca bekleyen kayıtlar hemen yazılır
document.addEventListener('visibilitychange', () => { if (!document.hidden) return; if (shelfTimer) saveShelf(); if (!held && (stage === 'paint' || (stage === 'shape' && !fresh))) saveDraft(); });
let draftTimer; // yarım kalan iş sayfa yenilenince de dursun
function draftSoon() { gunCip(); clearTimeout(draftTimer); draftTimer = setTimeout(() => { if (stage === 'ev') return; if (g || stage === 'fire') return draftSoon(); if (stage === 'view') { if (held) return; try { localStorage.removeItem('comlek.draft'); } catch {} return; } saveDraft();   }, 1500); }
const isle = () => ({ stage, edit: editing?.id, gun: gunIs, ...pack() }), saveDraft = () => store('draft', isle());
const pack = () => ({ R: R.map(r => +r.toFixed(3)), Ht: +Ht.toFixed(3), glaze, kul: stage === 'shape' ? [] : kul, paint: stage === 'shape' ? null : pc.toDataURL('image/jpeg', .85), ins: stage === 'shape' || !inner ? null : ic.toDataURL('image/jpeg', .8) });
function unpack(o, then) { R = o.R; Ht = o.Ht; glaze = o.glaze; dirty = true; if (!o.paint) return then(); clayTex(true); inner = !!o.ins; kul = o.kul || [];
  Promise.all([o.paint, o.ins].map((u, i) => u && new Promise(ok => { const im = new Image(), { x, tex } = FACE[i]; im.onload = () => { x.globalAlpha = 1; x.drawImage(im, 0, 0, TW, TH); tex.needsUpdate = true; ok(); }; im.onerror = ok; im.src = u; }))).then(then);
}
function thumb() {
  const w = 300, h = 360, c2 = new T.PerspectiveCamera(20, w / h, .1, 50), hide = [table, baseAO, basin, props, ghost, ring, ...esyalar, ...wheel.children.filter(c => c !== pot)], was = hide.map(o => o.visible);
  hide.forEach(o => o.visible = false); fireL.intensity = 0; if (dirty) build(); c2.position.set(0, 1.35 + 1.2, 9.2); c2.lookAt(0, 1.4, 0); rd.setPixelRatio(1); rd.setSize(w, h, false); rd.render(sc, c2);
  const c = canvasOf(w, h); c.getContext('2d').drawImage(cv, 0, 0); hide.forEach((o, i) => o.visible = was[i]); layout(true);
  const u = c.toDataURL('image/webp', .85); if (u.startsWith('data:image/webp')) return u;
  const s = canvasOf(220, 264); s.getContext('2d').drawImage(c, 0, 0, 220, 264); return s.toDataURL(); // Safari webp yazamaz
}
function savePot() {
  if (editing) { const o = { ...editing, ...pack(), thumb: thumb() }; shelf = shelf.map(s => s === editing ? o : s); saveShelf(); viewing = o; editing = null; go('view'); return Sound.play('raf'); }
  const is = gunIs, eksik = is && gunEksik(); if (eksik && !is.gec) { is.gec = 1; return toast(`${eksik} eksik. Siparişsiz kaldırmak için yine bas`); }
  const olur = is && !eksik, o = { id: Date.now(), name: olur ? curOrder().what : `Vazo ${prof.count + 1}`, ...pack(), thumb: thumb() }; gunIs = null;
  shelf.unshift(o); saveShelf(); prof.count++; if (!olur) prof.coins += 5; saveProf(); viewing = o; go('view'); Sound.play('raf');
  if (olur) { $('toast').classList.remove('on'); Gunluk.teslim(is, is.s, o.thumb); Sound.play('para'); } else toast('+5', 1); coins();
}
function openShelf() {
  $('items').innerHTML = shelf.length ? shelf.map((s, i) => `<button data-i="${i}"><img alt=""><span></span></button>`).join('') : `<p role="img" aria-label="Raf boş">${icon('shelf')}</p>`;
  $('items').querySelectorAll('button').forEach((b, i) => { b.querySelector('img').src = shelf[i].thumb; b.querySelector('span').textContent = shelf[i].name; });
  $('shelf').hidden = false; $('closeShelf').focus();
}
const closeShelf = () => { $('shelf').hidden = true; $(stage === 'ev' ? 'evRaf' : 'shelfBtn').focus(); };
$('shelfBtn').onclick = () => { Sound.play('dokun'); if (stage !== 'fire') openShelf(); }; $('closeShelf').onclick = closeShelf;
addEventListener('keydown', e => { if (e.key === 'Escape' && !$('shelf').hidden) closeShelf(); if ((e.ctrlKey || e.metaKey) && e.key === 'z' && e.target.id !== 'nm') { e.preventDefault(); if (stage === 'shape' || stage === 'paint') doUndo(); } });
$('items').onclick = e => { const b = e.target.closest('button'); if (!b) return; const o = shelf[b.dataset.i]; if (stage === 'ev') held = !!taslak; else if ((stage === 'shape' && !fresh) || stage === 'paint') { taslak = null; held = saveDraft(); } clearTimeout(draftTimer); gunBirak(); editing = null; unpack(o, () => { viewing = o; closeShelf(); go('view'); }); };
$('amb').onclick = () => setAmb((prof.amb + 1) % AMB.length);
const sndUI = () => { $('snd').innerHTML = icon(prof.snd ? 'on' : 'off'); label('snd', prof.snd ? 'Sesi kapat' : 'Sesi aç'); };
let playing = false; const setSnd = on => { if (on !== playing) playing = Sound.toggle(); };
$('snd').onclick = () => { prof.snd = !prof.snd; saveProf(); setSnd(prof.snd); sndUI(); };
// Tarayıcı sesi ancak ilk dokunuştan sonra açtırır
addEventListener('pointerup', e => { if (prof.snd && !e.target.closest?.('#snd,#evSes')) setSnd(true); }, { once: true });

// Fotoğraf: Claude içinde downloads yeteneği, normal sitede <a download>
let saver = null;
if (window.Yerel) saver = Yerel.paylas; // iOS uygulaması (araclar/yerel.js)
else if (window.claude?.use) claude.use('downloads').then(d => { if (d) { saver = (data, filename) => d.save({ filename, data }); if ($('photo')) $('photo').hidden = false; } }).catch(() => {});
else saver = (b, n) => { // paylaşım menüsü yok, dosya iner
  const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = n; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); };
// Çarktaki vazo, atölyesiyle birlikte w x h piksel; ekrandaki bakış açısı korunur
function sahne(w, h) {
  const cw = 3.2 * view.u, k = w / cw, X0 = vw / 2 - cw / 2, Y0 = view.cy - .16 * view.u - h / k / 2, c = canvasOf(w, h), x = c.getContext('2d'); x.imageSmoothingQuality = 'high';
  rd.setPixelRatio(Math.min(k, 3, 4096 / Math.max(vw, vh))); rd.setSize(vw, vh, false); if (dirty) build(); rd.render(sc, cam);
  for (const s of [Back.canvas, cv]) { const [m, y, y0] = s === cv ? [1, 0, 0] : view.bg; x.drawImage(s, (vw / 2 * (1 - m) - X0) * k, (y - y0 * m - Y0) * k, vw * m * k, vh * m * k); } // atölye resmi kamerayla kaydırılmış olabilir
  layout(true); const v = x.createRadialGradient(w / 2, h * .46, w * .42, w / 2, h * .46, w * .86); v.addColorStop(0, '#041a2000'); v.addColorStop(1, '#041a2090'); x.fillStyle = v; x.fillRect(0, 0, w, h); return c;
}
const photo = () => Paylas.ac({ ad: viewing.name, R, Ht, bosluk: cavity, dis: pc, ic: inner ? ic : null, motif: kul.map(k => MOTIFS[k]?.n).filter(Boolean), sir: GLAZE[glaze], cm: viewing.cm || Math.round(Ht * 10) }, !!window.Yerel);
Paylas.kur({ tuval: canvasOf, sahne, renkler: () => [...Gunluk.renkler, ...Usta.renkler().map(h => [h])], ver: (...a) => saver(...a), toast, boyYaz(n) { if (!viewing) return; viewing.cm = n; clearTimeout(shelfTimer); shelfTimer = setTimeout(saveShelf, 600); }, kapandi: () => pencereKapandi() });

// --- Günün siparişi ve atölye eşyaları ---------------------------------
const TAM = ['shelf', 'usta', 'dukkan', 'paylas'], pencere = () => [...TAM, 'gun'].some(i => !$(i).hidden); // TAM: sahneyi bütünüyle örten sayfalar
function pencereKapandi() { coins(); if (stage === 'ev') evCiz(); else rehber(); }
function gunBirak() { if (gunIs) { gunIs = null; orderOn = false; } }
function gunKur(i) { gunIs = i; orderOn = true; buildGhost(); scored = -1; repanel(); draftSoon(); }
function gunAl(d) { gunBirak(); gunIs = d.gun || null; if (gunIs && d.stage !== 'paint') { orderOn = true; buildGhost(); scored = -1; } }
function sirali() { gunBirak(); orderOn = true; buildGhost(); scored = -1; repanel(); }
// Boyada siparişin eksiği: renk dış yüzün en az %2'sini kaplamalı (bir sıra motif yeter), motif dışa basılmış olmalı
const gunDurum = () => [Gunluk.pay(pc, gunIs.r) >= .02, kul.includes(gunIs.m)];
function gunEksik() { const [r, m] = gunDurum(), o = Gunluk.oku(gunIs), l = [!r && o.renk[1], !m && o.motif.n.toLocaleLowerCase('tr')].filter(Boolean).join(' ve '); return l && l[0].toLocaleUpperCase('tr') + l.slice(1); }
function gunCip() {
  if (stage !== 'paint' || !gunIs) return; delete gunIs.gec; const [r, m] = gunDurum(), o = Gunluk.oku(gunIs), e = $('order');
  e.innerHTML = `<span class="${r ? 'ok' : ''}"><i style="background:${o.renk[0]}"></i>${icon('check')}</span><span class="${m ? 'ok' : ''}"><canvas width="96" height="96"></canvas>${icon('check')}</span>`; Gunluk.motifCiz(e.querySelector('canvas'), o.motif.d, '#f6fbfa');
  e.setAttribute('aria-label', `${o.who} için: ${o.renk[1]} ${r ? 'tamam' : 'eksik'}, ${o.motif.n.toLocaleLowerCase('tr')} ${m ? 'tamam' : 'eksik'}`);
}
function gunEv() { // ana sayfadaki sipariş kartı
  const i = Gunluk.is(), o = Gunluk.oku(taslak?.gun || i), b = $('evGun'), cark = !!taslak?.gun;
  b.innerHTML = i.ok && !cark ? `<i>${icon('check')}</i><span><b>Bugünün siparişi teslim</b>Yarın yeni bir müşteri gelecek</span>` : `<canvas width="120" height="120"></canvas><span><b>${cark ? 'Sipariş çarkta' : 'Günün siparişi'}</b>${o.who}: ${o.sekil.what.toLocaleLowerCase('tr')}</span><em class="pay">30+</em>`;
  b.disabled = !!i.ok && !cark; if (b.querySelector('canvas')) Gunluk.resim(b.querySelector('canvas'), taslak?.gun || i);
}
$('evGun').onclick = () => { if (taslak?.gun) return $('oyna').click(); Sound.play('dokun'); Gunluk.ac(); };
$('evAtolye').onclick = () => { Sound.play('dokun'); Esya.ac(); };
Gunluk.kur({
  prof, kaydet: saveProf, motifler: MOTIFS, egri: curve, acikMi: k => !locked(k), sirali, kapandi: () => pencereKapandi(), dukkan: () => { coins(); Esya.ac(); },
  basla(i) { Sound.play('dokun'); if (stage !== 'ev') return gunKur(i); const boyada = taslak?.stage === 'paint'; perde(async () => { await basla(); boyada ? toast('Önce çarktaki vazoyu bitir') : gunKur(i); }); }
});
// Eşyaların dükkândaki resimleri: her biri tek başına, oyunun ışığıyla çizilir
function resimle(l) {
  const hide = [table, baseAO, basin, props, ghost, ring, spk, wheel, ...esyalar], was = hide.map(o => o.visible), c2 = new T.PerspectiveCamera(24, 1, .1, 50), tan = Math.tan(12 * Math.PI / 180); hide.forEach(o => o.visible = false);
  const u = l.map(({ o, bak: [x, y, z, r, e] }) => {
    const p = o.position.clone(), d = r * 1.1 / tan; o.position.set(0, 0, 0); o.visible = true; rd.shadowMap.needsUpdate = true; c2.position.set(x, y + d * Math.sin(e), z + d * Math.cos(e)); c2.lookAt(x, y, z); rd.setPixelRatio(1); rd.setSize(280, 280, false); rd.render(sc, c2);
    const c = canvasOf(280, 280); c.getContext('2d').drawImage(cv, 0, 0); o.visible = false; o.position.copy(p); return c.toDataURL();
  });
  hide.forEach((o, i) => o.visible = was[i]); rd.shadowMap.needsUpdate = true; layout(true); return u;
}

// --- Döngü -------------------------------------------------------------
// Kil ve fırça sesi parmağın hızını izler; çark dönerken değen fırça da ses çıkarır
let rubV = 0, rubX = 0, rubY = 0;
function rub(dt) {
  const work = g && !g.cam, d = work ? Math.hypot(g.x - rubX, g.y - rubY) / Math.max(dt, .008) / 260 : 0; if (g) { rubX = g.x; rubY = g.y; }
  rubV += ((work ? Math.min(1, d + .25 * vel / SPIN) : 0) - rubV) * Math.min(1, dt * 9); if (rubV < .01) rubV = 0;
  Sound.clay(stage === 'shape' ? rubV : 0); Sound.brush(stage === 'paint' ? rubV : 0); Sound.fire(stage === 'fire' ? Math.sin(Math.min(1, fireT) * Math.PI) : 0);
}
let dokunus = 0, dokundu = true; for (const e of ['pointerdown', 'pointermove', 'keydown', 'wheel']) addEventListener(e, () => dokundu = true, { capture: true, passive: true });
let prev = performance.now(), vel = 0, laps = [], first = 0;
function pace(ms) { // 50 karenin ortancası 60 fps'in altındaysa çözünürlüğü düşür; işe yaramıyorsa (düşük güç modu) geri al
  if (stage === 'ev' || gecis || Rehber.acik()) { laps = []; return; } // karar bir kez verilir; yalnız oyun sırasında ölçülür
  if (first < 0 || ms > 1000 || laps.push(ms) < 50) return; const mid = laps.sort((a, b) => a - b)[25]; laps = [];
  if (mid < 20) { if (first) { store('q', q); first = -1; } return; }
  if (q < 3) { first ||= mid; q++; } else { if (first && mid > first * .85) q = 0; else if (first) store('q', q); first = -1; }
  layout(true);
}
function frame(now) {
  requestAnimationFrame(frame);
  // Pil: ana sayfada, bitmiş vazoya bakarken ve 12 sn dokunulmayınca saniyede 30 kare yeter
  if (dokundu) { dokunus = now; dokundu = false; }
  const sakin = !g && !pts.size && !gecis && stage !== 'fire' && now - dokunus > (stage === 'ev' ? 1e3 : stage === 'view' ? 3e3 : 12e3); if (sakin && now - prev < 30) return;
  const ms = now - prev, dt = Math.min(.05, ms / 1000); prev = now;
  if (TAM.some(i => !$(i).hidden)) return; sakin ? laps = [] : pace(ms);
  const want = { shape: SPIN, fire: .4, paint: spin ? (tool === 'brush' ? .9 : .45) : 0, view: g || pts.size ? 0 : .35, ev: .35 }[stage] * (calm ? .3 : 1); vel += (want - vel) * Math.min(1, dt * 3); wheel.rotation.y += vel * dt; Sound.wheel(vel / SPIN); rub(dt); moveCam(dt); if (stage === 'shape' && g) knead(dt);
  if (stage === 'fire') {
    const before = fireT; fireT += dt / 4.5; const heat = Math.sin(Math.min(1, fireT) * Math.PI);
    if (before < .5 && fireT >= .5) { clayTex(true); material(); }
    fireL.position.set(0, .8, 1.8); outM.emissiveIntensity = inM.emissiveIntensity = heat * .85; fireL.intensity = heat * 28; key.intensity = AMB[prof.amb].k * (1 - heat * .75); $('bg').style.opacity = 1 - heat * .7;
    $('heat').textContent = Math.round(20 + heat * 1020) + '°'; spk.visible = true; spk.material.opacity = heat;
    for (let i = 1; i < 180; i += 3) { spA[i] += dt * (.5 + i % 7 * .13); if (spA[i] > 3) spA[i] = 0; } spG.attributes.position.needsUpdate = true;
    if (fireT >= 1) { outM.emissiveIntensity = inM.emissiveIntensity = fireL.intensity = 0; key.intensity = AMB[prof.amb].k; $('bg').style.opacity = 1; spk.visible = false; go('paint'); }
  }
  if (stage === 'paint' && g) paintNow();
  { const f = Esya.canlan(calm ? 1 : now / 1000, view.e); if (stage !== 'fire') { const [x, y, z] = Esya.lamba; fireL.position.set(x - .1, y + .75, z + .35); fireL.intensity = f * [1.6, 2.6, 5][prof.amb]; } }
  if (dirty) { build(); if (orderOn && stage === 'shape') scored = -1; }
  if (scored < 0 && orderOn) { scored = score(); drawOrder(); }
  if (keyT > 0) keyT--; ring.visible = (stage === 'shape' && !!g && !g.cam) || (keyT > 0 && (stage === 'shape' || stage === 'paint')); if (ring.visible) { const r = radius(cursorT) + .015; ring.scale.set(r, r, 1); ring.position.y = cursorT * Ht; }
  if (!calm || !(now / 40 % 20 | 0)) Back.anim(calm ? 1 : now / 1000);
  rd.render(sc, cam);
}
addEventListener('resize', layout);
cv.addEventListener('webglcontextrestored', () => { envs.length = 0; envFor(prof.amb); rd.shadowMap.needsUpdate = true; });
$('panel').addEventListener('keydown', e => { if (e.target.id === 'nm' && e.key === 'Enter') e.target.blur(); }); $('panel').addEventListener('focusout', () => scrollTo(0, 0)); document.fonts?.ready.then(layout);
Usta.kur({ p: prof, kaydet: saveProf, toast, degisti() { if (locked(tool)) tool = 'brush'; if (stage === 'paint') repanel(); } });
coins(); sndUI(); $('shelfBtn').innerHTML = icon('shelf'); $('closeShelf').innerHTML = icon('x'); document.querySelector('summary').innerHTML = icon('lock'); $('hand').innerHTML = icon('hand');
// Dokular ve atölye resmi inince başla; açılış ekranı o sırada görünür
Promise.all([loadShelf(), setAmb(prof.amb % AMB.length), ...jobs, ...AMB.map((_, i) => Back.load(i).catch(() => {}))]).then(async () => {
  // Işıklar, dokular ve gölgelendiriciler açılışta hazırlanır; oyun içinde takılma olmaz
  for (const i of AMB.keys()) { envMake(i); await new Promise(requestAnimationFrame); }
  texs.forEach(t => rd.initTexture(t)); rd.compile(sc, cam);
  taslak = load('draft', null); await evGoster(); requestAnimationFrame(t => { frame(t); Splash.ready(); });
});
}
