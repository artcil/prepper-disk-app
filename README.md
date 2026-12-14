# 🛡️ Acil Durum Offline Mobile Prepper Disk — Çevrimdışı Afet ve Hayatta Kalma Kütüphanesi (Offline PWA)

> **"İnternet çöktüğünde, baz istasyonları sustuğunda ve elektrikler kesildiğinde hayat kurtaran bilgi cebinizde kalsın."**

## 🌍 Bu Proje Nedir ve Neden Yapıldı?

**Acil Durum Offline Mobile Prepper Disk (Prepper Disk)**, büyük depremler, seller, siber saldırılar veya uzun süreli elektrik/internet kesintilerinde **Android ve iOS telefonlarda %100 çevrimdışı (uçak modunda bile)** çalışması için geliştirilen açık kaynaklı bir mobil web uygulamasıdır (PWA).

* **Canlı Bağlantı Göstergesi & Kurulum/Kaldırma:** Üst barda gerçek zamanlı **`🟢 ONLINE` / `🔴 OFFLINE`** ayrımı ve tek tuşla **`📲 Telefona Yükle`** / **`🗑️ Kaldır & Verileri Sil`** desteği.

Bu proje hiçbir ticari amaç, reklam veya abonelik olmadan **tamamen hayrına, insanlık ve afet hazırlığı yararına** açık kaynak (MIT Lisansı) olarak başlatılmıştır. Amacımız; afet öncesi herkesin telefonuna tek tıkla indirebileceği, şarj dostu (AMOLED siyahı), panik anında saniyeler içinde doğru müdahaleye ulaştıran ortak bir dijital sığınak oluşturmaktır.

**Yazılımcı, sağlıkçı, telsiz amatörü, GIS/harita uzmanı veya çevirmen arkadaşlarımızın** projeyi çatallayıp (fork) geliştirmesine, daha ileri sürümlerini üretmesine ve eksik veri paketlerini tamamlamasına sonuna kadar açığız!

---

*English summary: **Prepper Disk** is a free, zero-ads, 100% offline-first Progressive Web App (Android & iOS) built for earthquakes, blackouts, and communication blackouts. It includes panic triage, step-by-step first aid & CBRN protocols, Web Audio rubble beacon/CPR metronome/whistle, GPS/MGRS/compass navigation, radio cockpit, modular pre-disaster downloads, an offline Wikipedia reader, and a zero-quota External USB-C/OTG storage bridge. Released under MIT for humanitarian benefit — contributors are warmly welcome!*

---

## 📲 Telefona Kurulum ve Canlı Test (Ücretsiz)

Canlı adres: **`https://artcil.github.io/prepper-disk-app/`**

1. **Android (Chrome / Edge):** Linki açın → Sağ üst `⋮` menüsünden **"Uygulamayı yükle"** (veya *"Ana ekrana ekle"*) seçin.
2. **iPhone / iPad (Mutlaka Safari ile):** Linki **Safari**'de açın → Alt ortadaki **Paylaş (`⬆️`)** simgesine dokunun → **"Ana Ekrana Ekle"** deyin.
3. **Çevrimdışı Test:** Uygulamayı ana ekrandan bir kez açın (üstte **`🟢 OFFLINE OK`** yanar, çekirdek önbelleğe kilitlenir). Ardından telefonunuzu **Uçak Moduna** alıp uygulamayı tekrar açarak tüm araçları test edebilirsiniz.

---

## ✨ Temel Özellikler (v2.0)

