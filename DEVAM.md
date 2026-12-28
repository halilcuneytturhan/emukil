# EmuKil: devam notu

Son güncelleme: 29 Aralık 2026, 01:00. Önce bunu, sonra `CLAUDE.md`'yi (kurallar) oku. Depo herkese açık: buraya e-posta, telefon, anahtar yazma.

## Şu an neredeyiz
- Oyun, mağaza sayfası ve abonelikler hazır. **Apple'a henüz gönderilmedi.** Kullanıcı önce iPhone'da deneyecek.
- **2. build hazır: 1.0.0 (202612282054)**, commit `a7d63d3`, ana sayfa ve ilk oyun rehberi içinde. Codemagic yeşil, Apple işledi, TestFlight'ta "Ready to Submit" ve `emugroup`a açık.
- App Store Connect'te 1.0 sürümüne **bu yeni build bağlı** (kaydedildi, sayfa yenilenip doğrulandı). Eski 202612281911 çıkarıldı.
- **3. build gerekiyor.** 2. build'den sonra yapılanlar: (1) hız düzeltmesi: `pace` çözünürlük kararını ana sayfada bir kez verip yavaş telefonda oyunu 2x'te bırakabiliyordu, artık yalnız oyun sırasında ölçülür; (2) Usta Kart ekranı EmuTamir'le aynı düzene getirildi (kullanıcı isteği); (3) günün siparişi, atölye eşyaları, markalı paylaşım kartı ve ölçülü tasarım kâğıdı (kullanıcı isteği); (4) oyun ekranı yeniden düzenlendi (kullanıcı isteği): altta çini kenarlı tezgâh, yazılı düğmeler, seçili renkle çizilen karolar, uzun ekranda araçlar tezgâhın üstünde yatay şerit, ev düğmesi üst sırada; (5) canlı atölye (kullanıcı isteği): titreyen lamba alevi ve ışığı, çay dumanı, sallanan nazar, çarkla dönen kil parçaları ve akıntılar; (6) pil: ana sayfada, vazoya bakarken ve 12 sn dokunulmayınca saniyede 30 kare çizilir.

## Sıradaki işler
1. Değişiklikleri gönder, Codemagic'te 3. build'i başlat, işlenince sürüm sayfasında 2. build'in yerine bağla.
2. App Store Connect'te üç aboneliğin inceleme görselini yeni `magaza/abonelik_inceleme.png` ile değiştir (eski ekranı gösteriyor).
3. App Store Connect'te açıklamayı ve inceleme notunu `magaza/metin.md`'deki yeni hâliyle değiştir (günün siparişi, eşyalar, tasarım kâğıdı, paylaş düğmesi). Ekran görüntüleri de yenilendi: iki boyda 10'ar kare, eskileri silip yenilerini yükle. `docs/index.html` yeni soruyu `main`e geçince gösterir.
4. Kullanıcı TestFlight'tan 3. build'i iPhone'da dener ve **ekran kaydı** alır: açılış, ana sayfa, rehber, bir vazo (şekil, fırın, boya, raf), taç düğmesi ve üç fiyat, deneme satın alması (para çekilmez), sedef sır ve yeni motifler, "Satın alımı geri yükle". Takılma, ısınma, ses, günün siparişi, dükkân, "Gönder" ile "Yalnız görseli kaydet" ve kapatıp açınca rafın durması da bakılacak.
5. Kaydı sürüm sayfasında App Review Information → Attachment'a ekle.
6. **Kullanıcının açık onayıyla** TEK gönderim: önce sürüm sayfasında Add for Review (açılan paneli göndermeden kapat), sonra "Usta Kart" grubu, sonra üç abonelik. Gönderimde **Items = 5** olmalı. Yayın elle: onaydan sonra da kullanıcı demeden mağazaya çıkmaz.
7. Yayından sonra LinkedIn yazısı: `magaza/linkedin.md`. Kartlardaki QR ve bağlantı da ancak yayından sonra açılır.

