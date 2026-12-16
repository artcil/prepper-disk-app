window.PrepperCoreData = {
  triageNodes: {
    start: {
      question: 'Yaralının bilinci yerinde mi? (Seslenince veya omuza dokununca tepki veriyor mu?)',
      yes: 'conscious',
      no: 'breathing_check'
    },
    conscious: {
      question: 'Fışkıran veya durmayan şiddetli bir kanama var mı?',
      yesAction: { guideId: 'bleeding', label: '🩸 HEMEN TURNİKE & BASINÇ UYGULA' },
      no: 'crush_check'
    },
    breathing_check: {
      question: 'Göğüs kafesi 10 saniyede düzenli inip kalkıyor mu (nefes alıyor mu)?',
      yesAction: { guideId: 'co_hypothermia', label: '🛌 KOMA (YAN) POZİSYONUNA AL & HAVAYOLU AÇ' },
      noAction: { guideId: 'cpr', label: '🫀 HEMEN 105 BPM KALP MASAJINA (KPR) BAŞLA' }
    },
    crush_check: {
      question: 'Yaralı uzun süre enkaz/ağır yük altında sıkışmış mı (ezilme şüphesi)?',
      yesAction: { guideId: 'crush', label: '🧱 EZİLME (CRUSH) PROTOKOLÜNÜ AÇ' },
      no: 'cbrn_check'
    },
    cbrn_check: {
      question: 'Bölgede kimyasal gaz kokusu/bulutu veya nükleer parlama/serpinti riski var mı?',
      yes: 'cbrn_type',
      noAction: { guideId: 'water_meds', label: '💧 SU, KRONİK İLAÇ & GENEL BAKIMA GEÇ' }
    },
    cbrn_type: {
      question: 'Kör edici nükleer parlama veya radyoaktif serpinti tozu mu? (Hayır ise Kimyasal Gaz)',
      yesAction: { guideId: 'nuclear_fallout', label: '☢️ NÜKLEER SERPİNTİ (5 AŞAMA) PROTOKOLÜNÜ AÇ' },
      noAction: { guideId: 'chemical_attack', label: '☣️ KİMYASAL GAZ (ÜST KATA ÇIK) PROTOKOLÜNÜ AÇ' }
    }
  },

  guides: [
    {
      id: 'bleeding',
      badge: 'KRİTİK • 3 DK',
      accent: 'critical',
      title: '🩸 Şiddetli Kanama & Turnike',
      subtitle: 'Fışkıran kanamada saniyeler önemlidir',
      warning: 'Yaradaki bıçak, demir veya cam parçasını ASLA çıkarmayın; etrafından sabitleyin. Turnike saati mutlaka alına/kola yazılmalıdır.',
      steps: [
        {
          title: 'Doğrudan Güçlü Basınç Uygula',
          bullets: [
            'Temiz bez veya gazlı bezi yara üzerine bastırıp tüm ağırlığınızla basınç uygulayın.',
            'İlk bez kanla dolarsa kaldırmayın, üzerine ikinci bezi koyarak basmaya devam edin.'
          ],
          svg: '<svg viewBox="0 0 300 110" width="100%" height="110"><rect width="300" height="110" rx="10" fill="#0B0C0F"/><rect x="35" y="42" width="230" height="32" rx="16" fill="#2A2E39"/><ellipse cx="165" cy="54" rx="16" ry="8" fill="#FF3B30"/><rect x="148" y="24" width="34" height="24" rx="6" fill="#FFFFFF"/><path d="M165 6V22M158 16L165 23L172 16" stroke="#30D158" stroke-width="3" fill="none"/></svg>'
        },
        {
          title: 'Turnikeyi Yaranın 5–7 cm Üzerine Sarın',
          bullets: [
            'Kanama kol/bacaktaysa ve basınçla durmuyorsa, yaranın 5–7 cm yukarı kısmına (kalbe yakın tarafa) en az 4 cm eninde bez/kemer sarın.',
            'Asla eklem (dirsek veya diz) üzerine bağlamayın; tel veya ince ip kullanmayın.'
          ],
          svg: '<svg viewBox="0 0 300 110" width="100%" height="110"><rect width="300" height="110" rx="10" fill="#0B0C0F"/><rect x="35" y="42" width="230" height="32" rx="16" fill="#2A2E39"/><rect x="108" y="39" width="20" height="38" rx="4" fill="#FF9500"/><ellipse cx="188" cy="56" rx="14" ry="7" fill="#FF3B30"/><path d="M118 20L118 35M135 28H188" stroke="#00D1FF" stroke-width="2" stroke-dasharray="4 3"/><text x="142" y="23" fill="#00D1FF" font-size="11" font-family="monospace">5-7 cm</text></svg>'
        },
        {
          title: 'Sıkıştırma Çubuğunu Çevirin & Saati Yazın',
          bullets: [
            'Düğümün arasına sağlam bir çubuk (kalem, kaşık, tahta) koyup kanama tamamen durana kadar çevirin ve çubuğu sabitleyin.',
            'Turnike saatini aşağıdan başlatıp yaralının alnına veya bileğine yazın. Doktor olmadan gevşetmeyin.'
          ],
          svg: '<svg viewBox="0 0 300 110" width="100%" height="110"><rect width="300" height="110" rx="10" fill="#0B0C0F"/><rect x="35" y="42" width="230" height="32" rx="16" fill="#2A2E39"/><rect x="108" y="39" width="20" height="38" rx="4" fill="#FF9500"/><rect x="114" y="16" width="8" height="44" rx="4" fill="#30D158" transform="rotate(28 118 38)"/><text x="165" y="55" fill="#FFFFFF" font-size="13" font-family="monospace">SAAT: 14:35</text></svg>'
        }
      ],
      linkedTool: { id: 'tourniquet', label: '⏱️ 2 Saatlik Turnike Zamanlayıcısını Aç' }
    },
    {
      id: 'cpr',
      badge: 'KRİTİK • 105 BPM',
      accent: 'critical',
      title: '🫀 Kalp Masajı (KPR) & Heimlich',
      subtitle: 'Sesli ritim kılavuzlu canlandırma',
      warning: 'Önce ortam güvenliğini sağlayın (elektrik kaçağı, yıkılma riski). Göğüs kemiğine 5–6 cm derinliğinde sert ve ritmik basın.',
      steps: [
        {
          title: 'Nefes Kontrolü ve Havayolu Açma',
          bullets: [
            'Kişi tepkisizse bir elinizi alına, diğer elinizin iki parmağını çeneye koyup başı hafifçe geriye yatırın.',
            '10 saniye boyunca göğüs hareketini gözleyin. Nefes yoksa veya sadece iç çekme varsa derhal KPR başlayın.'
          ],
          svg: '<svg viewBox="0 0 300 110" width="100%" height="110"><rect width="300" height="110" rx="10" fill="#0B0C0F"/><circle cx="85" cy="52" r="22" fill="#2A2E39"/><rect x="108" y="42" width="140" height="28" rx="12" fill="#2A2E39"/><path d="M55 24Q80 12 102 26" stroke="#00D1FF" stroke-width="3" fill="none"/><text x="120" y="92" fill="#9E9EA7" font-size="12">Baş geri - çene yukarı (10 sn kontrol)</text></svg>'
        },
        {
          title: '30 Göğüs Basısı (Dakikada 100–120)',
          bullets: [
            'İki meme ucu arasındaki hattın tam ortasına el topuğunu koyun, diğer eli üzerine kilitleyin.',
            'Dirsekleri bükmeden, göğsün geri yükselmesine izin vererek 105 BPM metronom ritminde basın.'
          ],
          svg: '<svg viewBox="0 0 300 110" width="100%" height="110"><rect width="300" height="110" rx="10" fill="#0B0C0F"/><rect x="65" y="48" width="170" height="36" rx="12" fill="#2A2E39"/><circle cx="150" cy="64" r="10" fill="#FF3B30"/><path d="M150 12V44M141 35L150 45L159 35" stroke="#30D158" stroke-width="4" fill="none"/><text x="172" y="34" fill="#30D158" font-size="13" font-family="monospace">5-6 cm</text></svg>'
        },
        {
          title: 'Boğulma / Heimlich Manevrası',
          bullets: [
            'Kişi öksüremiyor ve konuşamıyorsa arkasına geçip bir elinizi yumruk yapın (göbek deliğinin hemen üstü).',
            'Diğer elinizle yumruğu kavrayıp içe ve yukarıya doğru 5 kez kuvvetlice çekin.'
          ],
          svg: '<svg viewBox="0 0 300 110" width="100%" height="110"><rect width="300" height="110" rx="10" fill="#0B0C0F"/><rect x="125" y="25" width="50" height="68" rx="14" fill="#2A2E39"/><path d="M150 74L150 46M142 54L150 45L158 54" stroke="#FF9500" stroke-width="4" fill="none"/><text x="22" y="96" fill="#9E9EA7" font-size="12">İçe ve yukarı 5 güçlü baskı</text></svg>'
        }
      ],
      linkedTool: { id: 'cpr', label: '🫀 105 BPM KPR Metronomunu Başlat' }
    },
    {
      id: 'crush',
      badge: 'DEPREM ÖZEL',
      accent: 'orange-accent',
      title: '🧱 Enkaz & Ezilme (Crush) Sendromu',
      subtitle: 'Enkazdan çıkan yaralıyı kurtardıktan sonra öldürmeyin',
      warning: 'HAYATİ UYARI: Uzun süre enkaz altında kalan yaralıya doktor görmeden ASLA meyve suyu, muz, süt veya kontrolsüz bol su içirmeyin! Kanda biriken potasyum ani kalp durmasına yol açar.',
      steps: [
        {
          title: 'Enkaz Altında İken Sakin Kalın',
          bullets: [
            'Bağırmak tozu ciğere doldurur ve oksijeni bitirir. Metal boru/duvara 3 kez vurup dinleyin.',
            'Nefes regülatörü ve aralıklı Beacon modunu açarak pilinizi 8–12 saat koruyun.'
          ],
          svg: '<svg viewBox="0 0 300 110" width="100%" height="110"><rect width="300" height="110" rx="10" fill="#0B0C0F"/><polygon points="30,90 150,20 270,90" fill="none" stroke="#FF9500" stroke-width="4"/><circle cx="150" cy="68" r="14" fill="#00D1FF" fill-opacity="0.3" stroke="#00D1FF"/><text x="86" y="102" fill="#FFFFFF" font-size="11">3 Vuruş Yap • Dinle • Beacon Aç</text></svg>'
        },
        {
          title: 'Sıkışmış Uzvu Kontrolsüzce Çekmeyin',
          bullets: [
            'Beton altında 2+ saattir sıkışan bacak/kol aniden kurtarılırsa toksinler kalbe hücum eder.',
            'Tıbbi ekip yoksa ve sıkışan uzuv çok şiş/soğuksa, ağırlık kaldırılmadan hemen önce uzvun üstüne turnike hazırlığı yapılmalıdır.'
          ],
          svg: '<svg viewBox="0 0 300 110" width="100%" height="110"><rect width="300" height="110" rx="10" fill="#0B0C0F"/><rect x="45" y="55" width="210" height="24" rx="10" fill="#2A2E39"/><rect x="130" y="20" width="90" height="44" rx="6" fill="#3B3F4C"/><text x="36" y="100" fill="#FF3B30" font-size="11" font-weight="bold">Yük kalkmadan önce tıbbi destek / turnike planla</text></svg>'
        }
      ],
      linkedTool: { id: 'breath', label: '🫁 Nefes Regülatörü & Enkaz Beacon Aç' }
    },
    {
      id: 'co_hypothermia',
      badge: 'İKİNCİL ÖLÜM RİSKİ',
      accent: 'orange-accent',
      title: '🔥 Karbonmonoksit, Gaz & Hipotermi',
      subtitle: 'Sessiz zehirlenme ve donma koruması',
      warning: 'Çadır, konteyner veya kapalı araç içinde ASLA mangal, kömür, piknik tüpü veya jeneratör çalıştırmayın. Baş ağrısı ve baş dönmesi ilk CO işaretidir.',
      steps: [
        {
          title: 'Gaz Kaçağı ve CO Kontrolü',
          bullets: [
            'Deprem sonrası doğal gaz vanasını saat yönünde çeyrek tur kapatın; elektrik düğmesi veya çakmak açmayın.',
            'Araçta ısınıyorsanız egzoz borusunun kar/çamurla kapanmadığından emin olun ve camı 2 cm aralayın.'
          ],
          svg: '<svg viewBox="0 0 300 110" width="100%" height="110"><rect width="300" height="110" rx="10" fill="#0B0C0F"/><circle cx="80" cy="55" r="28" fill="none" stroke="#FF3B30" stroke-width="4"/><line x1="60" y1="75" x2="100" y2="35" stroke="#FF3B30" stroke-width="4"/><text x="128" y="50" fill="#FFFFFF" font-size="13" font-weight="bold">KAPALI ALANDA ATEŞ YASAK</text><text x="128" y="70" fill="#9E9EA7" font-size="11">Havalandırma + Vana Kapatma</text></svg>'
        },
        {
          title: 'Hipotermi (Vücut Isısı Düşmesi) Müdahalesi',
          bullets: [
            'Islak giysileri hemen çıkarın; yere mutlaka karton, köpük veya battaniye sererek toprakla teması kesin.',
            'Kol ve bacakları sertçe ovmayın! Göğüs, boyun ve kasık bölgesini ılık tutun; bilinci açıksa sıcak şekerli su verin.'
          ],
          svg: '<svg viewBox="0 0 300 110" width="100%" height="110"><rect width="300" height="110" rx="10" fill="#0B0C0F"/><rect x="40" y="76" width="220" height="10" rx="4" fill="#FF9500"/><rect x="60" y="48" width="180" height="24" rx="12" fill="#00D1FF" fill-opacity="0.35"/><text x="56" y="34" fill="#00D1FF" font-size="12">Zemin yalıtımı + Gövde merkezini ısıt</text></svg>'
        }
      ],
      linkedTool: { id: 'blackbox', label: '📓 Saha Kara Kutusuna Vaka Kaydet' }
    },
    {
      id: 'water_meds',
      badge: 'SAĞLIK & İLAÇ',
      accent: 'cyan-accent',
      title: '💧 Su Arıtma, İnsülin & Kronik İlaç',
      subtitle: 'Salgın önleme ve elektriksiz ilaç koruma',
      warning: 'Bulaşık ve kanalizasyon karışmış sudan gelen ishal/kolera afet sonrası en büyük ölüm nedenidir. Kokulu/renkli çamaşır suyu KULLANMAYIN.',
      steps: [
        {
          title: 'Su Kaynatma, Klorlama & SODIS',
          bullets: [
            'En güvenli yöntem: Suyu süzüp fokurdayarak kaynamaya başladıktan sonra en az 1 dakika (yüksek rakımda 3 dk) kaynatın.',
            'Ateş yoksa kokusuz %5 çamaşır suyu hesaplayıcısını kullanın veya şeffaf PET şişede güneş altında 6 saat (SODIS) bekletin.'
          ],
          svg: '<svg viewBox="0 0 300 110" width="100%" height="110"><rect width="300" height="110" rx="10" fill="#0B0C0F"/><path d="M90 25C90 25 65 55 65 72A25 25 0 0 0 115 72C115 55 90 25 90 25Z" fill="#00D1FF"/><text x="135" y="52" fill="#FFFFFF" font-size="13" font-weight="bold">1 dk Kaynatma = %99.9</text><text x="135" y="72" fill="#9E9EA7" font-size="11">veya Damla Hesaplayıcı + 30 dk</text></svg>'
        },
        {
          title: 'Elektriksiz İnsülin Soğutma (Zeer Pot)',
          bullets: [
            'Açılmamış insülinleri iç içe iki toprak saksı arasına ıslak kum doldurup gölgede tutarak buharlaşmayla serin saklayabilirsiniz.',
            'Böbrek/diyaliz hastaları kuruyemiş, muz, patates gibi yüksek potasyumlu gıdalardan uzak durmalıdır.'
          ],
          svg: '<svg viewBox="0 0 300 110" width="100%" height="110"><rect width="300" height="110" rx="10" fill="#0B0C0F"/><polygon points="65,30 135,30 125,90 75,90" fill="none" stroke="#FF9500" stroke-width="3"/><polygon points="80,42 120,42 114,82 86,82" fill="#00D1FF" fill-opacity="0.25" stroke="#00D1FF" stroke-width="2"/><text x="150" y="55" fill="#FFFFFF" font-size="12">Islak Kum + Gölge</text><text x="150" y="75" fill="#30D158" font-size="11">Doğal buharlaşma soğutması</text></svg>'
        }
      ],
      linkedTool: { id: 'calc_water', label: '💧 Su Klorlama & ORS Hesaplayıcıyı Aç' }
    },
    {
      id: 'venom_hazmat',
      badge: 'SAHA TEHLİKELERİ',
      accent: 'cyan-accent',
      title: '🦂 Yılan/Akrep & HAZMAT Kodları',
      subtitle: 'Enkaz çevresi canlı ve kimyasal tehlikeler',
      warning: 'Yılan veya akrep sokmasında yarayı ASLA jiletle kesmeyin, ağızla emmeyin, buz basmayın ve sıkı turnike yapmayın!',
      steps: [
        {
          title: 'Yılan ve Akrep Sokması İlk Müdahale',
          bullets: [
            'Yaralıyı sakinleştirip hareket ettirmeyin (hareket zehri yayar). Yüzük/saat/sıkı kıyafeti hemen çıkarın.',
            'Isırılan uzvu kalp hizasında veya biraz altında sabitleyin, yarayı sabunlu suyla nazikçe yıkayıp tıbbi merkeze ulaştırın.'
          ],
          svg: '<svg viewBox="0 0 300 110" width="100%" height="110"><rect width="300" height="110" rx="10" fill="#0B0C0F"/><rect x="45" y="40" width="210" height="30" rx="12" fill="#2A2E39"/><circle cx="145" cy="55" r="4" fill="#FF3B30"/><circle cx="157" cy="55" r="4" fill="#FF3B30"/><text x="48" y="96" fill="#30D158" font-size="11">Hareket Ettirme • Sabitle • Kesme/Emme Yasak</text></svg>'
        },
        {
          title: 'UN Tehlikeli Madde (HAZMAT) Turuncu Levhalar',
          bullets: [
            '1xxx: Patlayıcı | 2xxx: Gaz (Klor 1017, Amonyak 1005, LPG 1075) | 3xxx: Yanıcı Sıvı (Benzin 1203, Dizel 1202).',
            'Sızıntı görürseniz RÜZGAR YÖNÜNE DİK (rüzgarı arkanıza/yanınıza alarak) ve yüksek bir noktaya uzaklaşın.'
          ],
          svg: '<svg viewBox="0 0 300 110" width="100%" height="110"><rect width="300" height="110" rx="10" fill="#0B0C0F"/><rect x="35" y="24" width="90" height="60" rx="4" fill="#FF9500" stroke="#FFFFFF" stroke-width="2"/><line x1="35" y1="54" x2="125" y2="54" stroke="#000000" stroke-width="3"/><text x="64" y="45" fill="#000000" font-size="16" font-weight="bold" font-family="monospace">33</text><text x="54" y="75" fill="#000000" font-size="16" font-weight="bold" font-family="monospace">1203</text><text x="140" y="50" fill="#FFFFFF" font-size="12">Üst: Tehlike (33=Çok Yanıcı)</text><text x="140" y="70" fill="#9E9EA7" font-size="12">Alt: UN Madde (1203=Benzin)</text></svg>'
        }
      ],
      linkedTool: { id: 'blackbox', label: '📓 Tehlike / Koordinat Kaydı Oluştur' }
    },
    {
      id: 'nuclear_fallout',
      badge: 'KBRN • 7/10 KURALI',
      accent: 'critical',
      title: '☢️ Nükleer Patlama & Serpinti (5 Aşama)',
      subtitle: 'Parlama, şok dalgası, sığınak ve 7/10 radyasyon azalması',
      warning: 'Kör edici parlamaya ASLA bakmayın! Tentürdiyot / Batikon ASLA içilmez! İlk 48 saat sığınaktan dışarı çıkmayın.',
      steps: [
        {
          title: 'Aşama 1 (0–60 sn): Parlama & Şok Dalgası',
          bullets: [
            'Işık parlamasını gördüğünüz anda pencereden uzaklaşıp YÜZÜSTÜ YATIN; gözlerinizi kolunuzla, kulaklarınızı başparmaklarınızla kapatın ve kulak zarının patlamaması için ağzınızı hafif aralık tutun.',
            'Şok dalgası 5–30 saniye gecikmeli gelir ve uçan camlar öldürücüdür. İkinci şok geçene kadar kalkmayın.'
          ],
          svg: '<svg viewBox="0 0 300 110" width="100%" height="110"><rect width="300" height="110" rx="10" fill="#0B0C0F"/><circle cx="60" cy="40" r="22" fill="#FF9500" fill-opacity="0.35" stroke="#FF9500" stroke-width="3"/><rect x="115" y="68" width="145" height="18" rx="9" fill="#2A2E39"/><circle cx="130" cy="64" r="10" fill="#00D1FF"/><text x="110" y="34" fill="#FFFFFF" font-size="12" font-weight="bold">Yüzüstü Yat • Kulak Kapat</text><text x="110" y="50" fill="#9E9EA7" font-size="11">Camdan uzak dur (5-30 sn şok)</text></svg>'
        },
        {
          title: 'Aşama 2 (1–15. Dk): Altın 15 Dakika & Sığınak',
          bullets: [
            'Radyoaktif serpinti tozu patlamadan yaklaşık 10–15 dakika sonra gökten çökmeye başlar. Bu sürede en yakın beton sığınağa girin.',
            'En güvenli yerler: Bodrum/metro tüneli veya çok katlı betonarme binanın ORTA KAT penceresiz iç koridorudur. Çatı ve en üst kattan uzak durun.'
          ],
          svg: '<svg viewBox="0 0 300 110" width="100%" height="110"><rect width="300" height="110" rx="10" fill="#0B0C0F"/><rect x="85" y="16" width="130" height="82" rx="4" fill="#16181D" stroke="#262932" stroke-width="2"/><rect x="108" y="42" width="84" height="24" rx="4" fill="#30D158" fill-opacity="0.25" stroke="#30D158"/><rect x="108" y="72" width="84" height="22" rx="4" fill="#00D1FF" fill-opacity="0.25" stroke="#00D1FF"/><text x="118" y="58" fill="#30D158" font-size="10">ORTA İÇ KORİDOR</text><text x="132" y="87" fill="#00D1FF" font-size="10">BODRUM / SIĞINAK</text></svg>'
        },
        {
          title: 'Aşama 3 (15 Dk – 2 Saat): Arındırma & Potasyum İyodür (KI)',
          bullets: [
            'Dışarıda kaldıysanız sığınak girişinde üst kıyafetleri çıkarıp ağzı kapalı poşete koyun (radyasyonun ~%90’ı kıyafette kalır). Ilık su ve sabunla yıkanın; ASLA saç kremi kullanmayın.',
            'Potasyum İyodür (KI) eczaneden/AFAD’dan hazır 65 mg veya 130 mg tablet olarak gelir (sıvı şurup 65 mg/mL ölçekli şırıngalıdır). Sadece resmi serpinti uyarısında alınır:',
            'Pratik Ölçü: Yetişkin (12+ yaş): 1 tam 130 mg tablet (veya 2 adet 65 mg) | Çocuk (3–12 yaş): ½ (yarım) 130 mg tablet (veya 1 adet 65 mg) | Bebek (1 ay–3 yaş): ¼ (çeyrek) 130 mg veya ½ (yarım) 65 mg tablet | Yenidoğan (<1 ay): 1 adet 130 mg tableti ezip 4 çay kaşığı suda eritin → yarım (½) çay kaşığı verin.'
          ],
          svg: '<svg viewBox="0 0 300 110" width="100%" height="110"><rect width="300" height="110" rx="10" fill="#0B0C0F"/><rect x="30" y="25" width="75" height="60" rx="8" fill="#2A2E39"/><text x="40" y="58" fill="#FF3B30" font-size="12" font-weight="bold">-%90 TOZ</text><text x="118" y="42" fill="#FFFFFF" font-size="12">1. Kıyafeti Çıkar & Sabunla Yıkan</text><text x="118" y="62" fill="#00D1FF" font-size="11">2. KI: 1 Tablet / ½ Tablet / Çay Kaşığı</text><text x="118" y="82" fill="#FF3B30" font-size="11">3. Tentürdiyot / Batikon ASLA içilmez!</text></svg>'
        },
        {
          title: 'Aşama 4 (İlk 24–48 Saat): Tam Karantina & 7/10 Kuralı',
          bullets: [
            'Tüm klima, aspiratör ve havalandırmaları kapatın; pencere/kapı boşluklarını bantlayın. Bilgi için pilli FM/AM/SW radyoyu dinleyin.',
            '7/10 Kuralı: 1. saat %100 radyasyon → 7. saatte %10’a, 49. saatte (2 gün) %1’e, 14. günde %0.1’e düşer.'
          ],
          svg: '<svg viewBox="0 0 300 110" width="100%" height="110"><rect width="300" height="110" rx="10" fill="#0B0C0F"/><path d="M35 24 Q70 82 265 90" fill="none" stroke="#FF3B30" stroke-width="4"/><circle cx="35" cy="24" r="5" fill="#FF3B30"/><circle cx="110" cy="68" r="5" fill="#FF9500"/><circle cx="190" cy="84" r="5" fill="#30D158"/><text x="45" y="26" fill="#FFFFFF" font-size="10">1s: %100</text><text x="115" y="60" fill="#FF9500" font-size="10">7s: %10</text><text x="180" y="76" fill="#30D158" font-size="10">49s: %1 • 14g: %0.1</text></svg>'
        },
        {
          title: 'Aşama 5 (48 Saat – 14 Gün): Kontrollü Çıkış & Gıda',
          bullets: [
            'İlk 48 saatten önce çıkmayın. Zorunlu çıkışta FFP3/N95 maske, gözlük, eldiven ve kapüşon takın; dönüşte tekrar dekontaminasyon yapın.',
            'Yalnızca kapalı şişe su ve konserve gıda tüketin; ambalajın dışını açmadan önce ıslak bezle silip bezi çöpe atın.'
          ],
          svg: '<svg viewBox="0 0 300 110" width="100%" height="110"><rect width="300" height="110" rx="10" fill="#0B0C0F"/><rect x="45" y="28" width="60" height="58" rx="8" fill="#16181D" stroke="#30D158" stroke-width="2"/><text x="58" y="62" fill="#30D158" font-size="12" font-weight="bold">FFP3</text><text x="122" y="48" fill="#FFFFFF" font-size="12">48 Saat Sonrası Kısa Çıkış</text><text x="122" y="68" fill="#9E9EA7" font-size="11">Kapalı Konserve & Şişe Su Kullan</text></svg>'
        }
      ],
      linkedTool: { id: 'calc_fallout', label: '☢️ 7/10 Serpinti Radyasyon Hesaplayıcısını Aç' }
    },
    {
      id: 'chemical_attack',
      badge: 'KBRN • ÜST KATA ÇIK',
      accent: 'orange-accent',
      title: '☣️ Kimyasal Gaz & Sızıntı (4 Aşama)',
      subtitle: 'Zehirli bulut yönü, üst kat sızdırmazlık ve arındırma',
      warning: 'BODRUM TUZAĞI! Nükleerin aksine kimyasal gazların çoğu (Klor, Sarin, Hardal, LPG) havadan AĞIRDIR ve bodrumlara/çukurlara çöker. ASLA bodruma inmeyin, ÜST KATLARA çıkın!',
      steps: [
        {
          title: 'Aşama 1 (0–30 sn): Belirtileri Tanı & Nefesi Koru',
          bullets: [
            'Ani göz yaşarması, boğaz yanması, sarı-yeşil sis, çamaşır suyu/sarımsak/acı badem kokusu veya aniden ölen kuşlar/böcekler kimyasal alarmdır.',
            'Nefesinizi tutun, çok katlı nemli bir bezi (veya FFP3/aktif karbon maskeyi) ağız ve burnunuza bastırarak bölgeden çıkın.'
          ],
          svg: '<svg viewBox="0 0 300 110" width="100%" height="110"><rect width="300" height="110" rx="10" fill="#0B0C0F"/><ellipse cx="150" cy="74" rx="115" ry="20" fill="#FF9500" fill-opacity="0.28" stroke="#FF9500"/><text x="72" y="42" fill="#FF3B30" font-size="13" font-weight="bold">GAZ ZEMİNE / ÇUKURA ÇÖKER</text><text x="88" y="78" fill="#FFE4B8" font-size="11">Klor • Sarin • Hardal • LPG</text></svg>'
        },
        {
          title: 'Aşama 2 (Tahliye Yönü): Rüzgâra Dik & Yüksek Zemin',
          bullets: [
            'Rüzgârı arkanıza alırsanız gaz bulutu sizi takip eder! RÜZGÂRA DİK AÇIYLA (yanlamasına) yürüyerek bulutun dışına çıkın.',
            'Bodrum, metro, altgeçit ve dere yataklarından uzak durun; mümkün olan en yüksek tepeye veya binanın üst katlarına çıkın.'
          ],
          svg: '<svg viewBox="0 0 300 110" width="100%" height="110"><rect width="300" height="110" rx="10" fill="#0B0C0F"/><path d="M30 55H170M155 45L172 55L155 65" stroke="#FF9500" stroke-width="4" fill="none"/><path d="M120 55V16M110 28L120 15L130 28" stroke="#30D158" stroke-width="4" fill="none"/><text x="24" y="82" fill="#FF9500" font-size="11">Rüzgâr & Gaz Yönü →</text><text x="138" y="30" fill="#30D158" font-size="12" font-weight="bold">KAÇIŞ: RÜZGÂRA DİK + YUKARI</text></svg>'
        },
        {
          title: 'Aşama 3 (İç Mekân): Havalandırmayı Kapat & Mühürle',
          bullets: [
            'Binanın üst katlarında penceresiz bir iç odaya girin. Klima, kombi, aspiratör ve tüm fanları hemen kapatın.',
            'Kapı altlarını ıslak havluyla tıkayın; pencere kenarlarını ve havalandırma menfezlerini naylon ve koli bandıyla sızdırmaz hale getirin.'
          ],
          svg: '<svg viewBox="0 0 300 110" width="100%" height="110"><rect width="300" height="110" rx="10" fill="#0B0C0F"/><rect x="75" y="14" width="150" height="84" rx="4" fill="#16181D" stroke="#262932" stroke-width="2"/><rect x="95" y="22" width="110" height="24" rx="4" fill="#30D158" fill-opacity="0.25" stroke="#30D158"/><rect x="95" y="70" width="110" height="22" rx="4" fill="#FF3B30" fill-opacity="0.22" stroke="#FF3B30"/><text x="115" y="38" fill="#30D158" font-size="10">ÜST KAT (GÜVENLİ)</text><text x="110" y="85" fill="#FF3B30" font-size="10">BODRUM (GAZ TUZAĞI)</text></svg>'
        },
        {
          title: 'Aşama 4 (Arındırma): Keserek Çıkar & 15 Dk Yıka',
          bullets: [
            'Bulaşmış kıyafeti ASLA başınızın üzerinden sıyırıp çıkarmayın (zehir yüze ve göze bulaşır). Makasla keserek çıkarın ve çift poşete koyup dışarı atın.',
            'Gözleri ve cildi ovalamadan en az 15 dakika bol akan su (sabun) ile yıkayın; yağlı krem veya merhem sürmeyin.'
          ],
          svg: '<svg viewBox="0 0 300 110" width="100%" height="110"><rect width="300" height="110" rx="10" fill="#0B0C0F"/><circle cx="75" cy="55" r="24" fill="#00D1FF" fill-opacity="0.2" stroke="#00D1FF" stroke-width="2"/><text x="58" y="60" fill="#00D1FF" font-size="13" font-weight="bold">15 dk</text><text x="116" y="45" fill="#FFFFFF" font-size="12">1. Kıyafeti KESEREK çıkar</text><text x="116" y="65" fill="#00D1FF" font-size="12">2. Göz & cildi 15 dk suyla yıka</text><text x="116" y="85" fill="#9E9EA7" font-size="11">3. Merhem / yağlı krem sürme</text></svg>'
        }
      ],
      linkedTool: { id: 'open_wiki', label: '📖 Wikipedia KBRN & Tıp Maddelerini Oku' }
    }
  ],

  wikiArticles: [
    {
      id: 'potasyum-iyodur',
      lang: 'tr',
      isCore: true,
      title: 'Potasyum İyodür (KI) ve Radyoaktif İyot Koruması',
      category: 'KBRN & Tıp',
      packId: 'core',
      summary: 'KI hazır tablet/şurup olarak mı gelir? Yaş gruplarına göre tablet kırma ve çay kaşığı suda eritme pratik ölçü rehberi.',
      sections: [
        {
          heading: 'Hazır mı Satılır? Ne Zaman Alınır?',
          text: 'Evet: Potasyum İyodür (KI), eczanelerde veya AFAD/sağlık dağıtımında çentikli 65 mg ya da 130 mg hazır tablet (veya ölçekli şırıngalı 65 mg/mL hazır oral sıvı) olarak verilir. Tiroit bezini 24 saat boyunca radyoaktif iyot-131 tutulumundan korur; dış radyasyona karşı kalkan sağlamaz (sığınağın yerini tutmaz). Yalnızca resmi serpinti uyarısında alınmalıdır.'
        },
        {
          heading: 'Pratik Tablet & Çay Kaşığı Ölçü Tablosu (FDA/WHO)',
          text: '• Yetişkin ve >12 yaş (130 mg): 1 tam 130 mg tablet VEYA 2 tam 65 mg tablet (65 mg/mL sıvıdan şırıngayla 2 mL).\n• 3–12 yaş çocuk (65 mg): Yarım (½) 130 mg tablet VEYA 1 tam 65 mg tablet (65 mg/mL sıvıdan şırıngayla 1 mL).\n• 1 ay–3 yaş bebek (32 mg): Çeyrek (¼) 130 mg tablet VEYA yarım (½) 65 mg tablet — ya da tableti ezip 4 çay kaşığı suda eritip 1 çay kaşığı (süt/su ile) verin.\n• <1 ay yenidoğan (16 mg): 1 adet 130 mg tableti (veya 2 adet 65 mg) ezip 4 çay kaşığı suda eritin → sadece yarım (½) çay kaşığı verin (ya da 1 adet 65 mg tableti 4 çay kaşığı suda eritip 1 çay kaşığı verin).'
        },
        {
          heading: 'Kritik Güvenlik Uyarıları (Tentürdiyot / Damla / 40+ Yaş)',
          text: '1) Tentürdiyot / Batikon (Povidon İyot): KESİNLİKLE AĞIZDAN İÇİLMEZ! Harici antiseptiktir; yemek borusunu yakar ve ölümcül iyot zehirlenmesine yol açar.\n2) Rastgele Damla Yasağı: Şişesinde oral kullanım ve net "mg/damla" etiketi olmayan hiçbir iyot damlası tahmini damla sayısıyla içilmez.\n3) 40 Yaş Üstü Kuralı: 40 yaş üstü yetişkinlerde tiroit kanseri riski çok düşük olduğundan sadece çok yüksek radyasyon uyarısında alınır.'
        }
      ]
    },
    {
      id: 'akut-radyasyon-ve-serpinti',
      lang: 'tr',
      isCore: true,
      title: 'Nükleer Serpinti Fiziği, Yarılanma Kalınlığı ve 7/10 Yasası',
      category: 'KBRN & Fizik',
      packId: 'core',
      summary: 'Gama radyasyonunu yarıya indiren yapı malzemesi kalınlıkları ve serpinti doz hızının zamanla düşüş eğrisi.',
      sections: [
        {
          heading: '7/10 Radyasyon Azalma Kuralı',
          text: 'Patlama sonrası zaman her 7 katına çıktığında serpinti radyasyon hızı 10 kat düşer: 1. saat %100 → 7. saat %10 → 49. saat (~2 gün) %1 → 343. saat (~14 gün) %0.1.'
        },
        {
          heading: 'Koruma Sağlayan Yarılanma Kalınlıkları',
          text: 'Gama radyasyonunu yarı yarıya azaltmak için gereken malzeme kalınlığı: Kurşun ~1 cm, Çelik ~2.5 cm, Beton ~6–10 cm, Sıkıştırılmış Toprak ~9–15 cm, Su ~18 cm, Ahşap ~28 cm. Çok katlı beton binanın ortasında ve bodrumda üst üste binen beton döşemeler güçlü koruma sağlar.'
        }
      ]
    },
    {
      id: 'kimyasal-gazlar-rehberi',
      lang: 'tr',
      isCore: true,
      title: 'Kimyasal Savaş ve Endüstriyel Zehirli Gazlar',
      category: 'KBRN & Toksikoloji',
      packId: 'core',
      summary: 'Klor, Amonyak, Sarin ve Hardal gazlarının fiziksel davranışı, belirtileri ve saha müdahalesi.',
      sections: [
        {
          heading: 'Havadan Ağır Gazlar ve Bodrum Tehlikesi',
          text: 'Klor (UN 1017), Fosgen, Sarin ve Hardal gazlarının buhar yoğunluğu havadan yüksektir. Bu nedenle rüzgârla sürüklendikten sonra yer seviyesine, çukurlara, metrolara ve bodrum katlara dolarlar. Sığınma her zaman üst katlarda yapılmalıdır.'
        },
        {
          heading: 'Hızlı Belirti Ayrımı',
          text: 'Boğucu gazlar (Klor, Fosgen): Öksürük, göğüs sıkışması, akciğer ödemi. Sinir gazları (Sarin, VX): İğne başı gibi küçülen göz bebekleri (miyozis), aşırı terleme/salya ve kas seğirmesi. Her durumda ilk adım kıyafeti keserek çıkarmak ve 15 dakika bol suyla yıkamaktır.'
        }
      ]
    },
    {
      id: 'hemorajik-sok-turnike',
      lang: 'tr',
      isCore: true,
      title: 'Hemorajik Şok ve Sahada Turnike Fizyolojisi',
      category: 'Acil Tıp',
      packId: 'core',
      summary: 'Masif kan kaybında vücut kompansasyon mekanizmaları ve güvenli turnike uygulama süresi.',
      sections: [
        {
          heading: 'Klinik Evreler',
          text: 'Yetişkin bir insanda toplam kan hacminin %30 üzerinde kayıp hızlı tansiyon düşüşüne ve şoka neden olur. Nabzın hızlanması, soluk soğuk terli cilt ve bilinç bulanıklığı erken şok işaretleridir.'
        },
        {
          heading: 'Turnike Güvenlik Penceresi',
          text: 'Arteriyel kanamayı durdurmak için sarılan turnike, 2 saate kadar kalıcı sinir/kas hasarı riski düşük şekilde yaşam kurtarır. Uygulama saati mutlaka yazılmalı ve hastane öncesi gevşetilip tekrar sıkılmamalıdır.'
        }
      ]
    },
    {
      id: 'oral-rehidratasyon-ors',
      lang: 'tr',
      isCore: true,
      title: 'Oral Rehidratasyon Sıvısı (ORS) ve Afet Hijyeni',
      category: 'Halk Sağlığı',
      packId: 'core',
      summary: 'Temiz içme suyuna eklenen tuz ve şekerin bağırsakta su emilimini nasıl aktive ettiği ve WHO saha formülü.',
      sections: [
        {
          heading: 'Sodyum-Glikoz Ortak Taşınımı',
          text: 'Şiddetli ishal ve kolera vakalarında tek başına su içmek emilemeden atılır. 1 litre kaynamış/dezenfekte suya 6 silme çay kaşığı şeker (glikoz) ve yarım çay kaşığı sofra tuzu eklendiğinde bağırsak duvarındaki SGLT1 kanalları açılır ve su hızla kana geçer.'
        }
      ]
    },
    {
      id: 'radiation-shelter-en',
      lang: 'en',
      title: 'Nuclear Fallout Sheltering & 7/10 Decay Rule',
      category: 'CBRN & Physics',
      packId: 'wiki-en-medicine-nopic',
      summary: 'Core guidance on blast flash protection, indoor decontamination, and the 48-hour fallout quarantine window.',
      sections: [
        {
          heading: 'Immediate Action & Sheltering',
          text: 'Never look at the flash. Lie flat behind cover for 30 seconds until the blast wave passes. Enter a basement or middle-floor interior concrete corridor within 10–15 minutes before fallout dust arrives.'
        },
        {
          heading: '7/10 Decay Rule',
          text: 'For every 7-fold increase in time after detonation, fallout radiation drops by a factor of 10 (1h = 100%, 7h = 10%, 49h = 1%, 14 days = 0.1%).'
        }
      ]
    },
    {
      id: 'antibiyotik-ve-enfeksiyon',
      lang: 'tr',
      title: 'Afet Sahasında Yara Enfeksiyonu ve Temiz Pansuman',
      category: 'Acil Tıp (Seçki)',
      packId: 'wiki-tr-medicine-nopic',
      summary: 'Enkaz sıyrıklarında tetanos, sepsis ve yara temizliği için temel saha antiseptik ilkeleri.',
      sections: [
        {
          heading: 'Yara Yıkama (İrrigasyon)',
          text: 'Enfeksiyonu önlemenin en etkili yolu yarayı temiz/kaynamış ılık suyla bolca yıkamaktır. Yaranın içine alkol veya tentürdiyot dökmek sağlam dokuyu yakar; antiseptik sadece yara kenarındaki sağlam deriye sürülmelidir.'
        },
        {
          heading: 'Sepsis Kırmızı Bayrakları',
          text: 'Yara çevresinde yayılan kızarıklık, ateş, kötü kokulu akıntı veya titreme varsa enfeksiyon kana karışıyor olabilir; acil tıbbi destek gerektirir.'
        }
      ]
    },
    {
      id: 'yanik-dereceleri',
      lang: 'tr',
      title: 'Yanık Dereceleri ve Dokuzlar Kuralı (% Yanık Alanı)',
      category: 'Acil Tıp (Seçki)',
      packId: 'wiki-tr-medicine-nopic',
      summary: '1., 2. ve 3. derece yanıkların ayrımı, soğutma süresi ve kesinlikle sürülmemesi gereken maddeler.',
      sections: [
        {
          heading: 'İlk 20 Dakika Kuralı',
          text: 'Yanık bölgeyi buz yerine serin (15–20 °C) akan su altında 15–20 dakika soğutun. Diş macunu, yoğurt, salça veya yağ ASLA sürmeyin; su kabarcıklarını patlatmayın ve yapışmış kıyafeti çekerek sökmeyin.'
        }
      ]
    },
    {
      id: 'hipotermi-ve-donma',
      lang: 'tr',
      title: 'Hipotermi Evreleri ve Soğukta Hayatta Kalma',
      category: 'Acil Tıp (Seçki)',
      packId: 'wiki-tr-medicine-nopic',
      summary: 'Vücut çekirdek sıcaklığı 35°C altına indiğinde gelişen bulgular ve güvenli yeniden ısıtma.',
      sections: [
        {
          heading: 'Afterdrop Tehlikesi',
          text: 'Şiddetli hipotermide kol ve bacakları hızla ovmak veya sıcak suya sokmak soğuk kanı kalbe döndürerek ritim bozukluğuna yol açar. Göğüs, boyun ve kasık bölgesi yavaşça ısıtılmalıdır.'
        }
      ]
    },
    {
      id: 'tourniquet-hemorrhage-en',
      lang: 'en',
      title: 'Tourniquet Application & Hemorrhagic Shock',
      category: 'Emergency Medicine',
      packId: 'wiki-en-medicine-nopic',
      summary: 'Direct pressure, windlass tourniquet placement 5–7 cm above limb wound, and 2-hour safety window.',
      sections: [
        {
          heading: 'Core Steps',
          text: 'Apply firm direct pressure first. If life-threatening limb bleeding continues, place a 4+ cm wide tourniquet 5–7 cm above the wound (never on a joint), tighten until bleeding stops, and write the exact time on the patient.'
        }
      ]
    },
    {
      id: 'water-disinfection-en',
      lang: 'en',
      title: 'Emergency Water Disinfection (Boiling, Chlorine, SODIS)',
      category: 'Public Health',
      packId: 'wiki-en-medicine-nopic',
      summary: 'How to make contaminated water safe to drink during grid failures.',
      sections: [
        {
          heading: 'Standard Field Methods',
          text: 'Bring filtered water to a rolling boil for 1 full minute (3 minutes above 2000 m). If fuel is unavailable, add unscented 5% sodium hypochlorite bleach (~2 drops per liter for clear water) and wait 30 minutes.'
        }
      ]
    },
    {
      id: 'kirik-ve-atel-bakimi',
      lang: 'tr',
      isCore: false,
      title: 'Açık ve Kapalı Kırıklarda Atel ve Dolaşım Kontrolü',
      category: 'Acil Tıp (Seçki)',
      packId: 'wiki-tr-medicine-nopic',
      summary: 'Kırık sabitleme prensipleri, nörovasküler kontrol ve kompartman sendromu belirtileri.',
      sections: [
        {
          heading: 'Atel Uygulama Kuralı',
          text: 'Atel mutlaka kırık kemiğin bir alt ve bir üst eklemini hareketsiz bırakmalıdır. Bağladıktan sonra el/ayak parmaklarında ısı, renk ve nabız kontrolü yapılmalı; uyuşma varsa sargı hafifçe gevşetilmelidir.'
        }
      ]
    },
    {
      id: 'goz-ve-kimyasal-yikama',
      lang: 'tr',
      isCore: false,
      title: 'Kimyasal Göz Yanıkları ve İlk 15 Dakika İrrigasyonu',
      category: 'Acil Tıp (Seçki)',
      packId: 'wiki-tr-medicine-nopic',
      summary: 'Asit veya alkali madde sıçramasında görme kaybını önleyen acil göz yıkama tekniği.',
      sections: [
        {
          heading: 'Nötralize Etmeye Çalışmayın',
          text: 'Asit sıçramasına karbonat, alkali sıçramasına sirke dökmek gözde ısı üreterek yanığı derinleştirir. Yalnızca temiz su veya serum fizyolojik ile burun kökünden dışa doğru en az 15–20 dakika yıkayın.'
        }
      ]
    }
  ],

  pois: [
    { id: 'poi-1', name: 'Yoğurtçu Parkı Toplanma Alanı', type: 'Toplanma', lat: 40.9847, lon: 29.0338, altM: 8 },
    { id: 'poi-2', name: 'Göztepe Prof. Dr. Süleyman Yalçın Hastanesi', type: 'Hastane', lat: 40.9854, lon: 29.0558, altM: 34 },
    { id: 'poi-3', name: 'Kalamış Parkı Acil Su & Açık Alan', type: 'Su / Alan', lat: 40.9762, lon: 29.0378, altM: 4 },
    { id: 'poi-6', name: 'Gülhane Parkı / Sultanahmet Toplanma', type: 'Toplanma', lat: 41.0133, lon: 28.9815, altM: 22 },
    { id: 'poi-7', name: 'Taksim Gezi Parkı Açık Toplanma', type: 'Toplanma', lat: 41.0383, lon: 28.9873, altM: 72 },
    { id: 'poi-8', name: 'Cerrahpaşa Tıp Fakültesi Acil', type: 'Hastane', lat: 41.0047, lon: 28.9403, altM: 35 },
    { id: 'poi-4', name: 'Ankara Kuğulu / Güvenpark Toplanma', type: 'Toplanma', lat: 39.9189, lon: 32.8543, altM: 865 },
    { id: 'poi-5', name: 'İzmir Kültürpark Afet Toplanma', type: 'Toplanma', lat: 38.4267, lon: 27.1436, altM: 12 }
  ],

  radioStations: {
    universal: [
      { band: 'PMR 446', freq: '446.09375 MHz', ch: 'Kanal 8', role: 'Lisanssız Halk Bandı Genel Afet Dinleme', region: 'EU / TR' },
      { band: 'CB 27 MHz', freq: '27.065 MHz', ch: 'Kanal 9', role: 'Uluslararası Acil Durum Karayolu Kanalı', region: 'GLOBAL' },
      { band: 'Marine VHF', freq: '156.800 MHz', ch: 'Kanal 16', role: 'Uluslararası Deniz Tehlike ve Çağrı', region: 'GLOBAL' },
      { band: 'Air Distress', freq: '121.500 MHz', ch: 'Sivil', role: 'Uluslararası Havacılık Acil Frekansı', region: 'GLOBAL' },
      { band: 'IARU VHF', freq: '145.500 MHz', ch: 'Simplex', role: 'Amatör Telsiz VHF Acil Çağrı', region: 'IARU R1' },
      { band: 'IARU HF', freq: '7.110 / 14.300 MHz', ch: '40m / 20m', role: 'Küresel Kıtalararası Afet Ağı', region: 'GLOBAL' }
    ],
    repeaters: [
      { call: 'YM1KTR', city: 'İstanbul (Çamlıca)', rxMhz: 145.750, txMhz: 145.150, offset: '-0.600', tone: 88.5, mode: 'FM', lat: 41.0278, lon: 29.0672, altM: 262 },
      { call: 'YM1KRG', city: 'İstanbul (Avrupa/Halkalı)', rxMhz: 439.225, txMhz: 431.625, offset: '-7.600', tone: 88.5, mode: 'FM', lat: 41.0450, lon: 28.7850, altM: 130 },
      { call: 'YM2KTR', city: 'Ankara (Elmadağ)', rxMhz: 145.775, txMhz: 145.175, offset: '-0.600', tone: 88.5, mode: 'FM', lat: 39.8165, lon: 32.9890, altM: 1855 },
      { call: 'YM3KTR', city: 'İzmir (Yamanlar)', rxMhz: 145.675, txMhz: 145.075, offset: '-0.600', tone: 88.5, mode: 'FM', lat: 38.5180, lon: 27.1630, altM: 1070 },
      { call: 'YM1KBR', city: 'Bursa (Uludağ)', rxMhz: 145.725, txMhz: 145.125, offset: '-0.600', tone: 88.5, mode: 'FM', lat: 40.1050, lon: 29.1330, altM: 1820 },
      { call: 'YM4KTR', city: 'Antalya (Tünektepe)', rxMhz: 145.650, txMhz: 145.050, offset: '-0.600', tone: 88.5, mode: 'FM', lat: 36.8260, lon: 30.5920, altM: 618 },
      { call: 'YM1KKC', city: 'Kocaeli (Kartepe)', rxMhz: 145.625, txMhz: 145.025, offset: '-0.600', tone: 88.5, mode: 'FM', lat: 40.6550, lon: 30.1060, altM: 1601 },
      { call: 'YM5KAD', city: 'Adana (Karaisalı)', rxMhz: 145.700, txMhz: 145.100, offset: '-0.600', tone: 88.5, mode: 'FM', lat: 37.2600, lon: 35.0600, altM: 940 },
      { call: 'YM8KGZ', city: 'Gaziantep (Sofdağı)', rxMhz: 145.650, txMhz: 145.050, offset: '-0.600', tone: 88.5, mode: 'FM', lat: 37.1200, lon: 37.1100, altM: 1450 },
      { call: 'YM7KTR', city: 'Trabzon (Boztepe)', rxMhz: 145.675, txMhz: 145.075, offset: '-0.600', tone: 88.5, mode: 'FM', lat: 40.9960, lon: 39.7260, altM: 250 }
    ],
    broadcasts: [
      { name: 'TRT Radyo 1 (İstanbul/Marmara)', band: 'FM', freq: '95.6 MHz', role: 'Resmi Afet & Acil Durum Yayını', lat: 41.0278, lon: 29.0672 },
      { name: 'TRT Radyo 1 (Ankara)', band: 'FM', freq: '93.3 MHz', role: 'Resmi Afet & Acil Durum Yayını', lat: 39.9208, lon: 32.8541 },
      { name: 'TRT Radyo 1 (İzmir)', band: 'FM', freq: '94.7 MHz', role: 'Resmi Afet & Acil Durum Yayını', lat: 38.4237, lon: 27.1428 },
      { name: 'TRT Radyo 1 (Adana/Hatay/Çukurova)', band: 'FM', freq: '92.5 MHz', role: 'Resmi Afet & Acil Durum Yayını', lat: 37.0017, lon: 35.3289 },
      { name: 'TRT AM / Uzun Dalga (Çukurova/Polatlı)', band: 'AM/LW', freq: '180 / 630 kHz', role: 'Geniş Kapsamlı Şebekesiz Haber', lat: 39.5840, lon: 32.1470 },
      { name: 'BBC World Service / Voice of Türkiye (SW)', band: 'SW (Kısa Dalga)', freq: '9.410 / 11.795 MHz', role: 'Küresel Kıtalararası Haber Yayını', lat: 0, lon: 0 },
      { name: 'Türk Radyo NAVTEX (İstanbul/Antalya/Samsun)', band: 'MF', freq: '518 kHz', role: 'Denizcilik Meteoroloji & Seyir Uyarıları', lat: 41.01, lon: 28.98 }
    ]
  },

  afadBagChecklist: [
    'Kişi başı en az 4 Litre içme suyu (72 saatlik)',
    'Bozulmayan yüksek kalorili gıda (konserve, hurma, bisküvi) + açacak',
    'İlk yardım kiti, turnike, sargı bezi ve düzenli kullanılan 7 günlük ilaçlar',
    'Pilli / dinamolu el feneri + yedek piller ve enkaz düdüğü',
    'Pilli FM/AM/SW radyo (şebeke çöktüğünde resmi duyurular için)',
    'Powerbank + şarj kablosu + 1 adet kalem/not defteri',
    'N95/FFP3 toz maskesi, iş eldiveni, yağmurluk ve acil durum termal battaniye',
    'Kimlik/tapu/sigorta fotokopileri, bir miktar nakit para ve yedek gözlük',
    'Islak mendil, çöp poşeti, hijyen malzemeleri ve çok amaçlı çakı',
    'Bebek/evcil hayvan veya kronik hasta (insülin vb.) özel ihtiyaçları'
  ],

  packContents: {
    'lib-medical-encyclopedia': {
      kind: 'library_pack',
      categoryKey: 'medical',
      title: '🩺 Saha Tıbbı & Hastalık Tedavi Ansiklopedisi (14 Bölüm)'
    },
    'lib-survival-climate': {
      kind: 'library_pack',
      categoryKey: 'survival',
      title: '🏕️ Hayatta Kalma, Kar/Buz, Sıcak, Su & Barınak Kütüphanesi'
    },
    'lib-tech-energy': {
      kind: 'library_pack',
      categoryKey: 'tech',
      title: '🔧 Teknik, Mekanik, 12V Enerji & Haberleşme El Kitabı'
    },
    'lib-psychology-pfa': {
      kind: 'library_pack',
      categoryKey: 'psych',
      title: '🧠 Psikolojik İlk Yardım (WHO PFA) & Kriz Yönetimi'
    },
    'lib-knots-svg': {
      kind: 'library_pack',
      categoryKey: 'knots',
      title: '🪢 6 Hayati Kurtarma & Barınak Düğümü (SVG Çizimli)'
    },
    'lib-family-birth-chronic': {
      kind: 'library_pack',
      categoryKey: 'family',
      title: '👶 Bebek, Acil Saha Doğumu & Kronik Hasta Bakımı'
    },
    'medical-trauma': {
      kind: 'manual',
      title: '🏥 İleri Travma, Crush & Saha Müdahalesi',
      badge: 'SAHA TIBBI • ÇEVRİMDIŞI',
      summary: 'Ağır deprem ve saha yaralanmalarında hastane öncesi hayat kurtaran ileri müdahale protokolleri.',
      sections: [
        {
          heading: '1. Açık Kırık & Atel Sabitleme',
          text: 'Kemik ucu dışarı çıkmışsa içeri itmeye çalışmayın; üzerini nemli temiz gazlı bezle örtün. Kırığın bir alt ve bir üst eklemini kapsayacak şekilde tahta, karton veya rulo dergi ile sabitleyin (alt kısımda nabız ve parmak rengini kontrol edin).'
        },
        {
          heading: '2. Göğüs Yaralanması (Emici Göğüs Yarası)',
          text: 'Göğüste nefesle hava emen delici yara varsa plastik/alüminyum poşeti yaranın üzerine koyup yalnızca 3 kenarını bantlayın, 1 kenarını açık bırakın (tek yönlü valf etkisi; içeride basınç birikmesini önler).'
        },
        {
          heading: '3. Geniş Yanık & Sıvı Kaybı',
          text: 'Avuç içiniz hastanın vücut yüzeyinin ~%1’idir. %15 üzeri yanıklarda bilinç açıksa yudum yudum ORS tuz-şeker sıvısı verin; yanık dokuyu temiz streç film veya ıslak olmayan steril bezle gevşek sarın.'
        }
      ],
      quickLinks: [
        { type: 'guide', id: 'bleeding', label: '🩸 Turnike Adımlarını Aç' },
        { type: 'guide', id: 'crush', label: '🧱 Ezilme (Crush) Protokolünü Aç' }
      ]
    },
    'survival-urban-quake': {
      kind: 'manual',
      title: '🏚️ Deprem Enkaz, Gaz/CO & Şehirde Barınma',
      badge: 'DEPREM • BARINMA',
      summary: 'Büyük deprem sonrası ilk 72 saatte bina tahliyesi, tesisat kapatma ve güvenli barınma kuralları.',
      sections: [
        {
          heading: '1. Tesisat Kapatma Sırası (Gaz • Elektrik • Su)',
          text: 'Gaz kokusu veya şüpheli sarsıntıda önce bina dışı/sayaç doğal gaz vanasını boruya dik konuma getirerek kapatın; kıvılcım çıkaracak elektrik düğmesi ve zil kullanmayın. Ardından ana şalteri ve su vanasını kapatın.'
        },
        {
          heading: '2. Bina Hasar Hızlı Kontrolü',
          text: 'Kolon ve kirişlerde çapraz (X şeklinde) derin çatlaklar, dökülmüş beton içinden görünen eğilmiş demir donatılar veya kapı/pencere kasalarının kasılması ağır taşıyıcı hasar işaretidir; binaya kesinlikle geri girmeyin.'
        },
        {
          heading: '3. Kışın Çadır / Araç İçi Isınma Güvenliği',
          text: 'Çadır veya kapalı araçta asla mangal, kömür veya piknik tüpü yakmayın. Araç motoruyla ısınılıyorsa egzozun açık olduğundan emin olun ve camı 2 cm aralayın.'
        }
      ],
      quickLinks: [
        { type: 'guide', id: 'co_hypothermia', label: '🔥 CO & Hipotermi Kartını Aç' },
        { type: 'tab', id: 'map', label: '🗺️ En Yakın Toplanma Alanına Git' }
      ]
    },
    'radio-country-tr': {
      kind: 'radio_tr',
      title: '📻 Türkiye Acil FM/AM Radyo & TRAC Röle Paketi'
    },
    'radio-global-sw-maritime': {
      kind: 'radio_global',
      title: '🌍 Küresel Kısa Dalga (SW), Deniz, Havacılık & IARU'
    },
    'wiki-tr-medicine-nopic': {
      kind: 'library_pack',
      categoryKey: 'medical',
      title: '🩺 İleri Acil Tıp Ansiklopedisi: Zehirlenme, Çocuk, Gebelik & Travma (10 Bölüm)'
    },
    'wiki-en-medicine-nopic': {
      kind: 'library_pack',
      categoryKey: 'medical',
      title: '🩺 English Emergency & Field Medicine Encyclopedia (6 Chapters)'
    },
    'pdf-afad-aile': {
      kind: 'afad_checklist',
      title: '🎒 AFAD Aile Afet Planı & 72 Saat Çanta Listesi'
    },
    'tr-poi-all': {
      kind: 'poi_pack',
      useGpsCenter: true,
      layerLabel: 'Türkiye 81 İl — 42.632 Acil Nokta (AFAD/Kızılay/Belediye Dahil)',
      title: '🇹🇷 Türkiye 81 İl Acil Noktaları'
    },
    'tr-poi-marmara': {
      kind: 'poi_pack',
      centerLat: 40.99281,
      centerLon: 29.02714,
      zoom: 11,
      layerLabel: 'Marmara Bölgesi — 14.628 Acil Nokta',
      title: '📍 Marmara Acil Noktaları'
    },
    'tr-poi-ege': {
      kind: 'poi_pack',
      centerLat: 38.4237,
      centerLon: 27.1428,
      zoom: 11,
      layerLabel: 'Ege Bölgesi — 6.930 Acil Nokta',
      title: '📍 Ege Acil Noktaları'
    },
    'tr-poi-ic-anadolu': {
      kind: 'poi_pack',
      centerLat: 39.9208,
      centerLon: 32.8541,
      zoom: 11,
      layerLabel: 'İç Anadolu — 5.338 Acil Nokta',
      title: '📍 İç Anadolu Acil Noktaları'
    },
    'tr-poi-akdeniz': {
      kind: 'poi_pack',
      centerLat: 36.8969,
      centerLon: 30.7133,
      zoom: 11,
      layerLabel: 'Akdeniz — 6.703 Acil Nokta',
      title: '📍 Akdeniz Acil Noktaları'
    },
    'tr-poi-karadeniz': {
      kind: 'poi_pack',
      centerLat: 41.2867,
      centerLon: 36.33,
      zoom: 11,
      layerLabel: 'Karadeniz — 3.720 Acil Nokta',
      title: '📍 Karadeniz Acil Noktaları'
    },
    'tr-poi-dogu-anadolu': {
      kind: 'poi_pack',
      centerLat: 39.9043,
      centerLon: 41.2679,
      zoom: 11,
      layerLabel: 'Doğu Anadolu — 2.143 Acil Nokta',
      title: '📍 Doğu Anadolu Acil Noktaları'
    },
    'tr-poi-guneydogu': {
      kind: 'poi_pack',
      centerLat: 37.0662,
      centerLon: 37.3833,
      zoom: 11,
      layerLabel: 'Güneydoğu Anadolu — 3.170 Acil Nokta',
      title: '📍 Güneydoğu Acil Noktaları'
    },
    'tr-34-istanbul-poi': {
      kind: 'map_pack',
      layerLabel: 'İstanbul POI (Toplanma, Hastane, Su)',
      title: '📍 İstanbul Toplanma & Su Noktaları',
      centerLat: 40.99281,
      centerLon: 29.02714,
      zoom: 13,
      mapStyle: 'dark',
      downloadZooms: [12, 13],
      radiusTiles: 2
    },
    'tr-34-istanbul-vector': {
      kind: 'map_pack',
      layerLabel: 'İstanbul Sokak Haritası (Çevrimdışı Karo)',
      title: '🗺️ İstanbul Sokak Haritası',
      centerLat: 41.0082,
      centerLon: 28.9784,
      zoom: 13,
      mapStyle: 'street',
      downloadZooms: [11, 12, 13, 14],
      radiusTiles: 2
    },
    'marmara-topo': {
      kind: 'map_pack',
      layerLabel: 'Marmara Eşyükselti & Topoğrafya Haritası',
      title: '⛰️ Marmara Topoğrafya Haritası',
      centerLat: 40.85,
      centerLon: 29.15,
      zoom: 11,
      mapStyle: 'topo',
      downloadZooms: [10, 11, 12],
      radiusTiles: 2
    }
  }
};