### 🚨 1. Panik Anı İlk Yardım, İlaç Rehberi & Sabit Kimlik (ICE)
* **Etkileşimli `EVET / HAYIR` Triyaj Akışı:** Şok anında 3 dokunuşla doğru hayati müdahaleye yönlendirir.
* **💊 Çevrimdışı İlaç & Etken Madde Rehberi (`💊 İlaç Ara`):** Dışarıda bulunan bir ilacın Türkiye marka veya etken madde adıyla (*Parol, Augmentin, Arveles, Ventolin, Batikon, İnsülin vb.* — 46 etken madde, 120+ marka) ne işe yaradığını ve kritik yasaklarını internet olmadan anında gösterir.
* **🪪 ACİL Altında Sabit Kimlik Kartı (ICE):** Bilinç kaybında ilk müdahale ekibinin görmesi için sabit özet kart ve tek tıkla `1080×1920` kilit ekranı / ekran koruyucu PNG üretici.
* **Şiddetli Kanama & Turnike:** Vektör çizimli adımlar + **2 saatlik Turnike Zamanlayıcısı**.
* **Kalp Masajı (KPR) & Heimlich:** Web Audio tabanlı **105 BPM sesli & titreşimli KPR metronomu**.
* **Enkaz & Ezilme (Crush) Sendromu:** Enkazdan çıkan yaralıya doktor görmeden *potasyumlu sıvı/kontrolsüz su verilmemesi* gibi kritik uyarılar.
* **5 Aşamalı Nükleer Patlama & Serpinti:** Parlama/şok dalgası, Altın 15 dakika, kıyafet arındırma & **Potasyum İyodür (`KI`) pratik tablet/çay kaşığı ölçü rehberi**, 48 saat karantina + **7/10 Radyasyon Azalma Hesaplayıcı**.
* **4 Aşamalı Kimyasal Gaz & Sızıntı:** Havadan ağır gazlara karşı **bodrum değil ÜST KAT kuralı**, rüzgâra dik kaçış, oda mühürleme ve *keserek çıkar + 15 dk suyla yıkama*.
* **CO / Gaz Kaçağı / Hipotermi, Zeer Pot İnsülin Soğutma & Yılan/Akrep/HAZMAT Kodları.**

### 🔊 2. Web Audio Enkaz & Hayatta Kalma Araçları
* **Aralıklı Enkaz Beacon Modu:** Ekranı AMOLED siyahında karartıp 45 sn uyuyarak sadece 2 sn 3.000 Hz düdük + flaş verir (%15 şarjla 8–12 saat sinyal).
* **3 kHz Enkaz Düdüğü, Mors SOS Ekran Flaşörü & 4-4-4-4 Panik Nefes Regülatörü.**
* **300–3.000 Hz Enkaz Dinleme Ses Filtresi:** Mikrofondan düşük frekanslı uğultuyu kesip insan sesi/tıklama bandını yükseltir.
* **Artçı Sarsıntı Alarmı** (`DeviceMotionEvent`) ve zaman/MGRS damgalı **Saha Kara Kutusu**.
* **Su Klorlama (Çamaşır Suyu Damla + 30 dk Sayaç), ORS Tuz/Şeker & Su Tayınlama Hesaplayıcıları.**

### 🛰️ 3. Çevrimdışı Harita, Gerçek Bölge Noktaları (POI) & Telsiz Kokpiti
* **Türkiye 81 İl & 7 Bölge Acil Nokta Paketleri (41.582 Gerçek POI):** OpenStreetMap / HOTOSM verilerinden derlenen hastane (2.062), polis/emniyet (1.633), itfaiye (523), içme suyu/çeşme (6.327), toplanma/park (3.127), sağlık merkezi (2.846) ve eczane (25.064) noktaları **sadece ~1.8 MB** olarak tek tıkla çevrimdışı indirilebilir; kategori filtreleriyle harita ve en yakından en uzağa liste anlık süzülür.
* **Gerçek Çevrimdışı Bölge İndirici (API Anahtarsız):** `HARİTA` sekmesinde tek dokunuşla 3 km çevredeki gerçek noktaları canlı çekip çevrimdışı kaydeder; ayrıca kullanıcının kendi resmi e-Devlet AFAD toplanma alanını eklemesine izin verir.
* **Çoklu Koordinat Motoru:** Uçak modunda uydu GPS'i üzerinden Enlem/Boylam, Rakım, **DD, DMS, UTM ve MGRS (AFAD standardı)** dönüşümü; gün doğumu/batımı ve güneş azimutu.
* **Haritasız Pusula Yön Oku:** Harita karosu olmadan bile Haversine mesafe, yürüyüş süresi, yükseklik farkı ($\Delta h$) ve yön oku.
* **3 Kanallı Çevrimdışı Konum Paylaşımı:** GSM SMS şablonu (`sms:` + metin çözücü), görsel matris ve **telsize Web Audio DTMF tonu + NATO fonetik okuma**.
* **Telsiz Yardımcı Kokpiti:** GPS'e göre en yakın TRAC röleleri, VHF/UHF **Radyo Ufku (LOS)** menzili, **1/4 dalga saha anten boyu** hesabı ve **CHIRP `.csv` dışa aktarma**.

