window.PrepperI18n = (() => {
  const LANGUAGES = [
    { code: 'tr', label: 'Türkçe', flag: '🇹🇷', dir: 'ltr' },
    { code: 'en', label: 'English', flag: '🇬🇧', dir: 'ltr' },
    { code: 'de', label: 'Deutsch', flag: '🇩🇪', dir: 'ltr' },
    { code: 'ar', label: 'العربية', flag: '🇸🇦', dir: 'rtl' },
    { code: 'es', label: 'Español', flag: '🇪🇸', dir: 'ltr' }
  ];

  const DICT = {
    tr: {
      appSub: 'ACİL DURUM OFFLINE',
      appName: 'MOBILE PREPPER DISK',
      appFullName: 'Acil Durum Offline Mobile Prepper Disk',
      onlineLabel: 'ONLINE',
      offlineLabel: 'OFFLINE',
      offlineOk: 'OFFLINE OK',
      usbConnected: 'USB OTG',
      navEmergency: 'ACİL',
      navMap: 'HARİTA',
      navTools: 'ARAÇLAR',
      navVault: 'ARŞİV & USB',
      btnFlash: 'Mors SOS Flaş',
      btnBeacon: 'Enkaz Beacon',
      btnTriage: 'PANİK TRİYAJ (EVET / HAYIR)',
      btnTriageSub: '3 dokunuşla doğru hayati müdahaleye git',
      secFirstAid: 'HAYATİ İLK MÜDAHALE (TEK TIKLA)',
      secTools: 'HAYATTA KALMA & ENKAZ ARAÇLARI',
      secCalc: 'DOZAJ & KAYNAK HESAPLAYICILARI',
      secMapTelemetry: 'ÇEVRİMDIŞI GPS, MGRS & YÖN BULMA',
      secRadio: 'TELSİZ KOKPİTİ & BÖLGESEL FREKANSLAR',
      secPacks: 'MODÜLER İNDİRME & HARİCİ USB-C/OTG',
      onboardingTitle: 'Afet Öncesi Hazırlık Kurulumu',
      onboardingSub: 'Dil seçin. Tüm veriler afet öncesi indirilir; telefon hafızası yetmezse harici USB-C/OTG disk bağlanır.',
      onboardingSkip: 'Sadece Çekirdekle Başla (4 MB)',
      onboardingDone: 'Hazırlığa Başla',
      usbTitle: 'Harici USB-C / OTG Disk Köprüsü',
      usbSub: 'Telefon hafızası dolduğunda .zim Vikipedi, .pmtiles harita ve PDF dosyalarını 0 MB kopyalamayla doğrudan USB üzerinden okuyun.',
      langNotice: 'Türkçe tam aktif. Diğer 4 dilde çekirdek arayüz aktiftir; seçtiğiniz dil paketleri indirildiğinde içerikler o dilde açılır.'
    },
    en: {
      appSub: 'EMERGENCY OFFLINE',
      appName: 'MOBILE PREPPER DISK',
      appFullName: 'Emergency Offline Mobile Prepper Disk',
      onlineLabel: 'ONLINE',
      offlineLabel: 'OFFLINE',
      offlineOk: 'OFFLINE OK',
      usbConnected: 'USB OTG',
      navEmergency: 'EMERGENCY',
      navMap: 'MAP / GPS',
      navTools: 'TOOLS',
      navVault: 'VAULT & USB',
      btnFlash: 'Morse SOS Strobe',
      btnBeacon: 'Rubble Beacon',
      btnTriage: 'PANIC TRIAGE (YES / NO)',
      btnTriageSub: 'Reach the right life-saving action in 3 taps',
      secFirstAid: 'CRITICAL FIRST AID (ONE TAP)',
      secTools: 'SURVIVAL & RUBBLE TOOLS',
      secCalc: 'DOSAGE & RATION CALCULATORS',
      secMapTelemetry: 'OFFLINE GPS, MGRS & BEARING',
      secRadio: 'RADIO COCKPIT & REGIONAL FREQS',
      secPacks: 'MODULAR PACKS & EXTERNAL USB-C/OTG',
      onboardingTitle: 'Pre-Disaster Offline Setup',
      onboardingSub: 'Select language. Download packs before disaster; attach external USB-C/OTG drive if phone storage is full.',
      onboardingSkip: 'Start with Core Only (4 MB)',
      onboardingDone: 'Continue to App',
      usbTitle: 'External USB-C / OTG Drive Bridge',
      usbSub: 'Read .zim Wikipedia, .pmtiles maps & PDFs directly from external USB with 0 MB phone quota usage.',
      langNotice: 'Core UI is switched to English. Medical guides currently display in Turkish fallback until English pack is downloaded.'
    },
    de: {
      appSub: 'NOTFALL OFFLINE',
      appName: 'MOBILE PREPPER DISK',
      appFullName: 'Notfall Offline Mobile Prepper Disk',
      onlineLabel: 'ONLINE',
      offlineLabel: 'OFFLINE',
      offlineOk: 'OFFLINE OK',
      usbConnected: 'USB OTG',
      navEmergency: 'NOTFALL',
      navMap: 'KARTE / GPS',
      navTools: 'WERKZEUGE',
      navVault: 'ARCHIV & USB',
      btnFlash: 'Morse SOS Licht',
      btnBeacon: 'Trümmer-Beacon',
      btnTriage: 'PANIK-TRIAGE (JA / NEIN)',
      btnTriageSub: 'In 3 Schritten zur richtigen Lebensrettung',
      secFirstAid: 'LEBENSRETTENDE ERSTE HILFE',
      secTools: 'ÜBERLEBENS- & TRÜMMER-TOOLS',
      secCalc: 'DOSIS- & RATIONEN-RECHNER',
      secMapTelemetry: 'OFFLINE GPS, MGRS & PEILUNG',
      secRadio: 'FUNK-COCKPIT & FREQUENZEN',
      secPacks: 'MODUL-PAKETE & EXTERNES USB-OTG',
      onboardingTitle: 'Offline-Vorbereitung vor der Krise',
      onboardingSub: 'Sprache wählen. Pakete vorab laden oder bei vollem Speicher per USB-C/OTG lesen.',
      onboardingSkip: 'Nur mit Kern starten (4 MB)',
      onboardingDone: 'Zur App',
      usbTitle: 'Externe USB-C / OTG Speicherbrücke',
      usbSub: 'Große .zim- und .pmtiles-Dateien direkt vom USB-Stick mit 0 MB Gerätespeicher lesen.',
      langNotice: 'Kern-UI auf Deutsch aktiv. Fachkarten nutzen Türkisch als Basis bis zum Sprachpaket-Download.'
    },
    ar: {
      appSub: 'طوارئ دون إنترنت',
      appName: 'MOBILE PREPPER DISK',
      appFullName: 'Acil Durum Offline Mobile Prepper Disk',
      onlineLabel: 'متصل',
      offlineLabel: 'غير متصل',
      offlineOk: 'جاهز دون إنترنت',
      usbConnected: 'USB OTG',
      navEmergency: 'طوارئ',
      navMap: 'الخريطة',
      navTools: 'أدوات',
      navVault: 'الأرشيف و USB',
      btnFlash: 'وميض مورس SOS',
      btnBeacon: 'منارة الأنقاض',
      btnTriage: 'فرز الطوارئ (نعم / لا)',
      btnTriageSub: 'الوصول للإجراء المنقذ للحياة بـ 3 نقرات',
      secFirstAid: 'الإسعافات الأولية الحرجة',
      secTools: 'أدوات النجاة وتحت الأنقاض',
      secCalc: 'حاسبات الكلور والمياه',
      secMapTelemetry: 'GPS دون إنترنت والبوصلة',
      secRadio: 'قمرة الراديو والترددات الإقليمية',
      secPacks: 'الحزم المعيارية وقرص USB خارجي',
      onboardingTitle: 'إعداد ما قبل الكوارث (دون إنترنت)',
      onboardingSub: 'اختر اللغة. قم بتنزيل الحزم مسبقاً أو استخدم قرص USB-C/OTG عند امتلاء ذاكرة الهاتف.',
      onboardingSkip: 'البدء بالنواة فقط (4 MB)',
      onboardingDone: 'متابعة إلى التطبيق',
      usbTitle: 'جسر قرص USB-C / OTG الخارجي',
      usbSub: 'قراءة ملفات .zim والخرائط مباشرة من USB بدون استهلاك مساحة الهاتف.',
      langNotice: 'واجهة النظام باللغة العربية مع دعم RTL. البطاقات التفصيلية تستخدم التركية حتى تنزيل حزمة اللغة.'
    },
    es: {
      appSub: 'EMERGENCIA OFFLINE',
      appName: 'MOBILE PREPPER DISK',
      appFullName: 'Emergencia Offline Mobile Prepper Disk',
      onlineLabel: 'ONLINE',
      offlineLabel: 'OFFLINE',
      offlineOk: 'SIN RED OK',
      usbConnected: 'USB OTG',
      navEmergency: 'EMERGENCIA',
      navMap: 'MAPA / GPS',
      navTools: 'HERRAMIENTAS',
      navVault: 'ARCHIVO / USB',
      btnFlash: 'Flash SOS Morse',
      btnBeacon: 'Baliza Escombros',
      btnTriage: 'TRIAJE RÁPIDO (SÍ / NO)',
      btnTriageSub: 'Llega a la acción vital en 3 toques',
      secFirstAid: 'PRIMEROS AUXILIOS CRÍTICOS',
      secTools: 'SUPERVIVENCIA Y ESCOMBROS',
      secCalc: 'CALCULADORAS DE AGUA Y RACIÓN',
      secMapTelemetry: 'GPS OFFLINE, MGRS Y RUMBO',
      secRadio: 'CABINA DE RADIO Y FRECUENCIAS',
      secPacks: 'PAQUETES MODULARES Y USB-C/OTG',
      onboardingTitle: 'Configuración Offline Pre-Desastre',
      onboardingSub: 'Elige idioma. Descarga paquetes antes del corte o usa una memoria USB-C/OTG externa.',
      onboardingSkip: 'Iniciar solo con Núcleo (4 MB)',
      onboardingDone: 'Ir a la App',
      usbTitle: 'Puente USB-C / OTG Externo',
      usbSub: 'Lee archivos .zim y mapas .pmtiles directamente desde USB con 0 MB de cuota local.',
      langNotice: 'Interfaz base en español. Las fichas clínicas usan respaldo en turco hasta descargar el paquete ES.'
    }
  };

  let currentLang = localStorage.getItem('prepper_lang') || 'tr';

  function setLang(code) {
    const found = LANGUAGES.find((l) => l.code === code) || LANGUAGES[0];
    currentLang = found.code;
    localStorage.setItem('prepper_lang', currentLang);
    document.documentElement.lang = found.code;
    document.documentElement.dir = found.dir;
    return found;
  }

  function getLang() {
    return currentLang;
  }

  function t(key) {
    return (DICT[currentLang] && DICT[currentLang][key]) || DICT.tr[key] || key;
  }

  setLang(currentLang);

  return { LANGUAGES, setLang, getLang, t };
})();
