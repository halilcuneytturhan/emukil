# EmuKil: devam notu

Son güncelleme: 28 Aralık 2026, 23:50. Önce bunu, sonra `CLAUDE.md`'yi (kurallar) oku. Depo herkese açık: buraya e-posta, telefon, anahtar yazma.

## Şu an neredeyiz
- Oyun, mağaza sayfası ve abonelikler hazır. **Apple'a henüz gönderilmedi.** Kullanıcı önce iPhone'da deneyecek.
- **2. build Codemagic'te sırada** (commit `a7d63d3`, ana sayfa ve ilk oyun rehberi içinde): https://codemagic.io/app/6b329accdace794d8e331c68/build/6b32cb2cddf4d4e19cd2f6c7. Not yazılırken boş makine bekliyordu; sonucu bilinmiyor.
- App Store Connect'te sürüme bağlı olan hâlâ **eski build**: 1.0.0 (202612281911). Onda ana sayfa ve rehber yok.

## Sıradaki işler
1. 2. build'e bak. Yeşilse Apple'ın işlemesini bekle (TestFlight'ta "Ready to Submit"). Kırmızıysa günlüğü okuyup düzelt.
2. Sürüm sayfasında (1.0) eski build'i kaldır, yenisini ekle, Save. Sonra sayfayı yenileyip bağlı olanı ve ikonu doğrula.
3. Kullanıcı TestFlight'tan yeni build'i iPhone'da dener ve **ekran kaydı** alır: açılış, ana sayfa, rehber, bir vazo (şekil, fırın, boya, raf), taç düğmesi ve üç fiyat, deneme satın alması (para çekilmez), sedef sır ve yeni motifler, "Satın alımı geri yükle". Takılma, ısınma, ses, fotoğraf ve kapatıp açınca rafın durması da bakılacak.
4. Kaydı sürüm sayfasında App Review Information → Attachment'a ekle.
5. **Kullanıcının açık onayıyla** TEK gönderim: önce sürüm sayfasında Add for Review (açılan paneli göndermeden kapat), sonra "Usta Kart" grubu, sonra üç abonelik. Gönderimde **Items = 5** olmalı. Yayın elle: onaydan sonra da kullanıcı demeden mağazaya çıkmaz.

## Yerler
| Ne | Nerede |
|---|---|
| Kod | `C:\Users\cavus\Desktop\Emu Technologies\emukil`, GitHub `halilcuneytturhan/emukil` |
| Dal | **`claude/usta-abonelik`** (en güncel). `main` geride: `7108c1d`. GitHub'ın varsayılan dalı eski `claude/clever-feynman-pual2r`; oradan başlama |
| Codemagic | uygulama `6b329accdace794d8e331c68`, iş akışı *iOS TestFlight*. Settings → dal `claude/usta-abonelik` → Start new build. Kendiliğinden başlamaz |
| App Store Connect | uygulama `6852777394`, `com.emukil.app`, "EmuKil: Çömlek Atölyesi"; abonelik grubu `22766479` |
| Sürüm sayfası | https://appstoreconnect.apple.com/apps/6852777394/distribution/ios/version/inflight |
| TestFlight | iç test grubu `emugroup`, 2 kişi. 1. build bir iPhone 13'e (iOS 26.5) kuruldu |
| RevenueCat | proje `ee85c45e`; hak `usta`, teklif `default` |
| Gizlilik ve destek | GitHub Pages, `main` dalı `docs/` klasörü |
| Kardeş projeler | aynı üst klasörde: `emutamir`, `emukent`, `emufit`, `emuastro` |

RevenueCat anahtarı Codemagic'te `emukil_yayin` grubunda, adı `REVENUECAT_IOS_KEY`. Profil `emukil_appstore` (15 Aralık 2027'ye kadar), sertifika `emufit_distribution`. Hepsi girildi, yeniden yapılacak bir şey yok.

## Yapılanlar
- Oyun: şekil, fırın, içe ve dışa boyama, raf, siparişler, üç ortam, gerçek sesler. Vazolar cihazda (IndexedDB); **database gerekmiyor**, hesap yok.
- **Ana sayfa** (kullanıcı isteği, 28 Aralık): açılıştan sonra EmuKent ve EmuTamir'deki gibi giriş ekranı gelir. Arkada raftaki son vazo ya da örnek vazo döner. Oyna / Devam et, Raf, Usta Kart, ortam, ses. Oyundaki ev düğmesi geri döner, yarım iş saklanır. Kod: `js/game.js` "Ana sayfa" bölümü.
- **İlk oyun rehberi** (kullanıcı isteği, 28 Aralık): `js/rehber.js`. Şekil (13 adım), boya (10) ve biten vazo (5) ekranında düğmeleri tek tek anlatır; atlanır, bir kez çıkar, ana sayfadaki soru işaretiyle yeniden açılır. Yeni düğme eklenirse rehbere de adım ekle.
- **Usta Kart** aboneliği: 8 haftalık koleksiyon (24 motif, 32 renk), sedef sır, altınlı motifler. Kullanıcının seçtiği fiyatlar: haftalık ₺29,99, aylık ₺109,99, yıllık ₺899,99. Üçü de App Store Connect'te "Prepare for Submission".
- Mağaza sayfası: alt başlık, kategori, yaş 4+, ücretsiz, 145 ülke, açıklama, anahtar kelimeler, iki boyda 9'ar görsel, iletişim bilgisi, elle yayın. App Privacy yayınlandı (Purchase History, kimliğe bağlı değil, takip yok). İnceleme notu ana sayfa ve rehbere göre güncellendi. Metinlerin aslı `magaza/metin.md`.
- Mağaza görselleri ana sayfa eklenmeden çekildi: oyun içinde soldaki küçük ev düğmesi görünmüyor, sipariş halkası biraz daha yukarıda. Yenilemek istenirse `npm run magaza`, sonra 18 görsel yeniden yüklenir.

## Kardeş uygulamalardan dersler
- EmuFit ve EmuAstro 2.1'den döndü: Apple gerçek iPhone'da çekilmiş ekran kaydı istedi.
- Çok sayıda benzer Emu uygulaması 4.3(a) "spam" reddi riski taşır; kullanıcı biliyor.
- İlk abonelikler sürümle **aynı** gönderimde gitmeli.
- Yeni sertifika oluşturma, var olan kullanılır. Ücretli uygulama sözleşmesi, banka ve vergi tamam.
- Satın alma çalışmazsa önce RevenueCat'te uygulamanın "Valid credentials" durumuna bak. Yeni aboneliklerin fiyatı Apple'da geç görünebilir.

## Test
- `npm test`: sekiz bölüm (ev, rehber, sekil, boya, raf, kamera, ic, usta). 28 Aralık'ta `a7d63d3` ile hepsi geçti; tarayıcıda ve örnek mağazayla.
- Playwright depoda kurulu değil, ayrıca gerekir. Bölümler birlikte koşabilir, en çok üçü aynı anda: `node araclar/test.cjs ev 8407`.
- **Denenmedi:** 2. build, gerçek iPhone'da oyun, gerçek ya da deneme satın alması. GitHub'daki *iOS kontrol* ana sayfa ve rehberden sonra çalıştırılmadı.

## Çalışma biçimi
Kullanıcı Türkçe ve samimi konuşur, işlerin baştan sona yapılmasını ister. Şifre ve anahtarı kendisi girer. Apple'a gönderim, fiyat ve ücretli işlem için önce onayı alınır.
