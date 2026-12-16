window.PrepperApp = (() => {
  const { t, setLang, getLang, LANGUAGES } = window.PrepperI18n;
  const Data = window.PrepperCoreData;
  const Meds = window.PrepperMedsData;
  const Tools = window.PrepperTools;
  const Usb = window.PrepperUsbStorage;
  const MapEngine = window.PrepperOfflineMap;

  let savedGps = null;
  try {
    const rawGps = JSON.parse(localStorage.getItem('prepper_last_gps_v1') || 'null');
    if (rawGps && typeof rawGps.lat === 'number' && typeof rawGps.lon === 'number') {
      savedGps = rawGps;
    }
  } catch {
    savedGps = null;
  }

  const state = {
    tab: 'emergency',
    catalog: null,
    installedPacks: Usb.getInstalledMap(),
    packFilterLayer: 'content',
    packLangFilter: 'all',
    vaultSubTab: 'wiki',
    wikiQuery: '',
    wikiCatFilter: 'all',
    medQuery: '',
    medCatFilter: 'all',
    showIceEditorInEmergency: false,
    falloutHours: 7,
    kiAge: 'adult',
    kiForm: 'tab65',
    triageNode: 'start',
    activeGuideId: null,
    activeGuideStep: 0,
    gps: savedGps
      ? { ...savedGps, source: 'Son Kayıtlı GPS' }
      : {
          lat: 40.99281,
          lon: 29.02714,
          altM: 42,
          accM: 5,
          speedKmh: 0,
          source: 'Konum Bekleniyor (Örnek: Kadıköy)'
        },
    hasRealGps: Boolean(savedGps),
    gpsError: '',
    userSelectedTarget: false,
    mapCustomCenter: false,
    headingDeg: 0,
    compassActive: false,
    compassSource: 'Sensör Bekleniyor',
    hasAbsoluteOrientation: false,
    targetCoord: { name: Data.pois[0].name, lat: Data.pois[0].lat, lon: Data.pois[0].lon, altM: Data.pois[0].altM },
    mapStyle: 'street',
    mapZoom: 13,
    mapCenterLat: savedGps ? savedGps.lat : 40.99281,
    mapCenterLon: savedGps ? savedGps.lon : 29.02714,
    mapCachedCount: 0,
    mapDownloadText: '',
    packPois: [],
    libraryArticles: [],
    downloadedPois: JSON.parse(localStorage.getItem('prepper_downloaded_pois_v1') || '[]'),
    customPois: JSON.parse(localStorage.getItem('prepper_custom_pois_v1') || '[]'),
    poiFilter: 'Toplanma',
    poiShowAll: false,
    poiDownloadText: '',
    whistleOn: false,
    sosOn: false,
    cprOn: false,
    cprCount: 0,
    beaconActive: false,
    beaconIntervalSec: 45,
    beaconCountdown: 45,
    tourniquetStartTs: null,
    rubbleAudioOn: false,
    quakeAlarmOn: false,
    quakeTriggered: false,
    breathActive: false,
    chlorineTimerSec: 0,
    stepsWalked: 0,
    activeMapPackId: localStorage.getItem('prepper_active_map_v1') || null,
    packNotice: '',
    usbNotice: '',
    lastMobileUsbFile: null,
    afadChecklistDone: JSON.parse(localStorage.getItem('prepper_afad_chk_v1') || '{}'),
    blackbox: JSON.parse(localStorage.getItem('prepper_blackbox_v1') || '[]'),
    iceData: JSON.parse(localStorage.getItem('prepper_ice_v1') || '{"name":"","blood":"A Rh+","allergy":"Yok","meds":"","contact":""}'),
    isOnline: navigator.onLine,
    isStandalone: window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true,
    showOnboarding: !localStorage.getItem('prepper_onboarded_v1')
  };

  let tqInterval = null;
  let breathInterval = null;
  let chlorineInterval = null;
  let motionHandler = null;
  let swReloaded = false;
  let mapController = null;
  let orientationBound = false;
  let deferredInstallPrompt = null;
  let navStack = [{ tab: 'emergency', vaultSubTab: 'wiki' }];
  let backExitTimer = null;
  let toastTimer = null;

  function showToast(msg, durationMs = 2400) {
    let el = document.getElementById('prepper-app-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'prepper-app-toast';
      el.className = 'app-toast hidden';
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.remove('hidden');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add('hidden'), durationMs);
  }

  function ensureHistoryGuard() {
    try {
      if (!history.state || !history.state.prepperGuard) {
        history.pushState({ prepperGuard: true }, '');
      }
    } catch {}
  }

  function pushViewHistory(tab, vaultSubTab) {
    const sub = vaultSubTab || state.vaultSubTab;
    const top = navStack[navStack.length - 1];
    if (!top || top.tab !== tab || (tab === 'vault' && top.vaultSubTab !== sub)) {
      navStack.push({ tab, vaultSubTab: sub });
      if (navStack.length > 30) navStack.shift();
    }
    ensureHistoryGuard();
  }

  function handleAndroidBack() {
    if (backExitTimer) {
      clearTimeout(backExitTimer);
      backExitTimer = null;
    }
    const backdrop = document.getElementById('modal-backdrop');
    if (backdrop && !backdrop.classList.contains('hidden')) {
      closeModal();
      ensureHistoryGuard();
      return;
    }
    if (state.beaconActive) {
      toggleBeaconMode();
      ensureHistoryGuard();
      return;
    }
    if (state.showOnboarding) {
      localStorage.setItem('prepper_onboarded_v1', '1');
      state.showOnboarding = false;
      renderOnboarding();
      ensureHistoryGuard();
      return;
    }
    if (navStack.length > 1) {
      navStack.pop();
      const prev = navStack[navStack.length - 1];
      switchTab(prev.tab, { skipPush: true, vaultSubTab: prev.vaultSubTab });
      ensureHistoryGuard();
      return;
    }
    if (state.tab !== 'emergency') {
      navStack = [{ tab: 'emergency', vaultSubTab: state.vaultSubTab }];
      switchTab('emergency', { skipPush: true });
      ensureHistoryGuard();
      return;
    }
    showToast('⬅️ Çıkmak için Geri tuşuna bir kez daha basın', 2500);
    backExitTimer = setTimeout(() => {
      backExitTimer = null;
      ensureHistoryGuard();
    }, 2500);
  }

  async function init() {
    try {
      history.replaceState({ prepperRoot: true }, '');
      history.pushState({ prepperGuard: true }, '');
    } catch {}
    window.addEventListener('popstate', handleAndroidBack);
    window.addEventListener('online', () => { state.isOnline = true; renderTopBar(); });
    window.addEventListener('offline', () => { state.isOnline = false; renderTopBar(); });
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredInstallPrompt = e;
      render();
    });
    window.addEventListener('appinstalled', () => {
      deferredInstallPrompt = null;
      state.isStandalone = true;
      render();
    });
    registerSW();
    await Usb.initSavedTargetHandle();
    await loadCatalog();
    state.packPois = await Usb.loadInstalledPoiPacks(state.catalog);
    state.libraryArticles = await Usb.loadInstalledLibraryPacks(state.catalog);
    selectNearestPoiToGps(false);
    startSensors();
    render();
    updateStorageReadout();
  }

  function registerSW() {
    if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (!swReloaded) {
          swReloaded = true;
          window.location.reload();
        }
      });
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
  }

  async function loadCatalog() {
    try {
      const res = await fetch('./catalog.json');
      if (res.ok) state.catalog = await res.json();
    } catch {
      state.catalog = { categories: [], packs: [] };
    }
  }

  async function updateStorageReadout() {
    const est = await Usb.getStorageEstimate();
    const el = document.getElementById('storage-readout');
    if (el) el.textContent = `${est.usageMB} MB / ${est.quotaMB} MB`;
  }

  function handleOrientationEvent(e, isAbsoluteEvent) {
    if (isAbsoluteEvent) state.hasAbsoluteOrientation = true;
    else if (state.hasAbsoluteOrientation && e.webkitCompassHeading == null && e.absolute !== true) return;

    let heading = null;
    let src = 'Manyetik Pusula';
    if (typeof e.webkitCompassHeading === 'number' && !Number.isNaN(e.webkitCompassHeading)) {
      heading = e.webkitCompassHeading;
      src = 'iOS Pusula';
    } else if (typeof e.alpha === 'number' && !Number.isNaN(e.alpha)) {
      const screenAngle = (window.screen && window.screen.orientation && window.screen.orientation.angle) || window.orientation || 0;
      heading = (360 - e.alpha + screenAngle) % 360;
      src = (isAbsoluteEvent || e.absolute) ? 'Android Pusula' : 'Jiroskop Yönü';
    }
    if (heading != null && !Number.isNaN(heading)) {
      state.headingDeg = Math.round((heading + 360) % 360);
      state.compassActive = true;
      state.compassSource = src;
      refreshTelemetryDom();
    }
  }

  function attachOrientationListeners() {
    if (orientationBound) return;
    orientationBound = true;
    window.addEventListener('deviceorientationabsolute', (e) => handleOrientationEvent(e, true), true);
    window.addEventListener('deviceorientation', (e) => handleOrientationEvent(e, false), true);
  }

  function selectNearestPoiToGps(force = false) {
    if (!force && state.userSelectedTarget) return;
    const pool = getFilteredPois();
    const list = pool.length ? pool : getAllPois();
    if (!list.length) return;
    let best = null;
    let bestKm = Infinity;
    for (let i = 0; i < list.length; i += 1) {
      const p = list[i];
      const dk = Tools.haversineKm(state.gps.lat, state.gps.lon, p.lat, p.lon);
      if (dk < bestKm) {
        bestKm = dk;
        best = p;
      }
    }
    if (best) {
      state.targetCoord = { name: best.name, lat: best.lat, lon: best.lon, altM: best.altM || 0 };
    }
  }

  function applyGpsFix(pos, recenterNow = false) {
    const prevLat = state.gps.lat;
    const prevLon = state.gps.lon;
    const prevSource = state.gps.source;
    state.gps = {
      lat: pos.coords.latitude,
      lon: pos.coords.longitude,
      altM: pos.coords.altitude != null ? Math.round(pos.coords.altitude) : state.gps.altM,
      accM: Math.round(pos.coords.accuracy || 10),
      speedKmh: pos.coords.speed ? Math.round(pos.coords.speed * 3.6) : 0,
      source: 'Canlı Uydu GPS'
    };
    state.hasRealGps = true;
    state.gpsError = '';
    try {
      localStorage.setItem('prepper_last_gps_v1', JSON.stringify(state.gps));
    } catch {}

    const movedKm = Tools.haversineKm(prevLat, prevLon, state.gps.lat, state.gps.lon);
    const shouldCenter = recenterNow || prevSource !== 'Canlı Uydu GPS' || !state.mapCustomCenter;
    if (shouldCenter) {
      state.mapCenterLat = state.gps.lat;
      state.mapCenterLon = state.gps.lon;
      if (mapController) mapController.setCenter(state.gps.lat, state.gps.lon);
    }
    selectNearestPoiToGps(false);

    if (!state.compassActive && typeof pos.coords.heading === 'number' && !Number.isNaN(pos.coords.heading) && pos.coords.speed > 0.5) {
      state.headingDeg = Math.round(pos.coords.heading);
      state.compassSource = 'GPS Hareket Yönü';
    }

    if (state.tab === 'map' && (recenterNow || prevSource !== 'Canlı Uydu GPS' || movedKm > 0.15)) {
      render();
    } else {
      refreshTelemetryDom();
    }
  }

  function startSensors() {
    if (navigator.geolocation) {
      let firstFix = true;
      navigator.geolocation.watchPosition(
        (pos) => {
          const isFirst = firstFix || !state.hasRealGps;
          firstFix = false;
          applyGpsFix(pos, isFirst);
        },
        (err) => {
          if (!state.hasRealGps) {
            state.gpsError = err && err.code === 1
              ? 'Konum izni kapalı. Gerçek yakın noktalar için tarayıcı/telefon Konum iznini açın.'
              : 'Uydu GPS sinyali bekleniyor...';
            if (state.tab === 'map') render();
          }
        },
        { enableHighAccuracy: true, maximumAge: 5000 }
      );
    }

    attachOrientationListeners();
    if (MapEngine) {
      MapEngine.getCachedTileCount().then((cnt) => {
        state.mapCachedCount = cnt;
        const badge = document.getElementById('map-cached-badge');
        if (badge) badge.textContent = `${cnt} karo önbellekte`;
      });
    }
  }

  async function enableIosSensors() {
    let statusMsg = 'Canlı pusula dinleniyor. Telefonu düz tutup 8 şeklinde çevirin.';
    if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
      try {
        const res = await DeviceOrientationEvent.requestPermission();
        if (res !== 'granted') {
          statusMsg = 'iOS Pusula izni reddedildi. Ayarlar > Safari > Hareket ve Yön Erişimi kontrol edin.';
        }
      } catch (err) {
        statusMsg = 'Pusula izni alınamadı: ' + err.message;
      }
    }
    if (typeof DeviceMotionEvent !== 'undefined' && typeof DeviceMotionEvent.requestPermission === 'function') {
      try { await DeviceMotionEvent.requestPermission(); } catch {}
    }
    orientationBound = false;
    attachOrientationListeners();
    state.compassSource = 'Sensör Dinleniyor...';
    refreshTelemetryDom();
    const noteEl = document.getElementById('compass-status-note');
    if (noteEl) noteEl.textContent = statusMsg;
  }

  function refreshTelemetryDom() {
    if (state.tab === 'map' || state.tab === 'tools') {
      const mgrs = Tools.toMGRS(state.gps.lat, state.gps.lon);
      const distKm = Tools.haversineKm(state.gps.lat, state.gps.lon, state.targetCoord.lat, state.targetCoord.lon);
      const bear = Math.round(Tools.bearingDeg(state.gps.lat, state.gps.lon, state.targetCoord.lat, state.targetCoord.lon));
      const relAngle = (bear - state.headingDeg + 360) % 360;
      const walkMin = Math.max(1, Math.round((distKm / 4) * 60));
      const elevDiff = (state.targetCoord.altM || 0) - state.gps.altM;

      const el = document.getElementById('live-gps-summary');
      if (el) {
        el.innerHTML = `${state.gps.lat.toFixed(5)}, ${state.gps.lon.toFixed(5)} • Rakım: <b>${state.gps.altM}m</b> • MGRS: <span class="mono">${mgrs}</span><br>Hedefe: <b>${distKm < 1 ? Math.round(distKm * 1000) + ' m' : distKm.toFixed(2) + ' km'}</b> (${bear}° ${Tools.compassLabel(bear)})`;
      }
      const arrowEl = document.getElementById('compass-arrow-el');
      if (arrowEl) arrowEl.style.transform = `rotate(${relAngle}deg)`;
      const bezelEl = document.getElementById('compass-bezel-ring');
      if (bezelEl) bezelEl.style.transform = `rotate(${-state.headingDeg}deg)`;
      const hTxt = document.getElementById('compass-heading-text');
      if (hTxt) hTxt.textContent = `${state.headingDeg}° ${Tools.compassLabel(state.headingDeg)} • Hedef: ${bear}°`;
      const sBadge = document.getElementById('compass-sensor-badge');
      if (sBadge) {
        sBadge.textContent = state.compassActive ? `🟢 ${state.compassSource}` : `🟡 ${state.compassSource}`;
        sBadge.className = `badge ${state.compassActive ? 'green' : 'orange'}`;
      }
      const tMeta = document.getElementById('compass-target-meta');
      if (tMeta) {
        tMeta.textContent = `${distKm < 1 ? Math.round(distKm * 1000) + ' metre' : distKm.toFixed(2) + ' km'} • ~${walkMin} dk yürüyüş • Δh: ${elevDiff >= 0 ? '+' : ''}${elevDiff}m`;
      }
      if (mapController && state.tab === 'map') {
        mapController.updateOverlay({
          gps: state.gps,
          headingDeg: state.headingDeg,
          targetCoord: state.targetCoord,
          pois: getFilteredPois()
        });
      }
    }
  }

  function getAllPois() {
    const base = [];
    if (state.customPois && state.customPois.length) base.push(...state.customPois);
    if (state.packPois && state.packPois.length) base.push(...state.packPois);
    if (state.downloadedPois && state.downloadedPois.length) base.push(...state.downloadedPois);
    if (base.length === 0) return Data.pois;
    return base;
  }

  function matchesPoiCategory(p, filter) {
    if (!filter || filter === 'all') return true;
    if (filter === 'Hastane') return p.type === 'Hastane';
    if (filter === 'Toplanma') return p.type === 'Toplanma';
    if (filter === 'AFAD/Kızılay') return p.type === 'AFAD/Kızılay';
    if (filter === 'Kamu') return p.type === 'Kamu';
    if (filter === 'Emniyet') return p.type === 'Emniyet';
    if (filter === 'İtfaiye') return p.type === 'İtfaiye';
    if (filter === 'Su') return Boolean(p.type && p.type.includes('Su'));
    if (filter === 'Sağlık') return p.type === 'Sağlık' || p.type === 'Eczane';
    if (filter === 'Özel') return p.type === 'Özel' || p.source === 'custom';
    return p.type === filter;
  }

  function getFilteredPois() {
    return getAllPois().filter((p) => matchesPoiCategory(p, state.poiFilter));
  }

  function switchTab(tab, opts = {}) {
    state.tab = tab;
    if (opts.vaultSubTab) state.vaultSubTab = opts.vaultSubTab;
    if (!opts.skipPush) {
      pushViewHistory(state.tab, state.vaultSubTab);
    }
    if (tab === 'map') {
      if (!state.mapCustomCenter) {
        state.mapCenterLat = state.gps.lat;
        state.mapCenterLon = state.gps.lon;
      }
      state.mapCustomCenter = false;
      selectNearestPoiToGps(false);
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (pos) => applyGpsFix(pos, true),
          () => {},
          { enableHighAccuracy: true, timeout: 8000, maximumAge: 5000 }
        );
      }
    }
    render();
  }

  function render() {
    renderTopBar();
    renderBottomNav();
    const main = document.getElementById('main-view');
    if (!main) return;
    let bodyHtml = '';
    if (state.tab === 'emergency') bodyHtml = renderEmergencyTab();
    else if (state.tab === 'map') bodyHtml = renderMapTab();
    else if (state.tab === 'tools') bodyHtml = renderToolsTab();
    else if (state.tab === 'vault') bodyHtml = renderVaultTab();

    const footerHtml = `
      <footer class="app-footer">
        <div class="app-footer-title">Acil Durum Offline Mobile Prepper Disk</div>
        <div class="app-footer-sub">Ücretsiz, açık kaynaklı afet hazırlık kütüphanesi • Öneri ve katkı için iletişim:</div>
        <a class="app-footer-mail" href="mailto:tolgasezen@gmail.com?subject=Acil%20Durum%20Offline%20Mobile%20Prepper%20Disk%20%C3%96neri">✉️ tolgasezen@gmail.com</a>
      </footer>
    `;
    main.innerHTML = bodyHtml + footerHtml;

    bindDynamicEvents();
    renderOnboarding();
    renderBeaconOverlay();
  }

  function renderTopBar() {
    const usb = Usb.getMountedStatus();
    const offlineEl = document.getElementById('top-status-pill');
    if (offlineEl) {
      offlineEl.className = `pill-btn ${state.isOnline ? 'status-online' : 'status-offline'}`;
      const netTxt = state.isOnline ? `🟢 ${t('onlineLabel')}` : `🔴 ${t('offlineLabel')}`;
      offlineEl.textContent = usb.connected ? `${netTxt} • 🔌` : netTxt;
    }
    const langBtn = document.getElementById('top-lang-btn');
    if (langBtn) {
      const cur = LANGUAGES.find((l) => l.code === getLang()) || LANGUAGES[0];
      langBtn.textContent = `${cur.flag} ${cur.code.toUpperCase()}`;
    }
    const brandSub = document.getElementById('brand-sub');
    if (brandSub) brandSub.textContent = t('appSub');
    const brand = document.getElementById('brand-name');
    if (brand) brand.textContent = t('appName');
  }

  function renderBottomNav() {
    document.querySelectorAll('.nav-btn').forEach((btn) => {
      const key = btn.dataset.tab;
      btn.classList.toggle('active', key === state.tab);
      const label = btn.querySelector('.nav-label');
      if (label) {
        if (key === 'emergency') label.textContent = t('navEmergency');
        if (key === 'map') label.textContent = t('navMap');
        if (key === 'tools') label.textContent = t('navTools');
        if (key === 'vault') label.textContent = t('navVault');
      }
    });
  }

  // ==================== TAB 1: ACİL ====================
  function renderEmergencyTab() {
    const guideCards = Data.guides.map((g) => `
      <button class="hero-card ${g.accent}" data-open-guide="${g.id}">
        <div>
          <span class="badge ${g.accent === 'critical' ? 'red' : g.accent === 'orange-accent' ? 'orange' : 'cyan'}">${g.badge}</span>
          <div class="hero-card-title" style="margin-top:6px">${g.title}</div>
          <div class="hero-card-sub">${g.subtitle}</div>
        </div>
        <span style="font-size:22px;color:var(--text-secondary)">›</span>
      </button>
    `).join('');

    return `
      ${getLang() !== 'tr' ? `<div class="warn-banner">${t('langNotice')}</div>` : ''}
      <div class="quick-signals">
        <button id="btn-quick-sos" class="action-btn orange ${state.sosOn ? 'active' : ''}">🔦 ${t('btnFlash')}</button>
        <button id="btn-quick-beacon" class="action-btn red">📡 ${t('btnBeacon')}</button>
      </div>

      <button id="btn-open-triage" class="hero-card critical">
        <div>
          <div class="hero-card-title">🚨 ${t('btnTriage')}</div>
          <div class="hero-card-sub">${t('btnTriageSub')}</div>
        </div>
        <span class="badge red">BAŞLA ›</span>
      </button>

      <button id="btn-open-meds-lookup" class="hero-card cyan-accent" style="min-height:66px">
        <div>
          <div class="hero-card-title">💊 İlaç Ara (Çevrimdışı Etken Madde Rehberi)</div>
          <div class="hero-card-sub">Dışarıda bulduğunuz ilacın marka/etken adını yazın — ne işe yaradığını görün</div>
        </div>
        <span class="badge cyan">HAZIR ›</span>
      </button>

      <div class="section-label">${t('secFirstAid')}</div>
      ${guideCards}

      <div class="section-label">${t('secTools')}</div>
      <div class="grid-2">
        <button id="btn-quick-whistle" class="action-btn ${state.whistleOn ? 'red active' : ''}">🚨 3 kHz Düdük</button>
        <button id="btn-quick-cpr" class="action-btn ${state.cprOn ? 'green active' : ''}">🫀 KPR ${state.cprOn ? state.cprCount : '105 BPM'}</button>
      </div>

      <div class="section-label">ACİL DURUM KİMLİK KARTI (SABİT ICE)</div>
      <div class="card" style="border-color:rgba(48,209,88,0.45)">
        <div class="card-title-row">
          <span class="card-title">🪪 Acil Durum Kimlik Kartı (ICE)</span>
          <button id="btn-em-toggle-ice" class="pill-btn" style="min-height:28px;padding:3px 9px;font-size:11px">${(state.showIceEditorInEmergency || !state.iceData.name) ? '▲ Gizle' : '✏️ Düzenle'}</button>
        </div>
        <div class="stat-box" style="font-size:12px;line-height:1.55;border-color:rgba(255,59,48,0.4)">
          <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap">
            <span><b>Ad Soyad:</b> ${state.iceData.name || '<span style="color:var(--orange)">Girilmedi</span>'}</span>
            <span class="badge red">${state.iceData.blood || 'Kan Grubu?'}</span>
          </div>
          <div><b>Alerji:</b> ${state.iceData.allergy || 'Yok'} • <b>İlaç/Kronik:</b> ${state.iceData.meds || 'Yok'}</div>
          <div><b>Yakın Tel:</b> <span class="mono" style="color:var(--green)">${state.iceData.contact || 'Belirtilmedi'}</span></div>
        </div>
        ${(state.showIceEditorInEmergency || !state.iceData.name) ? `
          <input id="em-ice-name" class="input" placeholder="Ad Soyad" value="${state.iceData.name}">
          <div class="grid-2">
            <input id="em-ice-blood" class="input" placeholder="Kan Grubu (A Rh+)" value="${state.iceData.blood}">
            <input id="em-ice-allergy" class="input" placeholder="Alerji" value="${state.iceData.allergy}">
          </div>
          <input id="em-ice-meds" class="input" placeholder="Kronik Hastalık / İlaç (Örn: İnsülin)" value="${state.iceData.meds}">
          <input id="em-ice-contact" class="input" placeholder="Yakın Tel (05xx...)" value="${state.iceData.contact}">
        ` : ''}
        <button id="btn-em-gen-ice" class="action-btn green-solid">🖼️ 1080×1920 Kilit Ekranı / Ekran Koruyucu İndir</button>
      </div>
    `;
  }

  // ==================== TAB 2: HARİTA & TELEMETRİ ====================
  function renderMapTab() {
    const dms = `${Tools.toDMS(state.gps.lat, true)} ${Tools.toDMS(state.gps.lon, false)}`;
    const utm = Tools.toUTM(state.gps.lat, state.gps.lon).text;
    const mgrs = Tools.toMGRS(state.gps.lat, state.gps.lon);
    const sun = Tools.calcSunInfo(state.gps.lat, state.gps.lon);
    const distKm = Tools.haversineKm(state.gps.lat, state.gps.lon, state.targetCoord.lat, state.targetCoord.lon);
    const bear = Math.round(Tools.bearingDeg(state.gps.lat, state.gps.lon, state.targetCoord.lat, state.targetCoord.lon));
    const walkMin = Math.max(1, Math.round((distKm / 4) * 60));
    const relAngle = (bear - state.headingDeg + 360) % 360;
    const elevDiff = (state.targetCoord.altM || 0) - state.gps.altM;
    const smsPayload = `SOS|${state.gps.lat.toFixed(5)},${state.gps.lon.toFixed(5)}|MGRS:${mgrs.replace(/\s+/g, '')}|ALT:${state.gps.altM}m|ACC:${state.gps.accM}m`;

    const allPois = getAllPois();
    const sortedPois = getFilteredPois()
      .map((p) => ({
        ...p,
        _distKm: Tools.haversineKm(state.gps.lat, state.gps.lon, p.lat, p.lon),
        _bear: Math.round(Tools.bearingDeg(state.gps.lat, state.gps.lon, p.lat, p.lon))
      }))
      .sort((a, b) => a._distKm - b._distKm);

    const visibleLimit = state.poiShowAll ? sortedPois.length : 25;
    const poiRows = sortedPois.slice(0, visibleLimit).map((p) => {
      const dk = p._distKm;
      const b = p._bear;
      const isSelected = state.targetCoord.name === p.name;
      const isCustom = p.source === 'custom';
      return `
        <button class="hero-card" data-select-poi="${p.id}" style="min-height:60px;padding:10px 12px;${isSelected ? 'border-color:var(--green)' : ''}">
          <div style="min-width:0;flex:1">
            <div class="hero-card-title" style="font-size:14px">${p.name}</div>
            <div class="hero-card-sub mono">${p.subType || p.type} • ${dk < 1 ? Math.round(dk * 1000) + ' m' : dk.toFixed(1) + ' km'} • ${b}° ${Tools.compassLabel(b)}</div>
          </div>
          <div style="display:flex;align-items:center;gap:6px;flex-shrink:0">
            ${isCustom ? `<span class="pill-btn" data-del-custom-poi="${p.id}" style="min-height:28px;padding:2px 8px;color:var(--red)">🗑️</span>` : ''}
            <span class="badge ${isSelected ? 'green' : ''}">${isSelected ? 'SEÇİLİ' : 'YÖNEL'}</span>
          </div>
        </button>
      `;
    }).join('') || '<div class="stat-box" style="font-size:12px;color:var(--text-secondary)">Bu kategoride kayıtlı nokta bulunamadı.</div>';

    const countBy = (f) => allPois.filter((p) => matchesPoiCategory(p, f)).length;
    const poiFilterChipsHtml = `
      <div class="chip-row">
        <button class="chip ${state.poiFilter === 'Toplanma' ? 'active' : ''}" data-poi-filter="Toplanma">🟢 Toplanma (${countBy('Toplanma')})</button>
        <button class="chip ${state.poiFilter === 'all' ? 'active' : ''}" data-poi-filter="all">Tümü (${allPois.length})</button>
        <button class="chip ${state.poiFilter === 'Hastane' ? 'active' : ''}" data-poi-filter="Hastane">🏥 Hastane (${countBy('Hastane')})</button>
        <button class="chip ${state.poiFilter === 'AFAD/Kızılay' ? 'active' : ''}" data-poi-filter="AFAD/Kızılay">🆘 AFAD/Kızılay (${countBy('AFAD/Kızılay')})</button>
        <button class="chip ${state.poiFilter === 'Kamu' ? 'active' : ''}" data-poi-filter="Kamu">🏛️ Belediye/Kamu (${countBy('Kamu')})</button>
        <button class="chip ${state.poiFilter === 'Emniyet' ? 'active' : ''}" data-poi-filter="Emniyet">👮 Emniyet (${countBy('Emniyet')})</button>
        <button class="chip ${state.poiFilter === 'İtfaiye' ? 'active' : ''}" data-poi-filter="İtfaiye">🚒 İtfaiye (${countBy('İtfaiye')})</button>
        <button class="chip ${state.poiFilter === 'Su' ? 'active' : ''}" data-poi-filter="Su">🔵 Su (${countBy('Su')})</button>
        <button class="chip ${state.poiFilter === 'Sağlık' ? 'active' : ''}" data-poi-filter="Sağlık">🩺 Sağlık/Ecz. (${countBy('Sağlık')})</button>
        <button class="chip ${state.poiFilter === 'Özel' ? 'active' : ''}" data-poi-filter="Özel">🟡 Özel (${countBy('Özel')})</button>
      </div>
    `;

    const activeMapPack = state.activeMapPackId && Data.packContents[state.activeMapPackId];
    const noRealPoisYet = state.packPois.length === 0 && state.downloadedPois.length === 0;

    return `
      <div class="section-label">${t('secMapTelemetry')}</div>

      <div class="card">
        <div class="card-title-row">
          <span class="card-title">🧭 Canlı Yön Oku &amp; Pusula</span>
          <span id="compass-sensor-badge" class="badge ${state.compassActive ? 'green' : 'orange'}">${state.compassActive ? '🟢 ' + state.compassSource : '🟡 ' + state.compassSource}</span>
        </div>
        <div id="compass-heading-text" class="mono" style="font-size:12px;text-align:center;color:var(--cyan)">
          ${state.headingDeg}° ${Tools.compassLabel(state.headingDeg)} • Hedef: ${bear}°
        </div>
        <div class="compass-ring">
          <div id="compass-bezel-ring" style="position:absolute;inset:6px;pointer-events:none;transition:transform 0.12s linear;transform:rotate(${-state.headingDeg}deg)">
            <span style="position:absolute;top:2px;left:50%;transform:translateX(-50%);font-size:11px;font-weight:900;color:var(--red)">K</span>
            <span style="position:absolute;bottom:2px;left:50%;transform:translateX(-50%);font-size:10px;font-weight:700;color:var(--text-secondary)">G</span>
            <span style="position:absolute;right:5px;top:50%;transform:translateY(-50%);font-size:10px;font-weight:700;color:var(--text-secondary)">D</span>
            <span style="position:absolute;left:5px;top:50%;transform:translateY(-50%);font-size:10px;font-weight:700;color:var(--text-secondary)">B</span>
          </div>
          <div id="compass-arrow-el" class="compass-arrow" style="transform: rotate(${relAngle}deg);"></div>
        </div>
        <div style="text-align:center">
          <div style="font-weight:800;font-size:15px">${state.targetCoord.name}</div>
          <div id="compass-target-meta" class="mono" style="font-size:13px;color:var(--green)">
            ${distKm < 1 ? Math.round(distKm * 1000) + ' metre' : distKm.toFixed(2) + ' km'} • ~${walkMin} dk yürüyüş • Δh: ${elevDiff >= 0 ? '+' : ''}${elevDiff}m
          </div>
        </div>
        <button id="btn-ios-compass" class="action-btn cyan">🧭 Canlı Pusulayı Başlat / İzin Ver</button>
        <div id="compass-status-note" style="font-size:11px;color:var(--text-secondary)">
          Sensör yoksa manuel yön testi: <span class="mono">${state.headingDeg}°</span>
          <input id="in-manual-heading" type="range" min="0" max="359" value="${state.headingDeg}" style="width:100%;accent-color:#00D1FF;margin-top:4px">
        </div>
      </div>

      <div class="card">
        <div class="card-title-row">
          <span class="card-title">🛰️ ${state.gps.source}</span>
          <span class="badge ${state.hasRealGps ? 'green' : 'orange'}">${state.hasRealGps ? `🟢 ±${state.gps.accM} m` : '🟡 Konum Bekleniyor'}</span>
        </div>
        ${state.gpsError ? `<div class="warn-banner" style="font-size:12px">⚠️ ${state.gpsError}</div>` : ''}
        <div id="live-gps-summary" class="mono" style="font-size:13px;color:var(--cyan)">
          ${state.gps.lat.toFixed(5)}, ${state.gps.lon.toFixed(5)} • Rakım: <b>${state.gps.altM}m</b><br>
          MGRS (AFAD): <b>${mgrs}</b>
        </div>
        <div class="grid-2">
          <div class="stat-box"><div class="stat-label">DMS</div><div class="stat-value mono" style="font-size:12px">${dms}</div></div>
          <div class="stat-box"><div class="stat-label">UTM</div><div class="stat-value mono" style="font-size:12px">${utm}</div></div>
          <div class="stat-box"><div class="stat-label">Gün Doğumu / Batımı</div><div class="stat-value mono" style="font-size:13px">🌅 ${sun.sunrise} • 🌇 ${sun.sunset}</div></div>
          <div class="stat-box"><div class="stat-label">Güneş Azimutu</div><div class="stat-value mono" style="font-size:13px">☀️ ${sun.sunAzimuth}° • Kutup: 0°</div></div>
        </div>
        <div class="grid-2">
          <button id="btn-sim-step" class="action-btn">👣 Adım: ${state.stepsWalked} (~${Math.round(state.stepsWalked * 0.72)}m)</button>
          <button id="btn-refresh-gps" class="action-btn cyan">🛰️ GPS Güncelle</button>
        </div>
      </div>

      <div class="card">
        <div class="card-title">📲 Çevrimdışı Konum Gönder &amp; Al (3 Kanal)</div>
        <div class="stat-box mono" style="font-size:11px;word-break:break-all">${smsPayload}</div>
        <div class="grid-2">
          <a class="action-btn green" style="text-decoration:none" href="sms:?body=${encodeURIComponent(smsPayload)}">✉️ SMS Gönder</a>
          <button id="btn-acoustic-tx" class="action-btn orange">📻 Telsize Ton Çal</button>
        </div>
        <div style="display:flex;gap:12px;align-items:center">
          <div>${Tools.renderCoordinateMatrixSvg(smsPayload)}</div>
          <div style="font-size:12px;color:var(--text-secondary)">
            <b style="color:#fff">NATO Fonetik Okuma:</b><br>
            <span class="mono" style="font-size:11px">${Tools.toNatoPhonetic(mgrs)}</span>
          </div>
        </div>
        <div style="display:flex;gap:8px">
          <input id="input-decode-sms" class="input" placeholder="Gelen SMS / Koordinat yapıştır (40.98, 29.03)">
          <button id="btn-decode-sms" class="action-btn cyan" style="flex:0 0 90px">Çöz</button>
        </div>
      </div>

      <div class="card">
        <div class="card-title-row">
          <span class="card-title">🗺️ Çevrimdışı Harita Görüntüleyici</span>
          <div style="display:flex;gap:6px;align-items:center">
            <span id="map-cached-badge" class="badge ${state.mapCachedCount > 0 ? 'green' : 'cyan'}">${state.mapCachedCount} karo</span>
            <button id="btn-top-refresh-gps" class="pill-btn status-ok" style="min-height:28px;padding:4px 8px;font-size:11px">🛰️ Konumuma Git</button>
          </div>
        </div>
        ${activeMapPack ? `<div style="font-size:12px;color:var(--green)">✅ ${activeMapPack.layerLabel}</div>` : ''}
        <div class="chip-row">
          <button class="chip ${state.mapStyle === 'street' ? 'active' : ''}" data-map-style="street">☀️ Sokak</button>
          <button class="chip ${state.mapStyle === 'dark' ? 'active' : ''}" data-map-style="dark">🌑 Koyu</button>
          <button class="chip ${state.mapStyle === 'topo' ? 'active' : ''}" data-map-style="topo">⛰️ Topoğrafya</button>
          <button class="chip ${state.mapStyle === 'satellite' ? 'active' : ''}" data-map-style="satellite">🛰️ Uydu</button>
        </div>
        <div style="position:relative">
          <canvas id="offline-map-canvas" style="width:100%;height:280px;display:block;border-radius:10px;border:1px solid #262932;touch-action:none"></canvas>
          <div style="position:absolute;top:10px;right:10px;display:flex;flex-direction:column;gap:6px">
            <button id="btn-map-zoom-in" class="pill-btn" style="width:36px;height:36px;justify-content:center;font-size:17px">+</button>
            <button id="btn-map-zoom-out" class="pill-btn" style="width:36px;height:36px;justify-content:center;font-size:17px">−</button>
            <button id="btn-map-recenter" class="pill-btn" style="width:36px;height:36px;justify-content:center;font-size:15px" title="Konumuma Odaklan">📍</button>
          </div>
        </div>
        ${poiFilterChipsHtml}
        <div style="font-size:11px;color:var(--text-secondary)">🟢 Toplanma • 🔴 Hastane • 🆘 AFAD/Kızılay • 🏛️ Belediye/Kamu • 🟠 Emniyet/İtfaiye • 🔵 Su • 🟡 Özel • Noktaya dokununca harita &amp; pusula döner.</div>
      </div>

      <div class="card">
        <div class="card-title-row">
          <span class="card-title">📍 Yakındaki Acil Noktalar (${sortedPois.length})</span>
          <span class="badge cyan">${state.poiFilter === 'all' ? 'Tümü' : state.poiFilter}</span>
        </div>
        ${noRealPoisYet ? `
          <button id="btn-quick-install-tr-all" class="action-btn green-solid" style="font-size:13px">⚡ Türkiye 81 İl Acil Noktalarını Yükle (AFAD, Kızılay, Belediye Dahil • ~1.9 MB)</button>
          <div style="font-size:11px;color:var(--orange)">⚠️ Şu an yalnızca 8 örnek başlangıç noktası görünüyor. Size en yakın toplanma, hastane, AFAD/Kızılay, belediye, emniyet ve su noktalarını görmek için yukarıdaki butona dokunun.</div>
        ` : ''}
        <div class="poi-scroll-list">
          ${poiRows}
        </div>
        ${sortedPois.length > visibleLimit ? `<button id="btn-poi-show-all" class="pill-btn" style="justify-content:center">Daha Fazla Göster (${sortedPois.length})</button>` : ''}
        <div style="border-top:1px solid var(--border-subtle);padding-top:10px;display:flex;flex-direction:column;gap:8px">
          <div style="display:flex;gap:8px;align-items:center">
            <button id="btn-download-area-tiles" class="action-btn green" style="flex:1">⬇️ Bu Bölge Haritasını Çevrimdışı İndir (~2.5 MB)</button>
            ${state.mapCachedCount > 0 ? '<button id="btn-clear-map-tiles" class="action-btn" style="flex:0 0 54px;color:var(--red)" title="Harita Karolarını Temizle">🗑️</button>' : ''}
          </div>
          <div class="grid-2">
            <button id="btn-download-area-pois" class="action-btn cyan" style="font-size:12px">📍 Çevremdeki Canlı Noktaları İndir (3 km)</button>
            <button id="btn-add-custom-poi" class="action-btn orange" style="font-size:12px">📌 Kendi Noktamı Ekle</button>
          </div>
          <button id="btn-go-map-packs" class="pill-btn status-ok" style="justify-content:center">🇹🇷 7 Bölge / 81 İl Paket Seçimine Git →</button>
          ${state.mapDownloadText ? `<div class="mono" style="font-size:12px;color:var(--cyan)">${state.mapDownloadText}</div>` : ''}
          ${state.poiDownloadText ? `<div class="mono" style="font-size:12px;color:var(--green)">${state.poiDownloadText}</div>` : ''}
        </div>
      </div>
    `;
  }

  // ==================== TAB 3: ARAÇLAR & TELSİZ ====================
  function renderToolsTab() {
    const horizonKm = Tools.calcRadioHorizonKm(state.gps.altM, 50);
    const ant = Tools.calcAntennaCm(145.5);

    const sortedRepeaters = [...Data.radioStations.repeaters]
      .map((r) => ({ ...r, distKm: Tools.haversineKm(state.gps.lat, state.gps.lon, r.lat, r.lon), bear: Math.round(Tools.bearingDeg(state.gps.lat, state.gps.lon, r.lat, r.lon)) }))
      .sort((a, b) => a.distKm - b.distKm);

    const repHtml = sortedRepeaters.map((r) => `
      <div class="stat-box">
        <div class="card-title-row">
          <b>${r.call} • ${r.city}</b>
          <span class="badge cyan mono">${r.distKm.toFixed(1)} km • ${r.bear}°</span>
        </div>
        <div class="mono" style="font-size:12px;color:var(--green);margin-top:4px">
          RX: ${r.rxMhz.toFixed(3)} MHz | Shift: ${r.offset} | Ton: ${r.tone} Hz | Rakım: ${r.altM}m
        </div>
      </div>
    `).join('');

    const bcastHtml = Data.radioStations.broadcasts.map((b) => `
      <div class="stat-box">
        <div class="card-title-row"><b>${b.name}</b><span class="badge orange mono">${b.freq}</span></div>
        <div style="font-size:12px;color:var(--text-secondary)">${b.band} • ${b.role}</div>
      </div>
    `).join('');

    const blackboxHtml = state.blackbox.slice(0, 5).map((entry) => `
      <div class="stat-box" style="font-size:12px">
        <div class="mono" style="color:var(--cyan)">${entry.time} • ${entry.mgrs}</div>
        <div>${entry.note}</div>
      </div>
    `).join('') || '<div style="font-size:12px;color:var(--text-secondary)">Henüz saha kaydı yok.</div>';

    return `
      <div class="section-label">${t('secCalc')}</div>
      <div class="card">
        <div class="card-title">💧 Su Klorlama (%5 Kokusuz Çamaşır Suyu) & ORS</div>
        <div class="grid-3">
          <input id="in-water-l" class="input" type="number" value="5" placeholder="Litre">
          <input id="in-bleach-pct" class="input" type="number" value="5" placeholder="%">
          <select id="in-water-cloudy" class="select"><option value="0">Berrak</option><option value="1">Bulanık</option></select>
        </div>
        <div id="chlorine-result" class="stat-box mono" style="color:var(--cyan)"></div>
        <button id="btn-chlorine-timer" class="action-btn cyan">${state.chlorineTimerSec > 0 ? `⏳ Bekleme: ${Math.floor(state.chlorineTimerSec / 60)}:${String(state.chlorineTimerSec % 60).padStart(2, '0')}` : '⏱️ 30 Dakika Dezenfeksiyon Sayacını Başlat'}</button>
        <div class="stat-box" style="font-size:12px">
          <b>ORS (İshal/Sıvı Kaybı Formülü):</b> 1 Litre temiz su + <b>6 çay kaşığı şeker</b> + <b>1/2 çay kaşığı tuz</b>.
        </div>
      </div>

      <div class="card">
        <div class="card-title">🥫 Su Tayınlama (Rationing) Hesaplayıcı</div>
        <div class="grid-3">
          <input id="in-rat-liters" class="input" type="number" value="40" placeholder="Toplam L">
          <input id="in-rat-people" class="input" type="number" value="3" placeholder="Kişi">
          <input id="in-rat-temp" class="input" type="number" value="22" placeholder="°C">
        </div>
        <div id="ration-result" class="stat-box mono" style="color:var(--green)"></div>
      </div>

      <div class="card" style="border-color:rgba(255,59,48,0.45)">
        <div class="card-title-row">
          <span class="card-title">☢️ Nükleer Serpinti 7/10 Hesaplayıcı</span>
          <button id="btn-open-nuclear-guide" class="pill-btn" style="color:var(--red)">5 Aşama ›</button>
        </div>
        <div style="font-size:12px;color:var(--text-secondary)">Patlamadan geçen saati seçin veya girin (7/10 azalma kuralı):</div>
        <div class="chip-row">
          <button class="chip ${state.falloutHours === 1 ? 'active' : ''}" data-fallout-h="1">1 Saat</button>
          <button class="chip ${state.falloutHours === 7 ? 'active' : ''}" data-fallout-h="7">7 Saat</button>
          <button class="chip ${state.falloutHours === 49 ? 'active' : ''}" data-fallout-h="49">49 Saat (2 Gün)</button>
          <button class="chip ${state.falloutHours === 336 ? 'active' : ''}" data-fallout-h="336">336 Saat (14 Gün)</button>
        </div>
        <input id="in-fallout-hours" class="input" type="number" step="1" min="1" max="720" value="${state.falloutHours}" placeholder="Geçen saat">
        <div id="fallout-result" class="stat-box"></div>
        <div style="border-top:1px solid var(--border-subtle);padding-top:10px;margin-top:4px">
          <div style="font-size:13px;font-weight:800;margin-bottom:6px">💊 Potasyum İyodür (KI) Pratik Ölçü Rehberi (Tablet / Çay Kaşığı)</div>
          <div class="grid-2">
            <select id="in-ki-age" class="select">
              <option value="adult" ${state.kiAge === 'adult' ? 'selected' : ''}>Yetişkin / 12+ yaş</option>
              <option value="child" ${state.kiAge === 'child' ? 'selected' : ''}>Çocuk (3–12 yaş)</option>
              <option value="toddler" ${state.kiAge === 'toddler' ? 'selected' : ''}>Bebek (1 ay–3 yaş)</option>
              <option value="newborn" ${state.kiAge === 'newborn' ? 'selected' : ''}>Yenidoğan (&lt;1 ay)</option>
            </select>
            <select id="in-ki-form" class="select">
              <option value="tab65" ${state.kiForm === 'tab65' ? 'selected' : ''}>65 mg Hazır Tablet (AFAD)</option>
              <option value="tab130" ${state.kiForm === 'tab130' ? 'selected' : ''}>130 mg Hazır Tablet</option>
              <option value="spoon" ${state.kiForm === 'spoon' ? 'selected' : ''}>Çay Kaşığı (Ez &amp; Suda Erit)</option>
              <option value="liquid65" ${state.kiForm === 'liquid65' ? 'selected' : ''}>65 mg/mL Hazır Sıvı</option>
            </select>
          </div>
          <div id="ki-dose-result" class="stat-box" style="margin-top:8px"></div>
        </div>
      </div>

      <div class="card">
        <div class="card-title">🎧 Enkaz Dinleme, Sarsıntı & Nefes</div>
        <div class="grid-2">
          <button id="btn-rubble-audio" class="action-btn ${state.rubbleAudioOn ? 'cyan active' : ''}">🎧 Ses Filtresi (300-3kHz)</button>
          <button id="btn-quake-alarm" class="action-btn ${state.quakeAlarmOn ? 'red active' : ''}">📳 Artçı Sarsıntı Alarmı</button>
        </div>
        <button id="btn-open-breath" class="action-btn">🫁 4-4-4-4 Panik & Oksijen Nefes Regülatörü</button>
      </div>

      <div class="card">
        <div class="card-title">📓 Saha Kara Kutusu (Zaman + GPS Seyir Defteri)</div>
        <div style="display:flex;gap:8px">
          <input id="in-blackbox-note" class="input" placeholder="Örn: Turnike 14:20 uygulandı / Blok B ses duyuldu">
          <button id="btn-add-blackbox" class="action-btn green" style="flex:0 0 88px">Kaydet</button>
        </div>
        ${blackboxHtml}
      </div>

      <div class="section-label">${t('secRadio')}</div>
      <div class="card">
        <div class="card-title-row">
          <span class="card-title">📡 Radyo Ufku & Saha Anten</span>
          <button id="btn-export-chirp" class="pill-btn status-ok">⬇️ CHIRP .CSV</button>
        </div>
        <div class="grid-2">
          <div class="stat-box">
            <div class="stat-label">VHF/UHF Görüş Hattı</div>
            <div id="horizon-out" class="stat-value mono" style="color:var(--cyan)">~${horizonKm} km</div>
            <div style="font-size:11px;color:var(--text-secondary)">Sen: ${state.gps.altM}m ↔ Karşı: <input id="in-target-alt" type="number" value="50" style="width:52px;background:#16181D;color:#fff;border:1px solid #262932;border-radius:4px;padding:2px 4px">m</div>
          </div>
          <div class="stat-box">
            <div class="stat-label">1/4 Dalga Anten Boyu</div>
            <div id="ant-out" class="stat-value mono" style="color:var(--orange)">${ant.quarterCm} cm</div>
            <div style="font-size:11px;color:var(--text-secondary)">Frekans: <input id="in-ant-freq" type="number" step="0.1" value="145.5" style="width:62px;background:#16181D;color:#fff;border:1px solid #262932;border-radius:4px;padding:2px 4px"> MHz</div>
          </div>
        </div>
        <div class="section-label">GPS'E GÖRE EN YAKIN TRAC RÖLELERİ</div>
        ${repHtml}
        <div class="section-label">BÖLGESEL ACİL FM / AM / SW YAYINLARI</div>
        ${bcastHtml}
      </div>
    `;
  }

  // ==================== TAB 4: ARŞİV, WİKİPEDA, PAKETLER & HARİCİ USB ====================
  function renderStorageTargetCard() {
    const target = Usb.getStorageTarget();
    const isUsb = target.mode !== 'phone';
    const isDirect = Usb.supportsDirectDirectoryWrite();
    const syncTime = target.lastSyncedAt ? new Date(target.lastSyncedAt).toLocaleTimeString('tr-TR') : 'Henüz yapılmadı';
    return `
      <div class="card" style="border-color:${isUsb ? 'rgba(48,209,88,0.55)' : 'rgba(0,209,255,0.4)'}">
        <div class="card-title-row">
          <span class="card-title">💾 Aktif Kayıt Hedefi (USB / Klasör Seçimi)</span>
          <span class="badge ${isUsb ? 'green' : 'cyan'}">${isUsb ? '🔌 USB / KLASÖR AKTİF' : '📱 TELEFON HAFIZASI'}</span>
        </div>
        <div class="stat-box" style="font-size:12px;line-height:1.5">
          <div><b>Kayıt Yeri:</b> <span class="mono" style="color:${isUsb ? 'var(--green)' : 'var(--cyan)'}">${target.folderName}</span></div>
          <div style="color:var(--text-secondary)">Mod: ${isDirect ? 'Doğrudan USB/Klasör Yazma Destekli' : 'Mobil USB / Dosyalarım Aktarım Modu'} • Son Kayıt: ${syncTime}</div>
        </div>
        <div class="grid-2">
          <button class="action-btn cyan js-pick-save-dir" style="font-size:13px">📂 USB / Kayıt Klasörü Seç</button>
          <button class="action-btn ${!isUsb ? 'green' : ''} js-pick-phone-dir" style="font-size:13px">📱 Telefon Hafızası</button>
        </div>
        ${isUsb ? `
          <button class="action-btn green-solid js-sync-all-usb">💾 TÜM KURULU PAKETLERİ &amp; VERİLERİ USB'YE KAYDET</button>
          ${target.mode === 'usb_mobile' ? `
            <div style="font-size:11px;color:var(--text-secondary);line-height:1.45">
              <b>Android Chrome İpucu:</b> Büyük dosyaların doğrudan USB diske inmesi için Chrome <b>⋮ → İndirilenler → ⚙️ → İndirme konumu</b> üzerinden Harici USB'yi seçebilirsiniz; yukarıdaki butonla da tüm arşivi tek dokunuşla USB/Dosyalarım'a kaydedebilirsiniz.
            </div>
          ` : ''}
        ` : ''}
      </div>
    `;
  }

  function renderVaultTab() {
    const usb = Usb.getMountedStatus();
    const packs = (state.catalog && state.catalog.packs) || [];
    const installedCount = Object.keys(state.installedPacks).length;
    const readiness = Math.min(100, 35 + (installedCount * 15) + (state.iceData.name ? 15 : 0) + (usb.connected ? 20 : 0));

    const subTabsHtml = `
      <div class="seg-tabs">
        <button class="seg-tab ${state.vaultSubTab === 'wiki' ? 'active' : ''}" data-vault-sub="wiki">📖 WİKİ OKU</button>
        <button class="seg-tab ${state.vaultSubTab === 'packs' ? 'active' : ''}" data-vault-sub="packs">📦 PAKET İNDİR</button>
        <button class="seg-tab ${state.vaultSubTab === 'usb' ? 'active' : ''}" data-vault-sub="usb">🔌 USB & KİMLİK</button>
      </div>
    `;

    if (state.vaultSubTab === 'wiki') {
      const zimFiles = usb.files.filter((f) => f.name.toLowerCase().endsWith('.zim'));
      const q = state.wikiQuery.trim();
      const qNorm = Meds ? Meds.normalizeTr(q) : q.toLowerCase();
      const installedIds = Object.keys(state.installedPacks);
      const matchesQuery = (a) => !qNorm || (Meds ? Meds.normalizeTr : (s) => s.toLowerCase())(
        a.title + ' ' + a.summary + ' ' + a.category + ' ' + a.sections.map((s) => s.heading + ' ' + s.text).join(' ')
      ).includes(qNorm);
      const matchesCat = (a) => {
        if (state.wikiCatFilter === 'all') return true;
        if (state.wikiCatFilter === 'medical') return !a.categoryKey || a.categoryKey === 'medical';
        return a.categoryKey === state.wikiCatFilter;
      };

      const afadItems = Data.afadBagChecklist || [];
      const afadDoneCount = afadItems.filter((_, i) => state.afadChecklistDone[i]).length;
      const afadMatchesQuery = !qNorm || (Meds ? Meds.normalizeTr : (s) => s.toLowerCase())(
        'AFAD Aile Afet Planı 72 Saat Çanta Listesi Kızılay İlk Yardım Toplanma'
      ).includes(qNorm);

      const downloadedLib = (state.libraryArticles || []).filter((a) => matchesQuery(a) && matchesCat(a));
      const downloadedWikiArticles = (Data.wikiArticles || []).filter(
        (a) => !a.isCore && installedIds.includes(a.packId) && matchesQuery(a) && matchesCat(a)
      );
      const installedManualPacks = packs.filter((p) => {
        if (p.id === 'pdf-afad-aile') return false;
        if (!installedIds.includes(p.id) || p.layer !== 'content') return false;
        const pc = Data.packContents && Data.packContents[p.id];
        if (!pc || pc.kind === 'wiki' || pc.kind === 'library_pack') return false;
        if (state.wikiCatFilter !== 'all' && state.wikiCatFilter !== 'medical') return false;
        return !qNorm || (Meds ? Meds.normalizeTr(p.title) : p.title.toLowerCase()).includes(qNorm);
      });

      const downloadedEntries = [];
      let orderIdx = 0;
      downloadedLib.forEach((a) => {
        const ts = (state.installedPacks[a.packId] && state.installedPacks[a.packId].installedAt) || 0;
        downloadedEntries.push({ kind: 'article', item: a, installedAt: ts, orderIdx: orderIdx++ });
      });
      downloadedWikiArticles.forEach((a) => {
        const ts = (state.installedPacks[a.packId] && state.installedPacks[a.packId].installedAt) || 0;
        downloadedEntries.push({ kind: 'article', item: a, installedAt: ts, orderIdx: orderIdx++ });
      });
      installedManualPacks.forEach((p) => {
        const ts = (state.installedPacks[p.id] && state.installedPacks[p.id].installedAt) || 0;
        downloadedEntries.push({ kind: 'pack', item: p, installedAt: ts, orderIdx: orderIdx++ });
      });
      downloadedEntries.sort((a, b) => (a.installedAt - b.installedAt) || (a.orderIdx - b.orderIdx));

      const displayDownloadedCount = (afadMatchesQuery ? 1 : 0) + downloadedEntries.length;
      const coreWikiArticles = (Data.wikiArticles || []).filter(
        (a) => a.isCore && matchesQuery(a) && matchesCat(a)
      );
      const medHits = Meds ? Meds.searchMeds(q, 'all') : [];

      const afadPinnedCard = afadMatchesQuery ? `
        <button class="hero-card green-accent" data-open-pack="pdf-afad-aile" style="min-height:68px;border-color:rgba(48,209,88,0.75)">
          <div>
            <div style="display:flex;gap:6px;align-items:center;margin-bottom:4px;flex-wrap:wrap">
              <span class="badge green">📌 SABİT #1</span>
              <span class="badge cyan mono">${afadDoneCount}/${afadItems.length} HAZIR</span>
            </div>
            <div class="hero-card-title" style="font-size:15px">🎒 AFAD Aile Afet Planı &amp; 72 Saat Çanta Listesi</div>
            <div class="hero-card-sub">Her zaman en üstte • Aile toplanma, 72 saatlik çanta kontrol listesi &amp; Kızılay ilk yardım</div>
          </div>
          <span style="font-size:20px;color:var(--text-secondary)">›</span>
        </button>
      ` : '';

      const renderArticleBtn = (a, isDownloaded) => `
        <button class="hero-card ${isDownloaded ? 'green-accent' : 'cyan-accent'}" data-open-wiki="${a.id}" style="min-height:68px">
          <div>
            <div style="display:flex;gap:6px;align-items:center;margin-bottom:4px;flex-wrap:wrap">
              ${isDownloaded ? '<span class="badge green">✅ İNDİRİLDİ</span>' : ''}
              <span class="badge cyan">${a.category}</span>
              <span class="badge">${(a.lang || 'tr').toUpperCase()}</span>
            </div>
            <div class="hero-card-title" style="font-size:15px">${a.title}</div>
            <div class="hero-card-sub">${a.summary}</div>
          </div>
          <span style="font-size:20px;color:var(--text-secondary)">›</span>
        </button>
      `;

      const renderInstalledPackRow = (p) => `
        <button class="hero-card green-accent" data-open-pack="${p.id}" style="min-height:64px">
          <div>
            <div style="display:flex;gap:6px;align-items:center;margin-bottom:4px">
              <span class="badge green">✅ İNDİRİLEN PAKET</span>
              <span class="badge cyan">v${p.version}</span>
            </div>
            <div class="hero-card-title" style="font-size:15px">${p.title}</div>
          </div>
          <span style="font-size:20px;color:var(--text-secondary)">›</span>
        </button>
      `;

      return `
        ${subTabsHtml}
        <div class="card" style="border-color:rgba(0,209,255,0.45)">
          <div class="card-title-row">
            <span class="card-title">📖 Çevrimdışı Kütüphane, İlaç &amp; Kiwix</span>
            <span class="badge green">OFFLINE HAZIR</span>
          </div>
          <div style="font-size:12px;color:var(--text-secondary);line-height:1.45">
            1) <b>İlaç Rehberi &amp; İndirilen Paketler:</b> Kiwix gerekmeden doğrudan bu ekranda aranır ve okunur.<br>
            2) <b>Tam Vikipedi (2.8–110 GB .zim):</b> Tarayıcı sığdıramadığı için ücretsiz <b>Kiwix</b> uygulamasıyla kendi klasörüne iner ve çevrimdışı okunur.
          </div>
          <div class="grid-2">
            <button id="btn-wiki-open-meds" class="action-btn cyan" style="font-size:13px">💊 İlaç Ara (${Meds ? Meds.meds.length : 46})</button>
            <button id="btn-open-kiwix-guide" class="action-btn orange" style="font-size:13px">📚 Kiwix Kur (WikiMed / Wiki)</button>
          </div>
          <div class="grid-2">
            <button id="btn-go-wiki-packs" class="pill-btn status-ok" style="justify-content:center">⬇️ İçerik Paketleri İndir</button>
            <label class="pill-btn" style="justify-content:center;cursor:pointer">
              📂 USB .zim Doğrula
              <input id="in-wiki-zim" type="file" accept=".zim" class="hidden">
            </label>
          </div>
          ${zimFiles.length > 0 ? `
            <div class="stat-box" style="border-color:var(--green)">
              <div style="font-size:12px;color:var(--green);font-weight:800">✅ Bağlı ZIM Arşivi (${zimFiles.length})</div>
              ${zimFiles.map((zf) => `
                <div style="display:flex;justify-content:space-between;align-items:center;margin-top:4px;font-size:12px">
                  <span class="mono">${zf.name} (${(zf.size / (1024 * 1024)).toFixed(1)} MB)</span>
                  <button class="pill-btn status-ok" data-verify-zim="${zf.name}">Doğrula</button>
                </div>
              `).join('')}
            </div>
          ` : ''}
        </div>

        <input id="in-wiki-search" class="input" placeholder="🔍 Hastalık, ilaç, barınak, düğüm ara (zatürre, apse, parol, inme, kar...)" value="${state.wikiQuery}">

        <div class="chip-row">
          <button class="chip ${state.wikiCatFilter === 'all' ? 'active' : ''}" data-wiki-cat="all">Tümü</button>
          <button class="chip ${state.wikiCatFilter === 'meds' ? 'active' : ''}" data-wiki-cat="meds">💊 İlaçlar (${Meds ? Meds.meds.length : 0})</button>
          <button class="chip ${state.wikiCatFilter === 'survival' ? 'active' : ''}" data-wiki-cat="survival">🏕️ Hayatta Kalma</button>
          <button class="chip ${state.wikiCatFilter === 'tech' ? 'active' : ''}" data-wiki-cat="tech">🔧 Teknik</button>
          <button class="chip ${state.wikiCatFilter === 'psych' ? 'active' : ''}" data-wiki-cat="psych">🧠 Psikoloji</button>
          <button class="chip ${state.wikiCatFilter === 'knots' ? 'active' : ''}" data-wiki-cat="knots">🪢 Düğümler</button>
          <button class="chip ${state.wikiCatFilter === 'family' ? 'active' : ''}" data-wiki-cat="family">👶 Aile/Doğum</button>
          <button class="chip ${state.wikiCatFilter === 'medical' ? 'active' : ''}" data-wiki-cat="medical">🩺 Tıp &amp; Tedavi</button>
        </div>

        ${state.wikiCatFilter === 'meds' ? `
          <div class="section-label">💊 ÇEVRİMDIŞI İLAÇ &amp; ETKEN MADDE REHBERİ (${medHits.length})</div>
          ${medHits.map((m) => `
            <div class="card" style="padding:12px;border-color:rgba(0,209,255,0.4)">
              <div class="card-title-row">
                <b style="font-size:15px;color:#fff">${m.generic}</b>
                <span class="badge cyan">${m.category}</span>
              </div>
              <div class="mono" style="font-size:11px;color:var(--cyan)">Markalar: ${m.brands}</div>
              <div style="font-size:13px;color:#E2E4EC"><b>Ne için?</b> ${m.uses}</div>
              <div style="font-size:12px;color:var(--text-secondary)"><b>Kullanım:</b> ${m.usage}</div>
              <div class="alert-banner" style="font-size:11px;padding:7px 10px">⚠️ ${m.warnings}</div>
            </div>
          `).join('') || '<div class="stat-box">Aramayla eşleşen ilaç bulunamadı.</div>'}
        ` : `
          <div class="section-label">📦 İNDİRİLEN İÇERİKLER (${displayDownloadedCount})</div>
          ${afadPinnedCard}
          ${downloadedEntries.map((e) => (e.kind === 'article' ? renderArticleBtn(e.item, true) : renderInstalledPackRow(e.item))).join('')}
          ${downloadedEntries.length === 0 ? `<div class="stat-box" style="font-size:12px;color:var(--text-secondary)">
              ${q ? 'İndirilen ek paketlerde aramayla eşleşen içerik yok.' : 'Henüz ek kütüphane paketi indirmediniz. İndirdiğiniz her paket sırasıyla AFAD planının altına eklenecektir.'}
              ${!q ? '<div style="margin-top:8px;display:flex;gap:8px;flex-wrap:wrap"><button id="btn-quick-dl-lib-all" class="pill-btn status-ok">⬇️ Tüm Tıp, Hayatta Kalma &amp; Teknik Paketleri İndir (~86 KB)</button><button id="btn-quick-dl-wiki-tr" class="pill-btn">⬇️ İleri Acil Tıp (10 Bölüm)</button></div>' : ''}
            </div>` : ''}

          <div class="section-label">🛡️ ÇEKİRDEK ACİL ANSİKLOPEDİ (${coreWikiArticles.length})</div>
          ${coreWikiArticles.map((a) => renderArticleBtn(a, false)).join('') || '<div class="stat-box">Çekirdek maddelerde eşleşme bulunamadı.</div>'}
        `}
      `;
    }

    if (state.vaultSubTab === 'packs') {
      const KIWIX_THRESHOLD_BYTES = 500 * 1024 * 1024; // 500 MB
      const filteredPacks = packs.filter((p) => {
        const layerOk = p.layer === state.packFilterLayer;
        const langOk = state.packLangFilter === 'all' || !p.lang || p.lang === state.packLangFilter || p.lang === 'multi';
        return layerOk && langOk;
      });
      if (state.packFilterLayer === 'content') {
        const baseOrder = new Map(filteredPacks.map((p, idx) => [p.id, idx]));
        const rankOf = (p) => {
          if (p.id === 'pdf-afad-aile') return 0;
          return state.installedPacks[p.id] ? 1 : 2;
        };
        filteredPacks.sort((a, b) => {
          const ra = rankOf(a);
          const rb = rankOf(b);
          if (ra !== rb) return ra - rb;
          if (ra === 1) {
            const ta = (state.installedPacks[a.id] && state.installedPacks[a.id].installedAt) || 0;
            const tb = (state.installedPacks[b.id] && state.installedPacks[b.id].installedAt) || 0;
            if (ta !== tb) return ta - tb;
          }
          return (baseOrder.get(a.id) || 0) - (baseOrder.get(b.id) || 0);
        });
      }

      const formatSize = (bytes) => {
        if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
        const mb = bytes / (1024 * 1024);
        return mb >= 1024 ? `${(mb / 1024).toFixed(1)} GB` : `${mb.toFixed(1)} MB`;
      };

      const isKiwixArchive = (p) => p.sizeBytes >= KIWIX_THRESHOLD_BYTES || p.storageMode === 'dual';
      const directPacks = filteredPacks.filter((p) => !isKiwixArchive(p));
      const kiwixPacks = filteredPacks.filter((p) => isKiwixArchive(p));

      const renderDirectPackCard = (p) => {
        const isInst = Boolean(state.installedPacks[p.id]);
        const sizeTxt = formatSize(p.sizeBytes);
        return `
          <div class="stat-box" ${isInst ? `data-open-pack="${p.id}" style="cursor:pointer;border-color:rgba(48,209,88,0.55)"` : ''}>
            <div class="card-title-row">
              <b style="font-size:14px;color:${isInst ? '#FFFFFF' : '#E2E4EC'}">${isInst ? '✅ ' : ''}${p.title}</b>
              <span class="badge ${isInst ? 'green' : 'cyan'}">${sizeTxt}</span>
            </div>
            <div style="display:flex;justify-content:space-between;align-items:center;margin-top:8px;gap:8px">
              <span class="mono" style="font-size:11px;color:var(--text-secondary)">${p.lang ? p.lang.toUpperCase() : 'GLOBAL'} • Doğrudan Açılır</span>
              <div style="display:flex;gap:6px;align-items:center">
                ${isInst
                  ? `<button class="pill-btn status-ok" data-open-pack="${p.id}">📂 Aç</button><button class="pill-btn" data-remove-pack="${p.id}" style="color:var(--red)">🗑️ Sil</button>`
                  : `<button class="pill-btn status-ok" data-install-pack="${p.id}">⬇️ İndir</button>`}
              </div>
            </div>
          </div>
        `;
      };

      const renderKiwixPackCard = (p) => {
        const sizeTxt = formatSize(p.sizeBytes);
        return `
          <div class="stat-box" style="border-color:rgba(255,149,0,0.45)">
            <div class="card-title-row">
              <b style="font-size:14px;color:#E2E4EC">${p.title}</b>
              <span class="badge orange">${sizeTxt}</span>
            </div>
            <div style="font-size:11px;color:var(--orange);font-weight:700;margin-top:4px">
              📚 500 MB+ Dev Arşiv • ${p.recommendedDisk || 'Kiwix Uygulaması ile İndirilir'}
            </div>
            <div style="display:flex;justify-content:space-between;align-items:center;margin-top:8px;gap:8px">
              <span class="mono" style="font-size:11px;color:var(--text-secondary)">${(p.lang || 'GLOBAL').toUpperCase()} • .zim Arşivi</span>
              <button class="pill-btn" data-dual-pack="${p.id}" style="border-color:rgba(255,149,0,0.7);color:var(--orange);background:rgba(255,149,0,0.12)">📲 Kiwix Üzerinden İndir</button>
            </div>
          </div>
        `;
      };

      const directRows = directPacks.map(renderDirectPackCard).join('') || '<div style="font-size:12px;color:var(--text-secondary)">Bu dilde doğrudan paket bulunamadı.</div>';
      const kiwixRows = kiwixPacks.map(renderKiwixPackCard).join('');

      return `
        ${subTabsHtml}
        ${state.packNotice ? `
          <div class="warn-banner" style="border-color:var(--green);background:rgba(48,209,88,0.14);color:#D6FFE0">
            <div>${state.packNotice}</div>
            ${state.lastMobileUsbFile ? '<div style="margin-top:8px"><button class="pill-btn status-ok js-save-last-usb">💾 Paketi USB / Dosyalara Kaydet</button></div>' : ''}
          </div>
        ` : ''}
        ${renderStorageTargetCard()}
        <div class="card">
          <div class="card-title-row">
            <span class="card-title">📱 Uygulama Kurulumu & Kaldırma</span>
            <span class="badge ${state.isStandalone ? 'green' : 'cyan'}">${state.isStandalone ? 'TELEFONA YÜKLÜ' : 'TARAYICI MODU'}</span>
          </div>
          <div class="grid-2">
            <button class="action-btn green js-install-app">${state.isStandalone ? '✅ Telefona Yüklü' : '📲 Telefona Yükle'}</button>
            <button class="action-btn red js-uninstall-wipe">🗑️ Kaldır & Verileri Sil</button>
          </div>
        </div>
        <div class="card">
          <div class="card-title-row">
            <span class="card-title">🛡️ Afet Öncesi Hazırlık Skoru</span>
            <span class="badge green mono">%${readiness}</span>
          </div>
          <div class="progress-track"><div class="progress-fill" style="width:${readiness}%"></div></div>
          <div style="display:flex;justify-content:space-between;font-size:12px;color:var(--text-secondary)">
            <span>Depolama: <b id="storage-readout" class="mono">...</b></span>
            <span>Çekirdek: 4 MB ✅</span>
          </div>
        </div>

        <div class="section-label">${t('secPacks')}</div>
        <div class="seg-tabs">
          <button class="seg-tab ${state.packFilterLayer === 'content' ? 'active' : ''}" data-pack-layer="content">📚 İçerik & Radyo & Wiki</button>
          <button class="seg-tab ${state.packFilterLayer === 'map' ? 'active' : ''}" data-pack-layer="map">🗺️ Harita & POI</button>
        </div>
        <div class="chip-row">
          <button class="chip ${state.packLangFilter === 'all' ? 'active' : ''}" data-pack-lang="all">Tümü</button>
          ${LANGUAGES.map((l) => `<button class="chip ${state.packLangFilter === l.code ? 'active' : ''}" data-pack-lang="${l.code}">${l.flag} ${l.code.toUpperCase()}</button>`).join('')}
        </div>

        <div class="section-label">${state.packFilterLayer === 'content' ? `📱 DOĞRUDAN TELEFONA İNENLER (< 500 MB • KİWİX GEREKMEZ) (${directPacks.length})` : `🗺️ ÇEVRİMDIŞI HARİTA & KONUM PAKETLERİ (${directPacks.length})`}</div>
        ${state.packFilterLayer === 'content' ? `
          <button id="btn-packs-dl-all-libs" class="action-btn green-solid" style="font-size:13px">⬇️ Tüm Tıbbi &amp; Hayatta Kalma Paketlerini Tek Tuşla İndir (~86 KB)</button>
        ` : ''}
        <div class="card">${directRows}</div>

        ${kiwixPacks.length > 0 ? `
          <div class="section-label">📚 BÜYÜK ARŞİVLER (500 MB ÜSTÜ • KİWİX İLE İNDİR) (${kiwixPacks.length})</div>
          <div class="card" style="border-color:rgba(255,149,0,0.45)">
            <div style="font-size:12px;color:var(--text-secondary);line-height:1.5">
              500 MB altındaki tüm tıbbi ansiklopediler ve rehberler doğrudan bu uygulamanın içinde çalışır. Yalnızca 500 MB üzeri tam Vikipedi arşivleri ücretsiz <b>Kiwix</b> uygulamasıyla indirilir:
            </div>
            <div class="grid-2">
              <a href="https://kiwix.org/en/how-to-use-kiwix/" target="_blank" rel="noopener" class="pill-btn status-ok" style="justify-content:center;text-decoration:none;font-size:11px">📖 Kiwix Kullanım Rehberi</a>
              <a href="https://wiki.kiwix.org/wiki/User_guide" target="_blank" rel="noopener" class="pill-btn" style="justify-content:center;text-decoration:none;font-size:11px">📘 Kiwix Yardım Wiki</a>
            </div>
            ${kiwixRows}
          </div>
        ` : ''}
      `;
    }

    const usbListHtml = usb.files.length > 0
      ? usb.files.slice(0, 8).map((f, idx) => `
          <div class="stat-box" style="display:flex;justify-content:space-between;align-items:center;gap:8px">
            <div style="min-width:0">
              <div style="font-size:13px;font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${f.name}</div>
              <div class="mono" style="font-size:11px;color:var(--cyan)">${f.kind} • ${(f.size / (1024 * 1024)).toFixed(2)} MB</div>
            </div>
            <button class="pill-btn" data-read-usb="${idx}">Oku</button>
          </div>
        `).join('')
      : '<div style="font-size:12px;color:var(--text-secondary)">Henüz harici USB-C / OTG disk bağlanmadı. Telefon hafızanız dolduğunda ağır .zim Vikipedi ve .pmtiles haritaları 0 MB kopyalamayla buradan okuyabilirsiniz.</div>';

    return `
      ${subTabsHtml}
      ${state.usbNotice ? `<div class="warn-banner" style="border-color:var(--green);background:rgba(48,209,88,0.14);color:#D6FFE0">${state.usbNotice}</div>` : ''}
      ${renderStorageTargetCard()}
      <div class="card" style="border-color:rgba(48,209,88,0.4)">
        <div class="card-title-row">
          <span class="card-title">📱 Uygulama Kurulumu & Verileri Sil</span>
          <span class="badge ${state.isOnline ? 'green' : 'red'}">${state.isOnline ? '🟢 ONLINE' : '🔴 OFFLINE'}</span>
        </div>
        <div style="font-size:12px;color:var(--text-secondary)">
          Uygulamayı ana ekrana kurabilir veya kaldırmak istediğinizde tüm indirilen haritaları, wiki paketlerini, önbelleği ve kişisel kayıtları tek tuşla sıfırlayabilirsiniz.
        </div>
        <div class="grid-2">
          <button class="action-btn green js-install-app">${state.isStandalone ? '✅ Telefona Yüklü' : '📲 Telefona Yükle'}</button>
          <button class="action-btn red js-uninstall-wipe">🗑️ Kaldır & Verileri Sil</button>
        </div>
      </div>

      <div class="card" style="border-color:rgba(0,209,255,0.5)">
        <div class="card-title-row">
          <span class="card-title">🔌 ${t('usbTitle')}</span>
          <span class="badge cyan">0 MB KOTA</span>
        </div>
        <div style="font-size:12px;color:var(--text-secondary)">${t('usbSub')}</div>
        <div class="grid-2">
          <button id="btn-mount-usb-dir" class="action-btn cyan">📂 USB Klasörü Seç &amp; Oluştur</button>
          <label class="action-btn" style="cursor:pointer">
            📄 USB Dosya Seç (Oku)
            <input id="in-usb-files" type="file" multiple class="hidden">
          </label>
        </div>
        <div class="grid-2">
          <button id="btn-dl-usb-manifest" class="pill-btn" style="justify-content:center">⬇️ manifest-usb.json</button>
          <label class="pill-btn status-ok" style="justify-content:center;cursor:pointer">
            📥 USB Yedek Yükle (.json)
            <input id="in-restore-usb-json" type="file" accept=".json,application/json" class="hidden">
          </label>
        </div>
        ${usbListHtml}
      </div>

      <div class="card">
        <div class="card-title">🪪 Kilit Ekranı Acil Kimlik (ICE Duvar Kağıdı)</div>
        <div style="font-size:12px;color:var(--text-secondary)">Bilinciniz kapalıyken kurtarma ekibi şifreli kasayı açamaz; bu bilgileri telefonunuzun kilit ekranı yapın.</div>
        <input id="ice-name" class="input" placeholder="Ad Soyad" value="${state.iceData.name}">
        <div class="grid-2">
          <input id="ice-blood" class="input" placeholder="Kan Grubu (A Rh+)" value="${state.iceData.blood}">
          <input id="ice-allergy" class="input" placeholder="Alerji" value="${state.iceData.allergy}">
        </div>
        <input id="ice-meds" class="input" placeholder="Kronik Hastalık / İlaç (Örn: İnsülin)" value="${state.iceData.meds}">
        <input id="ice-contact" class="input" placeholder="Yakın Tel (05xx...)" value="${state.iceData.contact}">
        <button id="btn-gen-ice" class="action-btn green-solid">🖼️ 1080×1920 ICE Kilit Ekranı İndir</button>
      </div>
    `;
  }

  // ==================== MODALLAR & OLAYLAR ====================
  async function triggerInstallApp() {
    if (deferredInstallPrompt) {
      deferredInstallPrompt.prompt();
      const choice = await deferredInstallPrompt.userChoice;
      deferredInstallPrompt = null;
      if (choice && choice.outcome === 'accepted') {
        state.isStandalone = true;
        render();
      }
      return;
    }
    const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent);
    openModal(`
      <div class="card-title-row">
        <button class="pill-btn" id="m-close">✕ Kapat</button>
        <span class="badge cyan">TELEFONA YÜKLE</span>
      </div>
      <div style="font-size:18px;font-weight:800">Acil Durum Offline Mobile Prepper Disk Kurulumu</div>
      ${state.isStandalone
        ? '<div class="stat-box" style="color:var(--green)">✅ Uygulama zaten telefonunuzun ana ekranına yüklenmiş ve tam ekran modunda çalışıyor.</div>'
        : isIos
          ? `<div class="card" style="font-size:13px;line-height:1.55">
              <b>iPhone / iPad (Safari):</b><br>
              1. Ekranın altındaki <b>Paylaş (⬆️)</b> simgesine dokunun.<br>
              2. Aşağı kaydırıp <b>"Ana Ekrana Ekle"</b> seçeneğine basın.<br>
              3. Sağ üstten <b>Ekle</b> dediğinizde uygulama telefona kurulur.
            </div>`
          : `<div class="card" style="font-size:13px;line-height:1.55">
              <b>Android (Chrome / Edge):</b><br>
              1. Sağ üstteki <b>⋮ (üç nokta)</b> menüsüne dokunun.<br>
              2. <b>"Uygulamayı yükle"</b> veya <b>"Ana ekrana ekle"</b> seçeneğine dokunup onaylayın.
            </div>`}
    `);
    document.getElementById('m-close').onclick = closeModal;
  }

  async function uninstallAndWipeAllData() {
    const ok = confirm('Acil Durum Offline Mobile Prepper Disk kaldırılacak ve indirilen TÜM haritalar, wiki paketleri, kara kutu kayıtları ve yerel veriler kalıcı olarak silinecek. Onaylıyor musunuz?');
    if (!ok) return;

    try {
      if ('caches' in window) {
        const keys = await caches.keys();
        await Promise.all(keys.map((k) => caches.delete(k)));
      }
      if ('serviceWorker' in navigator) {
        const regs = await navigator.serviceWorker.getRegistrations();
        await Promise.all(regs.map((r) => r.unregister()));
      }
      if (window.indexedDB && indexedDB.databases) {
        try {
          const dbs = await indexedDB.databases();
          dbs.forEach((d) => { if (d.name) indexedDB.deleteDatabase(d.name); });
        } catch {}
      }
      localStorage.clear();
      sessionStorage.clear();
    } catch {}

    state.installedPacks = {};
    state.mapCachedCount = 0;
    state.activeMapPackId = null;
    state.afadChecklistDone = {};
    state.blackbox = [];
    state.packPois = [];
    state.libraryArticles = [];
    state.downloadedPois = [];
    state.customPois = [];
    state.hasRealGps = false;
    state.userSelectedTarget = false;
    state.mapCustomCenter = false;
    state.packNotice = '';
    state.usbNotice = '';
    state.mapDownloadText = '';
    state.poiDownloadText = '';
    if (mapController) { mapController.destroy(); mapController = null; }

    openModal(`
      <div class="card-title-row">
        <span class="badge red">VERİLER SİLİNDİ (0 MB)</span>
        <button class="pill-btn" id="m-close-reload">Yenile</button>
      </div>
      <div style="font-size:18px;font-weight:800">Tüm Uygulama Verileri Temizlendi</div>
      <div class="stat-box" style="font-size:13px;line-height:1.55">
        ✅ Tüm çevrimdışı harita karoları, indirilen paketler, Service Worker ve yerel kayıtlar cihazdan tamamen silindi.<br><br>
        <b>Son Adım (Ana Ekran İkonunu Kaldırma):</b><br>
        Tarayıcı güvenlik kuralları gereği ana ekrandaki simgeyi silmek için telefonunuzun ana ekranında <b>Acil Prepper</b> simgesine basılı tutup <b>"Kaldır / Uygulamayı Sil"</b> seçin.
      </div>
    `);
    document.getElementById('m-close-reload').onclick = () => window.location.reload();
  }

  function renderStorageCheckBox(check) {
    let border = 'var(--cyan)';
    let bg = 'rgba(0,209,255,0.12)';
    let headline = `ℹ️ Tarayıcı boş disk kotasını raporlamıyor; telefon Ayarlar > Depolama alanınızda en az ${check.safetyText} boş yer olduğundan emin olun.`;
    if (check.status === 'ok') {
      border = 'var(--green)';
      bg = 'rgba(48,209,88,0.14)';
      headline = `✅ YETERLİ ALAN GÖRÜNÜYOR — Tahmini boş alan: ${check.freeText} (Gerekli: ${check.requiredText}, güvenli pay ile ${check.safetyText})`;
    } else if (check.status === 'tight') {
      border = 'var(--orange)';
      bg = 'rgba(255,149,0,0.14)';
      headline = `⚠️ ALAN SINIRDA — Tahmini boş alan: ${check.freeText} (Önerilen: ${check.safetyText}). Telefon yavaşlayabilir; Harici USB-C/OTG önerilir.`;
    } else if (check.status === 'insufficient') {
      border = 'var(--red)';
      bg = 'rgba(255,59,48,0.14)';
      headline = `🛑 ALAN KISITLI / YETERSİZ — Tahmini tarayıcı kotası: ${check.freeText} (Gerekli: ${check.requiredText}). Harici USB-C/OTG önerilir; telefonun Dosyalar alanınız yeterliyse İndirilenler klasörüne yine de indirebilirsiniz.`;
    }
    return `
      <div class="stat-box" style="border-color:${border};background:${bg};font-size:12px;line-height:1.5">
        <div style="font-weight:800;color:#FFFFFF">${headline}</div>
        <div style="margin-top:4px;color:var(--text-secondary)">Not: Tarayıcı ölçümü uygulama kotasını gösterir; telefonun gerçek Dosyalar / İndirilenler boş alanı Ayarlar > Depolama kısmından doğrulanabilir.</div>
      </div>
    `;
  }

  async function openDualStorageModal(pack) {
    const check = await Usb.checkStorageForBytes(pack.sizeBytes);
    const spaceBox = renderStorageCheckBox(check);
    const target = Usb.getStorageTarget();
    openModal(`
      <div class="card-title-row">
        <button class="pill-btn" id="m-close">✕ Kapat</button>
        <span class="badge orange">KİWİX • 3 ADIMDA TAM VİKİPEDİ</span>
      </div>
      <div style="font-size:18px;font-weight:800">${pack.title}</div>
      ${spaceBox}
      <div class="warn-banner" style="font-size:12px;line-height:1.5">
        <b>Neden doğrudan Kiwix uygulaması?</b><br>
        2.8 GB–110 GB boyutundaki sıkıştırılmış <span class="mono">.zim</span> Vikipedi arşivlerini tarayıcı önbelleği sığdıramaz ve açamaz. Ücretsiz açık kaynaklı <b>Kiwix</b> uygulaması bu dosyayı doğrudan kendi klasörüne indirir ve internetsiz açar.
      </div>
      <div class="card" style="padding:12px;border-color:rgba(48,209,88,0.5)">
        <div style="font-size:14px;font-weight:800;color:var(--green)">1. Adım: Ücretsiz Kiwix Uygulamasını Yükle</div>
        <div class="grid-2">
          <a href="https://play.google.com/store/apps/details?id=org.kiwix.kiwixmobile" target="_blank" rel="noopener" class="action-btn green" style="text-decoration:none;font-size:12px">🤖 Google Play (Android)</a>
          <a href="https://apps.apple.com/app/kiwix/id997079563" target="_blank" rel="noopener" class="action-btn cyan" style="text-decoration:none;font-size:12px">🍎 App Store (iPhone)</a>
        </div>
        <a href="https://f-droid.org/packages/org.kiwix.kiwixmobile/" target="_blank" rel="noopener" class="pill-btn" style="justify-content:center;text-decoration:none;font-size:11px">🔓 Android APK (F-Droid)</a>
      </div>
      <div class="card" style="padding:12px;border-color:rgba(0,209,255,0.45)">
        <div style="font-size:14px;font-weight:800;color:var(--cyan)">2. Adım: Kiwix İçinden Büyük Arşivi İndir (500 MB+)</div>
        <div style="font-size:12px;color:#E2E4EC;line-height:1.55">
          Kiwix uygulamasını açıp sağ üst arama kutusundan büyük arşivi seçin:<br>
          • <b>📚 Türkçe Vikipedi TAMAMI (Resimsiz — ~2.8 GB):</b> 600.000+ genel ansiklopedi maddesi.<br>
          • <b>🩺 English WikiMed (~1.6 GB):</b> 50.000+ İngilizce resimli tıp maddesi (aramaya <b>wikimed</b> yazın).<br>
          • <b>Türkçe Tıp Ansiklopedisi (24 Bölüm, ~45 KB):</b> Kiwix'te aramanıza gerek yok — doğrudan bu uygulamanın <b>📦 PAKET İNDİR</b> sekmesinden telefona yükleyip okuyabilirsiniz.
        </div>
        <div class="grid-2" style="margin-top:6px">
          <a href="https://kiwix.org/en/how-to-use-kiwix/" target="_blank" rel="noopener" class="pill-btn status-ok" style="justify-content:center;text-decoration:none;font-size:11px">📖 Resmi Kiwix Rehberi</a>
          <a href="https://wiki.kiwix.org/wiki/User_guide" target="_blank" rel="noopener" class="pill-btn" style="justify-content:center;text-decoration:none;font-size:11px">📘 Kiwix Kullanım Wiki</a>
        </div>
      </div>
      <div class="card" style="padding:12px">
        <div style="font-size:14px;font-weight:800">3. Adım: Çevrimdışı Oku</div>
        <div style="font-size:12px;color:var(--text-secondary);line-height:1.5">
          • Tam Vikipedi (2.8 GB+) arşivini internet yokken <b>Kiwix</b> içinden okuyun.<br>
          • <b>🩺 Saha Tıbbı &amp; İleri Acil Tıp (24 bölüm)</b>, <b>💊 İlaç Rehberi</b>, Hayatta Kalma, Teknik, Psikoloji ve Düğümler ise <b>Kiwix gerektirmeden</b> doğrudan bu uygulamanın <b>📖 WİKİ OKU</b> sekmesinde çalışır.
        </div>
        <div style="font-size:11px;color:var(--text-secondary);border-top:1px solid var(--border-subtle);padding-top:8px">
          <b>İleri Seviye / Harici USB (${target.folderName}):</b> Bilgisayara/USB'ye dosya indirmek için:
          <a href="${pack.kiwixDirectUrl || 'https://download.kiwix.org/zim/wikipedia/'}" target="_blank" rel="noopener" style="color:var(--cyan)">download.kiwix.org</a>
        </div>
      </div>
    `);
    document.getElementById('m-close').onclick = closeModal;
  }

  function openMedsModal() {
    if (!Meds) return;
    const renderMedRows = () => {
      const box = document.getElementById('m-med-results');
      if (!box) return;
      const list = Meds.searchMeds(state.medQuery, state.medCatFilter);
      box.innerHTML = list.map((m) => `
        <div class="card" style="padding:11px;border-color:rgba(0,209,255,0.35)">
          <div class="card-title-row">
            <b style="font-size:14px;color:#FFFFFF">${m.generic}</b>
            <span class="badge cyan">${m.category}</span>
          </div>
          <div class="mono" style="font-size:11px;color:var(--cyan)">Markalar: ${m.brands}</div>
          <div style="font-size:13px;color:#E2E4EC"><b>Ne için kullanılır?</b> ${m.uses}</div>
          <div style="font-size:12px;color:var(--text-secondary)"><b>Kullanım:</b> ${m.usage}</div>
          <div class="alert-banner" style="font-size:11px;padding:7px 10px">⚠️ ${m.warnings}</div>
        </div>
      `).join('') || '<div class="stat-box" style="font-size:12px;color:var(--text-secondary)">Aramanızla eşleşen ilaç bulunamadı. Kutudaki etken madde adını da deneyin.</div>';
    };

    openModal(`
      <div class="card-title-row">
        <button class="pill-btn" id="m-close">✕ Kapat</button>
        <span class="badge cyan">💊 ÇEVRİMDIŞI İLAÇ REHBERİ (${Meds.meds.length})</span>
      </div>
      <div style="font-size:18px;font-weight:800">Bu İlaç Ne İçin Kullanılır?</div>
      <div class="warn-banner" style="font-size:11px">
        ⚠️ Tıbbi referanstır. Son kullanma tarihi geçmiş (özellikle Tetradox/Doksisiklin), kutusu parçalanmış veya kime ait olduğu belirsiz ilaçlarda dikkatli olun; ilk fırsatta hekime danışın.
      </div>
      <input id="m-med-search" class="input" placeholder="🔍 Marka veya etken yaz (Parol, Augmentin, Ventolin, Buscopan...)" value="${state.medQuery}">
      <div class="chip-row" id="m-med-cats">
        <button class="chip ${state.medCatFilter === 'all' ? 'active' : ''}" data-med-cat="all">Tümü</button>
        ${Meds.categories.map((c) => `<button class="chip ${state.medCatFilter === c ? 'active' : ''}" data-med-cat="${c}">${c}</button>`).join('')}
      </div>
      <div id="m-med-results" style="display:flex;flex-direction:column;gap:8px"></div>
    `);
    renderMedRows();
    document.getElementById('m-close').onclick = closeModal;
    const inp = document.getElementById('m-med-search');
    if (inp) {
      inp.oninput = () => {
        state.medQuery = inp.value;
        renderMedRows();
      };
      setTimeout(() => inp.focus(), 50);
    }
    document.querySelectorAll('[data-med-cat]').forEach((b) => {
      b.onclick = () => {
        state.medCatFilter = b.dataset.medCat;
        document.querySelectorAll('[data-med-cat]').forEach((x) => x.classList.toggle('active', x.dataset.medCat === state.medCatFilter));
        renderMedRows();
      };
    });
  }

  async function executePackInstall(pack, btn) {
    const packMeta = Data.packContents && Data.packContents[pack.id];
    let extraNote = '';
    if (packMeta && packMeta.kind === 'map_pack' && MapEngine && navigator.onLine) {
      if (btn) {
        btn.disabled = true;
        btn.textContent = '⏳ İndiriliyor...';
      }
      try {
        const tileRes = await MapEngine.downloadAreaTiles({
          centerLat: packMeta.centerLat || state.gps.lat,
          centerLon: packMeta.centerLon || state.gps.lon,
          zoomLevels: packMeta.downloadZooms || [11, 12, 13],
          radiusTiles: packMeta.radiusTiles || 2,
          style: packMeta.mapStyle || 'dark',
          onProgress: ({ done, total }) => {
            if (btn) btn.textContent = `⏳ ${done}/${total}`;
          }
        });
        state.mapCachedCount = await MapEngine.getCachedTileCount();
        extraNote = ` (${tileRes.saved} harita karosu çevrimdışı kaydedildi)`;
      } catch {
        extraNote = ' (Harita karosu çevrimiçi olduğunda indirilebilir)';
      }
    }

    if (btn) {
      btn.disabled = true;
      btn.textContent = '⏳ İndiriliyor...';
    }
    try {
      state.installedPacks = await Usb.installPack(pack);
    } catch (err) {
      state.packNotice = `⚠️ "${pack.title}" indirilemedi: ${err.message} (İnternet bağlantınızı kontrol edin).`;
      render();
      return;
    }
    if (pack.assets && pack.assets[0] && pack.assets[0].url && pack.assets[0].url.includes('/maps/tr/tr-poi-')) {
      state.packPois = await Usb.loadInstalledPoiPacks(state.catalog);
      const cnt = state.installedPacks[pack.id] && state.installedPacks[pack.id].poiCount;
      if (cnt) extraNote += ` (${cnt.toLocaleString('tr-TR')} gerçek acil nokta çevrimdışı yüklendi)`;
    }
    if (pack.assets && pack.assets[0] && pack.assets[0].url && pack.assets[0].url.includes('/packs/content/library/')) {
      state.libraryArticles = await Usb.loadInstalledLibraryPacks(state.catalog);
      const acnt = state.installedPacks[pack.id] && state.installedPacks[pack.id].articleCount;
      if (acnt) extraNote += ` (${acnt} rehber madde 📖 WİKİ OKU'ya eklendi)`;
    }
    state.lastMobileUsbFile = null;
    let usbNote = '';
    try {
      const usbWrite = await Usb.writePackToUsbTarget(pack, packMeta, Data);
      if (usbWrite.ok && usbWrite.method === 'direct_usb') {
        usbNote = ` • 💾 Seçili USB klasörüne de yazıldı (${usbWrite.path})`;
      } else if (usbWrite.ok && usbWrite.method === 'mobile_export_ready') {
        state.lastMobileUsbFile = { fileName: usbWrite.fileName, content: usbWrite.jsonContent };
        usbNote = ' • 🔌 USB / Dosyalara kaydetmek için alttaki butona basın';
      }
    } catch {
      usbNote = '';
    }
    state.packNotice = `✅ "${pack.title}" indirildi${extraNote}${usbNote}! Açmak için "📂 Aç" butonuna dokunun.`;
    render();
    updateStorageReadout();
  }

  function openPackSpaceCheckModal(pack, check, triggerBtn) {
    const spaceBox = renderStorageCheckBox(check);
    const target = Usb.getStorageTarget();
    openModal(`
      <div class="card-title-row">
        <button class="pill-btn" id="m-close">✕ Kapat</button>
        <span class="badge cyan">DEPOLAMA KONTROLÜ • ${check.requiredText}</span>
      </div>
      <div style="font-size:18px;font-weight:800">${pack.title}</div>
      ${spaceBox}
      <div class="stat-box" style="font-size:12px;display:flex;justify-content:space-between;align-items:center;gap:8px">
        <span><b>Kayıt Hedefi:</b> <span class="mono" style="color:var(--cyan)">${target.folderName}</span></span>
        <button id="m-pick-usb-dir" class="pill-btn status-ok" style="flex-shrink:0">📂 Klasör Seç</button>
      </div>
      <button id="m-confirm-phone-install" class="action-btn green-solid">📱 Yükle &amp; Seçili Hedefe Kaydet (${check.requiredText})</button>
      <button id="m-switch-usb-opt" class="action-btn cyan">🔌 Harici USB-C / OTG Kullan (0 MB)</button>
    `);
    document.getElementById('m-close').onclick = closeModal;
    document.getElementById('m-pick-usb-dir').onclick = async () => {
      await handlePickSaveDirectory();
      openPackSpaceCheckModal(pack, check, triggerBtn);
    };
    document.getElementById('m-confirm-phone-install').onclick = async () => {
      closeModal();
      await executePackInstall(pack, triggerBtn);
    };
    document.getElementById('m-switch-usb-opt').onclick = () => {
      closeModal();
      state.vaultSubTab = 'usb';
      render();
    };
  }

  async function handlePickSaveDirectory() {
    try {
      const res = await Usb.selectSaveDirectory();
      if (res.mode === 'usb_dir') {
        state.usbNotice = `✅ Harici kayıt klasörü hazır: ${res.folderName} (PrepperDisk klasörleri ve manifest-usb.json oluşturuldu). Artık tüm kurulan paketler otomatik buraya yazılır.`;
      } else {
        state.usbNotice = `✅ Mobil USB / Dosyalarım kayıt modu aktif edildi. Kurulu tüm paketleri "💾 TÜM KURULU PAKETLERİ & VERİLERİ USB'YE KAYDET" butonuyla USB/Dosyalarım'a aktarabilirsiniz.`;
      }
      state.packNotice = state.usbNotice;
      render();
      return res;
    } catch (err) {
      if (err && err.name !== 'AbortError') {
        alert('Klasör seçilemedi: ' + err.message);
      }
      return null;
    }
  }

  async function handleSyncAllToUsb() {
    try {
      const res = await Usb.syncAllToUsbDisk(state.catalog, Data, state);
      if (res.cancelled) return;
      if (res.method === 'direct_usb') {
        state.usbNotice = `✅ Tüm paketler, harita/radyo verileri, TRAC CHIRP .csv ve kara kutu yedeği USB diske yazıldı (${res.count} dosya → ${res.folderName}).`;
      } else {
        state.usbNotice = `✅ Tam arşiv yedeği (${res.fileName}) USB / Dosyalara kaydedilmek üzere aktarıldı.`;
      }
      state.packNotice = state.usbNotice;
      render();
    } catch (err) {
      alert('USB kaydı sırasında hata: ' + err.message);
    }
  }

  function openModal(html) {
    const backdrop = document.getElementById('modal-backdrop');
    const sheet = document.getElementById('modal-sheet');
    if (!backdrop || !sheet) return;
    sheet.innerHTML = html;
    backdrop.classList.remove('hidden');
    ensureHistoryGuard();
  }

  function closeModal() {
    const backdrop = document.getElementById('modal-backdrop');
    if (backdrop) backdrop.classList.add('hidden');
  }

  function openGuide(guideId, stepIdx = 0) {
    const guide = Data.guides.find((g) => g.id === guideId);
    if (!guide) return;
    state.activeGuideId = guideId;
    state.activeGuideStep = stepIdx;
    const step = guide.steps[stepIdx];
    const isLast = stepIdx >= guide.steps.length - 1;

    openModal(`
      <div class="card-title-row">
        <button class="pill-btn" id="m-close">✕ Kapat</button>
        <span class="badge red">ADIM ${stepIdx + 1} / ${guide.steps.length}</span>
      </div>
      <div style="font-size:18px;font-weight:800">${guide.title}</div>
      <div class="alert-banner">${guide.warning}</div>
      <div>${step.svg}</div>
      <div style="font-size:17px;font-weight:800">${step.title}</div>
      <ul style="margin:0;padding-inline-start:20px;display:flex;flex-direction:column;gap:8px">
        ${step.bullets.map((b) => `<li>${b}</li>`).join('')}
      </ul>
      ${guide.linkedTool ? `<button id="m-linked-tool" class="action-btn cyan">${guide.linkedTool.label}</button>` : ''}
      <div class="grid-2">
        <button id="m-prev" class="action-btn" ${stepIdx === 0 ? 'disabled style="opacity:0.4"' : ''}>‹ Önceki</button>
        <button id="m-next" class="action-btn green-solid">${isLast ? 'Tamamla ✓' : 'Sonraki Adım ›'}</button>
      </div>
    `);

    document.getElementById('m-close').onclick = closeModal;
    document.getElementById('m-prev').onclick = () => { if (stepIdx > 0) openGuide(guideId, stepIdx - 1); };
    document.getElementById('m-next').onclick = () => { if (isLast) closeModal(); else openGuide(guideId, stepIdx + 1); };
    const lt = document.getElementById('m-linked-tool');
    if (lt) {
      lt.onclick = () => {
        if (guide.linkedTool.id === 'tourniquet') openTourniquetModal();
        else if (guide.linkedTool.id === 'cpr') {
          closeModal();
          document.getElementById('btn-quick-cpr')?.click();
        } else if (guide.linkedTool.id === 'breath') openBreathModal();
        else if (guide.linkedTool.id === 'calc_water') { closeModal(); switchTab('tools'); }
        else if (guide.linkedTool.id === 'calc_fallout') { closeModal(); switchTab('tools'); }
        else if (guide.linkedTool.id === 'open_wiki') { closeModal(); state.vaultSubTab = 'wiki'; switchTab('vault'); }
        else if (guide.linkedTool.id === 'blackbox') { closeModal(); switchTab('tools'); }
      };
    }
  }

  function openWikiArticleModal(articleId) {
    const pool = [...(Data.wikiArticles || []), ...(state.libraryArticles || [])];
    const art = pool.find((a) => a.id === articleId);
    if (!art) return;
    const related = pool.filter((x) => x.id !== art.id && (x.categoryKey ? x.categoryKey === art.categoryKey : x.lang === art.lang)).slice(0, 3);
    openModal(`
      <div class="card-title-row">
        <button class="pill-btn" id="m-close">✕ Kapat</button>
        <span class="badge cyan">${art.category} • ${(art.lang || 'tr').toUpperCase()}</span>
      </div>
      <div style="font-size:19px;font-weight:800;line-height:1.3">${art.title}</div>
      <div class="stat-box" style="font-size:13px;color:var(--cyan)">${art.summary}</div>
      ${art.svg ? `<div>${art.svg}</div>` : ''}
      ${art.sections.map((s) => `
        <div class="card" style="padding:12px">
          <div style="font-size:15px;font-weight:800;color:#FFFFFF">${s.heading}</div>
          <div style="font-size:14px;color:#E2E4EC;line-height:1.55;white-space:pre-line">${s.text}</div>
        </div>
      `).join('')}
      ${related.length ? `
        <div class="section-label">İLGİLİ MADDELER</div>
        <div class="chip-row">
          ${related.map((r) => `<button class="chip" data-wiki-rel="${r.id}">${r.title}</button>`).join('')}
        </div>
      ` : ''}
    `);
    document.getElementById('m-close').onclick = closeModal;
    document.querySelectorAll('[data-wiki-rel]').forEach((b) => {
      b.onclick = () => openWikiArticleModal(b.dataset.wikiRel);
    });
  }

  function openInstalledPack(packId) {
    const content = (Data.packContents && Data.packContents[packId]) || null;
    if (!content) {
      alert('Bu paket çevrimdışı önbelleğe alındı.');
      return;
    }
    if (content.kind === 'library_pack') {
      state.vaultSubTab = 'wiki';
      state.wikiCatFilter = content.categoryKey || 'all';
      state.wikiQuery = '';
      state.packNotice = `✅ ${content.title} açıldı.`;
      render();
      return;
    }
    if (content.kind === 'wiki') {
      state.vaultSubTab = 'wiki';
      state.wikiQuery = '';
      if (content.lang) setLang(content.lang);
      state.packNotice = `✅ ${content.title} açıldı.`;
      render();
      return;
    }
    if (content.kind === 'map_pack' || content.kind === 'poi_pack') {
      state.activeMapPackId = packId;
      localStorage.setItem('prepper_active_map_v1', packId);
      if (content.useGpsCenter) {
        state.mapCenterLat = state.gps.lat;
        state.mapCenterLon = state.gps.lon;
        state.mapZoom = 13;
        state.mapCustomCenter = false;
        selectNearestPoiToGps(true);
      } else if (content.centerLat && content.centerLon) {
        state.mapCenterLat = content.centerLat;
        state.mapCenterLon = content.centerLon;
        state.mapCustomCenter = true;
      }
      if (content.zoom) state.mapZoom = content.zoom;
      if (content.mapStyle) state.mapStyle = content.mapStyle;
      switchTab('map');
      return;
    }
    if (content.kind === 'radio_tr') {
      openModal(`
        <div class="card-title-row">
          <button class="pill-btn" id="m-close">✕ Kapat</button>
          <button class="pill-btn status-ok" id="m-chirp-dl">⬇️ CHIRP .CSV</button>
        </div>
        <div style="font-size:18px;font-weight:800">${content.title}</div>
        <div class="section-label">TRAC VHF / UHF RÖLELERİ (${Data.radioStations.repeaters.length} İSTASYON)</div>
        ${Data.radioStations.repeaters.map((r) => `
          <div class="stat-box">
            <div class="card-title-row"><b>${r.call} • ${r.city}</b><span class="badge cyan mono">${r.rxMhz.toFixed(3)} MHz</span></div>
            <div class="mono" style="font-size:11px;color:var(--green)">TX: ${r.txMhz.toFixed(3)} • Shift: ${r.offset} • Ton: ${r.tone} Hz • Rakım: ${r.altM}m</div>
          </div>
        `).join('')}
        <div class="section-label">RESMİ ACİL FM / AM / SW YAYINLARI</div>
        ${Data.radioStations.broadcasts.map((b) => `
          <div class="stat-box">
            <div class="card-title-row"><b>${b.name}</b><span class="badge orange mono">${b.freq}</span></div>
            <div style="font-size:12px;color:var(--text-secondary)">${b.band} • ${b.role}</div>
          </div>
        `).join('')}
      `);
      document.getElementById('m-close').onclick = closeModal;
      document.getElementById('m-chirp-dl').onclick = () => Tools.exportChirpCsv(Data.radioStations.repeaters);
      return;
    }
    if (content.kind === 'radio_global') {
      openModal(`
        <div class="card-title-row">
          <button class="pill-btn" id="m-close">✕ Kapat</button>
          <span class="badge cyan">GLOBAL • OFFLINE</span>
        </div>
        <div style="font-size:18px;font-weight:800">${content.title}</div>
        ${Data.radioStations.universal.map((u) => `
          <div class="stat-box">
            <div class="card-title-row"><b>${u.band} (${u.ch})</b><span class="badge orange mono">${u.freq}</span></div>
            <div style="font-size:12px;color:var(--text-secondary)">${u.region} • ${u.role}</div>
          </div>
        `).join('')}
      `);
      document.getElementById('m-close').onclick = closeModal;
      return;
    }
    if (content.kind === 'afad_checklist') {
      const renderChecklist = () => {
        const items = Data.afadBagChecklist || [];
        const doneCount = items.filter((_, i) => state.afadChecklistDone[i]).length;
        openModal(`
          <div class="card-title-row">
            <button class="pill-btn" id="m-close">✕ Kapat</button>
            <span class="badge green mono">${doneCount}/${items.length} HAZIR</span>
          </div>
          <div style="font-size:18px;font-weight:800">${content.title}</div>
          <div class="progress-track"><div class="progress-fill" style="width:${Math.round((doneCount / items.length) * 100)}%"></div></div>
          ${items.map((txt, idx) => `
            <label class="stat-box" style="display:flex;align-items:center;gap:10px;cursor:pointer">
              <input type="checkbox" data-afad-check="${idx}" ${state.afadChecklistDone[idx] ? 'checked' : ''} style="width:20px;height:20px;accent-color:#30D158">
              <span style="font-size:13px;${state.afadChecklistDone[idx] ? 'text-decoration:line-through;color:var(--text-secondary)' : ''}">${txt}</span>
            </label>
          `).join('')}
        `);
        document.getElementById('m-close').onclick = () => { closeModal(); render(); };
        document.querySelectorAll('[data-afad-check]').forEach((chk) => {
          chk.onchange = () => {
            state.afadChecklistDone[chk.dataset.afadCheck] = chk.checked;
            localStorage.setItem('prepper_afad_chk_v1', JSON.stringify(state.afadChecklistDone));
            renderChecklist();
          };
        });
      };
      renderChecklist();
      return;
    }
    // manual pack
    openModal(`
      <div class="card-title-row">
        <button class="pill-btn" id="m-close">✕ Kapat</button>
        <span class="badge green">${content.badge || 'ÇEVRİMDIŞI PAKET'}</span>
      </div>
      <div style="font-size:18px;font-weight:800">${content.title}</div>
      <div class="stat-box" style="font-size:13px;color:var(--cyan)">${content.summary}</div>
      ${content.sections.map((s) => `
        <div class="card" style="padding:12px">
          <div style="font-size:15px;font-weight:800">${s.heading}</div>
          <div style="font-size:13px;color:#E2E4EC;line-height:1.5">${s.text}</div>
        </div>
      `).join('')}
      ${(content.quickLinks || []).map((q) => `
        <button class="action-btn cyan" data-pack-link-type="${q.type}" data-pack-link-id="${q.id}">${q.label}</button>
      `).join('')}
    `);
    document.getElementById('m-close').onclick = closeModal;
    document.querySelectorAll('[data-pack-link-type]').forEach((b) => {
      b.onclick = () => {
        if (b.dataset.packLinkType === 'guide') openGuide(b.dataset.packLinkId, 0);
        else { closeModal(); switchTab(b.dataset.packLinkId); }
      };
    });
  }

  function openTriageModal(nodeKey = 'start') {
    const node = Data.triageNodes[nodeKey];
    if (!node) return;
    openModal(`
      <div class="card-title-row">
        <span class="badge red">PANİK TRİYAJ AKIŞI</span>
        <button class="pill-btn" id="m-close">✕</button>
      </div>
      <div style="font-size:20px;font-weight:800;line-height:1.35;padding:12px 0">${node.question}</div>
      <div style="display:flex;flex-direction:column;gap:12px">
        <button id="triage-yes" class="action-btn green-solid" style="min-height:68px;font-size:18px">✓ EVET</button>
        <button id="triage-no" class="action-btn red" style="min-height:68px;font-size:18px">✕ HAYIR</button>
      </div>
    `);
    document.getElementById('m-close').onclick = closeModal;
    document.getElementById('triage-yes').onclick = () => {
      if (node.yesAction) openGuide(node.yesAction.guideId, 0);
      else openTriageModal(node.yes);
    };
    document.getElementById('triage-no').onclick = () => {
      if (node.noAction) openGuide(node.noAction.guideId, 0);
      else openTriageModal(node.no);
    };
  }

  function openTourniquetModal() {
    if (!state.tourniquetStartTs) state.tourniquetStartTs = Date.now();
    const draw = () => {
      const elapsedSec = Math.floor((Date.now() - state.tourniquetStartTs) / 1000);
      const mm = String(Math.floor(elapsedSec / 60)).padStart(2, '0');
      const ss = String(elapsedSec % 60).padStart(2, '0');
      const warn = elapsedSec >= 7200 ? '⚠️ 2 SAAT AŞILDI! ACİL TIBBİ EKİP GEREKLİ!' : '2 saati aşmamak için alarm aktif.';
      openModal(`
        <div class="card-title-row">
          <span class="badge red">TURNİKE ZAMANLAYICISI</span>
          <button class="pill-btn" id="m-close">✕</button>
        </div>
        <div class="mono" style="font-size:48px;font-weight:800;text-align:center;color:var(--red)">${mm}:${ss}</div>
        <div class="warn-banner" style="text-align:center">${warn}</div>
        <button id="m-tq-reset" class="action-btn">Sıfırla / Durdur</button>
      `);
      document.getElementById('m-close').onclick = () => { clearInterval(tqInterval); closeModal(); };
      document.getElementById('m-tq-reset').onclick = () => { state.tourniquetStartTs = null; clearInterval(tqInterval); closeModal(); };
    };
    draw();
    clearInterval(tqInterval);
    tqInterval = setInterval(draw, 1000);
  }

  function openBreathModal() {
    const phases = ['NEFES AL', 'TUT', 'YAVAŞÇA VER', 'BEKLE'];
    let sec = 0;
    const draw = () => {
      const pIdx = Math.floor(sec / 4) % 4;
      const count = 4 - (sec % 4);
      const scale = pIdx === 0 ? 1.15 : pIdx === 2 ? 0.85 : 1.0;
      openModal(`
        <div class="card-title-row">
          <span class="badge cyan">ENKAZ NEFES REGÜLATÖRÜ</span>
          <button class="pill-btn" id="m-close">✕</button>
        </div>
        <div style="font-size:13px;color:var(--text-secondary)">Bağırmak tozu ciğere doldurur ve oksijeni tüketir. 4-4-4-4 ritmiyle nabzı düşürün.</div>
        <div class="breath-circle" style="transform:scale(${scale})">
          <div style="font-size:13px;font-weight:800;color:var(--cyan)">${phases[pIdx]}</div>
          <div class="mono" style="font-size:28px;font-weight:800">${count}</div>
        </div>
        <button id="m-go-beacon" class="action-btn red">📡 Pil Tasarruflu Enkaz Beacon Başlat</button>
      `);
      document.getElementById('m-close').onclick = () => { clearInterval(breathInterval); closeModal(); };
      document.getElementById('m-go-beacon').onclick = () => { clearInterval(breathInterval); closeModal(); toggleBeaconMode(); };
    };
    draw();
    clearInterval(breathInterval);
    breathInterval = setInterval(() => { sec += 1; draw(); }, 1000);
  }

  function toggleBeaconMode() {
    state.beaconActive = !state.beaconActive;
    if (state.beaconActive) {
      Tools.startBeacon(
        state.beaconIntervalSec,
        (on) => document.getElementById('strobe-overlay')?.classList.toggle('on', on),
        (rem) => {
          state.beaconCountdown = rem;
          const cEl = document.getElementById('beacon-cd');
          if (cEl) cEl.textContent = `${rem} sn`;
        }
      );
    } else {
      Tools.stopBeacon();
      document.getElementById('strobe-overlay')?.classList.remove('on');
    }
    renderBeaconOverlay();
  }

  function renderBeaconOverlay() {
    const el = document.getElementById('beacon-blackout');
    if (!el) return;
    el.classList.toggle('hidden', !state.beaconActive);
    if (state.beaconActive) {
      ensureHistoryGuard();
      el.innerHTML = `
        <div class="badge red">ARALIKLI ENKAZ BEACON AKTİF</div>
        <div>
          <div style="font-size:14px;color:var(--text-secondary)">Ekran OLED siyahında enerji koruyor. Sonraki 3 kHz düdük & flaş sinyali:</div>
          <div id="beacon-cd" class="mono" style="font-size:52px;font-weight:800;color:var(--red);margin:14px 0">${state.beaconCountdown} sn</div>
          <div class="mono" style="font-size:12px;color:var(--cyan)">Konum: ${state.gps.lat.toFixed(5)}, ${state.gps.lon.toFixed(5)}</div>
        </div>
        <button id="btn-stop-beacon" class="action-btn red active" style="width:100%;max-width:340px">BEACON MODUNU DURDUR</button>
      `;
      document.getElementById('btn-stop-beacon').onclick = toggleBeaconMode;
    }
  }

  function renderOnboarding() {
    const overlay = document.getElementById('onboarding-modal');
    if (!overlay) return;
    overlay.classList.toggle('hidden', !state.showOnboarding);
    if (!state.showOnboarding) return;
    overlay.innerHTML = `
      <div class="modal-sheet" style="max-height:95dvh;border-radius:18px;margin:auto">
        <div class="badge cyan">ACİL DURUM OFFLINE • MOBILE PREPPER DISK v2.0</div>
        <div style="font-size:20px;font-weight:800">${t('onboardingTitle')}</div>
        <div style="font-size:13px;color:var(--text-secondary)">${t('onboardingSub')}</div>
        <div class="section-label">1. DİL SEÇİMİ (5 DİL TABANI)</div>
        <div class="grid-2">
          ${LANGUAGES.map((l) => `
            <button class="action-btn ${getLang() === l.code ? 'cyan' : ''}" data-pick-lang="${l.code}">
              ${l.flag} ${l.label}
            </button>
          `).join('')}
        </div>
        <div class="warn-banner" style="font-size:12px">
          <b>Afet Öncesi Kuralı:</b> Çekirdek (~4 MB) şimdi kilitlenir. İl haritanızı, telsiz rölelerini ve Wikipedia'yı <b>Arşiv & USB</b> sekmesinden Wi-Fi ile indirin; telefon hafızanız dolarsa <b>Harici USB-C/OTG</b> bağlayın.
        </div>
        ${!state.isStandalone ? '<button id="onb-install" class="action-btn cyan">📲 Telefona Yükle (Ana Ekrana Ekle)</button>' : ''}
        <button id="onb-finish" class="action-btn green-solid">${t('onboardingDone')}</button>
        <button id="onb-skip" class="pill-btn" style="justify-content:center">${t('onboardingSkip')}</button>
      </div>
    `;
    const onbInst = document.getElementById('onb-install');
    if (onbInst) onbInst.onclick = triggerInstallApp;
    overlay.querySelectorAll('[data-pick-lang]').forEach((btn) => {
      btn.onclick = () => {
        setLang(btn.dataset.pickLang);
        render();
      };
    });
    document.getElementById('onb-finish').onclick = () => {
      localStorage.setItem('prepper_onboarded_v1', '1');
      state.showOnboarding = false;
      Usb.requestPersistentStorage();
      render();
    };
    document.getElementById('onb-skip').onclick = () => {
      localStorage.setItem('prepper_onboarded_v1', '1');
      state.showOnboarding = false;
      render();
    };
  }

  function bindDynamicEvents() {
    document.getElementById('top-lang-btn').onclick = () => {
      state.showOnboarding = true;
      ensureHistoryGuard();
      renderOnboarding();
    };

    document.getElementById('top-status-pill').onclick = () => {
      state.vaultSubTab = 'usb';
      switchTab('vault');
    };

    document.querySelectorAll('.js-install-app').forEach((btn) => {
      btn.onclick = triggerInstallApp;
    });
    document.querySelectorAll('.js-uninstall-wipe').forEach((btn) => {
      btn.onclick = uninstallAndWipeAllData;
    });

    document.querySelectorAll('.nav-btn').forEach((btn) => {
      btn.onclick = () => switchTab(btn.dataset.tab);
    });

    // Tab 1 bindings
    document.querySelectorAll('[data-open-guide]').forEach((btn) => {
      btn.onclick = () => openGuide(btn.dataset.openGuide, 0);
    });
    const triageBtn = document.getElementById('btn-open-triage');
    if (triageBtn) triageBtn.onclick = () => openTriageModal('start');

    const medsBtn = document.getElementById('btn-open-meds-lookup');
    if (medsBtn) medsBtn.onclick = openMedsModal;

    const emToggleIce = document.getElementById('btn-em-toggle-ice');
    if (emToggleIce) {
      emToggleIce.onclick = () => {
        state.showIceEditorInEmergency = !state.showIceEditorInEmergency;
        render();
      };
    }

    const emGenIce = document.getElementById('btn-em-gen-ice');
    if (emGenIce) {
      emGenIce.onclick = () => {
        const n = document.getElementById('em-ice-name');
        if (n) {
          state.iceData = {
            name: n.value.trim(),
            blood: document.getElementById('em-ice-blood').value.trim(),
            allergy: document.getElementById('em-ice-allergy').value.trim(),
            meds: document.getElementById('em-ice-meds').value.trim(),
            contact: document.getElementById('em-ice-contact').value.trim()
          };
          localStorage.setItem('prepper_ice_v1', JSON.stringify(state.iceData));
        }
        Tools.generateIceWallpaper(state.iceData);
        state.showIceEditorInEmergency = false;
        render();
      };
    }

    const sosBtn = document.getElementById('btn-quick-sos');
    if (sosBtn) {
      sosBtn.onclick = () => {
        state.sosOn = Tools.toggleMorseSos((isOn) => {
          document.getElementById('strobe-overlay')?.classList.toggle('on', isOn);
        });
        render();
      };
    }

    const beaconBtn = document.getElementById('btn-quick-beacon');
    if (beaconBtn) beaconBtn.onclick = toggleBeaconMode;

    const whistleBtn = document.getElementById('btn-quick-whistle');
    if (whistleBtn) {
      whistleBtn.onclick = () => {
        state.whistleOn = Tools.toggleWhistle();
        render();
      };
    }

    const cprBtn = document.getElementById('btn-quick-cpr');
    if (cprBtn) {
      cprBtn.onclick = () => {
        state.cprOn = Tools.toggleCprMetronome((cnt) => {
          state.cprCount = cnt;
          const b = document.getElementById('btn-quick-cpr');
          if (b) b.textContent = `🫀 KPR ${cnt}`;
        });
        render();
      };
    }

    // Tab 2 bindings
    if (mapController) {
      mapController.destroy();
      mapController = null;
    }
    const mapCanvas = document.getElementById('offline-map-canvas');
    if (mapCanvas && MapEngine) {
      mapController = MapEngine.createMapController(mapCanvas, {
        lat: state.mapCenterLat,
        lon: state.mapCenterLon,
        zoom: state.mapZoom,
        style: state.mapStyle,
        gps: state.gps,
        headingDeg: state.headingDeg,
        targetCoord: state.targetCoord,
        pois: getFilteredPois(),
        onSelectPoi: (poi) => {
          state.userSelectedTarget = true;
          state.targetCoord = { name: poi.name, lat: poi.lat, lon: poi.lon, altM: poi.altM || 0 };
          render();
        }
      });
      MapEngine.getCachedTileCount().then((cnt) => {
        state.mapCachedCount = cnt;
        const badge = document.getElementById('map-cached-badge');
        if (badge) badge.textContent = `${cnt} karo önbellekte`;
      });
    }

    const zIn = document.getElementById('btn-map-zoom-in');
    if (zIn) zIn.onclick = () => { if (mapController) state.mapZoom = mapController.zoomIn(); };
    const zOut = document.getElementById('btn-map-zoom-out');
    if (zOut) zOut.onclick = () => { if (mapController) state.mapZoom = mapController.zoomOut(); };
    const recenterAction = () => {
      state.mapCustomCenter = false;
      state.userSelectedTarget = false;
      state.mapCenterLat = state.gps.lat;
      state.mapCenterLon = state.gps.lon;
      state.mapZoom = 14;
      selectNearestPoiToGps(true);
      render();
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (pos) => applyGpsFix(pos, true),
          () => {},
          { enableHighAccuracy: true, timeout: 10000 }
        );
      }
    };
    const recBtn = document.getElementById('btn-map-recenter');
    if (recBtn) recBtn.onclick = recenterAction;
    const topRefGpsBtn = document.getElementById('btn-top-refresh-gps');
    if (topRefGpsBtn) topRefGpsBtn.onclick = recenterAction;
    document.querySelectorAll('[data-map-style]').forEach((btn) => {
      btn.onclick = () => {
        state.mapStyle = btn.dataset.mapStyle;
        if (mapController) mapController.setStyle(state.mapStyle);
        render();
      };
    });
    const dlAreaBtn = document.getElementById('btn-download-area-tiles');
    if (dlAreaBtn && MapEngine) {
      dlAreaBtn.onclick = async () => {
        dlAreaBtn.disabled = true;
        dlAreaBtn.textContent = '⏳ Karolar indiriliyor...';
        try {
          const res = await MapEngine.downloadAreaTiles({
            centerLat: state.mapCenterLat || state.gps.lat,
            centerLon: state.mapCenterLon || state.gps.lon,
            zoomLevels: [11, 12, 13, 14],
            radiusTiles: 2,
            style: state.mapStyle,
            onProgress: ({ done, total, saved }) => {
              state.mapDownloadText = `İndiriliyor: ${done}/${total} karo (kaydedilen: ${saved})`;
              dlAreaBtn.textContent = `⏳ ${done}/${total} karo...`;
            }
          });
          state.mapCachedCount = await MapEngine.getCachedTileCount();
          state.mapDownloadText = `✅ Bölge indirildi: ${res.saved}/${res.total} karo çevrimdışı hazır! Uçak modunda çalışır.`;
        } catch (err) {
          state.mapDownloadText = '⚠️ İndirme hatası: ' + err.message;
        }
        render();
      };
    }

    const clearTilesBtn = document.getElementById('btn-clear-map-tiles');
    if (clearTilesBtn && MapEngine) {
      clearTilesBtn.onclick = async () => {
        await MapEngine.clearMapTiles();
        state.mapCachedCount = 0;
        state.mapDownloadText = 'Önbellekteki harita karoları temizlendi.';
        render();
      };
    }

    const refGpsBtn = document.getElementById('btn-refresh-gps');
    if (refGpsBtn && navigator.geolocation) {
      refGpsBtn.onclick = () => {
        navigator.geolocation.getCurrentPosition(
          (pos) => applyGpsFix(pos, true),
          (err) => alert('GPS konumu alınamadı: ' + err.message),
          { enableHighAccuracy: true, timeout: 10000 }
        );
      };
    }

    const manHeading = document.getElementById('in-manual-heading');
    if (manHeading) {
      manHeading.oninput = () => {
        state.headingDeg = Number(manHeading.value);
        state.compassSource = 'Manuel Test';
        refreshTelemetryDom();
      };
    }

    const dlPoisBtn = document.getElementById('btn-download-area-pois');
    if (dlPoisBtn && MapEngine) {
      dlPoisBtn.onclick = async () => {
        const center = mapController ? mapController.getCenter() : { lat: state.mapCenterLat || state.gps.lat, lon: state.mapCenterLon || state.gps.lon };
        dlPoisBtn.disabled = true;
        dlPoisBtn.textContent = '⏳ Gerçek noktalar çekiliyor...';
        try {
          const res = await MapEngine.downloadAreaPois({
            centerLat: center.lat,
            centerLon: center.lon,
            radiusM: 3000,
            onStatus: (msg) => { dlPoisBtn.textContent = `⏳ ${msg}`; }
          });
          state.downloadedPois = res.pois;
          localStorage.setItem('prepper_downloaded_pois_v1', JSON.stringify(res.pois));
          await Usb.writeAreaPoisToUsb(res.pois);
          state.poiFilter = 'all';
          state.poiShowAll = false;
          state.poiDownloadText = `✅ ${res.pois.length} gerçek nokta çevrimdışı kaydedildi! (Toplanma: ${res.counts.Toplanma}, Hastane: ${res.counts.Hastane}, AFAD/Kızılay: ${res.counts['AFAD/Kızılay'] || 0}, Kamu: ${res.counts.Kamu || 0}, Emniyet: ${res.counts.Emniyet}, İtfaiye: ${res.counts.İtfaiye}, Su: ${res.counts.Su})`;
        } catch (err) {
          state.poiDownloadText = '⚠️ ' + err.message;
        }
        render();
      };
    }

    const quickTrBtn = document.getElementById('btn-quick-install-tr-all');
    if (quickTrBtn) {
      quickTrBtn.onclick = async () => {
        const pack = (state.catalog && state.catalog.packs || []).find((p) => p.id === 'tr-poi-all');
        if (!pack) return;
        quickTrBtn.disabled = true;
        quickTrBtn.textContent = '⏳ Türkiye 81 İl (1.8 MB) yükleniyor...';
        try {
          state.installedPacks = await Usb.installPack(pack);
          state.packPois = await Usb.loadInstalledPoiPacks(state.catalog);
          state.libraryArticles = await Usb.loadInstalledLibraryPacks(state.catalog);
          state.userSelectedTarget = false;
          selectNearestPoiToGps(true);
          state.mapCenterLat = state.gps.lat;
          state.mapCenterLon = state.gps.lon;
          state.poiDownloadText = `✅ Türkiye 81 İl (${state.packPois.length.toLocaleString('tr-TR')} gerçek acil nokta) çevrimdışı yüklendi!`;
        } catch (err) {
          state.poiDownloadText = '⚠️ Yükleme başarısız: ' + err.message;
        }
        render();
      };
    }

    const goMapPacksBtn = document.getElementById('btn-go-map-packs');
    if (goMapPacksBtn) {
      goMapPacksBtn.onclick = () => {
        state.tab = 'vault';
        state.vaultSubTab = 'packs';
        state.packFilterLayer = 'map';
        render();
      };
    }

    const addCustomPoiBtn = document.getElementById('btn-add-custom-poi');
    if (addCustomPoiBtn) {
      addCustomPoiBtn.onclick = () => {
        const center = mapController ? mapController.getCenter() : { lat: state.gps.lat, lon: state.gps.lon };
        openModal(`
          <div class="card-title-row">
            <button class="pill-btn" id="m-close">✕ Kapat</button>
            <span class="badge orange">📌 KENDİ NOKTAMI EKLE</span>
          </div>
          <div style="font-size:18px;font-weight:800">AFAD Toplanma Alanım / Özel Nokta</div>
          <div style="font-size:12px;color:var(--text-secondary)">e-Devlet üzerinden size atanan resmi AFAD toplanma alanını, aile buluşma noktasını veya bildiğiniz bir su kaynağını çevrimdışı kaydedin.</div>
          <input id="in-cpoi-name" class="input" placeholder="Örn: Resmi AFAD Toplanma Alanım / Aile Parkı">
          <select id="in-cpoi-type" class="select">
            <option value="Toplanma">🟢 Toplanma Alanı</option>
            <option value="Hastane">🏥 Hastane</option>
            <option value="AFAD/Kızılay">🆘 AFAD / Kızılay Merkezi</option>
            <option value="Kamu">🏛️ Belediye / Kaymakamlık / Valilik</option>
            <option value="Emniyet">👮 Emniyet / Polis</option>
            <option value="İtfaiye">🚒 İtfaiye</option>
            <option value="Su">🔵 Su Kaynağı</option>
            <option value="Sağlık">🩺 Sağlık Merkezi / Eczane</option>
            <option value="Özel">🟡 Özel / Aile Buluşma Noktası</option>
          </select>
          <select id="in-cpoi-src" class="select">
            <option value="gps">🛰️ Mevcut GPS Konumumu Kullan</option>
            <option value="map">🗺️ Haritanın Şu Anki Merkezini Kullan</option>
            <option value="manual">✍️ Elle Enlem / Boylam Gir</option>
          </select>
          <div class="grid-2">
            <input id="in-cpoi-lat" class="input mono" type="number" step="0.00001" value="${state.gps.lat.toFixed(5)}" placeholder="Enlem">
            <input id="in-cpoi-lon" class="input mono" type="number" step="0.00001" value="${state.gps.lon.toFixed(5)}" placeholder="Boylam">
          </div>
          <button id="m-save-cpoi" class="action-btn green-solid">💾 Çevrimdışı Kaydet ve Yönel</button>
        `);
        document.getElementById('m-close').onclick = () => { closeModal(); render(); };
        document.getElementById('in-cpoi-src').onchange = (ev) => {
          const val = ev.target.value;
          if (val === 'gps') {
            document.getElementById('in-cpoi-lat').value = state.gps.lat.toFixed(5);
            document.getElementById('in-cpoi-lon').value = state.gps.lon.toFixed(5);
          } else if (val === 'map') {
            document.getElementById('in-cpoi-lat').value = center.lat.toFixed(5);
            document.getElementById('in-cpoi-lon').value = center.lon.toFixed(5);
          }
        };
        document.getElementById('m-save-cpoi').onclick = () => {
          const name = document.getElementById('in-cpoi-name').value.trim() || 'Özel AFAD Toplanma Noktam';
          const type = document.getElementById('in-cpoi-type').value;
          const lat = parseFloat(document.getElementById('in-cpoi-lat').value);
          const lon = parseFloat(document.getElementById('in-cpoi-lon').value);
          if (Number.isNaN(lat) || Number.isNaN(lon)) {
            alert('Geçerli enlem ve boylam girin.');
            return;
          }
          const newPoi = {
            id: `custom-${Date.now()}`,
            name,
            type,
            subType: 'Kişisel Kayıt',
            lat,
            lon,
            altM: state.gps.altM || 0,
            source: 'custom'
          };
          state.customPois.unshift(newPoi);
          localStorage.setItem('prepper_custom_pois_v1', JSON.stringify(state.customPois));
          state.targetCoord = { name: newPoi.name, lat: newPoi.lat, lon: newPoi.lon, altM: newPoi.altM };
          state.mapCenterLat = newPoi.lat;
          state.mapCenterLon = newPoi.lon;
          state.poiFilter = 'all';
          closeModal();
          render();
        };
      };
    }

    document.querySelectorAll('[data-poi-filter]').forEach((btn) => {
      btn.onclick = () => {
        state.poiFilter = btn.dataset.poiFilter;
        state.poiShowAll = false;
        state.mapCenterLat = state.gps.lat;
        state.mapCenterLon = state.gps.lon;
        state.mapCustomCenter = false;
        selectNearestPoiToGps(true);
        if (state.targetCoord) {
          const dk = Tools.haversineKm(state.gps.lat, state.gps.lon, state.targetCoord.lat, state.targetCoord.lon);
          if (state.poiFilter === 'all' || state.poiFilter === 'Toplanma') {
            state.mapZoom = 13;
          } else {
            state.mapZoom = dk > 30 ? 8 : dk > 15 ? 9 : dk > 6 ? 10 : dk > 2.5 ? 12 : 13;
          }
        }
        render();
      };
    });

    const showAllPoisBtn = document.getElementById('btn-poi-show-all');
    if (showAllPoisBtn) {
      showAllPoisBtn.onclick = () => {
        state.poiShowAll = true;
        render();
      };
    }

    document.querySelectorAll('[data-del-custom-poi]').forEach((btn) => {
      btn.onclick = (ev) => {
        ev.stopPropagation();
        const delId = btn.dataset.delCustomPoi;
        state.customPois = (state.customPois || []).filter((p) => p.id !== delId);
        localStorage.setItem('prepper_custom_pois_v1', JSON.stringify(state.customPois));
        render();
      };
    });

    document.querySelectorAll('[data-select-poi]').forEach((btn) => {
      btn.onclick = (ev) => {
        if (ev.target && ev.target.closest && ev.target.closest('[data-del-custom-poi]')) return;
        const poi = getAllPois().find((p) => p.id === btn.dataset.selectPoi);
        if (poi) {
          state.userSelectedTarget = true;
          state.mapCustomCenter = true;
          state.targetCoord = { name: poi.name, lat: poi.lat, lon: poi.lon, altM: poi.altM || 0 };
          state.mapCenterLat = poi.lat;
          state.mapCenterLon = poi.lon;
          render();
        }
      };
    });

    const iosBtn = document.getElementById('btn-ios-compass');
    if (iosBtn) iosBtn.onclick = enableIosSensors;

    const stepBtn = document.getElementById('btn-sim-step');
    if (stepBtn) stepBtn.onclick = () => { state.stepsWalked += 25; render(); };

    const acousticBtn = document.getElementById('btn-acoustic-tx');
    if (acousticBtn) {
      acousticBtn.onclick = () => {
        acousticBtn.textContent = '🔊 Telsize Çalınıyor...';
        Tools.playAcousticLocation(state.gps.lat, state.gps.lon, () => {
          acousticBtn.textContent = '📻 Telsize Ton Çal';
        });
      };
    }

    const decodeBtn = document.getElementById('btn-decode-sms');
    if (decodeBtn) {
      decodeBtn.onclick = () => {
        const val = document.getElementById('input-decode-sms').value;
        const parsed = Tools.parseCoordString(val);
        if (!parsed) return alert('Geçerli koordinat bulunamadı. Örn: 40.985, 29.055');
        state.targetCoord = { name: 'Çözülen SMS Hedefi', lat: parsed.lat, lon: parsed.lon, altM: state.gps.altM };
        render();
      };
    }

    // Tab 3 bindings
    const exportChirp = document.getElementById('btn-export-chirp');
    if (exportChirp) exportChirp.onclick = () => Tools.exportChirpCsv(Data.radioStations.repeaters);

    const inAlt = document.getElementById('in-target-alt');
    if (inAlt) {
      inAlt.oninput = () => {
        document.getElementById('horizon-out').textContent = `~${Tools.calcRadioHorizonKm(state.gps.altM, inAlt.value)} km`;
      };
    }

    const inFreq = document.getElementById('in-ant-freq');
    if (inFreq) {
      inFreq.oninput = () => {
        const a = Tools.calcAntennaCm(inFreq.value);
        document.getElementById('ant-out').textContent = `${a.quarterCm} cm`;
      };
    }

    const updateCalc = () => {
      const l = document.getElementById('in-water-l')?.value;
      const pct = document.getElementById('in-bleach-pct')?.value;
      const cl = document.getElementById('in-water-cloudy')?.value === '1';
      const out = document.getElementById('chlorine-result');
      if (out && l) {
        const res = Tools.calcChlorine(l, pct, cl);
        out.innerHTML = `Eklenecek Miktar: <b>${res.drops} Damla</b> (~${res.ml} mL) • Çalkala & 30 dk bekle`;
      }
      const rl = document.getElementById('in-rat-liters')?.value;
      const rp = document.getElementById('in-rat-people')?.value;
      const rt = document.getElementById('in-rat-temp')?.value;
      const rout = document.getElementById('ration-result');
      if (rout && rl) {
        const rres = Tools.calcRationing(rl, rp, rt);
        rout.innerHTML = `Yetme Süresi: <b>${rres.totalDays} Gün</b> (Kişi başı min. ${rres.dailyBudgetMl} mL/gün)`;
      }
      const fh = document.getElementById('in-fallout-hours')?.value || state.falloutHours;
      const fout = document.getElementById('fallout-result');
      if (fout) {
        const fres = Tools.calcFalloutDecay(fh);
        fout.innerHTML = `
          <div style="display:flex;justify-content:space-between;align-items:center">
            <span class="mono" style="font-size:18px;font-weight:800;color:${fres.statusColor}">%${fres.remainingPct} Radyasyon</span>
            <span class="badge">${fres.foldReduction}× Azaldı</span>
          </div>
          <div style="font-size:12px;font-weight:800;color:${fres.statusColor};margin-top:4px">${fres.statusLabel}</div>
          <div style="font-size:12px;color:var(--text-secondary);margin-top:4px">${fres.safeExitNote}</div>
        `;
      }
      const ka = document.getElementById('in-ki-age')?.value || state.kiAge;
      const kf = document.getElementById('in-ki-form')?.value || state.kiForm;
      state.kiAge = ka;
      state.kiForm = kf;
      const kiOut = document.getElementById('ki-dose-result');
      if (kiOut && Tools.calcIodineDose) {
        const kres = Tools.calcIodineDose(ka, kf);
        kiOut.innerHTML = `
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
            <span style="font-size:15px;font-weight:800;color:var(--cyan)">${kres.simpleAction}</span>
            <span class="badge orange mono">${kres.mg} mg KI</span>
          </div>
          <div style="font-size:12px;color:#E2E4EC;margin-top:4px;line-height:1.45">${kres.detail}</div>
          <div style="font-size:11px;color:var(--red);font-weight:700;margin-top:6px">${kres.warning}</div>
        `;
      }
    };
    ['in-water-l', 'in-bleach-pct', 'in-water-cloudy', 'in-rat-liters', 'in-rat-people', 'in-rat-temp', 'in-fallout-hours', 'in-ki-age', 'in-ki-form'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) {
        el.oninput = updateCalc;
        if (el.tagName === 'SELECT') el.onchange = updateCalc;
      }
    });
    updateCalc();

    document.querySelectorAll('[data-fallout-h]').forEach((btn) => {
      btn.onclick = () => {
        state.falloutHours = Number(btn.dataset.falloutH);
        render();
      };
    });
    const nucBtn = document.getElementById('btn-open-nuclear-guide');
    if (nucBtn) nucBtn.onclick = () => openGuide('nuclear_fallout', 0);

    const chBtn = document.getElementById('btn-chlorine-timer');
    if (chBtn) {
      chBtn.onclick = () => {
        if (chlorineInterval) {
          clearInterval(chlorineInterval);
          chlorineInterval = null;
          state.chlorineTimerSec = 0;
          render();
          return;
        }
        state.chlorineTimerSec = 1800;
        chlorineInterval = setInterval(() => {
          state.chlorineTimerSec -= 1;
          if (state.chlorineTimerSec <= 0) {
            clearInterval(chlorineInterval);
            chlorineInterval = null;
            Tools.playTone(1200, 600, 'sine', 0.5);
            alert('30 dakikalık su dezenfeksiyon süresi doldu! Su içilmeye hazır.');
          }
          const b = document.getElementById('btn-chlorine-timer');
          if (b && state.chlorineTimerSec > 0) {
            b.textContent = `⏳ Bekleme: ${Math.floor(state.chlorineTimerSec / 60)}:${String(state.chlorineTimerSec % 60).padStart(2, '0')}`;
          }
        }, 1000);
        render();
      };
    }

    const rubBtn = document.getElementById('btn-rubble-audio');
    if (rubBtn) {
      rubBtn.onclick = async () => {
        if (state.rubbleAudioOn) {
          Tools.stopRubbleAudioFilter();
          state.rubbleAudioOn = false;
          render();
        } else {
          try {
            await Tools.startRubbleAudioFilter(2.2);
            state.rubbleAudioOn = true;
            render();
          } catch (err) {
            alert('Mikrofon izni verilmedi veya cihaz desteklemiyor: ' + err.message);
          }
        }
      };
    }

    const qBtn = document.getElementById('btn-quake-alarm');
    if (qBtn) {
      qBtn.onclick = () => {
        if (state.quakeAlarmOn) {
          window.removeEventListener('devicemotion', motionHandler);
          state.quakeAlarmOn = false;
          render();
          return;
        }
        motionHandler = (ev) => {
          const a = ev.acceleration || ev.accelerationIncludingGravity;
          if (!a) return;
          const mag = Math.abs(a.x || 0) + Math.abs(a.y || 0);
          if (mag > 4.5 && !state.quakeTriggered) {
            state.quakeTriggered = true;
            Tools.playTone(2600, 1200, 'square', 0.6);
            setTimeout(() => { state.quakeTriggered = false; }, 3000);
          }
        };
        window.addEventListener('devicemotion', motionHandler);
        state.quakeAlarmOn = true;
        render();
      };
    }

    const bBtn = document.getElementById('btn-open-breath');
    if (bBtn) bBtn.onclick = openBreathModal;

    const bbBtn = document.getElementById('btn-add-blackbox');
    if (bbBtn) {
      bbBtn.onclick = () => {
        const note = document.getElementById('in-blackbox-note').value.trim();
        if (!note) return;
        state.blackbox.unshift({
          time: new Date().toLocaleTimeString('tr-TR'),
          mgrs: Tools.toMGRS(state.gps.lat, state.gps.lon),
          note
        });
        localStorage.setItem('prepper_blackbox_v1', JSON.stringify(state.blackbox));
        render();
      };
    }

    // Tab 4 bindings
    document.querySelectorAll('[data-vault-sub]').forEach((btn) => {
      btn.onclick = () => {
        state.vaultSubTab = btn.dataset.vaultSub;
        pushViewHistory(state.tab, state.vaultSubTab);
        render();
      };
    });
    const wikiSearch = document.getElementById('in-wiki-search');
    if (wikiSearch) {
      wikiSearch.oninput = () => {
        state.wikiQuery = wikiSearch.value;
        render();
        const nextInput = document.getElementById('in-wiki-search');
        if (nextInput) {
          nextInput.focus();
          nextInput.setSelectionRange(nextInput.value.length, nextInput.value.length);
        }
      };
    }
    document.querySelectorAll('[data-open-wiki]').forEach((btn) => {
      btn.onclick = () => openWikiArticleModal(btn.dataset.openWiki);
    });
    const goWikiPacks = document.getElementById('btn-go-wiki-packs');
    if (goWikiPacks) {
      goWikiPacks.onclick = () => {
        state.vaultSubTab = 'packs';
        state.packFilterLayer = 'content';
        render();
      };
    }
    const wikiOpenMedsBtn = document.getElementById('btn-wiki-open-meds');
    if (wikiOpenMedsBtn) wikiOpenMedsBtn.onclick = openMedsModal;

    const openKiwixGuideBtn = document.getElementById('btn-open-kiwix-guide');
    if (openKiwixGuideBtn) {
      openKiwixGuideBtn.onclick = () => {
        const p = (state.catalog && state.catalog.packs || []).find((x) => x.id === 'wiki-tr-all-nopic') || {
          id: 'wiki-tr-all-nopic',
          title: 'Türkçe Vikipedi TAMAMI (Resimsiz — ~2.8 GB)',
          sizeBytes: 3006477107,
          phoneEligible: true,
          kiwixDirectUrl: 'https://download.kiwix.org/zim/wikipedia/'
        };
        openDualStorageModal(p);
      };
    }

    document.querySelectorAll('[data-wiki-cat]').forEach((btn) => {
      btn.onclick = () => {
        state.wikiCatFilter = btn.dataset.wikiCat;
        render();
      };
    });

    const installAllLibraryPacks = async (btn) => {
      if (btn) {
        btn.disabled = true;
        btn.textContent = '⏳ Paketler indiriliyor...';
      }
      const libPacks = (state.catalog && state.catalog.packs || []).filter(
        (p) => p.id.startsWith('lib-') || p.id === 'wiki-tr-medicine-nopic'
      );
      for (const lp of libPacks) {
        try {
          state.installedPacks = await Usb.installPack(lp);
        } catch {}
      }
      state.libraryArticles = await Usb.loadInstalledLibraryPacks(state.catalog);
      state.packNotice = '✅ Tüm Tıp (24 bölüm) & Hayatta Kalma kütüphanesi indirildi! 📖 WİKİ OKU sekmesinde açabilirsiniz.';
      render();
      updateStorageReadout();
    };

    const quickDlLibAll = document.getElementById('btn-quick-dl-lib-all');
    if (quickDlLibAll) quickDlLibAll.onclick = () => installAllLibraryPacks(quickDlLibAll);

    const packsDlAllLibs = document.getElementById('btn-packs-dl-all-libs');
    if (packsDlAllLibs) packsDlAllLibs.onclick = () => installAllLibraryPacks(packsDlAllLibs);

    const quickDlWikiTr = document.getElementById('btn-quick-dl-wiki-tr');
    if (quickDlWikiTr) {
      quickDlWikiTr.onclick = async () => {
        const pack = (state.catalog && state.catalog.packs || []).find((p) => p.id === 'wiki-tr-medicine-nopic');
        if (!pack) return;
        state.installedPacks = await Usb.installPack(pack);
        state.libraryArticles = await Usb.loadInstalledLibraryPacks(state.catalog);
        render();
        updateStorageReadout();
      };
    }
    document.querySelectorAll('[data-dual-pack]').forEach((btn) => {
      btn.onclick = () => {
        const pack = (state.catalog && state.catalog.packs || []).find((p) => p.id === btn.dataset.dualPack);
        if (pack) openDualStorageModal(pack);
      };
    });
    const zimInput = document.getElementById('in-wiki-zim');
    if (zimInput) {
      zimInput.onchange = () => {
        Usb.mountUsbFilesFallback(zimInput.files);
        render();
      };
    }
    document.querySelectorAll('[data-verify-zim]').forEach((btn) => {
      btn.onclick = async () => {
        const usbStatus = Usb.getMountedStatus();
        const idx = usbStatus.files.findIndex((f) => f.name === btn.dataset.verifyZim);
        if (idx >= 0) {
          const res = await Usb.readSlicePreview(idx);
          if (res) alert(`${res.name} (${res.sizeMB} MB)\nBaşlık: ${res.headerHex}\n${res.note}`);
        }
      };
    });
    document.querySelectorAll('[data-pack-layer]').forEach((btn) => {
      btn.onclick = () => { state.packFilterLayer = btn.dataset.packLayer; render(); };
    });
    document.querySelectorAll('[data-pack-lang]').forEach((btn) => {
      btn.onclick = () => { state.packLangFilter = btn.dataset.packLang; render(); };
    });
    document.querySelectorAll('[data-install-pack]').forEach((btn) => {
      btn.onclick = async () => {
        const pack = state.catalog.packs.find((p) => p.id === btn.dataset.installPack);
        if (!pack) return;
        const check = await Usb.checkStorageForBytes(pack.sizeBytes);
        if (pack.sizeBytes > 20 * 1024 * 1024 || check.status === 'insufficient' || check.status === 'tight') {
          openPackSpaceCheckModal(pack, check, btn);
          return;
        }
        await executePackInstall(pack, btn);
      };
    });
    document.querySelectorAll('[data-open-pack]').forEach((el) => {
      el.onclick = (ev) => {
        if (ev.target && ev.target.closest && ev.target.closest('[data-remove-pack]')) return;
        openInstalledPack(el.dataset.openPack);
      };
    });
    document.querySelectorAll('[data-remove-pack]').forEach((btn) => {
      btn.onclick = async (ev) => {
        ev.stopPropagation();
        state.installedPacks = await Usb.removePack(btn.dataset.removePack);
        state.packPois = await Usb.loadInstalledPoiPacks(state.catalog);
        state.libraryArticles = await Usb.loadInstalledLibraryPacks(state.catalog);
        if (state.activeMapPackId === btn.dataset.removePack) {
          state.activeMapPackId = null;
          localStorage.removeItem('prepper_active_map_v1');
        }
        state.packNotice = '';
        render();
        updateStorageReadout();
      };
    });

    document.querySelectorAll('.js-pick-save-dir').forEach((btn) => {
      btn.onclick = handlePickSaveDirectory;
    });
    document.querySelectorAll('.js-pick-phone-dir').forEach((btn) => {
      btn.onclick = async () => {
        await Usb.selectPhoneStorage();
        state.usbNotice = '📱 Kayıt hedefi Telefon Dahili Hafızası olarak ayarlandı.';
        state.packNotice = state.usbNotice;
        render();
      };
    });
    document.querySelectorAll('.js-sync-all-usb').forEach((btn) => {
      btn.onclick = handleSyncAllToUsb;
    });
    document.querySelectorAll('.js-save-last-usb').forEach((btn) => {
      btn.onclick = async () => {
        if (!state.lastMobileUsbFile) return;
        await Usb.shareOrDownloadFile(state.lastMobileUsbFile.fileName, state.lastMobileUsbFile.content, 'application/json');
      };
    });
    const restoreUsbIn = document.getElementById('in-restore-usb-json');
    if (restoreUsbIn) {
      restoreUsbIn.onchange = async () => {
        const f = restoreUsbIn.files && restoreUsbIn.files[0];
        if (!f) return;
        try {
          const r = await Usb.restoreBackupFile(f);
          state.installedPacks = Usb.getInstalledMap();
          state.afadChecklistDone = JSON.parse(localStorage.getItem('prepper_afad_chk_v1') || '{}');
          state.blackbox = JSON.parse(localStorage.getItem('prepper_blackbox_v1') || '[]');
          const iceRaw = localStorage.getItem('prepper_ice_v1');
          if (iceRaw) state.iceData = JSON.parse(iceRaw);
          state.downloadedPois = JSON.parse(localStorage.getItem('prepper_downloaded_pois_v1') || '[]');
          state.customPois = JSON.parse(localStorage.getItem('prepper_custom_pois_v1') || '[]');
          state.packPois = await Usb.loadInstalledPoiPacks(state.catalog);
          state.libraryArticles = await Usb.loadInstalledLibraryPacks(state.catalog);
          state.usbNotice = r.kind === 'full'
            ? `✅ USB tam yedeği geri yüklendi (${r.restoredPacks} paket + kara kutu/çanta kayıtları).`
            : `✅ "${r.packTitle}" USB üzerinden geri yüklendi.`;
          render();
          updateStorageReadout();
        } catch (err) {
          alert('Yedek yüklenemedi: ' + err.message);
        }
      };
    }

    const usbDirBtn = document.getElementById('btn-mount-usb-dir');
    if (usbDirBtn) {
      usbDirBtn.onclick = handlePickSaveDirectory;
    }
    const usbFileIn = document.getElementById('in-usb-files');
    if (usbFileIn) {
      usbFileIn.onchange = () => {
        Usb.mountUsbFilesFallback(usbFileIn.files);
        render();
      };
    }
    document.querySelectorAll('[data-read-usb]').forEach((btn) => {
      btn.onclick = async () => {
        const res = await Usb.readSlicePreview(Number(btn.dataset.readUsb));
        if (res) alert(`${res.name} (${res.sizeMB} MB)\nBaşlık: ${res.headerHex}\n${res.note}`);
      };
    });
    const dlUsbBtn = document.getElementById('btn-dl-usb-manifest');
    if (dlUsbBtn) dlUsbBtn.onclick = () => Usb.downloadUsbManifest();

    const genIceBtn = document.getElementById('btn-gen-ice');
    if (genIceBtn) {
      genIceBtn.onclick = () => {
        state.iceData = {
          name: document.getElementById('ice-name').value.trim(),
          blood: document.getElementById('ice-blood').value.trim(),
          allergy: document.getElementById('ice-allergy').value.trim(),
          meds: document.getElementById('ice-meds').value.trim(),
          contact: document.getElementById('ice-contact').value.trim()
        };
        localStorage.setItem('prepper_ice_v1', JSON.stringify(state.iceData));
        Tools.generateIceWallpaper(state.iceData);
        render();
      };
    }

    updateStorageReadout();
  }

  return { init, switchTab };
})();

document.addEventListener('DOMContentLoaded', () => window.PrepperApp.init());
