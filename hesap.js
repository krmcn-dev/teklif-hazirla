// Teklif tutarları. Yuvarlama hatası olmaması için bütün tutarlar kuruş (tam sayı) olarak tutulur.
(function (kok) {
  "use strict";

  // Türkçe yazımı anlar: "6.750" ve "1.234,50" içindeki nokta binlik ayracıdır.
  const sayi = (d) => {
    let t = String(d ?? "").trim();
    if (typeof d !== "number" && (t.includes(",") || /^\d{1,3}(\.\d{3})+$/.test(t))) t = t.replaceAll(".", "").replace(",", ".");
    const n = Number(t);
    return Number.isFinite(n) && n > 0 ? n : 0;
  };
  const kurus = (tl) => Math.round(sayi(tl) * 100 + 1e-6);

  // satirlar: [{miktar, fiyat, kdv}], iskonto: yüzde
  function hesapla(satirlar, iskonto = 0) {
    const oran = Math.min(100, sayi(iskonto)) / 100;
    const kdvler = new Map();
    let araToplam = 0;
    let indirim = 0;
    const tutarlar = satirlar.map((s) => {
      const tutar = Math.round(sayi(s.miktar) * kurus(s.fiyat));
      const pay = Math.round(tutar * oran);
      araToplam += tutar;
      indirim += pay;
      const k = sayi(s.kdv);
      kdvler.set(k, (kdvler.get(k) || 0) + tutar - pay);
      return tutar;
    });
    const kdv = [...kdvler]
      .filter(([o, matrah]) => o > 0 && matrah > 0)
      .sort((a, b) => a[0] - b[0])
      .map(([o, matrah]) => ({ oran: o, tutar: Math.round((matrah * o) / 100) }));
    const matrah = araToplam - indirim;
    return { tutarlar, araToplam, indirim, matrah, kdv, toplam: matrah + kdv.reduce((t, k) => t + k.tutar, 0) };
  }

  function paraYaz(kurusTutar, birim = "TRY") {
    return new Intl.NumberFormat("tr-TR", { style: "currency", currency: birim }).format(kurusTutar / 100);
  }

  const api = { hesapla, paraYaz };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else kok.Hesap = api;
})(typeof window !== "undefined" ? window : globalThis);
