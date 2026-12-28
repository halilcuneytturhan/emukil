// İlk oyun rehberi: her aşamaya ilk girişte düğmeleri tek tek aydınlatıp anlatır. Ana sayfadaki soru işareti yeniden açar.
const Rehber = (() => {
  const $ = i => document.getElementById(i), KEY = 'comlek.reh';
  // [aydınlatılan düğmeler, başlık, açıklama]; ekranda olmayan düğmenin adımı atlanır
  const ADIM = {
    shape: [
      ['kil', 'Kile dokun ve sürükle', 'Yana çekince genişler ya da daralır. Yukarı çekince uzar, aşağı çekince kısalır.'],
      ['finger', 'Parmak genişliği', 'Küçük nokta ince ayrıntı, büyük nokta geniş kıvrım yapar.'],
      ['smooth', 'Düzelt', 'Kilin yüzeyindeki girinti çıkıntıları yumuşatır.'],
      ['undo', 'Geri al', 'Son yaptığını geri alır.'],
      ['cam', 'Bakış', 'Vazoya önden, yakından ya da yukarıdan bakarsın. İki parmakla da yaklaşabilirsin.'],
      ['ord', 'Sipariş', 'Günün müşterisi ya da sıradaki sipariş. İstenen şekli tuttur, altın kazan.'],
      ['reset', 'Baştan başla', 'Kili ilk hâline döndürür.'],
      ['coins', 'Altınların', 'Sipariş yapıp vazo kaydettikçe artar. Motif açar, atölyene eşya alırsın.'],
      ['amb snd', 'Ortam ve ses', 'Soldaki atölyeyi şafak, yağmur ya da gece yapar. Sağdaki sesi açıp kapatır.'],
      ['shelfBtn', 'Raf', 'Bitirdiğin vazolar burada durur.'],
      ['ustaBtn', 'Usta Kart', 'Ek motif, renk ve sedef sır isteyenler için abonelik. Almadan da oynarsın.'],
      ['evBtn', 'Ana sayfa', 'Giriş ekranına döner. Yarım işin kaybolmaz.'],
      ['fire', 'Fırına ver', 'Şekil tamamsa buna bas. Vazo pişer, sonra boyamaya geçersin.']
    ],
    paint: [
      ['kil', 'Vazoyu boya', 'Parmağını vazonun üstünde gezdir. Çark döndükçe boya çepeçevre yayılır.'],
      ['c0', 'Renkler', 'Bir renge dokun. Sola kaydırınca devamı gelir.', 1],
      ['t-brush', 'Fırça, bant ve motifler', 'Üstünde sayı olan motif o kadar altınla açılır. Sola kaydırınca devamı gelir.', 1],
      ['size', 'Boyut', 'Fırçayı ve motifleri büyütür ya da küçültür.'],
      ['fill', 'Hepsini boya', 'Vazonun dışını tek renge boyar. Yukarıdan bakarken içini boyar.'],
      ['glaze', 'Sır', 'Vazonun parlaklığını seçer: mat, saten ya da parlak.'],
      ['spin', 'Çark', 'Çarkı durdurur ya da döndürür. İnce iş için durdur.'],
      ['cam', 'Bakış', 'Vazoya yakından ya da yukarıdan bakarsın. İçini boyamak için yukarıdan bak.'],
      ['undo', 'Geri al', 'Son boyadığını geri alır.'],
      ['reset', 'Yeni kil', 'Bu vazoyu bırakıp yeni kille başlar. Onay için ikinci kez basman gerekir.'],
      ['save', 'Rafa kaldır', 'Boyaman bitince buna bas. Vazo rafına kaydedilir.']
    ],
    view: [
      ['nm', 'Vazona ad ver', 'Dokunup istediğin adı yaz.'],
      ['photo', 'Paylaş', 'Vazonu arkadaşına gönder ya da gerçeğini yapmak için ölçülü tasarım kâğıdını al.'],
      ['again', 'Yeniden boya', 'Bu vazoyu tekrar boyamaya alır.'],
      ['del', 'Sil', 'Vazoyu raftan siler. Onay için ikinci kez basman gerekir.'],
      ['new', 'Yeni vazo', 'Çarka yeni kil koyar. Haydi, sıra sende!']
    ]
  };
  let gor = {}, liste = null, no = 0, asama = '', kilYeri; try { gor = JSON.parse(localStorage.getItem(KEY)) || {}; } catch {}
  const yaz = () => { try { localStorage.setItem(KEY, JSON.stringify(gor)); } catch {} };
  const bul = ([ids, , , serit]) => ids.split(' ').map(i => serit ? $(i)?.closest('.strip') : $(i)).filter(e => e?.getClientRects().length);
  function alan(a) {
    if (a[0] === 'kil') return kilYeri();
    const k = bul(a).map(e => e.getBoundingClientRect()); return [Math.min(...k.map(r => r.left)), Math.min(...k.map(r => r.top)), Math.max(...k.map(r => r.right)), Math.max(...k.map(r => r.bottom))];
  }
  function yerles() {
    if (!liste) return; const a = liste[no], p = a[0] === 'kil' ? 0 : 6; let [x0, y0, x1, y1] = alan(a); x0 = Math.max(4, x0 - p); y0 -= p; x1 = Math.min(innerWidth - 4, x1 + p); y1 += p;
    Object.assign($('isik').style, { left: x0 + 'px', top: y0 + 'px', width: x1 - x0 + 'px', height: y1 - y0 + 'px', borderRadius: Math.min(36, (y1 - y0) / 2) + 'px' });
    const k = $('rehKart'), w = k.offsetWidth, h = k.offsetHeight, alt = innerHeight - y1 > y0; // kart hangi yanda yer çoksa oraya
    k.style.left = Math.min(innerWidth - w - 14, Math.max(14, (x0 + x1 - w) / 2)) + 'px'; k.style.top = Math.max(14, Math.min(innerHeight - h - 14, alt ? y1 + 14 : y0 - h - 14)) + 'px';
  }
  function goster() {
    const [, b, m] = liste[no], son = no === liste.length - 1; $('rehB').textContent = b; $('rehM').textContent = m; $('rehNo').textContent = `${no + 1} / ${liste.length}`;
    $('rehIleri').textContent = son ? 'Başla' : 'İleri'; $('atla').hidden = son; yerles(); $('rehIleri').focus({ preventScroll: true });
  }
  function bitir() { if (!liste) return; liste = null; gor[asama] = 1; yaz(); $('rehber').hidden = true; }
  $('rehIleri').onclick = () => { if (!liste) return; Sound.play('dokun'); ++no < liste.length ? goster() : bitir(); };
  $('atla').onclick = bitir;
  addEventListener('resize', () => requestAnimationFrame(yerles)); addEventListener('keydown', e => { if (e.key === 'Escape') bitir(); });
  return {
    kur(f) { kilYeri = f; }, acik: () => !!liste,
    basla(s) { if (liste || gor[s] || !ADIM[s]) return; liste = ADIM[s].filter(a => a[0] === 'kil' || bul(a).length); asama = s; no = 0; $('rehber').hidden = false; goster(); },
    sifirla() { gor = {}; yaz(); }
  };
})();
