# ğŸ“± Prepper Disk PWA: ModÃ¼ler Ä°Ã§erik ve Harita HiyerarÅŸisi (`pwa-modular-content-and-map-hierarchy.md`)

> **Temel Ä°lke ("Core First, Pull on Demand"):** *"KullanÄ±cÄ± siteyi aÃ§Ä±p ana ekrana eklediÄŸi anda saniyeler iÃ§inde (~3â€“5 MB) hayat kurtaran Ã§ekirdek kÃ¼tÃ¼phaneye tam Ã§evrimdÄ±ÅŸÄ± eriÅŸim kazanÄ±r; aÄŸÄ±r harita ve uzmanlÄ±k paketlerini ise yalnÄ±zca kendi cihaz kapasitesine, bÃ¶lgesine ve ihtiyacÄ±na gÃ¶re sonradan indirir."*

---

## ğŸ¯ 1. Mimari Felsefe: Neden Harita ve Ä°Ã§erik AyrÄ±lmalÄ±?

Fiziksel Prepper Disk USB/SSD sÃ¼rÃ¼cÃ¼lerinde 256 GB â€“ 2 TB depolama alanÄ± bulunurken, Android ve iOS mobil tarayÄ±cÄ±larda Ã§alÄ±ÅŸan bir PWA (Progressive Web App) Ã§ok farklÄ± kÄ±sÄ±tlarla karÅŸÄ± karÅŸÄ±yadÄ±r:

- **TarayÄ±cÄ± Depolama KotalarÄ± ve Pil/Bant GeniÅŸliÄŸi SÄ±nÄ±rlarÄ±:** iOS Safari ve Android Chrome, tek seferde yÃ¼zlerce megabayt veya gigabaytlÄ±k Ã¶nbellek indirilmesini engeller, hÃ¼cresel veri kotasÄ±nÄ± tÃ¼ketir ve indirme yarÄ±da kesilirse kullanÄ±cÄ±nÄ±n temel acil yardÄ±m modÃ¼llerini bile Ã§evrimdÄ±ÅŸÄ± alamamasÄ±na yol aÃ§ar.
- **iOS Ã–nbellek Silme KorumasÄ± (`Eviction Protection`):** KullanÄ±cÄ± ilk kurulumu saniyeler iÃ§inde tamamlayÄ±p uygulamayÄ± *"Ana Ekrana Ekle"* ile sabitlediÄŸinde ve `navigator.storage.persist()` izni aldÄ±ÄŸÄ±nda Ã§ekirdek veriler gÃ¼vence altÄ±na alÄ±nÄ±r. BÃ¼yÃ¼k veri indirmeleri kurulum sonrasÄ±na bÄ±rakÄ±larak ilk aÃ§Ä±lÄ±ÅŸ sÃ¼rtÃ¼nmesi sÄ±fÄ±rlanÄ±r.
- **Harita ile Bilginin DoÄŸasÄ± FarklÄ±dÄ±r:** Ä°stanbul'da yaÅŸayan bir kullanÄ±cÄ±nÄ±n Ankara sokak haritasÄ±na ihtiyacÄ± yoktur; ancak kanama durdurma, KPR veya su arÄ±tma bilgisine her yerde ihtiyacÄ± vardÄ±r. Benzer ÅŸekilde kÄ±rsal bir bÃ¶lgede yaÅŸayan kullanÄ±cÄ± yalnÄ±zca *POI (Toplanma AlanÄ± / Su KaynaÄŸÄ±)* verisi isterken, tam vektÃ¶r sokak haritasÄ±nÄ± indirmeyi tercih etmeyebilir.
- **BaÄŸÄ±msÄ±z GÃ¼ncelleme ve Silme:** Harita yol verisi yÄ±lda birkaÃ§ kez gÃ¼ncellenirken, telsiz frekanslarÄ± veya ilk yardÄ±m kartlarÄ± Ã§ok daha kÃ¼Ã§Ã¼k yamalarla (kilobayt seviyesinde) gÃ¼ncellenebilir. AyrÄ±ca kullanÄ±cÄ± ihtiyaÃ§ duymadÄ±ÄŸÄ± bir il haritasÄ±nÄ± veya PDF paketini diÄŸerlerini bozmadan tek dokunuÅŸla silebilir.

---

## ğŸ—ï¸ 2. 4 KatmanlÄ± HiyerarÅŸik Mimari

Prepper Disk PWA veri mimarisi, birbirinden tamamen baÄŸÄ±msÄ±z dÃ¶rt dikey katmana ayrÄ±lÄ±r:

```text
â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”
â”‚                     PREPPER DISK PWA HÄ°YERARÅÄ°K MÄ°MARÄ°SÄ°                     â”‚
â”œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¤
â”‚ KATMAN 0: ZORUNLU Ã‡EKÄ°RDEK (core)                            [~3 - 5 MB]     â”‚
â”‚ â”œâ”€â”€ Otomatik indirilir & Service Worker ile kilitlenir                       â”‚
â”‚ â””â”€â”€ App Shell (OLED UI), Kritik Ä°lk YardÄ±m (SVG), SÄ±fÄ±r-Bayt AraÃ§lar, Frekansâ”‚
â”œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¬â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¤
â”‚ KATMAN 1: MODÃœLER Ä°Ã‡ERÄ°K (content/*)  â”‚ KATMAN 2: MODÃœLER HARÄ°TA (maps/*)    â”‚
â”‚ [Haritadan tamamen baÄŸÄ±msÄ±z]          â”‚ [Ä°Ã§erikten tamamen baÄŸÄ±msÄ±z]         â”‚
â”‚                                       â”‚                                      â”‚
â”‚ â”œâ”€â”€ medical/ (Trauma, Field, KBRN)    â”‚ â”œâ”€â”€ Tier 1: Ãœlke Genel (tr-overview) â”‚
â”‚ â”œâ”€â”€ survival/ (Deprem, DoÄŸa, Su/GÄ±da) â”‚ â”œâ”€â”€ Tier 2: BÃ¶lge (marmara, ege...)  â”‚
â”‚ â”œâ”€â”€ comms-tech/ (TRAC, Mesh, GÃ¼Ã§)     â”‚ â””â”€â”€ Tier 3: Ä°l (tr-34-istanbul...)   â”‚
â”‚ â””â”€â”€ manuals-pdf/ (Tekil PDF seÃ§imi)   â”‚     â””â”€â”€ Detay: POI | VektÃ¶r | Topo   â”‚
â”œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”´â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¤
â”‚ KATMAN 3: KÄ°ÅÄ°SEL ÅÄ°FRELÄ° VERÄ° (user-vault)                  [100% Lokal]    â”‚
â”‚ â””â”€â”€ Web Crypto API (AES-256) â€¢ Acil Kart, Aile PlanÄ±, .ppvault DÄ±ÅŸa AktarÄ±m  â”‚
â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜
```

