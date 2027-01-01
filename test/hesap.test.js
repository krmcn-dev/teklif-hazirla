const test = require("node:test");
const assert = require("node:assert/strict");
const { hesapla, paraYaz } = require("../hesap.js");

test("tutar, KDV ve genel toplam", () => {
  const s = hesapla([{ miktar: 2, fiyat: 1500, kdv: 20 }, { miktar: 1, fiyat: 400, kdv: 10 }]);
  assert.deepEqual(s.tutarlar, [300000, 40000]);
  assert.equal(s.araToplam, 340000);
  assert.deepEqual(s.kdv, [{ oran: 10, tutar: 4000 }, { oran: 20, tutar: 60000 }]);
  assert.equal(s.toplam, 404000);
});

test("iskonto KDV'den önce düşülür", () => {
  const s = hesapla([{ miktar: 1, fiyat: 1000, kdv: 20 }], 10);
  assert.equal(s.indirim, 10000);
  assert.equal(s.kdv[0].tutar, 18000);
  assert.equal(s.toplam, 108000);
});

test("ondalık hatası birikmez", () => {
  const s = hesapla(Array.from({ length: 10 }, () => ({ miktar: 1, fiyat: 0.1, kdv: 0 })));
  assert.equal(s.toplam, 100);
  assert.equal(hesapla([{ miktar: 1, fiyat: 1.005, kdv: 0 }]).toplam, 101);
});

test("virgüllü sayı kabul edilir, boş ve hatalı değer sıfır sayılır", () => {
  assert.equal(hesapla([{ miktar: "2,5", fiyat: "10,20", kdv: "" }]).toplam, 2550);
  assert.equal(hesapla([{ miktar: "", fiyat: "abc", kdv: 20 }, { miktar: -3, fiyat: 5, kdv: 20 }]).toplam, 0);
  assert.equal(hesapla([{ miktar: 1, fiyat: 10, kdv: 0 }], 250).toplam, 0);
});

test("binlik ayracı doğru okunur", () => {
  const tl = (fiyat) => hesapla([{ miktar: 1, fiyat, kdv: 0 }]).toplam / 100;
  assert.equal(tl("6.750"), 6750);
  assert.equal(tl("1.234.567,89"), 1234567.89);
  assert.equal(tl("12.5"), 12.5);
  assert.equal(tl(1.125), 1.13);
});

test("para biçimi Türkçe", () => {
  assert.match(paraYaz(123456789), /1\.234\.567,89/);
});
