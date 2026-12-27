# EmuKil: devam notu

Son güncelleme: 27 Aralık 2026. Kurallar `CLAUDE.md`'de.

## Yapılan
- Oyun tamam: şekil, fırın, içe ve dışa boyama, raf, siparişler, üç ortam, gerçek sesler.
- Logo ailenin temiz kaynağından yeniden kabartıldı (eskisinin kenarında siyah noktacıklar vardı); ikon EmuTamir ve EmuKent düzeninde, altında "KİL" yazısı ve vazolarla.
- 8 başlıklı mağaza afişi, iki boy (6.9 ve 6.3).
- Codemagic hattı (`codemagic.yaml`) yazıldı; henüz çalıştırılmadı.
- `npm test` hata bulunca artık başarısız sayılıyor; iç boyama bölümü eklendi.

## Kalan (sırayla)
1. developer.apple.com → Identifiers → `com.emukil.app` (ek yetenek gerekmez).
2. App Store Connect → Apps → + → New App: ad, dil, SKU `magaza/metin.md`'de.
3. Codemagic → uygulamayı ekle, `com.emukil.app` profilini getir, *iOS TestFlight*'ı başlat.
4. GitHub → Settings → Pages → `main` / `docs` açık mı bak; gizlilik ve destek adresleri oradan açılır.
5. Mağaza sayfası: `magaza/metin.md` ve afişler. App Privacy: veri toplanmıyor. Yaş: 4+.
6. TestFlight'tan iPhone'da dene: akıcılık, ısınma, ses, fotoğraf kaydetme.
7. Kullanıcının onayıyla incelemeye gönder. Apple ilk gönderimde ekran kaydı isteyebilir (EmuFit'te oldu).

## Denenmedi
Gerçek iPhone; imzalı derleme.