### Katman Ã–zeti Tablosu

| Katman | Kimlik (`layer`) | YÃ¼kleme ZamanÄ± | Hedef Boyut | Depolama AlanÄ± | Silinebilir mi? |
|---|---|---|---|---|---|
| **Katman 0** | `core` | Ä°lk aÃ§Ä±lÄ±ÅŸta **otomatik** | ~3 â€“ 5 MB | Cache Storage API | âŒ HayÄ±r (Ã‡ekirdek) |
| **Katman 1** | `content` | KullanÄ±cÄ±nÄ±n isteÄŸine gÃ¶re | ModÃ¼l baÅŸÄ± 1 â€“ 150 MB | Cache Storage / OPFS | âœ… Evet (ModÃ¼l bazlÄ±) |
| **Katman 2** | `map` | KullanÄ±cÄ±nÄ±n il/bÃ¶lge seÃ§imine gÃ¶re | 0.5 MB â€“ 150 MB+ | OPFS (IndexedDB fallback) | âœ… Evet (Ä°l/Katman bazlÄ±) |
| **Katman 3** | `user-vault` | KullanÄ±cÄ± oluÅŸturdukÃ§a | < 5 MB (ÅŸifreli) | OPFS / IndexedDB | âœ… Evet (Yerel sÄ±fÄ±rlama) |

---

### ğŸ”´ Katman 0 â€” Zorunlu Ã‡ekirdek (`core`, ~3â€“5 MB)

KullanÄ±cÄ± siteyi ilk kez aÃ§tÄ±ÄŸÄ± anda Service Worker tarafÄ±ndan arka planda otomatik Ã¶nbelleÄŸe alÄ±nÄ±r. Ä°nternet hemen kesilse bile uygulamanÄ±n hayati iÅŸlevleri %100 Ã§alÄ±ÅŸÄ±r durumdadÄ±r:

1. **OLED TasarÄ±m KabuÄŸu ve Motor:** `#000000` True Black arayÃ¼z, 4 sekmeli alt navigasyon (`ACÄ°L`, `HARÄ°TA`, `ARAÃ‡LAR`, `ARÅÄ°V`), arama indeksi ve paket yÃ¶neticisi motoru.
2. **Kritik Ä°lk YardÄ±m ve Hayatta Kalma KartlarÄ± (Metin + SatÄ±r Ä°Ã§i SVG + Karar AÄŸacÄ±):**
   - **EtkileÅŸimli `EVET / HAYIR` Triyaj Karar AÄŸacÄ±:** Panik anÄ±nda 3 dokunuÅŸla doÄŸru mÃ¼dahaleye yÃ¶nlendiren akÄ±ÅŸ
   - Åiddetli kanama ve turnike uygulama adÄ±mlarÄ±
   - Kalp masajÄ± (KPR) ve Heimlich manevrasÄ±
   - Enkaz AltÄ± & **Ezilme (Crush) Sendromu UyarÄ±sÄ±** (doktor kontrolÃ¼ olmadan potasyumlu sÄ±vÄ±/kontrolsÃ¼z su iÃ§irmeme kuralÄ±)
   - Åok pozisyonu, kÄ±rÄ±k/Ã§Ä±kÄ±k sabitleme ve yanÄ±k ilk mÃ¼dahalesi
   - Karbonmonoksit (CO) / Ã§adÄ±r Ä±sÄ±nma gÃ¼venliÄŸi & hipotermi Ã¶nleme
   - **NÃ¼kleer Patlama & Serpinti (5 AÅŸama):** Parlama/ÅŸok dalgasÄ±, AltÄ±n 15 dk sÄ±ÄŸÄ±nak, dÄ±ÅŸ kÄ±yafet arÄ±ndÄ±rma & Potasyum Ä°yodÃ¼r (KI), 48 saat karantina ve **7/10 Radyasyon Azalma HesaplayÄ±cÄ±**
   - **Kimyasal Gaz & SÄ±zÄ±ntÄ± (4 AÅŸama):** Havadan aÄŸÄ±r gazlara karÅŸÄ± **bodrum deÄŸil ÃœST KAT kuralÄ±**, rÃ¼zgÃ¢ra dik kaÃ§Ä±ÅŸ, oda mÃ¼hÃ¼rleme ve keserek Ã§Ä±kar + 15 dk yÄ±kama
   - Acil su dezenfeksiyonu (kaynatma, klorlama, SODIS), kronik ilaÃ§/Zeer Pot elektriksiz insÃ¼lin soÄŸutma ve bÃ¶lgesel yÄ±lan/akrep & UN HAZMAT kodlarÄ±
