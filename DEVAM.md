# EmuKil: devam notu

Son güncelleme: 28 Aralık 2026. Kurallar `CLAUDE.md`'de.

## Yapılan
- Oyun tamam: şekil, fırın, içe ve dışa boyama, raf, siparişler, üç ortam, gerçek sesler.
- Logo ailenin temiz kaynağından yeniden kabartıldı (eskisinin kenarında siyah noktacıklar vardı); ikon EmuTamir ve EmuKent düzeninde, altında "KİL" yazısı ve vazolarla.
- 8 başlıklı mağaza afişi, iki boy (6.9 ve 6.3).
- Codemagic hattı (`codemagic.yaml`) yazıldı; henüz çalıştırılmadı.
- `npm test` hata bulunca artık başarısız sayılıyor; iç boyama bölümü eklendi.

- Usta Kart aboneliği (27 Aralık 2026): 8 haftalık koleksiyon (24 motif, 32 renk), sedef sır, altınlı motifler. RevenueCat hakkı `usta`; fiyatlar EmuTamir ile aynı (₺29,99 / ₺109,99 / ₺899,99). Kurulum tablosu `magaza/metin.md`'de. Ücretsiz bir özellik kilitlenmedi.
- Database gerekmiyor: vazolar cihazda (IndexedDB) durur, hesap yok.
- `com.emukil.app` kimliği ve App Store Connect kaydı (EmuKil: Çömlek Atölyesi) açıldı.
- App Store Connect: "Usta Kart" grubu ve üç abonelik hazır (Level 1, "Prepare for Submission"). RevenueCat: uygulama, `usta` hakkı, `default` teklifi hazır.
- Apple profili `emukil_appstore` (15 Aralık 2027'ye kadar) Codemagic'te; uygulama ve `emukil_yayin` grubu açıldı.
- Mağaza sayfası dolduruldu: alt başlık, Oyunlar (Casual, Simulation), içerik hakları, yaş 4+, ücretsiz, 145 ülke, açıklama, anahtar kelimeler, inceleme notu, görseller, elle yayın.
- App Privacy cevaplandı (Purchase History, App Functionality, kimliğe bağlı değil, takip yok) ama "Publish" denmedi.

## Kalan (sırayla)
1. Codemagic `emukil_yayin` grubuna `REVENUECAT_IOS_KEY` (kullanıcı yapıştırır), sonra *iOS TestFlight*, dal `claude/usta-abonelik`.
2. Dalı `main`'e al, GitHub Pages'i aç (`main` / `docs`); gizlilik ve destek sayfaları şu an 404. Sonra App Privacy'de "Publish".
3. App Review iletişim bilgisi (ad, telefon, e-posta) ve build seçimi.
4. TestFlight'tan iPhone'da dene ve ekran kaydı al: açılış, bir tur, taç düğmesi, sandbox satın alma, geri yükleme. EmuFit ve EmuAstro bu kayıt olmadığı için 2.1'den döndü.
5. Kullanıcının onayıyla TEK gönderim: önce sürüm (paneli göndermeden kapat), sonra grup ve üç abonelik; **Items = 5** olmalı.

## Denenmedi
Gerçek iPhone; imzalı derleme; gerçek satın alma (tarayıcı testinde mağaza örnektir).
