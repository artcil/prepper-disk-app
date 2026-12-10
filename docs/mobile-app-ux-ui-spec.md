# 📱 Prepper Mobil Uygulama UX/UI Tasarım Şartnamesi (Adobe XD Hazırlık Rehberi)

> **Tasarım Felsefesi:** *"Panik anında, titreyen ellerle, dumanaltı veya zifiri karanlık ortamda, şarj %5 iken bile saniyeler içinde doğru bilgiye ulaştıran sıfır süs, maksimum işlevsellik."*

---

## 🎨 1. Tasarım Sistemi Temelleri (Design System Foundations)

### A. Renk Paleti (Color Tokens)
*Afet durumlarında pil tüketimini sıfıra indirmek (AMOLED ekranlarda siyah pikseller kapalıdır) ve gün ışığında yansıma yapmadan okunabilirlik sağlamak için katı kontrast kuralları uygulanır.*

| Renk Rolü | Hex Kodu | Kullanım Alanı | Psikolojik / Teknik Neden |
|---|---|---|---|
| **True Black (Zemin)** | `#000000` | Tüm arka planlar | OLED ekranlarda pil tasarrufu (siyah pikseller 0W enerji harcar). |
| **Card Surface (Kart Zemini)** | `#16181D` | İçerik kartları, modüller, listeler | Zeminle yüksek kontrastlı ayrışma. |
| **Emergency Red (Acil Durum)** | `#FF3B30` | Turnike, KPR, kanama, hayati tehlike, Siren | Uluslararası acil renk kodu; anında dikkat çeker. |
| **Warning Orange (Sinyal / Uyarı)** | `#FF9500` | Telsiz frekansları, tahliye, batarya uyarıları | Yüksek görünürlük. |
| **Medical Cyan (Sağlık & Su)** | `#00D1FF` | Tıp kütüphanesi, su arıtma, hijyen | Sakinleştirici ve sağlık odaklı kontrast. |
| **Tactical Green (Güvenli / Doğa)**| `#30D158` | Toplanma alanları, rota güvenliği, barınak | Güvenli durum ve başarılı operasyon göstergesi. |
| **Text Primary (Yüksek Kontrast)**| `#FFFFFF` | Ana başlıklar, kritik yönlendirmeler | WCAG AAA seviyesinde kontrast (21:1). |
| **Text Secondary (İkincil)** | `#9E9EA7` | Açıklamalar, boyutlar, alt etiketler | Göz yormayan gri. |

---