3. **SÄ±fÄ±r-Bayt DonanÄ±m, Telemetri, Hayati HesaplayÄ±cÄ±lar ve Web Audio AraÃ§larÄ±:**
   - **100â€“110 BPM KPR Metronomu** (Web Audio API osilatÃ¶r ile ses + titreÅŸim)
   - **Turnike ZamanlayÄ±cÄ±sÄ±** (2 saat doku Ã¶lÃ¼mÃ¼ uyarÄ± sayacÄ±)
   - **AralÄ±klÄ± Enkaz Beacon Modu:** EkranÄ± tamamen karartÄ±p her 45â€“60 saniyede bir sadece 2 saniye ~3 kHz enkaz dÃ¼dÃ¼ÄŸÃ¼ + kÄ±sa flaÅŸ Ã§alarak %15 ÅŸarjla bile **8â€“12 saat** yer belli etme
   - **SÃ¼rekli Enkaz DÃ¼dÃ¼ÄŸÃ¼ (~3 kHz), Acil Siren & Mors SOS FlaÅŸÃ¶rÃ¼** (ekran + destekleyen Android cihazlarda LED flaÅŸÄ±)
   - **Panik & Oksijen Tasarrufu Nefes RegÃ¼latÃ¶rÃ¼:** Enkaz altÄ±nda tozu ve oksijen tÃ¼ketimini azaltan 4-4-4-4 nefes ritmi
   - **300â€“3.000 Hz Enkaz Dinleme Ses Filtresi:** Mikrofondan dÃ¼ÅŸÃ¼k frekanslÄ± uÄŸultuyu kesip insan sesi/metal tÄ±klama bandÄ±nÄ± yÃ¼kseltme
   - **Su Klorlama (Ã‡amaÅŸÄ±r Suyu Damla + 30 dk SayaÃ§), ORS Tuz/Åeker & Su/GÄ±da TayÄ±nlama HesaplayÄ±cÄ±larÄ±**
   - **Kilit EkranÄ± Acil Kimlik Duvar KaÄŸÄ±dÄ± (ICE Wallpaper) Ãœretici & Zaman/GPS DamgalÄ± "Saha Kara Kutusu"**
   - **GPS/GNSS Telemetri, RakÄ±m, HÄ±z & Ã‡oklu Koordinat Motoru:** DD, DMS, UTM ve MGRS (AFAD standardÄ±) Ã§evirici; harita karosu olmadan Haversine mesafe, yÃ¼rÃ¼yÃ¼ÅŸ sÃ¼resi, yÃ¼kseklik farkÄ± ($\Delta h$) ve canlÄ± kerteriz yÃ¶n oku
   - **Ã‡evrimdÄ±ÅŸÄ± Konum GÃ¶nderme & Alma:** GSM SMS acil konum ÅŸablonu + Ã§Ã¶zÃ¼cÃ¼, cihazdan cihaza QR kod aktarÄ±mÄ±, telsiz mikrofonu Ã¼zerinden Web Audio akustik ton modemi ve NATO fonetik sesli okuma kartÄ±
   - **Radyo YardÄ±mcÄ± Kokpiti & Ek SensÃ¶rler:** Radyo ufku/gÃ¶rÃ¼ÅŸ hattÄ± menzili, saha anten boyu hesaplayÄ±cÄ±, manyetik/gÃ¼neÅŸ/Kutup YÄ±ldÄ±zÄ± pusulasÄ±, adÄ±msayar mesafe tahmini, 2 eksenli eÄŸimÃ¶lÃ§er, artÃ§Ä± sarsÄ±ntÄ± alarmÄ± ve gÃ¼n batÄ±mÄ± hesabÄ±
   - *(Tam teknik ÅŸartname iÃ§in bkz.: [`pwa-offline-telemetry-and-radio-spec.md`](./pwa-offline-telemetry-and-radio-spec.md))*
4. **Evrensel UluslararasÄ± Acil Frekanslar (<50 KB):** Deniz VHF Kanal 16 (`156.800 MHz`), HavacÄ±lÄ±k Acil (`121.500 / 243.000 MHz`), KÃ¼resel IARU HF Acil Merkezleri (`3.760 / 7.110 / 14.300 MHz`), CB Kanal 9 (`27.065 MHz`), PMR 446 Kanal 8 / FRS temel acil Ã§aÄŸrÄ± frekanslarÄ± Ã§ekirdekte sabit gelir; Ã¼lke/bÃ¶lge bazlÄ± FM/AM/SW radyo ve telsiz rÃ¶le listeleri ise aÅŸaÄŸÄ±da seÃ§meli olarak indirilir.
5. **Temel HazÄ±rlÄ±k Listesi & BoÅŸ KiÅŸisel Acil Durum KartÄ±:** 72 saatlik afet Ã§antasÄ± kontrol listesi ve yerel kasa arayÃ¼zÃ¼.

---

### ğŸ“š Katman 1 â€” ModÃ¼ler Ä°Ã§erik Paketleri (`content/*`)

Harita sisteminden tamamen ayrÄ±dÄ±r. Her kategori altÄ±nda kullanÄ±cÄ±ya iki kalite profili sunulur:
- **`lite` (Metin + VektÃ¶r SVG):** Ultra hafif (1â€“6 MB), dÃ¼ÅŸÃ¼k kapasiteli telefonlar iÃ§in idealdir.
- **`rich` (GÃ¶rselli / Tam PDF ArÅŸiv):** Ã‡evrimdÄ±ÅŸÄ± saha ÅŸemalarÄ± ve tam sayfa resmi el kitaplarÄ± iÃ§erir.

| Kategori (`parentId`) | Paket ID | Ä°Ã§erik KapsamÄ± | Profil | Tahmini Boyut |
|---|---|---|---|---|
| `content/medical` | `medical-trauma` | Ä°leri travma, yara bakÄ±mÄ±, aÃ§Ä±k kÄ±rÄ±k, hipotermi, sÄ±cak Ã§arpmasÄ± | `lite` | ~2 MB |
| `content/medical` | `medical-field` | *Where There Is No Doctor* & WikEM saha tÄ±bbÄ± Ã¶zet derlemesi | `rich` | ~8 MB |
| `content/medical` | `medical-kbrn` | NÃ¼kleer serpinti (NWSS Ã¶zeti), kimyasal/biyolojik sÄ±zÄ±ntÄ±, sÄ±ÄŸÄ±nak havalandÄ±rmasÄ± | `lite` | ~3 MB |
| `content/survival` | `survival-urban-quake` | Deprem enkaz davranÄ±ÅŸlarÄ±, bina tahliyesi, gaz/elektrik kesme, ÅŸehirde barÄ±nma | `lite` | ~3 MB |
| `content/survival` | `survival-wilderness` | DoÄŸada ateÅŸ, barÄ±nak, dÃ¼ÄŸÃ¼m teknikleri, yÃ¶n bulma (FM 21-76 Ã¶zeti) | `rich` | ~6 MB |
| `content/survival` | `survival-food-water` | Kum-kÃ¶mÃ¼r su filtresi ÅŸemalarÄ±, gÄ±da saklama, temel hijyen ve sanitasyon | `lite` | ~4 MB |
| `content/comms-tech` | `comms-tr-relays` | TÃ¼rkiye 81 il TRAC VHF/UHF rÃ¶le frekanslarÄ± ve CTCSS ton tablolarÄ± | `lite` | ~1 MB |
| `content/comms-tech` | `comms-mesh-radio` | Meshtastic (LoRa) kanal ÅŸablonlarÄ±, acil anten yapÄ±mÄ±, CHIRP rehberi | `rich` | ~4 MB |
| `content/comms-tech` | `tech-power-diy` | GÃ¼neÅŸ paneli, LiFePO4/kurÅŸun asit akÃ¼ baÄŸlantÄ±larÄ±, el feneri/radyo tamiri | `rich` | ~5 MB |
| `content/radio-freq` | `radio-global-sw-maritime` | KÃ¼resel KÄ±sa Dalga (SW/AM) acil haber istasyonlarÄ±, NAVTEX/WEFAX & IARU 1-2-3 bant planlarÄ± | `lite` | ~1.5 MB |
| `content/radio-freq` | `radio-country-{cc}` | SeÃ§ilen Ã¼lkenin acil FM/AM radyo frekanslarÄ± + GPS koordinatlÄ± VHF/UHF/DMR rÃ¶leleri (Ã¶r. `tr`, `de`, `us`) | `lite` | ~0.5 â€“ 3 MB |
| `content/manuals-pdf` | `pdf-afad-aile` | AFAD Aile Afet PlanÄ± & KÄ±zÄ±lay Ä°lk YardÄ±m tam PDF paketi | `rich` | ~30 MB |
| `content/manuals-pdf` | `pdf-field-manuals` | SeÃ§ilebilir tam boy askeri ve saha kÄ±lavuzlarÄ± (FM 21-76, NWSS vb.) | `rich` | ~120â€“150 MB |
| `content/wikipedia` | `wiki-{lang}-medicine-nopic` | SeÃ§ilen dilde (`tr`, `en`, `de`...) resimsiz TÄ±p & Ä°lk YardÄ±m Vikipedisi | `lite` | ~50 â€“ 180 MB |
| `content/wikipedia` | `wiki-{lang}-survival-core` | SeÃ§ilen dilde Hayatta Kalma, Su, TarÄ±m, Enerji & Teknik Vikipedi seÃ§kisi | `lite` | ~40 â€“ 120 MB |

