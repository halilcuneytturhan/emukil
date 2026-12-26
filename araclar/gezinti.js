
// Yalnız ios-kontrol: simülatörde düğmelere basar, sonucu ekranın ortasına yazar; en son paylaşım menüsünü açar
{
  const w = ms => new Promise(r => setTimeout(r, ms)), $ = s => document.querySelector(s), log = Object.assign(document.createElement('pre'), { style: 'position:fixed;left:8px;top:150px;z-index:99;margin:0;padding:6px;background:#000b;color:#7f7;font:12px monospace' });
  const say = s => log.textContent += s + '\n', until = async s => { for (let i = 0; i < 400 && !$(s); i++) await w(100); if (!$(s)) throw Error('yok: ' + s); };
  const tap = async s => { await until(s); $(s).click(); await w(300); };
  const fps = async n => { const a = []; let l = 0; await new Promise(r => { const f = t => { if (l) a.push(t - l); l = t; a.length < 180 ? requestAnimationFrame(f) : r(); }; requestAnimationFrame(f); }); a.sort((x, y) => x - y); say(`${n}: ${(1000 / a[90]).toFixed(0)} fps, p95 ${a[171].toFixed(0)} ms, tuval ${$('#gl').width}`); };
  addEventListener('error', e => say('HATA ' + e.message)); addEventListener('unhandledrejection', e => say('RED ' + (e.reason?.message || e.reason)));
  (async () => {
    document.body.append(log); while ($('#splash')) await w(100); say(`dpr ${devicePixelRatio} ${innerWidth}x${innerHeight} üst ${$('header').offsetHeight}`);
    await fps('şekil'); for (const s of ['#ord', '#ord', '#smooth', '#undo', '#finger', '#amb', '#amb', '#amb', '#snd', '#snd', '#shelfBtn', '#closeShelf', '#fire']) await tap(s);
    await until('#save'); for (const s of ['#c4', '#t-band', '#fill', '#size', '#glaze', '#spin', '#spin']) await tap(s); await fps('boya');
    await tap('#save'); await tap('#shelfBtn'); await until('#items button'); await tap('#items button'); await until('#photo'); await fps('raf'); say('düğmeler tamam'); await w(6000); await tap('#photo'); say('paylaşım açıldı');
  })().catch(e => say('HATA ' + e.message));
}