## Yerler
| Ne | Nerede |
|---|---|
| Kod | `C:\Users\cavus\Desktop\Emu Technologies\emukil`, GitHub `halilcuneytturhan/emukil` |
| Dal | **`claude/usta-abonelik`** (en güncel). `main` geride: `7108c1d`. GitHub'ın varsayılan dalı eski `claude/clever-feynman-pual2r`; oradan başlama |
| Codemagic | uygulama `6b329accdace794d8e331c68`, iş akışı *iOS TestFlight*. Settings → dal `claude/usta-abonelik` → Start new build. Kendiliğinden başlamaz. Sonuç girişsiz de görünür: `gh api repos/halilcuneytturhan/emukil/commits/<commit>/check-runs` |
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
- **Günün siparişi** (`js/gunluk.js`): her gün bir müşteri belli şekil, renk ve motif ister; 24 müşteri, 14 şekil, çevrimdışı. Şekil fırına verirken (en az %60), renk (dış yüzün %2'si, bir sıra motif yeter) ve motif rafa kaldırırken bakılır; 30-50 altın. Sipariş yarım işle birlikte saklanır (`gunIs`). Yalnız ücretsiz ya da açılmış motif ister.
- **Atölye eşyaları** (`js/esya.js`): 7 eşya, 60-450 altın, sahnede 3B durur, kaldırılıp geri konur. Hareketler `canlan` içinde; lambanın ışığı fırının ışık kaynağını kullanır, ek ışık yok. Kullanıcı uygulamanın küçük kalmasını ve az pil yemesini istiyor (oyun dosyaları 2,2 MB).
- **Paylaşım** (`js/paylas.js`): 1080x1350 kart (logo, vazo adı, App Store QR'ı) ve A4 tasarım kâğıdı (kesit, pişmiş ve yaş ölçüler, hacim, desen açılımı, renkler). Boy 4-60 cm seçilir ve vazoyla saklanır.
- **Usta Kart** aboneliği: 8 haftalık koleksiyon (24 motif, 32 renk), sedef sır, altınlı motifler. Kullanıcının seçtiği fiyatlar: haftalık ₺29,99, aylık ₺109,99, yıllık ₺899,99. Üçü de App Store Connect'te "Prepare for Submission".
- Mağaza sayfası: alt başlık, kategori, yaş 4+, ücretsiz, 145 ülke, açıklama, anahtar kelimeler, iki boyda 9'ar görsel (eski düzen; yenileri `magaza/`da), iletişim bilgisi, elle yayın. App Privacy yayınlandı (Purchase History, kimliğe bağlı değil, takip yok). İnceleme notu ana sayfa ve rehbere göre güncellendi. Metinlerin aslı `magaza/metin.md`.
- Test ve afiş betikleri kile ekran yeriyle dokunur; tezgâhın yüksekliği değişirse `araclar/test.cjs`teki dokunma yerlerini de kaydır.

## Kardeş uygulamalardan dersler
- EmuFit ve EmuAstro 2.1'den döndü: Apple gerçek iPhone'da çekilmiş ekran kaydı istedi.
- Çok sayıda benzer Emu uygulaması 4.3(a) "spam" reddi riski taşır; kullanıcı biliyor.
- İlk abonelikler sürümle **aynı** gönderimde gitmeli.
- Yeni sertifika oluşturma, var olan kullanılır. Ücretli uygulama sözleşmesi, banka ve vergi tamam.
- Satın alma çalışmazsa önce RevenueCat'te uygulamanın "Valid credentials" durumuna bak. Yeni aboneliklerin fiyatı Apple'da geç görünebilir.

## Test
- `npm test`: on bir bölüm (ev, rehber, sekil, boya, raf, kamera, ic, usta, hiz, gunluk, paylas). `hiz` yavaş telefonu taklit eder, çözünürlük kararına bakar.
- Playwright depoda kurulu değil, ayrıca gerekir. Bölümler birlikte koşabilir, en çok üçü aynı anda: `node araclar/test.cjs ev 8407`. Yazılımla çizimde (swiftshader) uzun bölümlerde Chrome sekmesi çökebiliyor; `--use-angle=d3d11` ile çökmüyor ve hızlı.
- GitHub *iOS kontrol* `a7d63d3` ile geçti (çalışma `52382496716`).
- **Denenmedi:** gerçek iPhone'da oyun, gerçek ya da deneme satın alması; 2. build'den sonraki bütün ekranlar simülatörde; iPhone paylaşım menüsünde görselle yazının birlikte gitmesi.

## Çalışma biçimi
Kullanıcı Türkçe ve samimi konuşur, işlerin baştan sona yapılmasını ister. Şifre ve anahtarı kendisi girer. Apple'a gönderim, fiyat ve ücretli işlem için önce onayı alınır.