#### Ã‡ok Dilli Wikipedia KatmanÄ± (`content/wikipedia` ve `.zim` DesteÄŸi)

KullanÄ±cÄ± kurulumda kendi dilini (`lang`: `tr`, `en`, `de`, `ar` vb.) seÃ§tiÄŸinde hem arayÃ¼z hem de Wikipedia paketleri o dilde filtrelenir. TarayÄ±cÄ± depolama kotalarÄ±na takÄ±lmamak iÃ§in iki kademeli daÄŸÄ±tÄ±m uygulanÄ±r:

1. **Kademe A â€” PWA Ä°Ã§i DoÄŸrudan Ä°ndirme (OPFS):** SeÃ§ilen dildeki tematik ve resimsiz (`nopic`) Wikipedia seÃ§kileri (Ã¶r. `wiki-tr-medicine-nopic`, `wiki-tr-survival-core`) doÄŸrudan tarayÄ±cÄ± iÃ§indeki OPFS deposuna indirilir ve uygulamadaki **`ğŸ“– WÄ°KÄ° OKU`** ekranÄ±ndan tam metin aramasÄ±yla Ã§evrimdÄ±ÅŸÄ± okunur.
2. **Kademe B â€” Tam ArÅŸiv (`.zim`, 9 GB â€“ 45 GB):** Kendi dilindeki tam Vikipedi'yi (`wikipedia_{lang}_all_nopic.zim` veya `maxi.zim`) isteyen kullanÄ±cÄ±lar, dosyayÄ± telefonun yerel depolamasÄ±na/SD kartÄ±na veya Harici USB-C/OTG diske koyar. **`ğŸ“– WÄ°KÄ° OKU`** sekmesindeki *"ğŸ“‚ `.zim` DosyasÄ± AÃ§"* butonu, `ZIM\x04` baÅŸlÄ±ÄŸÄ±nÄ± doÄŸrulayÄ±p `libzim` / `kiwix-js` byte-range (`Blob.slice()`) akÄ±ÅŸÄ±yla tarayÄ±cÄ± kotasÄ±nÄ± doldurmadan sadece aÃ§Ä±lan makaleyi okuyarak Ã§evrimdÄ±ÅŸÄ± gÃ¶sterir.

#### BÃ¶lgesel & KÃ¼resel Radyo ve Telsiz RÃ¶le KatmanÄ± (`content/radio-freq`)

KullanÄ±cÄ± haritada olduÄŸu gibi yalnÄ±zca ihtiyacÄ± olan coÄŸrafyanÄ±n radyo yayÄ±n ve telsiz rÃ¶le verilerini seÃ§meli olarak indirebilir:

- **3 Seviyeli Radyo & RÃ¶le AÄŸacÄ±:** `KÃ¼resel (SW / Deniz / Hava / IARU)` â†’ `Ãœlke (TR, DE, US, JP...)` â†’ `BÃ¶lge / Ä°l` (her Ã¼lke iÃ§inde yalnÄ±zca acil *FM/AM/SW radyo istasyonlarÄ±* (`broadcast`) veya *amatÃ¶r/afet VHF/UHF/DMR rÃ¶leleri* (`repeaters`) ayrÄ± ayrÄ± ya da birlikte indirilebilir).
- **Harita SeÃ§imiyle AkÄ±llÄ± EÅŸleÅŸtirme:** KullanÄ±cÄ± harita yÃ¶neticisinden bir Ã¼lke veya il (Ã¶r. TÃ¼rkiye / Marmara / Ä°stanbul) indirdiÄŸinde uygulama otomatik olarak eÅŸleÅŸen bÃ¶lgesel radyo ve rÃ¶le paketini (~0.5â€“2 MB) eklemeyi Ã¶nerir.
- **Standart GPS Etiketli Veri ÅemasÄ±:** Her istasyon ve rÃ¶le kaydÄ± `lat`, `lon`, `altM`, `rxMhz`, `txMhz`, `offset`, `toneHz`, `mode`, `band` ve `emergencyRole` alanlarÄ±nÄ± taÅŸÄ±r; bÃ¶ylece hem Ã§evrimdÄ±ÅŸÄ± harita Ã¼zerinde pin olarak gÃ¶sterilir hem de fiziksel el telsizleri iÃ§in doÄŸrudan **CHIRP `.csv`** olarak dÄ±ÅŸa aktarÄ±labilir.

---

### ğŸ—ºï¸ Katman 2 â€” ModÃ¼ler Harita & GIS Paketleri (`maps/*`)

Haritalar iÃ§erik paketlerinden tamamen izole edilir ve **iki eksenli bir hiyerarÅŸi** ile yÃ¶netilir: **3 Seviyeli CoÄŸrafi AÄŸaÃ§** + **3 SeÃ§ilebilir Detay KatmanÄ±**.

#### A. 3 Seviyeli CoÄŸrafi AÄŸaÃ§ (`Ãœlke Genel` â†’ `BÃ¶lge` â†’ `Ä°l / Metropol`)

