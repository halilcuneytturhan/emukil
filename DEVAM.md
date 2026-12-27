# EmuKil: devam notu

Son güncelleme: 27 Aralık 2026. Kurallar `CLAUDE.md`'de.

## Yapılan
- Oyun tamam: şekil, fırın, içe ve dışa boyama, raf, siparişler, üç ortam, gerçek sesler.
- Logo ailenin temiz kaynağından yeniden kabartıldı (eskisinin kenarında siyah noktacıklar vardı); ikon EmuTamir ve EmuKent düzeninde, altında "KİL" yazısı ve vazolarla.
- 8 başlıklı mağaza afişi, iki boy (6.9 ve 6.3).
- Codemagic hattı (`codemagic.yaml`) yazıldı; henüz çalıştırılmadı.
- `npm test` hata bulunca artık başarısız sayılıyor; iç boyama bölümü eklendi.

- Usta Kart aboneliği (27 Aralık 2026): 8 haftalık koleksiyon (24 motif, 32 renk), sedef sır, altınlı motifler. RevenueCat hakkı `usta`; fiyatlar EmuTamir ile aynı (₺29,99 / ₺109,99 / ₺899,99). Kurulum tablosu `magaza/metin.md`'de. Ücretsiz bir özellik kilitlenmedi.
- Database gerekmiyor: vazolar cihazda (IndexedDB) durur, hesap yok.
- `com.emukil.app` kimliği ve App Store Connect kaydı (EmuKil: Çömlek Atölyesi) açıldı.

## Kalan (sırayla)
1. App Store Connect: "Usta Kart" grubu, üç abonelik. RevenueCat: uygulama, hak, teklif.
2. Codemagic: uygulamayı ekle, `com.emukil.app` profili, `emukil_yayin` grubunda `REVENUECAT_IOS_KEY`, *iOS TestFlight*.
3. Dalı `main`'e al: gizlilik ve destek sayfaları (GitHub Pages, `main` / `docs`) oradan yayınlanır, eski metin "veri toplanmaz" diyor.
4. Mağaza sayfası: `magaza/metin.md` ve afişler; App Privacy: Purchase History.
5. TestFlight'tan iPhone'da dene: akıcılık, ısınma, ses, fotoğraf kaydetme, satın alma.
6. Kullanıcının onayıyla incelemeye gönder; abonelikler aynı gönderime eklenir. Apple ekran kaydı isteyebilir (EmuFit'te oldu).

## Denenmedi
Gerçek iPhone; imzalı derleme; gerçek satın alma (tarayıcı testinde mağaza örnektir).