### B. Tipografi (Typography)
- **Yazı Tipi Önerisi:** `Inter` veya `Roboto` (Adobe XD'de doğrudan bulunur, açık kaynaklıdır ve dar alanlarda bile mükemmel okunur).
- **Boyut & Hiyerarşi:**
  - **Hero Title (Acil Komutlar):** 28px - Bold (Örn: "TURNİKE NASIL UYGULANIR?")
  - **Heading 1:** 22px - SemiBold (Bölüm başlıkları)
  - **Body (Okuma Metni):** 16px - Regular (1.5 satır aralığı - panik anında satır kaymasını önler)
  - **Data / Monospace:** 14px - JetBrains Mono veya Roboto Mono (Telsiz frekansları ve koordinatlar için)

---

### C. Dokunma Alanları ve Ergonomi (Ergonomics)
- **Minimum Buton Boyutu:** Normal mobil standart 44px iken acil durum butonları **en az 56px - 64px** yüksekliğinde olmalıdır.
- **Tek El Kuralı (Thumb Zone):** En kritik hayati aksiyonlar ekranın alt %40'lık alanında (başparmağın en rahat ulaştığı bölgede) yer almalıdır.

---

## 🧭 2. Bilgi Mimarisi & Alt Navigasyon (Bottom Navigation)

Ekranın altında sabit 4 temel sekme bulunur:

```text
┌────────────────────────────────────────────────────────┐
│  [ 🚨 ACİL ]     [ 🗺️ HARİTA ]    [ 📻 ARAÇLAR ]    [ 📚 ARŞİV ] │
└────────────────────────────────────────────────────────┘
```

1. **🚨 ACİL (Triage & First Aid):** Tıbbi ilk yardım ve doğrudan hayati tehlike senaryoları.
2. **🗺️ HARİTA (Offline GIS):** Çevrimdışı il/bölge haritası, toplanma alanları, GPS ve pusula.
3. **📻 ARAÇLAR (Tools & Comms):** Telsiz frekans listesi, Mors feneri, siren, Wi-Fi Hotspot paylaşımı.
4. **📚 ARŞİV (Knowledge Vault):** WikiHow, Kiwix ZIM kütüphaneleri, tamir ve hayatta kalma kılavuzları.

---

## 📐 3. Ekran Ekran UX / UI Telçerçeve Şablonu (Wireframe Specs)

### 🔴 EKRAN 1: Ana Ekran / Acil Durum Merkezi (Triage Hub)
*Kullanıcı uygulamayı açtığı ilk anda arama yapmaya mecbur kalmamalı, en kritik butonlar "büyük karolar (tiles)" halinde parmak ucunda olmalıdır.*

```text
┌───────────────────────────────────────────────┐ [393 x 852 px]
│ 🛡️ PREPPER DISK          🔋 %84 • OFFLINE OK  │ Top Bar (Durum)
├───────────────────────────────────────────────┤
│ [ ⚡ HIZLI SİNYAL: 🔦 FENER ]  [ 🚨 SİREN ]   │ 2'li Hızlı Eylem Butonları
├───────────────────────────────────────────────┤
│ ⚠️ HAYATİ İLK MÜDAHALE (TEK TIKLA BAŞLA)      │ Bölüm Başlığı
│                                               │
│ ┌───────────────────────────────────────────┐ │
│ │ 🩸 ŞİDDETLİ KANAMA & TURNİKE              │ │ Büyük Kırmızı Kart
│ │    Dakikalar içinde hayat kurtarın   >   │ │ (Height: 76px)
│ └───────────────────────────────────────────┘ │
│ ┌───────────────────────────────────────────┐ │
│ │ 🫀 KALP MASAJI (KPR) & HEIMLICH           │ │ Büyük Kırmızı Kart
│ │    Sesli ritim kılavuzlu (100 bpm)   >    │ │
│ └───────────────────────────────────────────┘ │
│ ┌───────────────────────────────────────────┐ │
│ │ 🦴 KIRIKLAR, ÇIKIKLAR & ASKIYA ALMA   >   │ │ Koyu Yüzey Kartı
│ └───────────────────────────────────────────┘ │
│ ┌───────────────────────────────────────────┐ │
│ │ 💧 ACİL SU ARITMA & DEZENFEKSİYON     >   │ │ Cyan Vurgulu Kart
│ └───────────────────────────────────────────┘ │
├───────────────────────────────────────────────┤
│ 📻 YAKINDAKİ ACİL HABERLEŞME                 │ Alt Bilgi Kartı
│ Afet Rölesi: 145.500 MHz | PMR: Kanal 8       │
├───────────────────────────────────────────────┤
│ [ 🚨 ACİL ]  [ 🗺️ HARİTA ] [ 📻 ARAÇLAR ] [ 📚 ] │ Bottom Bar
└───────────────────────────────────────────────┘
```

---

### 🩸 EKRAN 2: Adım Adım İnteraktif İlk Yardım (Step-by-Step Action Card)
*Örnek: "Turnike Nasıl Uygulanır?" sayfası.*
*Prensip: Sonsuz metin yerine her adımda tek bir net illüstrasyon, bir cümlelik komut ve dev bir "SONRAKİ ADIM" butonu.*

```text
┌───────────────────────────────────────────────┐
│ < Geri        ŞİDDETLİ KANAMA          Adım 2/4│ Header
├───────────────────────────────────────────────┤
│                                               │
│    ┌─────────────────────────────────────┐    │
│    │                                     │    │
│    │     [ İLLÜSTRASYON ALANI ]          │    │ Vektörel sade çizim
│    │  (Yaranın 5-7 cm yukarısına bandaj  │    │ (Adobe XD'de hazırlayacağınız
│    │   ve çubuk yerleştirme çizimi)      │    │  minimal infografik)
│    │                                     │    │
│    └─────────────────────────────────────┘    │
│                                               │
│ ADIM 2: Sıkıştırma Çubuğunu Çevirin           │ 20px Bold Başlık
│                                               │
│ • Çubuğu kanama tamamen durana kadar döndürün. │ 16px Okuma Metni
│ • Nabzın kesildiğini kontrol edin.            │
│ • Uygulama saatini alına veya kola yazın.     │
│                                               │
│ ┌───────────────────────────────────────────┐ │
│ │ ⏱️ TURNİKE ZAMANLAYICISINI BAŞLAT         │ │ Sayaç Butonu (Doku
│ │    (2 saati aşmaması için alarm kurar)    │ │ ölümü uyarısı için)
│ └───────────────────────────────────────────┘ │
├───────────────────────────────────────────────┤
│ [            DEVAM ET: ADIM 3 >             ] │ Dev Yeşil Aksiyon Butonu
└───────────────────────────────────────────────┘
```

---

### 🗺️ EKRAN 3: Çevrimdışı Harita ve Taktiksel Pusula (Map & Compass View)

```text
┌───────────────────────────────────────────────┐
│ 📍 Kadıköy, İstanbul | 40.9928° N, 29.0271° E │ Koordinat Şeridi
├───────────────────────────────────────────────┤
│                                               │
│                                               │
│          [ VEKTÖR VE ÇEVRİMDIŞI ]             │ Tam Ekran Harita
│             [ HARİTA ALANI ]                  │ (MapLibre / OSM Çevrimdışı)
│                                               │
│   🚰 Su Kaynağı            🏥 Eczane/İlk Y.   │ Harita Üzeri POI Pinleri
│                                               │
│   ┌──────┐                                    │
│   │  🧭  │ Pusula Widget'ı (Gerçek manyetik)  │ Sağ üst yüzen widget
│   └──────┘                                    │
│                                               │
├───────────────────────────────────────────────┤
│ FİLTRELER: [💧 Su] [⛺ Toplanma] [🏥 Sağlık] │ Yatay Kaydırılabilir Çipler
├───────────────────────────────────────────────┤
│ 💾 İndirilen Paket: "Marmara Bölgesi" (240 MB)│ Depolama Tasarrufu Durumu
├───────────────────────────────────────────────┤
│ [ 🚨 ACİL ]  [ 🗺️ HARİTA ] [ 📻 ARAÇLAR ] [ 📚 ] │ Bottom Bar
└───────────────────────────────────────────────┘
```

---

### 📻 EKRAN 4: Telsiz Frekansları & Mors / Siren Araçları (Tools View)

```text
┌───────────────────────────────────────────────┐
│ 📻 HABERLEŞME VE SİNYAL ARAÇLARI               │ Header
├───────────────────────────────────────────────┤
│ ┌───────────────────────────────────────────┐ │
│ │ 🆘 OTOMATİK MORS SOS FLAŞÖRÜ              │ │ Tek Dokunuşla Fener
│ │    ... --- ... ritmiyle ekranı/flaşı yakar│ │ Flaşörü
│ └───────────────────────────────────────────┘ │
│ ┌───────────────────────────────────────────┐ │
│ │ 🌐 ÇEVREYE HOTSPOT KÜTÜPHANESİ YAYINI     │ │ Raspberry Pi'sız
│ │    [ BAŞLAT ] -> "Prepper-Wifi" ağı kurar │ │ Yerel Sunucu Modu!
│ └───────────────────────────────────────────┘ │
├───────────────────────────────────────────────┤
│ 📡 TÜRKİYE AFET TELSİZ FREKANSLARI            │ Sekmeli Tablo
│ [ PMR 446 ]  [ TRAC RÖLELERİ ]  [ DENİZ/HAVA ] │
│                                               │
│ • Kanal 8 (PMR)   : 446.09375 MHz (Genel Afet)│ Monospace Açık Tablo
│ • VHF Çağrı       : 145.500 MHz (Radyo Amatör)│
│ • CB Acil         : 27.065 MHz (Kanal 9)      │
│ • Deniz Acil      : 156.800 MHz (VHF Ch 16)   │
├───────────────────────────────────────────────┤
│ [ 🚨 ACİL ]  [ 🗺️ HARİTA ] [ 📻 ARAÇLAR ] [ 📚 ] │ Bottom Bar
└───────────────────────────────────────────────┘
```

---

## 🎨 4. Adobe XD İçin Doğrudan Çalışma Adımları

Adobe XD'yi açtığınızda şu sıra ile başlamanız süreci çok hızlandırır:

1. **Artboard Boyutu:** `iPhone 14 / 15` veya `Google Pixel 7` şablonu seçin (**393 x 852 px**).
2. **Renk Kütüphanesini Tanımlayın (Assets):**
   - Yukarıdaki Hex kodlarını (`#000000`, `#16181D`, `#FF3B30`, `#00D1FF`, `#30D158`) XD Renk Varlıkları (Assets) paneline ekleyin.
3. **Bileşenler (Components) Oluşturun:**
   - Standart Acil Durum Kartı (76px yükseklik, 12px köşe yuvarlama `border-radius: 12px`).
   - Buton Bileşeni (Varsayılan, Basılı ve Devre Dışı durumları).
   - Bottom Bar (4 ikonlu sabit alt menü).
4. **İkon Ailesi Seçimi:**
   - Açık kaynaklı ve minimalist olan **Feather Icons** veya **Phosphor Icons** (XD eklentisi olarak da vardır) kullanabilirsiniz.
