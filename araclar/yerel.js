// iOS uygulamasında fotoğrafı paylaşım menüsüyle verir (Fotoğraflar'a kaydet, WhatsApp, Instagram…) ve App Store aboneliğini bağlar
import { Capacitor } from '@capacitor/core';
import { Share } from '@capacitor/share';
import { Filesystem, Directory } from '@capacitor/filesystem';
import { Purchases } from '@revenuecat/purchases-capacitor';
/* global RC_ANAHTAR */ // derle.mjs yazar; boşsa Usta Kart gizli kalır
const HAK = 'usta', varMi = c => HAK in c.entitlements.active;
function magazaKur(apiKey) {
  let hazir = null, haber = () => {}, teklif = {};
  const baglan = () => hazir ??= (async () => { await Purchases.configure({ apiKey }); await Purchases.addCustomerInfoUpdateListener(c => haber(varMi(c))); })().catch(e => { hazir = null; throw e; });
  return {
    async basla(f) { haber = f; try { await baglan(); haber(varMi((await Purchases.getCustomerInfo()).customerInfo)); } catch { /* çevrimdışı */ } },
    async paketler() {
      await baglan(); const o = (await Purchases.getOfferings()).current; teklif = { yil: o?.annual, ay: o?.monthly, hafta: o?.weekly };
      const l = Object.entries(teklif).filter(([, p]) => p).map(([sure, p]) => ({ sure, fiyat: p.product.priceString, tutar: p.product.price, aylik: sure === 'yil' ? p.product.pricePerMonthString : null }));
      if (!l.length) throw Error('teklif boş'); return l;
    },
    async al(sure) {
      try { await baglan(); const v = varMi((await Purchases.purchasePackage({ aPackage: teklif[sure] })).customerInfo); haber(v); return v ? 'oldu' : 'bekliyor'; }
      catch (e) { return e.userCancelled || e.data?.userCancelled || String(e.code) === '1' ? 'vazgecti' : String(e.code) === '20' ? 'bekliyor' : 'hata'; }
    },
    async geri() { await baglan(); const v = varMi((await Purchases.restorePurchases()).customerInfo); haber(v); return v; }
  };
}
if (Capacitor.isNativePlatform()) window.Yerel = {
  magaza: RC_ANAHTAR ? magazaKur(RC_ANAHTAR) : null,
  async paylas(blob, ad, yazi) {
    const data = await new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result.split(',')[1]); r.onerror = no; r.readAsDataURL(blob); });
    const { uri } = await Filesystem.writeFile({ path: ad, data, directory: Directory.Cache });
    try { await Share.share({ files: [uri], ...(yazi ? { text: yazi } : {}) }); } catch (e) { if (!/cancel/i.test(e?.message || e)) throw e; } // vazgeçmek hata değil
  }
};