```text
tr-overview (TÃ¼rkiye Ana Yollar & Ana Åehirler)
â”œâ”€â”€ marmara (Marmara BÃ¶lgesi)
â”‚   â”œâ”€â”€ tr-34-istanbul
â”‚   â”œâ”€â”€ tr-16-bursa
â”‚   â”œâ”€â”€ tr-41-kocaeli
â”‚   â””â”€â”€ ... (diÄŸer Marmara illeri)
â”œâ”€â”€ ege (Ege BÃ¶lgesi)
â”‚   â”œâ”€â”€ tr-35-izmir
â”‚   â””â”€â”€ ...
â”œâ”€â”€ ic-anadolu (Ä°Ã§ Anadolu BÃ¶lgesi)
â”‚   â”œâ”€â”€ tr-06-ankara
â”‚   â””â”€â”€ ...
â”œâ”€â”€ akdeniz (Akdeniz BÃ¶lgesi)
â”œâ”€â”€ karadeniz (Karadeniz BÃ¶lgesi)
â”œâ”€â”€ dogu-anadolu (DoÄŸu Anadolu BÃ¶lgesi)
â””â”€â”€ guneydogu-anadolu (GÃ¼neydoÄŸu Anadolu BÃ¶lgesi)
```

#### B. Her CoÄŸrafya Ä°Ã§in 3 SeÃ§ilebilir Detay KatmanÄ± (`detailLevel`)

KullanÄ±cÄ± aynÄ± il iÃ§in cihaz hafÄ±zasÄ±na gÃ¶re yalnÄ±zca ihtiyacÄ± olan katmanÄ± seÃ§ebilir:

| Katman | Kod (`detailLevel`) | Ä°Ã§erik | Boyut | KullanÄ±m Senaryosu |
|---|---|---|---|---|
| **Katman A: YalnÄ±zca POI Paketi** | `poi-only` | Toplanma alanlarÄ±, hastaneler, eczaneler, su kaynaklarÄ±, itfaiye ve helikopter pistleri (GeoJSON/SQLite) + **GPS mesafe ve pusula yÃ¶n oku**. | ~0.5 â€“ 3 MB / il | Harita karosu indirmeden minimum alanla en yakÄ±n gÃ¼venli noktaya yÃ¶n bulma. |
| **Katman B: VektÃ¶r Sokak HaritasÄ±** | `vector-base` | `MapLibre GL` uyumlu `.pmtiles` formatÄ±nda sokak, cadde, bina, patika ve POI vektÃ¶r haritasÄ±. | ~15 â€“ 60 MB / il | Åehir iÃ§i ve ilÃ§eler arasÄ± tam Ã§evrimdÄ±ÅŸÄ± sokak navigasyonu. |
| **Katman C: TopoÄŸrafya & YÃ¼kselti** | `topo-terrain` | BÃ¶lge bazlÄ± eÅŸyÃ¼kselti eÄŸrileri (contour lines) ve gÃ¶lgeli kabartma (hillshade) `.pmtiles` katmanÄ±. | ~40 â€“ 150 MB / bÃ¶lge | DaÄŸlÄ±k arazi, sel taÅŸkÄ±n kotu analizi ve kÄ±rsal tahliye rotalarÄ±. |

> **BaÄŸÄ±mlÄ±lÄ±k KuralÄ±:** `vector-base` paketi `poi-only` verisini iÃ§erir veya ona baÄŸÄ±mlÄ±dÄ±r (`dependencies`). `topo-terrain` ise isteÄŸe baÄŸlÄ± olarak `vector-base` Ã¼zerine bindirilir.

---

### ğŸ” Katman 3 â€” KiÅŸisel Åifreli Veri (`user-vault`, %100 Lokal)

KullanÄ±cÄ±nÄ±n kiÅŸisel verileri hiÃ§bir zaman sunucuya gÃ¶nderilmez; tamamen cihaz iÃ§inde `Web Crypto API` (PBKDF2 + AES-256-GCM) ile ÅŸifrelenir:

- **Acil Durum SaÄŸlÄ±k KartÄ±:** Kan grubu, alerjiler, kronik hastalÄ±klar, dÃ¼zenli ilaÃ§lar, acil durum kiÅŸileri.
- **Aile BuluÅŸma PlanÄ±:** 1. ve 2. toplanma noktasÄ± koordinatlarÄ±, telsiz buluÅŸma kanalÄ± ve saati.
- **KiÅŸisel Notlar ve Envanter:** Evdeki su/gÄ±da son kullanma tarihleri, vana/sigorta konum notlarÄ±.
- **TaÅŸÄ±nabilir Yedekleme (`.ppvault`):** KullanÄ±cÄ± ÅŸifreli kasasÄ±nÄ± tek tÄ±kla `.ppvault` dosyasÄ± olarak dÄ±ÅŸa aktarÄ±p yeni telefonuna veya fiziksel Prepper Disk USB belleÄŸine yedekleyebilir.

---

## ğŸ“„ 3. Merkezi Katalog ÅemasÄ± (`catalog.json`)

Uygulama Ã§evrimiÃ§i olduÄŸunda sunucudan yalnÄ±zca hafif bir `catalog.json` manifestosu Ã§eker ve cihazdaki yÃ¼klÃ¼ paket sÃ¼rÃ¼mleriyle karÅŸÄ±laÅŸtÄ±rÄ±r. TÃ¼m paketler tek tip ÅŸema Ã¼zerinden yÃ¶netilir:

