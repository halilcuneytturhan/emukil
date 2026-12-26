# EmuKil

Çömlekçi çarkı oyunu: kile şekil ver, fırınla, boya, rafa koy. Tarayıcıda derlemeden çalışır, iOS'a Capacitor ile paketlenir.

## Çalıştırma

- **Web:** klasörü herhangi bir sunucuyla aç (`npx serve .`).
- **iOS:** Node 24 ile `npm ci && npm run ios`, sonra `ios/App/App.xcodeproj`.
- **TestFlight (Mac gerekmez):** Actions → *iOS TestFlight*. Gereken secret'lar dosyanın başında yazılı.
- **Test:** `npm test` (playwright gerekir) bütün düğmelere basar. Actions → *iOS kontrol* uygulamayı iPhone simülatöründe açar.

## Yapı

- `js/game.js`: oyun; `js/scene.js`: atölye resmi, ışık haritası, ortamlar; `js/splash.js`: EMU açılışı; `js/sound.js`: ses motoru (gerçek kayıtlar `ses/`, kaynak ve lisans `ses/KAYNAK.md`, hazırlayan `araclar/ses/kil.py`); `js/icons.js`: ikonlar
- `lib/three.kil.js`: three.js r160'ın yalnız kullanılan parçaları (`npm run three`)
- `araclar/derle.mjs`: `www/` çıktısı; `araclar/yerel.js`: iPhone paylaşım menüsü
- `docs/`: destek ve gizlilik sayfaları (GitHub Pages); `magaza/`: App Store metinleri ve ekran görüntüleri

## Akıcılık

- Kare hızı düşerse 3B çözünürlük 2x → 1x arasında kendiliğinden iner (`pace`).
- Gölge yalnızca kil ya da ışık değişince hesaplanır; dokular ve gölgelendiriciler açılışta hazırlanır.

## Görseller ve lisanslar

- `img/oda*` ve `img/isik*`: Blender Cycles ile render edilen atölye ve ışık haritası (`araclar/oda.py`, `pip install bpy`).
- Kil, çark ve leğen dokuları `araclar/doku.py` ile üretildi; `img/` içindekiler bunların küçültülmüş webp'leri.
- İki betik de `EMUKIL_KAYNAK` klasöründe kaynak dosyaları bekler.
- Kaynak dokular ve modeller CC0: Poly Haven ve ambientCG (npm `aframe-enviropacks`, `fitout-assets` paketleri üzerinden).
- `img/emu.webp`, `img/arc.webp`: EMU logosu (EmuAstro'dan). Yazı tipi Figtree (OFL), three.js (MIT).
