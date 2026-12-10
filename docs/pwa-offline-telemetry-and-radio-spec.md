# 📡 Prepper Disk PWA: Çevrimdışı Telemetri, Konum Paylaşımı ve Telsiz Kokpiti (`pwa-offline-telemetry-and-radio-spec.md`)

> **Temel İlke:** *"İnternet ve baz istasyonları sustuğunda telefonun kendi uydu alıcısı (GPS/GLONASS/Galileo), ivmeölçeri, manyetik pusulası, mikrofonu, hoparlörü, kamerası ve matematiksel hesaplama gücü tek başına eksiksiz bir saha bilgisayarına dönüşür."*

---

## 🎯 1. Temel İlke: Sıfır İnternetle Maksimum Donanım & Matematiksel Telemetri

Bir mobil tarayıcı uygulaması (Android Chrome & iOS Safari PWA), hiçbir harici sunucuya veya internet bağlantısına ihtiyaç duymadan telefonun donanım sensörlerinden doğrudan veri okuyabilir. Ancak afet anında güvenilirlik için **yapabileceklerimiz** ile **fiziksel donanım sınırlarını** net biçimde ayırmak gerekir:

- **✅ Doğrudan Çalışanlar (İnternetsiz):** Uydu tabanlı GPS/GNSS konum, yükseklik (rakım), hız, hareket yönü, manyetik pusula, eğimölçer, ivmeölçer tabanlı sarsıntı alarmı, pil/ekran uyanık tutma, Web Audio API ses sentezleyici/çözümleyici, kamera QR okuyucu ve tüm mesafe/kerteriz/astronomi/anten hesaplamaları.
- **⚠️ Fiziksel ve Tarayıcı Sınırları:**
  - Akıllı telefonların içinde **VHF/UHF/PMR telsiz alıcı-verici (RF) çipi yoktur**; telefon doğrudan analog telsiz sinyali yayınlayamaz veya alamaz. Bunun yerine PWA, telsizin yanında çalışan bir **akıllı saha yardımcı kokpiti ve akustik modem** görevi görür.
  - **iOS Safari Kısıtları:** iOS tarayıcıları web uygulamalarının arka kamera LED flaşını kontrol etmesine (çözüm: yüksek parlaklıkta beyaz ekran flaşörü) ve **Web Bluetooth** API'sine (LoRa/Meshtastic doğrudan Bluetooth bağlantısı Android Chrome ile sınırlıdır) izin vermez.

---

## 🛰️ 2. GPS / GNSS, Yükseklik, Hız ve Koordinat Motoru (`Geolocation API`)

Telefonun GPS/GNSS yongası doğrudan uydulardan sinyal aldığı için uçak modunda bile (Wi-Fi ve mobil veri kapalıyken) çalışmaya devam eder. PWA çekirdeğinde (`enableHighAccuracy: true`) şu veriler anlık işlenir:

### A. Anlık Okunan Telemetri Alanları

| Veri Alanı | API Kaynağı | Gösterim Birimi | Saha Kullanımı |
|---|---|---|---|
| **Enlem / Boylam** | `coords.latitude`, `coords.longitude` | DD, DMS, UTM, MGRS | Kurtarma ekiplerine kesin nokta bildirimi |
| **Yükseklik (Rakım)** | `coords.altitude` | Metre (`m`) | Sel/tsunami yüksek zemin kontrolü, telsiz görüş hattı hesabı |
| **Yükseklik Hassasiyeti** | `coords.altitudeAccuracy` | `± metre` | Rakım ölçümünün güvenilirlik derecesi |
| **Konum Hassasiyeti** | `coords.accuracy` | `± metre` | Uydu kilitleme kalitesi göstergesi |
| **Hız** | `coords.speed` | `km/s` ve `m/s` | Tahliye yürüyüşü veya araç hızı takibi |
| **Hareket Yönü** | `coords.heading` | `0° – 359°` | Hareket halindeyken gerçek rota yönü |
| **Zaman Damgası** | `position.timestamp` | UTC ve Yerel Saat | Koordinat kaydının güncelliği |

### B. Çoklu Format Çevrimdışı Koordinat Dönüştürücü

