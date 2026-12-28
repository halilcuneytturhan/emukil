# EmuKil

Çömlekçi çarkı oyunu (iOS, App Store). Emu ailesinden; EmuAstro, EmuTamir ve EmuKent ile aynı marka dili. Yapı ve komutlar: `README.md`. Son durum ve sıradaki adım: `DEVAM.md`.

## Çalışma
- Türkçe, samimi konuş. Tasarım sorusu sorma, karar ver ve yap.
- App Store'a gönderim, ücretli işlem, fiyat ve gizli anahtarlar kullanıcının onayıyla. Gizli değer koda ya da sohbete yazılmaz.
- Yarım ya da "yakında" özellik bırakma.

## Kurallar
- Düz JS, tarayıcıda derlemeden açılır; iOS için `npm run ios` `www/`yi üretir ve Capacitor'a eşitler. Node 24 ister.
- Oyun çevrimdışı çalışır; reklam, hesap ve sunucu (database) yok. Tek gelir Usta Kart aboneliği (RevenueCat, hak `usta`): içerik ve satış sayfası `js/usta.js`, mağaza köprüsü `araclar/yerel.js`. Satış sayfası EmuTamir'in Usta Kart ekranıyla aynı düzendedir (kullanıcı isteği): logo, söz, dört simge, süre seçici, kayan kartlar; yıllık seçili açılır. Mağaza yoksa Usta Kart hiç görünmez. Ücretsiz bir özellik sonradan kilitlenmez; günün siparişi, atölye eşyaları, paylaşım kartı ve tasarım kâğıdı ücretsizdir, altın parayla satılmaz. Gelir ya da veri düzeni değişirse `docs/privacy.html`, `magaza/metin.md`, oyundaki gizlilik yazısı ve App Privacy yanıtları birlikte değişir.
- Arayüz ikonludur, yazı azdır; her düğmenin `aria-label`i Türkçe durur.
- Renkler: zemin `#0d3b45`, kil `#E88E64`, altın `#F0B23C`, krem `#FFF0D4`. Açılış zemini iOS LaunchScreen ile aynıdır.
- Kodla sentez ses üretme; sesler gerçek kayıttır (`ses/KAYNAK.md`).
- Logo ve ikon elle düzenlenmez: `araclar/marka/marka.py`. Mağaza kareleri de: `npm run magaza`.
- Değişiklikten sonra `npm test`; hata varsa çıkış kodu 1'dir. GitHub'daki *iOS kontrol* uygulamayı simülatörde açıp düğmelere basar.

## Yayın
Yükleme Codemagic'ten (`codemagic.yaml`, Apple anahtarı "EmuFit ASC"). GitHub'daki *iOS TestFlight* yedektir. Codemagic yapı numarası UTC tarih-saattir (`YYYYMMDDHHMM`); sürüm `project.pbxproj` → `MARKETING_VERSION`.
