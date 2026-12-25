# Çömlek atölyesi

Tarayıcıda çalışan 3B çömlekçi çarkı oyunu: kile şekil ver, fırınla, boya, rafa kaldır.

Derleme adımı yok. Yerelde açmak için: `python3 -m http.server` ve `http://localhost:8000`.

- `js/game.js`: çark, kil, boyama, siparişler (`ORDERS`), motifler (`MOTIFS`), kayıt
- `js/scene.js`: arka plan ve ambiyanslar (`AMB`)
- `js/sound.js`: üretilen sesler
- `lib/three.min.js`: three.js r160 (MIT)

Kayıtlar oyuncunun tarayıcısında (`localStorage`) durur.
