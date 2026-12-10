# 🤝 Katkıda Bulunma Rehberi (Contributing to Prepper Disk)

Bu projeye kod, tıbbi içerik, bölgesel telsiz/harita verisi veya çeviriyle destek olmak isteyen herkese kapımız açıktır.

## 💻 Yerelde Çalıştırma ve Test Etme

Uygulama hiçbir build aracı (Webpack/Vite) veya `npm install` gerektirmez; saf statik HTML/CSS/JS'dir:

```bash
# Proje kök dizininde herhangi bir statik sunucu başlatın:
python -m http.server 8080
```

Ardından tarayıcıda `http://localhost:8080` adresini açın.
Service Worker (`sw.js`) ve çevrimdışı davranışı test etmek için Chrome DevTools → **Application → Service Workers → Offline** kutucuğunu işaretleyebilirsiniz.

## 📂 Klasör Yapısı

```text
prepper-disk-app/
├── index.html              # Ana uygulama kabuğu
├── manifest.webmanifest    # PWA kurulum manifestosu
├── sw.js                   # Cache-First Service Worker
├── catalog.json            # Modüler paket ve dil kataloğu
├── css/styles.css          # OLED True Black tasarım sistemi
├── js/
│   ├── i18n.js             # 5 dilli sözlük ve RTL yönetimi
│   ├── core-data.js        # İlk yardım, KBRN, POI, röle ve Wiki çekirdeği
│   ├── tools.js            # Web Audio, GPS/MGRS, hesaplayıcılar ve ICE PNG
│   ├── usb-storage.js      # Paket yönetimi ve Harici USB-C/OTG okuyucu
│   └── app.js              # Uygulama durumu ve ekran render motoru
└── docs/                   # Mimari ve UX/UI teknik şartnameleri
```

## 🔄 Pull Request Kuralları

1. Yeni bir özellik veya hata düzeltmesi için `main` dalından temiz bir branch açın.
2. Tüm değişikliklerin **harici CDN bağımlılığı olmadan (%100 offline)** çalıştığından emin olun.
3. Yeni JS dosyaları eklediğinizde `sw.js` içindeki `CORE_ASSETS` listesini güncellemeyi unutmayın.
4. Tıbbi ve KBRN içeriklerinde güvenilir açık kaynakları (AFAD, Kızılay, WHO, CDC, IFRC, WikEM) referans gösterin.