Afet sahasında farklı kurumlar farklı koordinat formatları kullanır. Uygulama mevcut veya girilen her koordinatı internetsiz olarak anında şu 4 formata çevirir:
1. **DD (Ondalık Derece):** `40.99281° N, 29.02714° E` (Akıllı telefon ve genel harita standardı)
2. **DMS (Derece-Dakika-Saniye):** `40°59'34.1"N 29°01'37.7"E` (Denizcilik ve klasik harita standardı)
3. **UTM (Universal Transverse Mercator):** `35T 670632 4539881` (Topoğrafik harita metre ızgarası)
4. **MGRS (Military Grid Reference System):** `35TPF 70632 39881` (**AFAD, NATO ve arama-kurtarma ekiplerinin telsiz koordinat standardı**)

### C. Haritasız Çevrimdışı Navigasyon Matematiği

Kullanıcı henüz hiçbir harita karosu (`vector-base`) indirmemiş olsa bile yalnızca **Çekirdek (`core`)** veya **`poi-only`** paketiyle şu hesaplamalar tam çalışır:
- **Haversine Kuş Uçuşu Mesafe & Yürüyüş Süresi:** Mevcut konum ile kaydedilmiş hedefler (Aile Buluşma Noktası, en yakın toplanma alanı/hastane veya kullanıcının elle girdiği koordinat) arasındaki kesin mesafe (`m` / `km`) ve ortalama 4 km/s yürüyüşle tahmini varış süresi.
- **Canlı Kerteriz (Azimut) Yön Oku:** Hedef açısı ile telefonun manyetik pusulasını birleştirerek ekranda dev bir yön oku gösterir (*"Kuzeydoğu 42° yönünde 840 m yürüyün"*).
- **Yükseklik Farkı ($\Delta h$) ve Eğim:** Hedef rakımı biliniyorsa veya iz kaydı tutuluyorsa dikey tırmanış/iniş farkı (metre) ve eğim yüzdesi.
- **Çevrimdışı Ekmek Kırıntısı / Geri Dönüş İz Kaydı (Trackback):** Yalnızca yerel bellekte tutulan koordinat geçmişiyle duman, karanlık veya enkaz bölgesinde *"geldiğin yoldan geri dön"* navigasyonu.

---

## 📲 3. Çevrimdışı Konum Gönderme ve Alma Mekanizmaları (3 Gerçekçi Kanal)

İnternet çöktüğünde telefonla başka bir cihaza veya ekibe konum aktarmak/almak için 3 bağımsız çevrimdışı kanal tasarlanır:

### Kanal A — GSM SMS Acil Konum (`sms:` URI + Metin Çözücü)
4G/5G mobil internet tamamen kesilse bile baz istasyonlarının temel SMS sinyalleri sıklıkla çalışmaya devam eder:
- **Gönderme:** Tek dokunuşla telefonun varsayılan SMS uygulamasını önceden doldurulmuş, tek satırlık sıkıştırılmış veri paketiyle açar:
  ```text
  SOS|40.99281,29.02714|MGRS:35TPF7063239881|ALT:42m|ACC:5m|BAT:34%
  ```
- **Alma (SMS / Metin Konum Çözücü):** Başka bir kişiden SMS veya mesajla gelen ham koordinat satırı (veya `SOS|...` metni) uygulamadaki **"Konum Çöz"** kutusuna yapıştırıldığında uygulama internet olmadan metni ayrıştırır; hedefi haritada işaretler, aradaki mesafeyi (km/m) ve yön okunu ekrana çizer.

### Kanal B — Çevrimdışı QR Kod Paylaşımı (Cihazdan Cihaza Sıfır Ağ)
Yan yana gelen iki telefon arasında internet, Bluetooth veya kablo olmadan saniyeler içinde veri aktarımı:
- **Gönderme:** Saf JavaScript + Canvas ile internetsiz QR kod üretir (GPS konumu, buluşma noktası veya şifresiz acil sağlık özeti).
- **Alma:** Telefon kamerası (`getUserMedia`) ve çevrimdışı QR okuyucu kütüphanesi ile karşı ekrandaki QR kodu okur, koordinatı ve hedef adını doğrudan cihazdaki hedefler listesine ekler.