```json
{
  "schemaVersion": "1.0.0",
  "generatedAt": "2026-12-10T11:30:00Z",
  "core": {
    "id": "core-app",
    "version": "1.0.0",
    "sizeBytes": 4194304,
    "sha256": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"
  },
  "categories": [
    { "id": "content/medical", "title": "SaÄŸlÄ±k ve TÄ±p", "layer": "content" },
    { "id": "content/survival", "title": "Hayatta Kalma ve Su", "layer": "content" },
    { "id": "content/comms-tech", "title": "HaberleÅŸme ve Enerji", "layer": "content" },
    { "id": "content/radio-freq", "title": "BÃ¶lgesel Radyo ve Telsiz RÃ¶leleri", "layer": "content" },
    { "id": "content/manuals-pdf", "title": "Resmi KÄ±lavuzlar (PDF)", "layer": "content" },
    { "id": "content/wikipedia", "title": "Ã‡ok Dilli Wikipedia", "layer": "content" },
    { "id": "maps/tr", "title": "TÃ¼rkiye HaritalarÄ±", "layer": "map" }
  ],
  "packs": [
    {
      "id": "medical-trauma",
      "title": "Ä°leri Travma ve Saha MÃ¼dahalesi",
      "layer": "content",
      "parentId": "content/medical",
      "lang": "tr",
      "detailLevel": "lite",
      "version": "1.0.2",
      "sizeBytes": 2097152,
      "sha256": "a1b2c3d4e5f60718293a4b5c6d7e8f90123456789abcdef0123456789abcdef0",
      "dependencies": [],
      "assets": [
        { "url": "/packs/content/medical/medical-trauma-v1.0.2.json", "type": "application/json" }
      ]
    },
    {
      "id": "wiki-tr-medicine-nopic",
      "title": "TÃ¼rkÃ§e Vikipedi â€” TÄ±p ve SaÄŸlÄ±k SeÃ§kisi",
      "layer": "content",
      "parentId": "content/wikipedia",
      "lang": "tr",
      "detailLevel": "lite",
      "version": "2026.12",
      "sizeBytes": 125829120,
      "sha256": "7766554433221100ffeeddccbbaa9988123456789abcdef0123456789abcdef5",
      "dependencies": [],
      "assets": [
        { "url": "/packs/content/wikipedia/tr/wiki-tr-medicine-nopic-2026.12.zim", "type": "application/octet-stream" }
      ]
    },
    {
      "id": "radio-global-sw-maritime",
      "title": "KÃ¼resel KÄ±sa Dalga (SW), Deniz & HavacÄ±lÄ±k FrekanslarÄ±",
      "layer": "content",
      "parentId": "content/radio-freq",
      "regionCode": "GLOBAL",
      "detailLevel": "lite",
      "version": "2026.12",
      "sizeBytes": 1572864,
      "sha256": "4433221100ffeeddccbbaa9988776655123456789abcdef0123456789abcdef6",
      "dependencies": [],
      "assets": [
        { "url": "/packs/content/radio-freq/global-sw-maritime-2026.12.json", "type": "application/json" }
      ]
    },
    {
      "id": "radio-country-tr",
      "title": "TÃ¼rkiye Acil FM/AM Radyo ve 81 Ä°l TRAC Telsiz RÃ¶leleri",
      "layer": "content",
      "parentId": "content/radio-freq",
      "regionCode": "TR",
      "lang": "tr",
      "detailLevel": "lite",
      "version": "2026.12",
      "sizeBytes": 1048576,
      "sha256": "556677889900aabbccddeeff11223344123456789abcdef0123456789abcdef7",
      "dependencies": [],
      "assets": [
        { "url": "/packs/content/radio-freq/tr-broadcast-fm-am-2026.12.json", "type": "application/json" },
        { "url": "/packs/content/radio-freq/tr-repeaters-trac-2026.12.json", "type": "application/json" }
      ]
    },
    {
      "id": "tr-overview",
      "title": "TÃ¼rkiye Ana Yollar ve Åehirler",
      "layer": "map",
      "parentId": "maps/tr",
      "mapTier": "overview",
      "detailLevel": "vector-base",
      "version": "2026.12",
      "sizeBytes": 31457280,
      "sha256": "f0e1d2c3b4a5968778695a4b3c2d1e0f123456789abcdef0123456789abcdef1",
      "dependencies": [],
      "assets": [
        { "url": "/packs/maps/tr/tr-overview-2026.12.pmtiles", "type": "application/octet-stream" }
      ]
    },
    {
      "id": "marmara",
      "title": "Marmara BÃ¶lgesi",
      "layer": "map",
      "parentId": "tr-overview",
      "mapTier": "region",
      "detailLevel": "topo-terrain",
      "version": "2026.12",
      "sizeBytes": 83886080,
      "sha256": "99887766554433221100ffeeddccbbaa123456789abcdef0123456789abcdef2",
      "dependencies": ["tr-overview"],
      "assets": [
        { "url": "/packs/maps/tr/marmara-topo-2026.12.pmtiles", "type": "application/octet-stream" }
      ]
    },
    {
      "id": "tr-34-istanbul-poi",
      "title": "Ä°stanbul â€” Toplanma AlanlarÄ± ve Su KaynaklarÄ±",
      "layer": "map",
      "parentId": "marmara",
      "mapTier": "city",
      "detailLevel": "poi-only",
      "version": "2026.12",
      "sizeBytes": 2621440,
      "sha256": "11223344556677889900aabbccddeeff123456789abcdef0123456789abcdef3",
      "dependencies": [],
      "assets": [
        { "url": "/packs/maps/tr/34-istanbul-poi-2026.12.geojson", "type": "application/geo+json" }
      ]
    },
    {
      "id": "tr-34-istanbul-vector",
      "title": "Ä°stanbul â€” Tam VektÃ¶r Sokak HaritasÄ±",
      "layer": "map",
      "parentId": "marmara",
      "mapTier": "city",
      "detailLevel": "vector-base",
      "version": "2026.12",
      "sizeBytes": 57671680,
      "sha256": "abcdef0123456789fedcba9876543210123456789abcdef0123456789abcdef4",
      "dependencies": ["tr-34-istanbul-poi"],
      "assets": [
        { "url": "/packs/maps/tr/34-istanbul-vector-2026.12.pmtiles", "type": "application/octet-stream" }
      ]
    }
  ]
}
```

---

## ğŸ’¾ 4. Sunucu / CDN ve Cihaz Ä°Ã§i Depolama Mimarisi

### A. Statik Sunucu ve CDN Dizin DÃ¼zeni

Uygulama herhangi bir backend sunucusu gerektirmez; **GitHub Pages**, **Cloudflare Pages** veya bÃ¼yÃ¼k `.pmtiles` dosyalarÄ± iÃ§in **Cloudflare R2 / S3** uyumlu statik CDN Ã¼zerinde barÄ±ndÄ±rÄ±labilir:

```text
/
â”œâ”€â”€ index.html
â”œâ”€â”€ manifest.webmanifest
â”œâ”€â”€ sw.js
â”œâ”€â”€ catalog.json
â”œâ”€â”€ app/                              # Katman 0: Ã‡ekirdek arayÃ¼z, SVG'ler ve JS motorlarÄ±
â”‚   â”œâ”€â”€ css/
â”‚   â”œâ”€â”€ js/
â”‚   â””â”€â”€ core-data/
â””â”€â”€ packs/
    â”œâ”€â”€ content/                      # Katman 1: Ä°Ã§erik paketleri
    â”‚   â”œâ”€â”€ medical/
    â”‚   â”œâ”€â”€ survival/
    â”‚   â”œâ”€â”€ comms-tech/
    â”‚   â””â”€â”€ manuals-pdf/
    â””â”€â”€ maps/                         # Katman 2: Harita ve POI paketleri
        â””â”€â”€ tr/
            â”œâ”€â”€ tr-overview-2026.12.pmtiles
            â”œâ”€â”€ marmara-topo-2026.12.pmtiles
            â”œâ”€â”€ 34-istanbul-poi-2026.12.geojson
            â””â”€â”€ 34-istanbul-vector-2026.12.pmtiles
```

### B. TarayÄ±cÄ± Depolama AyrÄ±mÄ± (`Cache Storage` vs `OPFS / IndexedDB`)

