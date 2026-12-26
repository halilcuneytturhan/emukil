// iOS uygulamasında fotoğrafı paylaşım menüsüyle verir (Fotoğraflar'a kaydet, WhatsApp, Instagram…)
import { Capacitor } from '@capacitor/core';
import { Share } from '@capacitor/share';
import { Filesystem, Directory } from '@capacitor/filesystem';
if (Capacitor.isNativePlatform()) window.Yerel = {
  async paylas(blob, ad) {
    const data = await new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result.split(',')[1]); r.onerror = no; r.readAsDataURL(blob); });
    const { uri } = await Filesystem.writeFile({ path: ad, data, directory: Directory.Cache });
    try { await Share.share({ files: [uri] }); } catch (e) { if (!/cancel/i.test(e?.message || e)) throw e; } // vazgeçmek hata değil
  }
};