### Kanal C — Telsiz Üzerinden Akustik Konum Gönderme & Alma (Web Audio API)
İnternet ve GSM şebekesinin tamamen sustuğu senaryolarda analog el telsizleri (PMR 446, VHF/UHF) üzerinden konum iletimi:
1. **Fonetik / NATO Sesli Okuma Kartı:** Kullanıcının kendi koordinatını veya MGRS kodunu telsiz mandalına basıp hatasız okuyabilmesi için rakamları tek tek ve NATO fonetik alfabesiyle (*"Üç Beş Tango Papa Foxtrot..."*) büyük puntolu ekranda gösterir.
2. **Akustik Ton Modemi (DTMF / FSK / Mors CW):**
   - **Gönderme:** Konum verisini (enlem, boylam, rakım ve hata kontrol sağlama toplamı — CRC) kısa bir **DTMF / ikili FSK ses tonu dizisine** dönüştürerek telefon hoparlöründen çalar. Kullanıcı telefonunu telsiz mikrofonuna yaklaştırıp PTT (bas-konuş) tuşuna basar.
   - **Alma:** Karşı taraftaki telefon, telsiz hoparlöründen gelen sesi mikrofonu (`getUserMedia` + Web Audio Goertzel/FFT çözücü) ile dinler; CRC doğrulamasından geçen koordinatı otomatik çözerek ekranda mesafe, yön oku ve harita pini olarak gösterir.

---

## 📻 4. Telsiz Nitelikleri ve Radyo Yardımcı Kokpiti

PWA, telefonun donanımında eksik olan RF katmanını şu akıllı çevrimdışı araçlarla tamamlar:

- **GPS Tabanlı Evrensel En Yakın Röle Bulucu:** Cihazda yüklü herhangi bir ülke/bölge röle paketini (`radio-country-{cc}`, örn. Türkiye 81 il TRAC röleleri veya Avrupa/ABD röleleri) anlık GPS konumuyla eşleştirir; kullanıcıya en yakın VHF/UHF/DMR rölelerini **mesafe (km), pusula yönü (kerteriz), rakım, RX/TX frekansı, shift (+/-), CTCSS/DCS tonu ve mod** bilgisiyle sıralar.
- **GPS Tabanlı Bölgesel Acil FM/AM/Kısa Dalga (SW) Radyo Bulucu:** Yüklü `radio-global-sw-maritime` ve seçili ülke paketleri üzerinden kullanıcının bulunduğu bölgede yayın yapan acil haber/afet radyolarını (ör. TRT Radyo 1 bölgesel verici frekansları, NOAA Weather Radio, Avrupa ulusal acil FM vericileri ve küresel SW kısa dalga haber yayınları) listeler.
- **CHIRP `.csv` Dışa Aktarma:** İndirilen bölgesel röle ve acil frekans listelerini fiziksel el telsizlerini (Baofeng, Quansheng, Yaesu vb.) doğrudan programlamak üzere tek tıkla CHIRP uyumlu `.csv` dosyasına dönüştürür.
- **Radyo Ufku / Görüş Hattı (Line-of-Sight) Menzil Hesaplayıcı:** Mevcut GPS yüksekliğini ($h_1$, metre) otomatik alarak (veya kullanıcı karşı taraf yüksekliği $h_2$'yi girerek) teorik VHF/UHF görüş hattı menzilini hesaplar:
  $$d_{\text{km}} \approx 3.57 \times \left(\sqrt{h_1} + \sqrt{h_2}\right)$$
  *(Örn. Kullanıcının 120 m tepedeki konumuyla 50 m karşı tepe arasındaki teorik doğrudan telsiz menzilini anında hesaplar.)*
- **Saha Anten Boyu Hesaplayıcı:** Herhangi bir frekans için ($f$ MHz) acil durum tel anteni / dipol kesim ölçülerini (`tam dalga`, `1/2 dalga dipol`, `1/4 dalga çubuk` — santimetre cinsinden) hız faktörüyle birlikte hesaplar (ör. 145.500 MHz veya 446.09375 MHz).
- **Mors (CW) Kodlayıcı/Flaşör & 3 kHz Enkaz Düdüğü:** Web Audio API ile insan kulağının ve arama ekiplerinin en uzak mesafeden duyabileceği ~3.000 Hz keskin SOS düdük sinyali ve metinden otomatik Mors ses/ekran flaşı üretici.
- **Harici LoRa / Meshtastic Köprüsü (İleri Faz — Android):** Android Chrome üzerinde **Web Bluetooth** aracılığıyla harici Meshtastic LoRa cihazlarına doğrudan bağlanıp şifreli mesh mesajı ve GPS konumu alıp gönderme desteği eklenebilir. *(iOS Safari Web Bluetooth desteklemediği için iOS kullanıcılarına resmi Meshtastic iOS uygulaması üzerinden `.yaml` şablon aktarımı sunulur.)*

---

## 🧭 5. Diğer Çevrimdışı Telefon Sensörleri ve Matematiksel Araçlar

1. **Manyetik Pusula & 2 Eksenli Eğimölçer (`DeviceOrientationEvent`):**
   - Manyetik kuzeye göre gerçek kerteriz açısı (iOS'ta tek dokunuşla `DeviceOrientationEvent.requestPermission()` izni).
   - Pitch/Roll su terazisi: Güneş panelini optimum açıya yerleştirme veya hasarlı bina duvar/zemin eğimini gözlemleme için derece ölçümü.
2. **Artçı Sarsıntı / Sismograf Alarmı (`DeviceMotionEvent`):**
   - Uyku sırasında sabit bir yüzeye bırakılan telefon, ivmeölçer (`accelerationIncludingGravity`) eşik değerini aşan ani sarsıntı algıladığında anında yüksek sesli alarm ve ekran flaşı başlatır.
3. **Çevrimdışı Güneş & Gün Batımı Hesaplayıcı (Astronomi Matematiği):**
   - Yalnızca mevcut GPS enlem/boylamı ve cihaz saati kullanılarak güneşin doğuş/batış saatini, kalan gün ışığı süresini (barınak kurma planlaması için) ve **güneşin azimut açısını** hesaplar.
   - *Güneş Pusulası Modu:* Enkazdaki demir yığınları manyetik pusulayı saptırdığında güneşin güncel gökyüzü açısıyla gerçek kuzeyi bulmayı sağlar.
4. **Pil ve Ekran Yönetimi (`Wake Lock API` & `Battery Status API`):**
   - İlk yardım (KPR) veya gece tahliyesi sırasında `navigator.wakeLock.request('screen')` ile ekranın kapanmasını önler.
   - Destekleyen cihazlarda (`navigator.getBattery()`, Android) pil yüzdesini ve kalan tahmini süreyi top barda ve SMS SOS çıktısında gösterir.

---

## 📱 6. Android vs. iOS PWA Donanım Uyumluluk Matrisi

| Özellik / Sensör | Android (Chrome / Edge PWA) | iOS (Safari Ana Ekran PWA) | İnternetsiz Çalışma & Notlar |
|---|---|---|---|
| **GPS Enlem, Boylam, Rakım, Hız, Yön** | ✅ Tam | ✅ Tam | %100 uydu tabanlı (uçak modunda aktif) |
| **DD / DMS / UTM / MGRS Dönüştürücü** | ✅ Tam | ✅ Tam | Saf matematiksel dönüşüm |
| **Mesafe, Kerteriz & Yükseklik Farkı** | ✅ Tam | ✅ Tam | Harita karosu olmadan bile tam çalışır |
| **GSM SMS Acil Konum (`sms:`) & Çözücü** | ✅ Tam | ✅ Tam | SMS şebekesi varsa gönderir; çözücü %100 offline |
| **Çevrimdışı QR Kod Üretme & Okuma** | ✅ Tam | ✅ Tam | Kamera izniyle sıfır ağ bağlantısı |
| **Akustik Telsiz Ton Modemi (Hoparlör/Mikrofon)** | ✅ Tam | ✅ Tam | Web Audio API + mikrofon izniyle çalışır |
| **Röle Bulucu, Radyo Ufku & Anten Hesabı** | ✅ Tam | ✅ Tam | Çevrimdışı veritabanı + matematik |
| **Manyetik Pusula & Eğimölçer** | ✅ Tam | ✅ Tam *(Tek tık izin)* | iOS 13+ açık kullanıcı tıklaması ister |
| **Artçı Sarsıntı / Sismograf Alarmı** | ✅ Tam | ✅ Tam *(Tek tık izin)* | Ekran açıkken/Wake Lock ile en kararlı |
| **Güneş Pusulası & Gün Batımı Matematiği** | ✅ Tam | ✅ Tam | GPS + cihaz tarih/saati ile sıfır ağ |
| **Mors SOS Ekran Flaşörü & 3 kHz Düdük** | ✅ Tam | ✅ Tam | Web Audio + tam parlak ekran |
| **Kamera Arka LED Flaş (Mors)** | ⚠️ Cihaza bağlı (`torch`) | ❌ Desteklenmez | iOS'ta otomatik tam beyaz ekran flaşına düşer |
| **Pil Yüzdesi Okuma (`Battery API`)** | ✅ Tam | ❌ Desteklenmez | iOS'ta manuel pil bilgisi / gizlilik kısıtı |
| **Harici LoRa / Meshtastic (`Web Bluetooth`)** | ✅ İleri fazda mümkün | ❌ Desteklenmez | iOS'ta native Meshtastic uygulamasına şablon aktarımı |