| Depolama Motoru | KullanÄ±m AmacÄ± | Teknik Neden |
|---|---|---|
| **Cache Storage API** | App Shell, `sw.js`, Katman 0 (`core`) ve kÃ¼Ã§Ã¼k JSON/SVG `content` paketleri | Service Worker aÄŸ yakalama (`fetch`) dÃ¶ngÃ¼sÃ¼nde milisaniyeler iÃ§inde doÄŸrudan yanÄ±t verir. |
| **OPFS (Origin Private File System)** *(IndexedDB fallback ile)* | BÃ¼yÃ¼k `.pmtiles` vektÃ¶r/topoÄŸrafya haritalarÄ±, tam boy PDF kÄ±lavuzlarÄ± ve Katman 3 ÅŸifreli kasa (`.ppvault`) | `PMTiles` HTTP Range Request mantÄ±ÄŸÄ±nÄ± yerel dosya okuma (`FileSystemSyncAccessHandle` / `File.slice()`) ile taklit ederek belleÄŸi ÅŸiÅŸirmeden harita karosu okur. Eski iOS/Android sÃ¼rÃ¼mlerinde `IndexedDB` chunk depolamasÄ±na dÃ¼ÅŸer. |

### C. BÃ¼tÃ¼nlÃ¼k, Kota ve GÃ¼venilirlik KurallarÄ±

1. **SHA-256 DoÄŸrulamasÄ± ve Atomik Kurulum:** Ä°ndirilen her paket Ã¶nce geÃ§ici alana (`tmp`) yazÄ±lÄ±r; `crypto.subtle.digest('SHA-256', ...)` ile `catalog.json` iÃ§indeki Ã¶zet doÄŸrulanmadan aktif sÃ¼rÃ¼me geÃ§irilmez. YarÄ±m kalan indirmeler bozuk paket bÄ±rakmaz.
2. **KalÄ±cÄ± Depolama ve Kota GÃ¶stergesi:** Kurulum anÄ±nda `navigator.storage.persist()` Ã§aÄŸrÄ±lÄ±r; kullanÄ±cÄ±ya `navigator.storage.estimate()` Ã¼zerinden kullanÄ±lan ve kalan boÅŸ alan (MB/GB) ÅŸeffaf biÃ§imde gÃ¶sterilir.
3. **25 MB Ãœzeri HÃ¼cresel Veri UyarÄ±sÄ±:** Boyutu `25 MB` Ã¼zerindeki harita ve PDF paketleri iÃ§in indirme Ã¶ncesi *"YalnÄ±zca Wi-Fi / BÃ¼yÃ¼k Dosya UyarÄ±sÄ±"* onay penceresi Ã§Ä±karÄ±lÄ±r.
4. **BaÄŸÄ±msÄ±z GÃ¼ncelleme ve Temizleme:** KullanÄ±cÄ± tek dokunuÅŸla bir il haritasÄ±nÄ± silebilir veya sÃ¼rÃ¼mÃ¼ deÄŸiÅŸen bir paketi diÄŸer paketlere dokunmadan gÃ¼ncelleyebilir.

---

## ğŸŒ 5. Ã‡ok Dilli Taban (5 Dil) ve Afet Ã–ncesi Ä°ndirme (Pre-Disaster Provisioning)

Afet gerÃ§ekleÅŸtiÄŸi anda ÅŸebeke ve internet olmayacaÄŸÄ± iÃ§in Prepper Disk PWA **afet Ã¶ncesi (Wi-Fi Ã¼zerindeyken)** tam hazÄ±rlÄ±k felsefesiyle Ã§alÄ±ÅŸÄ±r:

- **5 Dilli Temel Mimari:** Uygulama ilk aÃ§Ä±lÄ±ÅŸta (ve istenilen her an Ã¼st Ã§ubuktan) kullanÄ±cÄ±ya dil seÃ§tirir:
  - `tr` â€” TÃ¼rkÃ§e (Tam aktif varsayÄ±lan)
  - `en` â€” English
  - `de` â€” Deutsch
  - `ar` â€” Ø§Ù„Ø¹Ø±Ø¨ÙŠØ© (otomatik `dir="rtl"` saÄŸdan sola dÃ¼zen desteÄŸi)
  - `es` â€” EspaÃ±ol
- **Dil BazlÄ± Otomatik Filtreleme:** SeÃ§ilen dil; arayÃ¼z metinlerini, ilk yardÄ±m kartlarÄ±nÄ±, acil kÄ±lavuzlarÄ± ve Wikipedia `.zim` kataloglarÄ±nÄ± otomatik olarak kullanÄ±cÄ±nÄ±n dilinde sunar.
- **Afet HazÄ±rlÄ±k Skoru (%):** Uygulama iÃ§inde kullanÄ±cÄ±nÄ±n henÃ¼z internet varken ne kadar hazÄ±r olduÄŸunu gÃ¶steren canlÄ± bir hazÄ±rlÄ±k puanÄ± yer alÄ±r (*Ã‡ekirdek Kilitli + Ä°l HaritasÄ±/POI + BÃ¶lgesel RÃ¶le + Acil Kimlik/ICE KartÄ±*).

---

## ğŸ”Œ 6. Harici USB-C / OTG Disk KÃ¶prÃ¼sÃ¼ (Telefon HafÄ±zasÄ± YetmediÄŸinde SÄ±fÄ±r-Kota Ã‡Ã¶zÃ¼mÃ¼)

KullanÄ±cÄ±nÄ±n telefonundaki dahili depolama alanÄ± doluysa veya tarayÄ±cÄ± Ã¶nbellek kotasÄ± yetersiz kalÄ±yorsa aÄŸÄ±r veri paketleri (Ã§oklu il `.pmtiles` haritalarÄ±, 10â€“45 GB `.zim` Wikipedia arÅŸivleri, tam boy PDF kÄ±lavuzlarÄ± ve kÃ¼resel telsiz rÃ¶le veritabanlarÄ±) afet Ã¶ncesinde hazÄ±rlanan harici bir **`exFAT` USB-C / OTG bellek veya SSD** Ã¼zerinde tutulur.

```text
[ Telefon HafÄ±zasÄ± Dolu / KÃ¼Ã§Ã¼k (16-64 GB) ]
        â”‚
        â”œâ”€â”€ Dahili TarayÄ±cÄ± (OPFS): YalnÄ±zca 4 MB Ã‡ekirdek + SeÃ§ili Ä°lk YardÄ±m
        â”‚
        â””â”€â”€ Harici USB-C / OTG Disk (Prepper Disk - exFAT):
            â”œâ”€â”€ /pwa-mobile-packs/manifest-usb.json  (Otomatik tanÄ±ma indeksi)
            â”œâ”€â”€ /knowledge-base/kiwix-zim/           (Tam Vikipedi .zim)
            â”œâ”€â”€ /maps-and-gis/packages/              (TÃ¼m Ã¼lke/bÃ¶lge .pmtiles)
            â”œâ”€â”€ /manuals-and-docs/                   (Tam PDF arÅŸivi)
            â””â”€â”€ /software-tools/radio-and-comm/      (KÃ¼resel rÃ¶le & frekans JSON)
```

