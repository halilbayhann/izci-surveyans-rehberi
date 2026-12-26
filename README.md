# İZCİ Sürveyans Rehberi

Hastanede ya da ilçe sağlıkta bulaşıcı hastalık sürveyansına yeni başlayan kişi için adım adım rehber. Tek HTML dosyasıdır, internet istemez.

> Resmî belge değildir. İl ve ilçe sağlık müdürlüğünün yazısı farklıysa o geçerlidir. Tedavi, aşı ve ilaç kararı hekimindir. Hazır belgeler ve kartlar taslaktır.

## Kullanmak için

İnternetten açmak için: **https://halilbayhann.github.io/izci-surveyans-rehberi/**

İnternetsiz kullanmak için `İzci Sürveyans Rehberi.html` dosyasını indir, çift tıkla. Kurulum yok. Edge ya da Chrome yeterlidir.

Yazdığın kayıtlar yalnız o tarayıcıda durur. Tarayıcı verisi silinirse kaybolur; **Telefon ve notlar** sayfasından ara sıra yedek al.

## İçinde ne var?

| Bölüm | Ne işe yarar? |
|---|---|
| Günlük iş | Bildirim çizelgesi, örnek takibi, kontrol listeleri, mevsim takvimi |
| Vaka geldiğinde | 30 hastalık kartı, belirtiden bulma, karşılaştırma, 376 tanı kodu, kümelenme |
| Örnek ve korunma | Kap, ısı ve süre tablosu, paketleme, pozitif sonuç, izolasyon, temaslı personel, sevk |
| Öğren | Yönerge ve görevlendirme, İZCİ ekranları, HBYS adımları, formlar, ABE ve C4 sinyali |
| Ölç ve çöz | Hastalık Raporları, performans oranları, sorunlar ve çözümler, örnek olaylar |
| Ekibine anlat | 14 slaytlık hekim sunumu, 8 duvar kartı |
| Çalış ve ara | Soru kartları, 84 soruluk sınav, sözlük, kaynaklar |

Ayrıca 13 hazır belge vardır (görevlendirme yazısı, teslim tutanağı, sevk formu, devir notu gibi). Emin olunamayan konular rehberin **Kaynaklar ve sınırlar** sayfasında tek tek yazılıdır.

## Değiştirmek için

Kaynak dosyalar `src` klasöründedir. Python 3.10 ya da üstü yeter, ek paket gerekmez.

```
python derle.py            HTML'i proje klasörüne üretir
python derle.py --yayin    yan klasördeki Uygulamalar içine de kopyalar
python test/test.py CIKTI  565 denetim, yaklaşık 2 dakika (Windows ve Edge gerekir)
```

`CIKTI`, ekran görüntülerinin yazılacağı klasördür. İçinde `izci-test` adlı bir alt klasör açılır ve her çalıştırmada yenilenir.

| Dosya | İçeriği |
|---|---|
| `hastaliklar.js`, `detay1.js` – `detay4.js` | Hastalık kartları |
| `veri.js`, `icd.json` | Sorunlar, sözlük, sınav, listeler, tanı kodları |
| `numune.js`, `korunma.js` | Örnek, izolasyon, personel, sevk, mevsim |
| `yonerge.js`, `raporlar.js`, `cizelge.js`, `sunum.js`, `duvar.js` | Kendi adındaki sayfalar |
| `uygulama.js`, `klinik.js` | Menü, arama, araçlar, kart ekranı |
| `govde.html`, `ekler.html`, `ekler2.html`, `stil.css` | Sayfa metinleri ve görünüm |

## Gizlilik

Depoda ve rehberde gerçek hasta, personel ya da kurum bilgisi yoktur; örnekler uydurmadır. Çizelgeden aldığın yedek ve listeleri bu depoya koyma.
