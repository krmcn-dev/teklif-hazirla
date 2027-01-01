# Teklif Hazırla

Esnaf ve serbest çalışanlar için fiyat teklifi hazırlama aracı. Kâğıdın üstüne yazar gibi doldurursun, toplamlar kendiliğinden hesaplanır, PDF olarak kaydedersin.

![Ekran görüntüsü](ekran.png)

## Çalıştırma

`index.html` dosyasını tarayıcıda aç. Üyelik ve internet gerekmez.

## Özellikler

- A4 sayfa üzerinde doğrudan düzenleme
- Her satırda ayrı KDV oranı, genel iskonto
- Firma logosu ekleme
- TL, dolar ve euro
- Yazdırma ve PDF kaydetme; boş alanlar ve düğmeler çıktıda görünmez
- Firma bilgilerin bir sonraki teklif için hatırlanır

Tutarlar kuruş cinsinden tam sayı olarak hesaplanır, bu yüzden ondalık yuvarlama hatası birikmez. İskonto KDV'den önce düşülür.

Bu araç fiyat teklifi içindir, fatura yerine geçmez. Bilgiler yalnızca kullandığın tarayıcıda durur.

## Testler

```bash
node --test
```