| Platform | BaÄŸlantÄ± YÃ¶ntemi | Depolama TÃ¼ketimi | Teknik AkÄ±ÅŸ |
|---|---|---|---|
| **Android (Chrome / Edge PWA)** | `File System Access API` (`window.showDirectoryPicker()`) | **0 MB** *(DoÄŸrudan USB Ã¼zerinden okur)* | KullanÄ±cÄ± OTG ile USB'yi takÄ±p kÃ¶k klasÃ¶rÃ¼ veya `/pwa-mobile-packs/` dizinini seÃ§er; PWA tÃ¼m dosyalarÄ± bellek kopyalamasÄ± yapmadan `File.slice()` ile parÃ§a parÃ§a okur. |
| **iOS (Safari PWA) & Yedek Mod** | `<input type="file" multiple>` *(iOS Dosyalar / Files kÃ¶prÃ¼sÃ¼)* | **0 MB** *(TarayÄ±cÄ± kotasÄ±nÄ± aÅŸmaz)* | KullanÄ±cÄ± Lightning/USB-C dÃ¶nÃ¼ÅŸtÃ¼rÃ¼cÃ¼yle taktÄ±ÄŸÄ± harici diskten `.zim`, `.pmtiles`, `.geojson`, `.pdf` veya `.json` dosyalarÄ±nÄ± seÃ§er; uygulama `Blob.slice()` ile doÄŸrudan okur. |

---

## ğŸ§­ 7. KullanÄ±cÄ± AkÄ±ÅŸÄ± (Onboarding & Paket YÃ¶neticisi UX)

### A. Ä°lk AÃ§Ä±lÄ±ÅŸ AkÄ±ÅŸÄ± (SÄ±fÄ±r SÃ¼rtÃ¼nme)

1. **AdÄ±m 0 â€” Ã‡ekirdek Otomatik YÃ¼klenir (~4 MB):** Uygulama aÃ§Ä±ldÄ±ÄŸÄ± anda Service Worker Ã§ekirdeÄŸi Ã¶nbelleÄŸe alÄ±r ve Ã¼st Ã§ubukta `OFFLINE OK` durumuna geÃ§er.
2. **AdÄ±m 1 â€” HÄ±zlÄ± Kurulum SihirbazÄ± (Ä°steÄŸe BaÄŸlÄ±):**
   - *Soru 1:* **"Hangi il iÃ§in harita indirmek istersiniz?"** (`YalnÄ±zca POI ~2 MB` / `Tam Sokak HaritasÄ± ~50 MB` seÃ§imi).
   - *Soru 2:* **"Hangi ek kÄ±lavuzlarÄ± istersiniz?"** (Ã–rn. *Deprem & Åehirde Hayatta Kalma*, *TRAC RÃ¶le Listesi*).
   - SaÄŸ Ã¼stte belirgin **"Åimdi GeÃ§ (Sadece Ã‡ekirdekle BaÅŸla)"** butonu bulunur; kullanÄ±cÄ± dilerse hiÃ§bir ÅŸey indirmeden ana ekrana geÃ§ebilir.

### B. Paket & Depolama YÃ¶neticisi EkranÄ± (TelÃ§erÃ§eve)

Bu ekran, [mobile-app-ux-ui-spec.md](./mobile-app-ux-ui-spec.md) tasarÄ±m sistemindeki OLED True Black (`#000000`) renk paleti ve minimum `56px` dokunma alanÄ± kurallarÄ±na uyar:

```text
â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â” [393 x 852 px]
â”‚ < Geri    PAKET & DEPOLAMA YÃ–NETÄ°CÄ°SÄ°  ğŸŸ¢ OFFLINE OK â”‚
â”œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¤
â”‚ ğŸ’¾ Cihaz Depolama: 64 MB / 1.2 GB KullanÄ±lÄ±yorâ”‚
â”‚ [â–ˆâ–ˆâ–ˆâ–ˆâ–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘] Ã‡ekirdek: 4 MB âœ… â”‚
â”œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¤
â”‚ [ ğŸ“š Ä°Ã‡ERÄ°K PAKETLERÄ° ]  [ ğŸ—ºï¸ HARÄ°TA PAKETLERÄ° ] â”‚ AyrÄ±k Sekmeler
â”œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¤
â”‚ ğŸ¥ SAÄLIK VE TIP                              â”‚
â”‚ â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â” â”‚
â”‚ â”‚ Ä°leri Travma & Saha MÃ¼dahalesi (2 MB)     â”‚ â”‚
â”‚ â”‚ Durum: Ä°ndirildi v1.0.2          [ ğŸ—‘ï¸ Sil ]â”‚ â”‚
â”‚ â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜ â”‚
â”‚ â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â” â”‚
â”‚ â”‚ Saha TÄ±bbÄ± ArÅŸivi - Rich (8 MB)           â”‚ â”‚
â”‚ â”‚ Yeni sÃ¼rÃ¼m mevcut (v1.1)     [ â¬‡ï¸ GÃ¼ncelle ]â”‚ â”‚
â”‚ â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜ â”‚
â”‚                                               â”‚
â”‚ ğŸ—ºï¸ HARÄ°TA SEKMESÄ° Ã–RNEÄÄ° (AyrÄ±k GÃ¶rÃ¼nÃ¼m)     â”‚
â”‚ â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â” â”‚
â”‚ â”‚ Marmara > Ä°stanbul                        â”‚ â”‚
â”‚ â”‚ â€¢ POI Paketi (2.5 MB)           [ âœ… HazÄ±r ]â”‚ â”‚
â”‚ â”‚ â€¢ VektÃ¶r Sokak HaritasÄ± (55 MB) [ â¬‡ï¸ Ä°ndir ]â”‚ â”‚
â”‚ â”‚ â€¢ Marmara TopoÄŸrafya (80 MB)    [ â¬‡ï¸ Ä°ndir ]â”‚ â”‚
â”‚ â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜ â”‚
â”œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¤
â”‚ [ ğŸš¨ ACÄ°L ]  [ ğŸ—ºï¸ HARÄ°TA ] [ ğŸ“» ARAÃ‡LAR ] [ ğŸ“š ] â”‚
â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜
```