### 📚 4. Modüler İndirme, Çok Dilli Taban & Harici USB-C/OTG Köprüsü
* **5 Dilli Altyapı:** Girişte seçilebilen `Türkçe`, `English`, `Deutsch`, `العربية (RTL)` ve `Español` dil tabanı.
* **Harita & İçerik Ayrımı:** İlk açılışta yalnızca ~4 MB çekirdek iner; il haritaları (`poi-only`, `.pmtiles` vektör, topoğrafya), bölgesel radyo/röle paketleri ve Wikipedia seçkileri sonradan seçmeli indirilir.
* **Çevrimdışı Kütüphane Okuyucu & 5 İndirilebilir Paket (`📖 WİKİ OKU`):** Kar/buzda & aşırı sıcakta barınak/su/beslenme, teknik/mekanik/12V enerji & yer-hava işaretleri, WHO Psikolojik İlk Yardım (PFA), 6 SVG çizimli düğüm ve bebek/acil doğum/kronik hasta bakımı paketleri doğrudan uygulama içinde indirilir ve okunur; 2.8–110 GB tam Vikipedi (`.zim`) için 3 adımlı **Kiwix** kurulum akışı sunulur.
* **Harici USB-C / OTG Disk Köprüsü & Otomatik Klasör Kaydı:** Tek dokunuşla USB/kayıt klasörü seçip indirilen paketleri, telsiz `CHIRP .csv` listesini ve kara kutu/AFAD yedeklerini doğrudan USB diske (`PrepperDisk/`) veya mobil Dosyalar paylaşımına yazar; ayrıca büyük paketler için canlı boş alan kontrolü yapar.
* **Kilit Ekranı ICE Duvar Kağıdı Üretici:** Bilinç kaybında kurtarma ekiplerinin görmesi için `1080×1920` acil kimlik görseli oluşturur.

---

## 🤝 Geliştiricilere ve Gönüllülere Çağrı (Nasıl Katkı Sağlayabilirsiniz?)

Bu sürüm sıfır bağımlılıklı, temiz HTML/CSS/Vanilla JS bir çekirdek olarak tasarlandı. Projeyi bir üst seviyeye taşımak için özellikle şu alanlarda katkı bekliyoruz:

1. **Gerçek `.zim` Okuma Motoru (`kiwix-js` / `libzim` WASM):** `📖 WİKİ OKU` sekmesindeki `.zim` dosya seçicisini doğrudan tam boy Wikipedia `.zim` indeksini ve makale gövdesini açan WebAssembly `kiwix-js` motoruna bağlamak.
2. **Gerçek Çevrimdışı Harita Motoru (`MapLibre GL` + `PMTiles`):** İl/bölge bazlı OpenStreetMap `.pmtiles` dosyalarını ve güncel **AFAD Toplanma Alanları GeoJSON** verilerini `HARİTA` sekmesine entegre etmek.
3. **81 İl TRAC Röle & Küresel Radyo Veri Paketleri:** `catalog.json` altındaki bölgesel `radio-country-{cc}` JSON paketlerini doğrulanmış frekans ve koordinatlarla doldurmak.
4. **Tıbbi İnceleme ve Çok Dilli Çeviriler:** İlk yardım/KBRN kartlarının hekim/paramedik gözünden gözden geçirilmesi ve `en`, `de`, `ar`, `es` içerik çevirilerinin tamamlanması.
5. **Native Paketleme (Capacitor / Meshtastic BLE):** Android `.apk` ve iOS derlemesi + harici LoRa/Meshtastic cihazlarıyla Bluetooth mesajlaşma köprüsü.

Katkı adımları için [`CONTRIBUTING.md`](./CONTRIBUTING.md) dosyasına ve teknik şartnameler için [`docs/`](./docs/) klasörüne göz atabilirsiniz:
* [Modüler İçerik & Harita Hiyerarşisi](./docs/pwa-modular-content-and-map-hierarchy.md)
* [Çevrimdışı Telemetri, Konum & Telsiz Şartnamesi](./docs/pwa-offline-telemetry-and-radio-spec.md)
* [Mobil OLED UX/UI Tasarım Şartnamesi](./docs/mobile-app-ux-ui-spec.md)

---

## 📬 İletişim & Öneriler

Öneri, hata bildirimi veya gönüllü katkı paylaşımı için doğrudan e-posta ile iletişime geçebilirsiniz:
* **E-posta:** [`tolgasezen@gmail.com`](mailto:tolgasezen@gmail.com)

---

## ⚠️ Yasal ve Tıbbi Uyarı

Bu uygulama acil durum hazırlığı ve eğitim amaçlı açık kaynaklı bir referans aracıdır; profesyonel tıbbi müdahalenin veya resmi AFAD/112 yönlendirmelerinin yerini almaz. İletişim ve sağlık altyapısı erişilebilir olduğunda daima yetkili acil servislere (`112`) başvurun.
