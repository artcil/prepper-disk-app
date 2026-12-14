window.PrepperMedsData = (() => {
  const categories = [
    'Ağrı & Ateş',
    'Antibiyotik',
    'Mide & Bağırsak',
    'Alerji & Solunum',
    'Kalp, Tansiyon & Şeker',
    'Yara, Yanık & Cilt',
    'Acil & Antidot'
  ];

  const meds = [
    {
      id: 'parasetamol',
      generic: 'Parasetamol (Asetaminofen)',
      brands: 'Parol, Minoset, Vermidon, Calpol, Tylol',
      category: 'Ağrı & Ateş',
      uses: 'Hafif-orta ağrı (baş, diş, kas ağrısı) ve ateş düşürme. Mide kanaması riski ve kan sulandırıcı etkisi yoktur; deprem/travma sonrası ilk tercih ağrı kesicidir.',
      usage: 'Yetişkin: 500–1000 mg (1–2 tablet) 6 saatte bir (günlük max 4000 mg). Çocuk şurubu kiloya göre ölçülür.',
      warnings: 'Ağır karaciğer yetmezliğinde ve alkol alımıyla yüksek dozda KULLANILMAZ. Birden fazla grip ilacı (TylolHot, A-Fer vb.) ile üst üste içilirse doz aşımı yapar!'
    },
    {
      id: 'ibuprofen',
      generic: 'İbuprofen (NSAID)',
      brands: 'Nurofen, Advil, Dolven, İbufen, Brufen',
      category: 'Ağrı & Ateş',
      uses: 'İltihaplı ağrılar, kas-eklem burkulması, diş ağrısı ve yüksek ateş.',
      usage: 'Tok karnına alınır. Yetişkin: 400 mg 6–8 saatte bir.',
      warnings: 'Mide ülseri/kanaması olanlarda, böbrek yetmezliğinde, susuz kalmış (dehidrate/crush) yaralılarda ve gebeliğin son 3 ayında KESİNLİKLE KULLANILMAZ!'
    },
    {
      id: 'flurbiprofen',
      generic: 'Flurbiprofen (NSAID)',
      brands: 'Majezik, Maximus, Zero-P',
      category: 'Ağrı & Ateş',
      uses: 'Şiddetli diş ağrısı, kas-eklem ağrısı, boğaz iltihabı ağrısı ve adet sancısı.',
      usage: 'Yetişkin: 100 mg (1 tablet), günde 2–3 kez tok karnına.',
      warnings: '12 yaş altı çocuklarda, mide ülserinde, kanama şüphesinde ve böbrek hastalarında kullanılmaz.'
    },
    {
      id: 'deksketoprofen',
      generic: 'Deksketoprofen (NSAID)',
      brands: 'Arveles, Dexday, Dexfull, Leodex',
      category: 'Ağrı & Ateş',
      uses: 'Hızlı etki gereken akut kas-iskelet ağrısı, böbrek taşı sancısı, diş ağrısı.',
      usage: 'Yetişkin: 25 mg 8 saatte bir (günde max 3 tablet).',
      warnings: '18 yaş altında önerilmez. Mide kanaması, aktif travma kanaması ve susuz kalmış hastalarda böbreği vurabilir — önce su/ORS dengelemeden vermeyin.'
    },
    {
      id: 'diklofenak',
      generic: 'Diklofenak Sodyum / Potasyum',
      brands: 'Voltaren, Dikloron, Cataflam, Diclomec',
      category: 'Ağrı & Ateş',
      uses: 'Bel-boyun tutulması, eklem iltihabı, burkulma ve akut travma ödemi.',
      usage: 'Oral tablet: 50 mg günde 2–3 kez tok karnına. Jel formu sağlam deriye sürülür.',
      warnings: 'Açık yaraya jel sürülmez! Kalp damar hastalığı, mide ülseri veya böbrek yetmezliğinde risklidir.'
    },
    {
      id: 'naproksen',
      generic: 'Naproksen Sodyum',
      brands: 'Apranax, Naprosyn, Aprol, Aleve',
      category: 'Ağrı & Ateş',
      uses: 'Uzun süreli kas-eklem ağrıları, migren ve travma sonrası iltihaplı ağrı.',
      usage: 'Yetişkin: 275–550 mg 12 saatte bir, bol su ve yemek sonrası.',
      warnings: 'Mide koruyucusuz uzun kullanılmaz; kan sulandırıcılarla (Aspirin, Plavix) mide kanaması riskini artırır.'
    },
    {
      id: 'metamizol',
      generic: 'Metamizol Sodyum (Dipiron)',
      brands: 'Novalgin, Andolor, Adepiron',
      category: 'Ağrı & Ateş',
      uses: 'Düşmeyen yüksek ateş, şiddetli kolik (karın/böbrek) ağrısı ve ameliyat sonrası ağrı.',
      usage: 'Yetişkin: 500 mg (1 tablet), günde max 3–4 kez.',
      warnings: 'Tansiyon düşüklüğü (hipotansiyon) ve şok tablosundaki yaralılara verilmez; nadiren beyaz küre düşüklüğü yapabilir.'
    },
    {
      id: 'aspirin',
      generic: 'Asetilsalisilik Asit (ASA)',
      brands: 'Aspirin, Coraspin (100 mg), Ecopirin',
      category: 'Ağrı & Ateş',
      uses: 'Düşük doz (100–300 mg): Kalp krizi şüphesinde çiğnetilerek kan pıhtısını önler. Yüksek doz (500 mg): Ağrı/ateş.',
      usage: 'Kalp krizi şüphesi (göğüs sıkışması, sol kola yayılan ağrı): 300 mg (veya 3 adet 100 mg Coraspin) ÇİĞNETİLİR.',
      warnings: '16 yaş altı çocuklarda viral enfeksiyonda (Reye sendromu) YASAKTIR. Aktif iç/dış kanama şüphesinde verilmez.'
    },
    {
      id: 'amoksisilin-klavulanat',
      generic: 'Amoksisilin + Klavulanik Asit',
      brands: 'Augmentin, Klamoks, Amoklavin, Croxilex',
      category: 'Antibiyotik',
      uses: 'Geniş spektrumlu antibiyotik: kirli enkaz yaraları, hayvan/insan ısırığı, zatürre, kulak, sinüzit ve idrar yolu enfeksiyonu.',
      usage: 'Yetişkin: 1000 mg 12 saatte bir (veya 625 mg 8 saatte bir), 5–7 gün tam kür.',
      warnings: 'PENİSİLİN ALERJİSİ olanlarda ölümcül alerjik şok (anafilaksi) yapabilir! Viral soğuk algınlığında işe yaramaz.'
    },
    {
      id: 'amoksisilin',
      generic: 'Amoksisilin',
      brands: 'Largopen, Alfoxil, Remoxil',
      category: 'Antibiyotik',
      uses: 'Bademcik iltihabı, diş apsesi, orta kulak iltihabı ve basit solunum yolu enfeksiyonları.',
      usage: 'Yetişkin: 500 mg 8 saatte bir (veya 1000 mg 12 saatte bir).',
      warnings: 'Penisilin veya sefalosporin alerjisi varsa ASLA kullanmayın.'
    },
    {
      id: 'sefuroksim',
      generic: 'Sefuroksim Aksetil (2. Kuşak Sefalosporin)',
      brands: 'Zinnat, Aksef, Cefaks, Enfexia',
      category: 'Antibiyotik',
      uses: 'Üst/alt solunum yolu enfeksiyonları, idrar yolu enfeksiyonu ve deri/yumuşak doku enfeksiyonları.',
      usage: 'Yetişkin: 500 mg 12 saatte bir tok karnına.',
      warnings: 'Ağır penisilin/sefalosporin alerjisi öyküsünde kullanılmaz; kutu bitmeden kesilirse direnç gelişir.'
    },
    {
      id: 'azitromisin',
      generic: 'Azitromisin (Makrolid)',
      brands: 'Zitromax, Azitro, Azax, Zimaks',
      category: 'Antibiyotik',
      uses: 'Penisilin alerjisi olanlarda alternatif! Zatürre, bronşit, boğaz enfeksiyonu ve turist ishali.',
      usage: 'Yetişkin: Günde 1 kez 500 mg (3 gün boyunca) veya ilk gün 500 mg sonra 4 gün 250 mg.',
      warnings: 'Ciddi kalp ritim bozukluğu (QT uzaması) olanlarda ve bazı kalp ilaçlarıyla dikkatle kullanılır.'
    },
    {
      id: 'siprofloksasin',
      generic: 'Siprofloksasin (Florokinolon)',
      brands: 'Cipro, Ciflosin, Ciprasid, Roxin',
      category: 'Antibiyotik',
      uses: 'Şiddetli bakteriyel ishal/dizanteri, komplike idrar yolu/böbrek enfeksiyonu ve şarbon (antraks) şüphesi.',
      usage: 'Yetişkin: 500 mg 12 saatte bir bol su ile. Süt/yoğurt/kalsiyum/demir tabletleriyle aynı anda içmeyin (2 saat ara verin).',
      warnings: 'Hamilelerde, emzirenlerde ve 18 yaş altında zorunlu olmadıkça KULLANILMAZ! Aşil tendonu kopması riski vardır.'
    },
    {
      id: 'metronidazol',
      generic: 'Metronidazol / Ornidazol',
      brands: 'Flagyl, Nidazol, Biteral (Ornidazol)',
      category: 'Antibiyotik',
      uses: 'Kirli sudan bulaşan amip/giardia parazit ishali, derin diş/çene apsesi ve kirli enkaz içi oksijensiz (anaerob) yara enfeksiyonları.',
      usage: 'Yetişkin: Metronidazol 500 mg 8 saatte bir, yemekten sonra.',
      warnings: 'Tedavi sırasında ve sonrasında 48 saat ALKOL ALINMAZ (şiddetli kusma/çarpıntı krizi yapar). Gebeliğin ilk 3 ayında sakıncalıdır.'
    },
    {
      id: 'doksisiklin',
      generic: 'Doksisiklin (Tetrasiklin)',
      brands: 'Monodoks, Tetradox',
      category: 'Antibiyotik',
      uses: 'Zatürre, kemirgen/su kaynaklı leptospiroz, kene kaynaklı enfeksiyonlar, kolera ve kirli yara enfeksiyonları.',
      usage: 'Yetişkin: 100 mg 12 saatte bir, dik oturarak bol suyla alınır (yutulduktan sonra 30 dk uzanmayın, yemek borusunu yakabilir).',
      warnings: 'KRİTİK UYARI: SON KULLANMA TARİHİ GEÇMİŞ doksisiklin/tetrasiklin ASLA İÇİLMEZ (ağır böbrek hasarı/Fanconi sendromu yapar)! Hamileler ve <8 yaş çocuklar kullanamaz.'
    },
    {
      id: 'bactrim',
      generic: 'Trimetoprim + Sülfametoksazol (Ko-trimoksazol)',
      brands: 'Bactrim, Bakton, Kemoprim',
      category: 'Antibiyotik',
      uses: 'İdrar yolu enfeksiyonu, bronşit ve bazı kirli yara/bağırsak enfeksiyonları.',
      usage: 'Yetişkin: Forte (800/160 mg) tablet 12 saatte bir bol su ile.',
      warnings: 'Sülfonamid alerjisi, G6PD enzim eksikliği (bakla hastalığı) ve gebeliğin son döneminde kullanılmaz.'
    },
    {
      id: 'ppi-mide',
      generic: 'Omeprazol / Pantoprazol / Esomeprazol (PPI)',
      brands: 'Nexium, Pantpas, Pulcet, Lansor, Losec',
      category: 'Mide & Bağırsak',
      uses: 'Mide asidini azaltır; stres ülseri, reflü, gastrit ve ağrı kesici (NSAID) kullanımında mide koruyucu.',
      usage: 'Günde 1 kez, sabah aç karnına kahvaltıdan 30 dakika önce yutulur.',
      warnings: 'Sıvı mide yanmasında anında değil 1–2 günde tam etki gösterir; akut ani rahatlama için antasit gerekir.'
    },
    {
      id: 'antasit',
      generic: 'Kalsiyum / Magnezyum Karbonat / Alginat (Antasit)',
      brands: 'Rennie, Gaviscon, Talcid',
      category: 'Mide & Bağırsak',
      uses: 'Mide ekşimesi, yanma ve reflüyü dakikalar içinde nötralize eder.',
      usage: 'Çiğnenerek veya şurup olarak yemeklerden 1 saat sonra / yatarken alınır.',
      warnings: 'Antibiyotikler ve demir/tiroit ilaçlarıyla en az 2 saat arayla alın (emilimi bozar).'
    },
    {
      id: 'metoklopramid',
      generic: 'Metoklopramid / Ondansetron',
      brands: 'Metpamid, Emedur, Zofran (Ondansetron)',
      category: 'Mide & Bağırsak',
      uses: 'Şiddetli bulantı ve kusmayı durdurarak hastanın su/ORS içebilmesini sağlar.',
      usage: 'Metpamid: Yetişkin 10 mg, günde max 3 kez yemeklerden 30 dk önce.',
      warnings: 'Bağırsak tıkanması şüphesinde verilmez. Metpamid 5 günden uzun kullanılırsa istemsiz kas kasılmaları (distoni) yapabilir.'
    },
    {
      id: 'buscopan',
      generic: 'Hiyosin-N-Butilbromür',
      brands: 'Buscopan, Spazmol',
      category: 'Mide & Bağırsak',
      uses: 'Mide-bağırsak krampları, safra/böbrek spazmı ve adet sancısı gevşetici.',
      usage: 'Yetişkin: 10–20 mg, günde 3–4 kez.',
      warnings: 'Apandisit veya karın içi travma kanaması şüphesinde ağrıyı maskeleyip teşhisi geciktirebilir!'
    },
    {
      id: 'loperamid',
      generic: 'Loperamid (İshal Durdurucu)',
      brands: 'Lopermid, Diacure, Imodium',
      category: 'Mide & Bağırsak',
      uses: 'Sadece ateşsiz, kansız basit sulu ishalde su kaybını yavaşlatmak için kullanılır (yolculuk vb.).',
      usage: 'Yetişkin: Başlangıç 4 mg (2 kapsül), her sulu dışkı sonrası 2 mg (günde max 16 mg).',
      warnings: 'KRİTİK UYARI: KANLI DIŞKI, YÜKSEK ATEŞ VEYA DİZANTERİ varsa ASLA KULLANILMAZ (zehirli bakteriyi bağırsağa hapseder)! 2 yaş altı çocuklarda yasaktır!'
    },
    {
      id: 'ors-toz',
      generic: 'Oral Rehidratasyon Tuzları (ORS)',
      brands: 'Ge-Oral, Ev Yapımı ORS (1 L Su + 6 ÇK Şeker + ½ ÇK Tuz)',
      category: 'Mide & Bağırsak',
      uses: 'İshal, kusma, sıcak çarpması ve yoğun terlemede su + sodyum + potasyum kaybını yerine koyarak şoku ve ölümü önler.',
      usage: '1 paket 1 litre temiz/kaynamış suda eritilir; yudum yudum içirilir (hazırlanan çözelti 24 saat sonra dökülür).',
      warnings: 'Paketi asla 1 litreden az suda eritmeyin (fazla tuz zarar verir). Kusma varsa 5 dakikada bir 1 yemek kaşığı içirin.'
    },
    {
      id: 'setirizin',
      generic: 'Setirizin / Desloratadin / Loratadin',
      brands: 'Zyrtec, Allerset, Aerius, Claritine',
      category: 'Alerji & Solunum',
      uses: 'Kurdeşen (ürtiker), böcek ısırığı kaşıntısı, alerjik nezle ve göz yaşarması.',
      usage: 'Yetişkin: Günde 1 tablet (Setirizin 10 mg veya Desloratadin 5 mg).',
      warnings: 'Setirizin hafif uyku hali yapabilir; tek başına boğaz şişmesiyle seyreden alerjik şoku (anafilaksiyi) durduramaz — onda Adrenalin gerekir!'
    },
    {
      id: 'feniramin',
      generic: 'Feniramin Maleat (Antihistaminik)',
      brands: 'Avil',
      category: 'Alerji & Solunum',
      uses: 'Akut kaşıntılı deri döküntüleri, böcek sokması ve alerjik reaksiyonlarda hızlı rahatlama.',
      usage: 'Yetişkin tablet: 22.7 mg günde 1–3 kez.',
      warnings: 'Belirgin uyku hali ve baş dönmesi yapar; araç veya enkaz ekipmanı kullanırken dikkatli olun.'
    },
    {
      id: 'salbutamol',
      generic: 'Salbutamol (Kısa Etkili Bronş Açıcı İnhaler)',
      brands: 'Ventolin, Buventol',
      category: 'Alerji & Solunum',
      uses: 'Astım krizi, enkaz tozu/duman solumaya bağlı hırıltılı nefes darlığı ve bronş kasılması.',
      usage: 'Kriz anında 1–2 puf derin nefesle çekilir (10 sn tutulur); düzelmezse 20 dk arayla tekrarlanabilir.',
      warnings: 'Çarpıntı ve ellerde titreme yapabilir. Mavi tüp bitmiş olsa bile son kullanma tarihi biraz geçse bile acil krizde kısmen çalışabilir.'
    },
    {
      id: 'budesonid',
      generic: 'Budesonid / Formoterol (İnhaler Kortizon)',
      brands: 'Symbicort, Pulmicort',
      category: 'Alerji & Solunum',
      uses: 'Astım ve KOAH kontrolü; tozlu/dumanlı ortam sonrası solunum yolu ödemini azaltır.',
      usage: 'Hekim şemasına göre günde 1–2 kez çekilir; çekildikten sonra ağız suyla çalkalanıp tükürülür (pamukçuk önlemi).',
      warnings: 'Pulmicort tek başına ani astım krizini saniyeler içinde açmaz — ani krizde Ventolin önceliklidir.'
    },
    {
      id: 'prednol',
      generic: 'Metilprednizolon / Prednizolon (Sistemik Kortikosteroid)',
      brands: 'Prednol, Deltacortril',
      category: 'Alerji & Solunum',
      uses: 'Ağır alerjik reaksiyonlar, şiddetli astım atağı ve ödem azaltma.',
      usage: 'Acil tek seferde veya hekim dozuyla sabah tok karnına alınır.',
      warnings: 'Mide ülserini azdırır, kan şekerini yükseltir ve enfeksiyon belirtilerini gizler. Uzun süre kullanılıyorsa aniden kesilmez!'
    },
    {
      id: 'insulin',
      generic: 'İnsülin (Uzun / Hızlı Etkili Kalem)',
      brands: 'Lantus, Levemir, NovoRapid, Humalog, Apidra',
      category: 'Kalp, Tansiyon & Şeker',
      uses: 'Tip 1 ve insüline bağımlı Tip 2 diyabette kan şekerini düşürür (Tip 1 hastalarında hayati önemdedir).',
      usage: 'Elektrik kesildiğinde açılmamış kalemleri Zeer Pot (ıslak kumlu çift saksı) veya serin karanlıkta saklayın; açılmış kalem oda sıcaklığında (~25°C) 28 gün bozulmadan kalır.',
      warnings: 'ASLA DONDURMAYIN (buz tutan insülin bozulur)! Yemek yenmiyorsa hızlı etkili (NovoRapid/Humalog) vurulursa öldürücü hipoglisemi yapabilir; şeker düşerse hemen küp şeker/bal verin.'
    },
    {
      id: 'metformin',
      generic: 'Metformin',
      brands: 'Glucophage, Matofin, Glifor, Diaformin',
      category: 'Kalp, Tansiyon & Şeker',
      uses: 'Tip 2 diyabette kan şekerini düzenler (tek başına şeker koması/hipoglisemi yapma riski düşüktür).',
      usage: 'Yemeklerle birlikte veya yemekten hemen sonra bol su ile alınır.',
      warnings: 'Ağır susuzluk, şok, böbrek yetmezliği veya ezilme (crush) sendromunda GEÇİCİ OLARAK KESİLMELİDİR (laktik asidoz riski).'
    },
    {
      id: 'tansiyon-ilaclari',
      generic: 'Amlodipin / Ramipril / Losartan (Tansiyon İlaçları)',
      brands: 'Norvasc, Delix, Cozaar, Vasoxen',
      category: 'Kalp, Tansiyon & Şeker',
      uses: 'Kronik yüksek tansiyon ve kalp yetmezliği tedavisi.',
      usage: 'Her gün aynı saatte düzenli alınır.',
      warnings: 'Yaralıda kanama, susuzluk veya şok varsa (tansiyon zaten düşükse) KESİNLİKLE tansiyon ilacı vermeyin! Böbrek riski için ACE/ARB (Delix, Cozaar) dehidrate kişide kesilir.'
    },
    {
      id: 'metoprolol',
      generic: 'Metoprolol / Bisoprolol (Beta Bloker)',
      brands: 'Beloc Zok, Concor, Saneloc',
      category: 'Kalp, Tansiyon & Şeker',
      uses: 'Tansiyon, kalp ritim bozukluğu, koroner kalp hastalığı ve panik çarpıntısı kontrolü.',
      usage: 'Sabahları düzenli alınır.',
      warnings: 'Uzun süre kullanan kalp hastasında ilaç aniden kesilirse rebound çarpıntı/kalp krizi tetikleyebilir. Astımlılarda nefes darlığını artırabilir.'
    },
    {
      id: 'nitrogliserin',
      generic: 'İzosorbid Dinitrat / Nitrogliserin (Dilaltı)',
      brands: 'İsordil 5 mg, Nitrolingual Sprey',
      category: 'Kalp, Tansiyon & Şeker',
      uses: 'Kalp damarı tıkanıklığına bağlı göğüs ağrısı (anjina) veya kalp krizi şüphesinde damar genişletici.',
      usage: 'Hasta OTURUR veya YATAR pozisyondayken dilin altına 1 tablet konur (yutulmaz, eritilir).',
      warnings: 'Düşük tansiyonda veya son 24–48 saatte Viagra/Cialis türü ilaç almış kişilerde ölüme kadar giden tansiyon çökmesi yapar!'
    },
    {
      id: 'furosemid',
      generic: 'Furosemid (İdrar Söktürücü / Diüretik)',
      brands: 'Lasix, Desal',
      category: 'Kalp, Tansiyon & Şeker',
      uses: 'Kalp yetmezliğine bağlı akciğer ödemi, bacak şişliği ve aşırı sıvı birikimi.',
      usage: 'Hekim dozunda genellikle sabahları alınır (gece tuvalet için uyandırmaması için).',
      warnings: 'Afette suya erişim kısıtlıyken veya ishal/kanama varsa verilirse ölümcül susuzluk ve potasyum düşüşü yapar.'
    },
    {
      id: 'klopidogrel',
      generic: 'Klopidogrel (Kan Sulandırıcı)',
      brands: 'Plavix, Karum, Pingel',
      category: 'Kalp, Tansiyon & Şeker',
      uses: 'Kalp stenti takılmış veya inme geçirmiş hastalarda pıhtı oluşumunu engeller.',
      usage: 'Günde 1 kez 75 mg düzenli alınır.',
      warnings: 'Enkaz yaralanması/açık kanama varsa kanamayı durdurmak zorlaşır — ekstra sıkı baskı ve gerekirse turnike gerektirir; stentli hastalarda acil kesilmemelidir.'
    },
    {
      id: 'levotiroksin',
      generic: 'Levotiroksin Sodyum (Tiroit Hormonu)',
      brands: 'Euthyrox, Levotiron, Tefor',
      category: 'Kalp, Tansiyon & Şeker',
      uses: 'Hipotiroidi / tiroit ameliyatı sonrası eksik tiroit hormonunu yerine koyar.',
      usage: 'Sabah aç karnına sadece suyla alınır, 30–45 dk sonra yemek yenir.',
      warnings: 'Birkaç gün içilemese bile hayatı hemen tehdit etmez (vücutta ~7 günlük yarılanma ömrü vardır), panik yapılmamalıdır.'
    },
    {
      id: 'silverdin',
      generic: 'Gümüş Sülfadiazin (%1 Krem)',
      brands: 'Silverdin, Silvamed',
      category: 'Yara, Yanık & Cilt',
      uses: '2. ve 3. derece yanıklarda mikrop kapmayı önleyen standart yanık kremi.',
      usage: 'Yara soğutulup temizlendikten sonra steril eldiven/gazlı bezle ince tabaka sürülür, üzeri gevşek örtülür.',
      warnings: 'Yüz ve göz çevresinde leke bırakabileceği için dikkat edilir; sülfonamid alerjisinde ve <2 ay bebeklerde kullanılmaz.'
    },
    {
      id: 'furacin',
      generic: 'Nitrofurazon (%0.2 Pomad)',
      brands: 'Furacin',
      category: 'Yara, Yanık & Cilt',
      uses: 'Yüzeysel yanıklar, sıyrıklar, kesikler ve enfekte deri yaraları için antibakteriyel merhem.',
      usage: 'Temizlenmiş yaraya veya gazlı beze sürülerek kapatılır.',
      warnings: 'Sadece haricidir; uzun süreli kullanımda cilt alerjisi/kaşıntı yapabilir.'
    },
    {
      id: 'bactroban-fucidin',
      generic: 'Mupirosin / Fusidik Asit (Antibiyotikli Krem)',
      brands: 'Bactroban, Mupiderm, Fucidin, Stafine',
      category: 'Yara, Yanık & Cilt',
      uses: 'İltihaplı cilt yaraları, küçük apse, kesik enfeksiyonu ve impetigo.',
      usage: 'Günde 2–3 kez temizlenmiş yara üzerine ince sürülür.',
      warnings: 'Göz içine ve çok geniş derin yanık yüzeylerine sürülmez (göz için sadece göz merhemi gerekir).'
    },
    {
      id: 'bepanthen',
      generic: 'Dekspantenol (%5 Krem / Merhem)',
      brands: 'Bepanthen, Bepanthol, Pantenol',
      category: 'Yara, Yanık & Cilt',
      uses: 'Güneş yanığı, hafif 1. derece kızarıklık, pişik, kuru/çatlak cilt iyileştirici.',
      usage: 'Günde 1–2 kez temiz cilde sürülür.',
      warnings: 'Açık iltihaplı veya derin yanık yaralarda antibiyotikli krem yerine kullanılmaz.'
    },
    {
      id: 'batikon',
      generic: 'Povidon İyot (%10 Solüsyon — Harici Antiseptik)',
      brands: 'Batikon, Batticon, Baticon, Polyod',
      category: 'Yara, Yanık & Cilt',
      uses: 'Yara KENARINDAKİ sağlam deriyi mikroptan arındırma; pansuman ve acil küçük cerrahi öncesi dezenfeksiyon.',
      usage: 'Yarayı önce temiz suyla yıkayın; Batikon’u sadece yara çevresine sürün (derin açık dokunun içine bolca dökmek iyileşmeyi geciktirir).',
      warnings: 'KRİTİK UYARI: ASLA AĞIZDAN İÇİLMEZ! Nükleer serpintide Potasyum İyodür tablet yerine Batikon içmek yemek borusunu yakar ve öldürür!'
    },
    {
      id: 'serum-fizyolojik',
      generic: 'İzotonik Sodyum Klorür (%0.9 NaCl)',
      brands: 'Serum Fizyolojik, İzotonik Yıkama Sıvısı',
      category: 'Yara, Yanık & Cilt',
      uses: 'Toz/kimyasal kaçmış gözü yıkama ve açık yaraları yakmadan temizlemede en güvenli sıvıdır.',
      usage: 'Göz veya yaraya burun kökünden dışa doğru bolca akıtılarak yıkanır.',
      warnings: 'Tek kullanımlık açılmış şişe kirli ortamda uzun süre bekletilirse mikrop üretebilir.'
    },
    {
      id: 'tobrex',
      generic: 'Tobramisin / Siprofloksasin (Göz Damlası)',
      brands: 'Tobrex, Ciloxan, Vigamox',
      category: 'Yara, Yanık & Cilt',
      uses: 'Enkaz tozu sonrası gelişen iltihaplı göz enfeksiyonu (konjonktivit) ve kornea çizilmesi enfeksiyon önlemi.',
      usage: 'Alt göz kapağı içine 4–6 saatte bir 1 damla (şişe ucu göze değdirilmez).',
      warnings: 'Kortizonlu göz damlaları (TobraDex, Maxidex vb.) hekim görmeden göz çiziklerinde ASLA kullanılmaz (körlüğe yol açabilir)!'
    },
    {
      id: 'aktif-komur',
      generic: 'Aktif Medikal Kömür (Karbon)',
      brands: 'Eucarbon (düşük doz), Medikal Aktif Kömür Tozu',
      category: 'Acil & Antidot',
      uses: 'Ağızdan ilaç veya bazı zehirli kimyasalların yutulmasında toksini mide-bağırsakta bağlayıp kana geçişini engeller (ilk 1 saatte etkilidir).',
      usage: 'Acil tıbbi ekiplere ulaşılamıyorsa suyla karıştırılıp içilir.',
      warnings: 'Bilinci kapalı hastaya, çamaşır suyu/asit/baz veya benzin/gazyağı içenlere ASLA verilmez ve kusturulmaz!'
    },
    {
      id: 'adrenalin-epipen',
      generic: 'Epinefrin / Adrenalin Oto-Enjektör',
      brands: 'EpiPen (0.3 mg / 0.15 mg)',
      category: 'Acil & Antidot',
      uses: 'Arı sokması, gıda veya ilaç alerjisine bağlı nefes borusu şişmesi ve ölümcül alerjik şok (Anafilaksi) anında hayat kurtarır.',
      usage: 'Uyluk (bacak) dış yan kasına dik şekilde kıyafet üzerinden bile sıkıca bastırıp 10 saniye tutulur.',
      warnings: 'İlk yardım sonrası mutlaka acil tıbbi merkeze ulaştırılmalıdır (15–30 dk sonra ikinci atak gelebilir).'
    },
    {
      id: 'potasyum-iyodur',
      generic: 'Potasyum İyodür (KI — 65 mg / 130 mg)',
      brands: 'ThyroSafe (65 mg), iOSAT (130 mg)',
      category: 'Acil & Antidot',
      uses: 'Nükleer patlama/serpinti sırasında tiroit bezini radyoaktif iyot-131 kanserine karşı 24 saat korur.',
      usage: 'Yetişkin: 1×130 mg (veya 2×65 mg). Çocuk (3–12y): ½×130 mg (1×65 mg). Bebek (1ay–3y): ¼×130 mg veya ½×65 mg. Yenidoğan (<1ay): 130 mg tableti 4 çay kaşığı suda erit → ½ çay kaşığı.',
      warnings: 'Yalnızca resmi serpinti uyarısında alınır! Tentürdiyot / Batikon ASLA içilmez!'
    },
    {
      id: 'tetanos-bilgi',
      generic: 'Tetanos Profilaksisi (Aşı & Antiserum)',
      brands: 'Tetavax, Tetabulin (TIG)',
      category: 'Acil & Antidot',
      uses: 'Enkaz demiri, paslı çivi, cam veya toprak bulaşmış derin/kirli yaralanmalarda ölümcül tetanos bakterisini önler.',
      usage: 'Son aşının üzerinden 5 yıldan fazla geçtiyse (temiz yarada 10 yıl) 48 saat içinde sağlık noktasına ulaşılıp aşı yaptırılmalıdır.',
      warnings: 'Sahada aşı yoksa yarayı bol temiz/sabunlu suyla yıkayıp açık/temiz pansumanla hava almasını sağlamak enfeksiyon riskini azaltır.'
    }
  ];

  function normalizeTr(str) {
    return String(str || '')
      .replace(/İ/g, 'i')
      .replace(/I/g, 'i')
      .replace(/ı/g, 'i')
      .replace(/Ş/g, 's')
      .replace(/ş/g, 's')
      .replace(/Ğ/g, 'g')
      .replace(/ğ/g, 'g')
      .replace(/Ü/g, 'u')
      .replace(/ü/g, 'u')
      .replace(/Ö/g, 'o')
      .replace(/ö/g, 'o')
      .replace(/Ç/g, 'c')
      .replace(/ç/g, 'c')
      .toLowerCase()
      .trim();
  }

  function searchMeds(query = '', category = 'all') {
    const q = normalizeTr(query);
    return meds.filter((m) => {
      if (category && category !== 'all' && m.category !== category) return false;
      if (!q) return true;
      const hay = normalizeTr(`${m.generic} ${m.brands} ${m.category} ${m.uses} ${m.warnings}`);
      return hay.includes(q);
    });
  }

  return { categories, meds, normalizeTr, searchMeds };
})();
