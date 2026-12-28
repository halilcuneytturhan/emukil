# EmuKil

Çömlekçi çarkı oyunu: kile şekil ver, fırınla, boya, rafa koy. Tarayıcıda derlemeden çalışır, iOS'a Capacitor ile paketlenir.

## Çalıştırma

- **Web:** klasörü herhangi bir sunucuyla aç (`npx serve .`).
- **iOS:** Node 24 ile `npm ci && npm run ios`, sonra `ios/App/App.xcodeproj`.
- **TestFlight (Mac gerekmez):** Codemagic → *iOS TestFlight* (`codemagic.yaml`). Yedek: GitHub Actions → *iOS TestFlight*.
- **Mağaza afişleri:** `npm run magaza` oyunu oynayıp `magaza/iphone_*` karelerini yeniden üretir.
- **Test:** `npm test` (playwright gerekir) bütün düğmelere basar. Actions → *iOS kontrol* uygulamayı iPhone simülatöründe açar.

## Yapı

- `js/game.js`: oyun; `js/scene.js`: atölye resmi, ışık haritası, ortamlar; `js/splash.js`: EMU açılışı; `js/sound.js`: ses motoru (gerçek kayıtlar `ses/`, kaynak ve lisans `ses/KAYNAK.md`, hazırlayan `araclar/ses/kil.py`); `js/rehber.js`: ilk oyun rehberi; `js/icons.js`: ikonlar; `js/gunluk.js`: günün siparişi, müşteriler, renkler ve şekiller; `js/esya.js`: altınla alınan 3B atölye eşyaları; `js/paylas.js`: paylaşım kartı ve ölçülü tasarım kâğıdı; `js/usta.js`: Usta Kart aboneliği ve koleksiyonlar
- `lib/three.kil.js`: three.js r160'ın yalnız kullanılan parçaları (`npm run three`)
- `araclar/derle.mjs`: `www/` çıktısı; `araclar/yerel.js`: iPhone paylaşım menüsü
- `araclar/marka/`: logo ve ikon üretimi (`marka.py`)
- `docs/`: destek ve gizlilik sayfaları (GitHub Pages); `magaza/`: App Store metinleri ve ekran görüntüleri

## Akıcılık

- Kare hızı düşerse 3B çözünürlük 2x → 1x arasında kendiliğinden iner (`pace`).
- Oyuncu dokunmadığında (ana sayfa, bitmiş vazo, 12 sn hareketsizlik) çizim saniyede 30 kareye iner; şarj harcamaz.
- Gölge yalnızca kil ya da ışık değişince hesaplanır; dokular ve gölgelendiriciler açılışta hazırlanır.

## Görseller ve lisanslar

- `img/oda*` ve `img/isik*`: Blender Cycles ile render edilen atölye ve ışık haritası (`araclar/oda.py`, `pip install bpy`).
- Kil, çark ve leğen dokuları `araclar/doku.py` ile üretildi; `img/` içindekiler bunların küçültülmüş webp'leri.
- İki betik de `EMUKIL_KAYNAK` klasöründe kaynak dosyaları bekler.
- Kaynak dokular ve modeller CC0: Poly Haven ve ambientCG (npm `aframe-enviropacks`, `fitout-assets` paketleri üzerinden).
- `img/emu.webp`, `img/arc.webp`: EMU logosu, ailenin ortak kaynağından kil renkleriyle (`araclar/marka/marka.py`). Yazı tipleri Figtree, Usta Kart ekranında ve afişlerde Baloo 2 (OFL; oyundaki dosya yalnız Türkçe harflere küçültülmüştür), three.js (MIT).
