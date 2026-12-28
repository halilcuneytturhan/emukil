
// Yalnız ios-kontrol: simülatörde düğmelere basar, sonucu ekranın ortasına yazar; en son paylaşım menüsünü açar.
// Aynı metni Documents/gezinti.txt'ye de yazar; kontrol onu okuyup HATA varsa kırmızı verir
{
  const w = ms => new Promise(r => setTimeout(r, ms)), $ = s => document.querySelector(s), log = Object.assign(document.createElement('pre'), { style: 'position:fixed;left:8px;top:150px;z-index:99;margin:0;padding:6px;background:#000b;color:#7f7;font:12px monospace' });
  const say = s => { log.textContent += s + '\n'; Capacitor.Plugins.Filesystem.writeFile({ path: 'gezinti.txt', data: log.textContent, directory: 'DOCUMENTS', encoding: 'utf8' }); }, until = async s => { for (let i = 0; i < 1200 && !$(s); i++) await w(100); if (!$(s)) throw Error('yok: ' + s); };
  const tap = async s => { await until(s); $(s).click(); await w(300); };
  const fps = async n => { const a = []; let l = 0; await new Promise(r => { const f = t => { if (l) a.push(t - l); l = t; a.length < 60 ? requestAnimationFrame(f) : r(); }; requestAnimationFrame(f); }); a.sort((x, y) => x - y); say(`${n}: ${(1000 / a[30]).toFixed(0)} fps, p95 ${a[57].toFixed(0)} ms, tuval ${$('#gl').width}`); };
  addEventListener('error', e => say('HATA ' + e.message)); addEventListener('unhandledrejection', e => say('RED ' + (e.reason?.message || e.reason)));
  (async () => {
    document.body.append(log); while ($('#splash')) await w(100); say(`dpr ${devicePixelRatio} ${innerWidth}x${innerHeight} üst ${$('header').offsetHeight}`);
    await fps('ana sayfa'); for (const s of ['#evAmb', '#evAmb', '#evAmb', '#evSes', '#evSes', '#evRaf', '#closeShelf', '#evAtolye', '#dukkanKapat', '#evGun', '#gunKapat', '#oyna']) { await tap(s); say('✓ ' + s); } await w(900); await tap('#evBtn'); await w(900); if ($('#ev').hidden) say('HATA ana sayfa'); await tap('#oyna'); await w(900); if (!$('#ev').hidden) say('HATA oyna'); if ($('#rehber').hidden) say('HATA rehber'); for (let i = 0; i < 20 && !$('#rehber').hidden; i++) await tap('#rehIleri'); say('✓ rehber');
    await fps('şekil'); for (const s of ['#cam', '#cam', '#cam', '#ord', '#gunYap', '#ord', '#smooth', '#undo', '#finger', '#amb', '#amb', '#amb', '#snd', '#snd', '#shelfBtn', '#closeShelf', '#fire']) { await tap(s); say('✓ ' + s); }
    await until('#save'); await w(900); await tap('#atla'); for (const s of ['#c4', '#t-band', '#fill', '#size', '#glaze', '#spin', '#spin']) { await tap(s); say('✓ ' + s); } await fps('boya');
    await tap('#save'); await w(900); await tap('#atla'); await tap('#shelfBtn'); await until('#items button'); await tap('#items button'); await until('#photo'); await fps('raf'); say('düğmeler tamam'); await tap('#photo'); await w(2500); await tap('#payKagit'); await w(3000); if ($('#payGonder').disabled) say('HATA tasarım kâğıdı'); await tap('#payKart'); await w(2500); await tap('#payGonder'); await w(15000); say($('#toast').classList.contains('on') || /Paylaşılamadı/.test($('#toast').textContent) ? 'HATA paylaşım' : 'paylaşım hatasız'); say('BİTTİ');
  })().catch(e => say('HATA ' + e.message));
}
