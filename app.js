(function () {
  "use strict";
  const { hesapla, paraYaz } = window.Hesap;
  const $ = (id) => document.getElementById(id);
  const form = $("sayfa");
  const ANAHTAR = "teklif-hazirla";
  const ALANLAR = ["firma", "firmaBilgi", "no", "tarih", "gecerlilik", "musteri", "musteriBilgi", "notlar"];
  let iskonto = "";
  let logo = "";

  const tarih = (gun = 0) => {
    const d = new Date();
    d.setDate(d.getDate() + gun);
    return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, "0")).join("-");
  };

  function satirEkle(s = {}) {
    const tr = document.createElement("tr");
    for (const [alan, ad, deger] of [["aciklama", "Açıklama", ""], ["miktar", "Miktar", "1"], ["fiyat", "Birim fiyat", ""], ["kdv", "KDV %", "20"]]) {
      const td = document.createElement("td");
      td.dataset.ad = ad;
      const girdi = document.createElement("input");
      girdi.dataset.alan = alan;
      girdi.value = s[alan] ?? deger;
      girdi.setAttribute("aria-label", ad);
      if (alan === "aciklama") girdi.placeholder = "Ürün veya hizmet";
      else girdi.inputMode = "decimal";
      td.append(girdi);
      tr.append(td);
    }
    const tutar = document.createElement("td");
    tutar.className = "tutar";
    tutar.dataset.ad = "Tutar";
    const sil = document.createElement("td");
    sil.className = "ekran";
    const dugme = document.createElement("button");
    dugme.type = "button";
    dugme.textContent = "×";
    dugme.setAttribute("aria-label", "Satırı sil");
    dugme.addEventListener("click", () => {
      tr.remove();
      if (!$("satirlar").children.length) satirEkle();
      guncelle();
    });
    sil.append(dugme);
    tr.append(tutar, sil);
    $("satirlar").append(tr);
    return tr;
  }

  const satirlariOku = () =>
    [...$("satirlar").children].map((tr) =>
      Object.fromEntries([...tr.querySelectorAll("input")].map((g) => [g.dataset.alan, g.value]))
    );

  function toplamSatiri(ad, deger, sinif = "") {
    const div = document.createElement("div");
    const dt = document.createElement("dt");
    const dd = document.createElement("dd");
    div.className = sinif;
    dt.append(ad);
    dd.append(deger);
    div.append(dt, dd);
    return div;
  }

  const iskontoGirdi = document.createElement("input");
  iskontoGirdi.inputMode = "decimal";
  iskontoGirdi.setAttribute("aria-label", "İskonto yüzdesi");
  iskontoGirdi.addEventListener("input", () => (iskonto = iskontoGirdi.value));

  function guncelle() {
    const satirlar = satirlariOku();
    const birim = $("birim").value;
    const s = hesapla(satirlar, iskonto);
    [...$("satirlar").children].forEach((tr, i) => (tr.querySelector(".tutar").textContent = paraYaz(s.tutarlar[i], birim)));

    // İskonto kutusu yerinde kalır ki yazarken imleç kaybolmasın.
    let satir = $("iskontoSatiri");
    if (!satir) {
      const etiket = document.createElement("span");
      etiket.append("İskonto % ", iskontoGirdi);
      satir = toplamSatiri(etiket, "");
      satir.id = "iskontoSatiri";
      $("toplamlar").append(satir);
    }
    satir.classList.toggle("bos-gizle", s.indirim === 0);
    satir.querySelector("dd").textContent = s.indirim ? `-${paraYaz(s.indirim, birim)}` : "";
    $("toplamlar").querySelectorAll("div:not(#iskontoSatiri)").forEach((e) => e.remove());
    satir.before(toplamSatiri("Ara toplam", paraYaz(s.araToplam, birim)));
    satir.after(
      ...s.kdv.map((k) => toplamSatiri(`KDV %${k.oran.toLocaleString("tr-TR")}`, paraYaz(k.tutar, birim))),
      toplamSatiri("Toplam", paraYaz(s.toplam, birim), "toplam")
    );
    kaydet(satirlar);
  }

  function kaydet(satirlar) {
    const veri = { satirlar, iskonto, logo, birim: $("birim").value };
    for (const a of ALANLAR) veri[a] = form[a].value;
    try {
      localStorage.setItem(ANAHTAR, JSON.stringify(veri));
    } catch {
      // Tarayıcı izin vermiyorsa (gizli sekme gibi) kaydetmeden devam edilir.
    }
  }

  function doldur(veri) {
    for (const a of ALANLAR) form[a].value = veri[a] ?? "";
    iskonto = iskontoGirdi.value = veri.iskonto ?? "";
    $("birim").value = veri.birim ?? "TRY";
    logoGoster(veri.logo ?? "");
    $("satirlar").replaceChildren();
    (veri.satirlar?.length ? veri.satirlar : [{}]).forEach(satirEkle);
    guncelle();
  }

  function logoGoster(adres) {
    logo = /^data:image\//.test(adres) ? adres : "";
    $("logo").hidden = !logo;
    if (logo) $("logo").src = logo;
    $("logoAlani").classList.toggle("dolu", Boolean(logo));
    $("logoAlani").querySelector("span").hidden = Boolean(logo);
  }

  const yeni = (veri = {}) => ({
    firma: veri.firma,
    firmaBilgi: veri.firmaBilgi,
    logo: veri.logo,
    birim: veri.birim,
    notlar: veri.notlar,
    no: `${tarih().replaceAll("-", "")}-1`,
    tarih: tarih(),
    gecerlilik: tarih(15),
  });

  $("ekle").addEventListener("click", () => {
    satirEkle().querySelector("input").focus();
    guncelle();
  });
  $("logoSec").addEventListener("change", (e) => {
    const [dosya] = e.target.files;
    if (!dosya) return;
    const okuyucu = new FileReader();
    okuyucu.onload = () => {
      logoGoster(okuyucu.result);
      guncelle();
    };
    okuyucu.readAsDataURL(dosya);
  });
  $("temizle").addEventListener("click", () => {
    if (confirm("Müşteri ve satırlar silinip yeni teklif açılsın mı? Firma bilgilerin kalır.")) {
      doldur(yeni({ ...Object.fromEntries(ALANLAR.map((a) => [a, form[a].value])), logo, birim: $("birim").value }));
    }
  });
  $("yazdir").addEventListener("click", () => print());
  form.addEventListener("input", guncelle);
  form.addEventListener("submit", (e) => e.preventDefault());
  $("birim").addEventListener("change", guncelle);

  let kayit = null;
  try {
    kayit = JSON.parse(localStorage.getItem(ANAHTAR));
  } catch {
    kayit = null;
  }
  doldur(kayit ?? yeni());
})();
