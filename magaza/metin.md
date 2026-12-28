# EmuKil: App Store kaydı

| Alan | Değer |
|---|---|
| Paket kimliği | `com.emukil.app` |
| Ad | EmuKil: Çömlek Atölyesi |
| Alt başlık | Kile şekil ver, boya, sakla |
| Kategori | Oyunlar → Sıradan (Casual), Simülasyon |
| Fiyat | Ücretsiz, isteğe bağlı Usta Kart aboneliği |
| Dil | Türkçe |
| Cihaz | iPhone, iOS 16+ |
| Gizlilik adresi | https://halilcuneytturhan.github.io/emukil/privacy.html |
| Destek adresi | https://halilcuneytturhan.github.io/emukil/ |
| SKU | `emukil` |
| Telif (Copyright) | Diğer Emu uygulamalarındakiyle aynı |
| Ülkeler | AB, Çin, Güney Kore ve Vietnam kapalı (EmuTamir ile aynı) |
| Ekran görüntüleri | `iphone_6.9/` (1320 x 2868) ve `iphone_6.3/` (1206 x 2622), 10'ar kare, adlarındaki sırayla |

**Anahtar kelimeler** (en çok 100 karakter):
`çömlek,vazo,seramik,kil,çark,boyama,rahatlatıcı,kapadokya,çini,sanat,tasarım,sakin,hobi,el işi`

**Tanıtım metni:** Çark dönüyor, kil hazır. Kapadokya manzarasına karşı ilk vazonu yap.

**Açıklama:**

Ellerini kile daldır. Dönen çarkta parmağınla şekil ver, fırınla, boya ve kendi rafına koy.

- Kili yana çek genişlesin, yukarı çek uzasın
- Fırça, bant ve lale, yıldız, balık gibi motiflerle içini de dışını da süsle
- Mat, saten ya da parlak sır seç
- Şafak, yağmur ve gece: üç ayrı atölye havası
- Her gün yeni bir müşteri: istediği şekli, rengi ve motifi tuttur, altın kazan
- Altınla atölyeni donat: bakır ibrik, kilim, gaz lambası, nazar boncuğu
- Vazonu şık bir kartla arkadaşına gönder
- Gerçeğini yapmak istersen ölçülü tasarım kâğıdını al: kesit, çap, hacim, desen ve renkler

Hesap yok, reklam yok, internetsiz de oynanır.

ÜCRETSİZ
Çark, fırın, 14 renk, 7 motif, üç sır, günün siparişi, atölye eşyaları, tasarım kâğıdı, üç atölye havası ve sınırsız raf. Lale, yıldız ve balık motifleri oyunda kazandığın altınla açılır.

USTA KART
İsteğe bağlı abonelik: haftalık, aylık ya da yıllık. İznik'ten Kapadokya'ya 8 koleksiyonda 24 yeni motif ve 32 yeni renk (ilki hemen, sonra her hafta biri açılır), ışıkta renk değiştiren sedef sır ve altın harcamadan açılan motifler.
Ödeme, onayladığında Apple hesabından alınır. Dönem bitmeden en az 24 saat önce iptal edilmezse abonelik aynı fiyattan yenilenir. App Store hesabındaki Abonelikler'den yönetir, iptal edersin. Abonelik biterse yaptığın vazolar sende kalır.

Gizlilik: https://halilcuneytturhan.github.io/emukil/privacy.html
Şartlar: https://www.apple.com/legal/internet-services/itunes/dev/stdeula/

**Uygulama gizliliği:** Purchase History (RevenueCat). Amaç: App Functionality. Kimliğe bağlı: Hayır. Takip: Hayır.

**Yaş derecelendirmesi:** Bütün sorulara "Hayır / None".

**Şifreleme:** Info.plist'te bildirildi, soru çıkmaz.

**İnceleme notu (İngilizce yapıştır):**

> PURPOSE AND AUDIENCE: EmuKil is a calm single-player pottery game for people who enjoy relaxing, creative play. The player shapes clay on a spinning wheel, fires it, paints it and builds a shelf of their own vases.
>
> HOW TO USE: No account or login is needed. Tap the large orange button on the home screen to start; a short guide (it can be skipped) explains every button the first time. Drag the clay sideways to widen it and upward to raise it, tap the flame button to fire it, paint it, then tap the check button to put it on the shelf. The share button on a finished vase shows a picture card and a measured design sheet (dimensions for making the vase in real clay); both open the iOS share sheet. The "Günün siparişi" card on the home screen is a daily order: match the requested shape, colour and pattern to earn coins. The coin button (top left of the home screen) opens workshop decorations bought with those coins.
>
> SUBSCRIPTION: The optional auto-renewable subscription "Usta Kart" (weekly, monthly, yearly) is opened from "Usta Kart" on the home screen or the crown button (top right) during play. It unlocks 8 pattern collections (24 patterns, 32 colours; the first immediately, then one each week), a pearl glaze, and the three coin patterns. Restore, manage, privacy policy and terms links are on the same page. Coins are earned only by playing and are never sold.
>
> EXTERNAL SERVICES: Apple In-App Purchase, and RevenueCat to verify purchases with an anonymous ID. There is no other server, no AI service, no ads, no analytics and no tracking. The game works offline.
>
> REGIONAL DIFFERENCES: None. The app has the same features and content in every region where it is available. The interface is in Turkish.
>
> REGULATED INDUSTRY / THIRD-PARTY MATERIAL: The app is not in a regulated industry. The sound recordings are CC0 or MIT licensed and the fonts are under the SIL Open Font License.
>
> USER CONTENT: Vases stay on the device. There is no user-generated content shared inside the app, no chat and no social features.

## Abonelik kurulumu

1. App Store Connect → Subscriptions: grup **Usta Kart**, üç ürün, hepsi Level 1. Oyun fiyatı mağazadan okur.

   | Ürün kimliği | Görünen ad | Süre | Türkiye fiyatı |
   |---|---|---|---|
   | `emukil_usta_weekly` | Usta Kart Haftalık | 1 hafta | ₺29,99 |
   | `emukil_usta_monthly` | Usta Kart Aylık | 1 ay | ₺109,99 |
   | `emukil_usta_yearly` | Usta Kart Yıllık | 1 yıl | ₺899,99 |

   Açıklama (hepsi): `8 koleksiyon, 32 renk ve sedef sır`. İnceleme görseli: `magaza/abonelik_inceleme.png`.
2. RevenueCat: iOS uygulaması `com.emukil.app`, entitlement kimliği **`usta`**, üç ürün de ona bağlı.
3. RevenueCat → Offerings: geçerli (current) teklifte **Weekly**, **Monthly** ve **Annual** paketleri.
4. `appl_` ile başlayan anahtar Codemagic'te `emukil_yayin` grubuna `REVENUECAT_IOS_KEY` adıyla girilir.
