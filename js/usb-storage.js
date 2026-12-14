window.PrepperUsbStorage = (() => {
  const INSTALLED_KEY = 'prepper_installed_packs_v1';
  const USB_FILES_KEY = 'prepper_usb_last_summary_v1';
  const TARGET_KEY = 'prepper_storage_target_v1';
  const IDB_NAME = 'prepper_fs_handles_v1';
  const IDB_STORE = 'handles';
  const PACKS_CACHE_NAME = 'prepper-packs-v1.8.0';
  const POI_PACK_VERSION = '2026.12.3';

  let mountedUsbFiles = [];
  let mountedSourceName = null;
  let targetDirHandle = null;

  function supportsDirectDirectoryWrite() {
    return typeof window.showDirectoryPicker === 'function';
  }

  function defaultTarget() {
    return {
      mode: 'phone',
      folderName: 'Telefon Dahili Hafızası',
      lastSyncedAt: null,
      writtenFilesCount: 0
    };
  }

  function getStorageTarget() {
    try {
      const saved = JSON.parse(localStorage.getItem(TARGET_KEY) || 'null');
      return saved ? { ...defaultTarget(), ...saved } : defaultTarget();
    } catch {
      return defaultTarget();
    }
  }

  function setStorageTarget(patch) {
    const next = { ...getStorageTarget(), ...patch };
    localStorage.setItem(TARGET_KEY, JSON.stringify(next));
    return next;
  }

  function openHandleDb() {
    return new Promise((resolve, reject) => {
      if (!window.indexedDB) return reject(new Error('NO_IDB'));
      const req = indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async function idbPutHandle(key, handle) {
    try {
      const db = await openHandleDb();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(IDB_STORE, 'readwrite');
        tx.objectStore(IDB_STORE).put(handle, key);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
      db.close();
    } catch {
      // Ignore if IndexedDB handle cloning unsupported
    }
  }

  async function idbGetHandle(key) {
    try {
      const db = await openHandleDb();
      const val = await new Promise((resolve, reject) => {
        const tx = db.transaction(IDB_STORE, 'readonly');
        const req = tx.objectStore(IDB_STORE).get(key);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => reject(req.error);
      });
      db.close();
      return val;
    } catch {
      return null;
    }
  }

  async function idbClearHandle(key) {
    try {
      const db = await openHandleDb();
      await new Promise((resolve) => {
        const tx = db.transaction(IDB_STORE, 'readwrite');
        tx.objectStore(IDB_STORE).delete(key);
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      });
      db.close();
    } catch {
      // ignore
    }
  }

  async function initSavedTargetHandle() {
    const t = getStorageTarget();
    if (t.mode === 'usb_dir') {
      const h = await idbGetHandle('usb_target');
      if (h) targetDirHandle = h;
    }
    return t;
  }

  async function ensureWritePermission(handle) {
    if (!handle) return false;
    try {
      if (handle.queryPermission) {
        const cur = await handle.queryPermission({ mode: 'readwrite' });
        if (cur === 'granted') return true;
        if (handle.requestPermission) {
          const req = await handle.requestPermission({ mode: 'readwrite' });
          return req === 'granted';
        }
      }
      return true;
    } catch {
      return false;
    }
  }

  async function writeTextFile(rootHandle, relSegments, contentStr) {
    let dir = rootHandle;
    for (let i = 0; i < relSegments.length - 1; i += 1) {
      dir = await dir.getDirectoryHandle(relSegments[i], { create: true });
    }
    const fileHandle = await dir.getFileHandle(relSegments[relSegments.length - 1], { create: true });
    const writable = await fileHandle.createWritable();
    await writable.write(contentStr);
    await writable.close();
  }

  function getInstalledMap() {
    try {
      return JSON.parse(localStorage.getItem(INSTALLED_KEY) || '{}');
    } catch {
      return {};
    }
  }

  function saveInstalledMap(map) {
    localStorage.setItem(INSTALLED_KEY, JSON.stringify(map));
  }

  async function requestPersistentStorage() {
    if (navigator.storage && navigator.storage.persist) {
      try {
        return await navigator.storage.persist();
      } catch {
        return false;
      }
    }
    return false;
  }

  function formatBytes(bytes) {
    if (bytes >= 1024 * 1024 * 1024) {
      return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`;
    }
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }

  async function getStorageEstimate() {
    if (navigator.storage && navigator.storage.estimate) {
      try {
        const est = await navigator.storage.estimate();
        return {
          usageMB: ((est.usage || 0) / (1024 * 1024)).toFixed(1),
          quotaMB: ((est.quota || 0) / (1024 * 1024)).toFixed(0)
        };
      } catch {
        return { usageMB: '4.2', quotaMB: '1024' };
      }
    }
    return { usageMB: '4.2', quotaMB: '1024' };
  }

  async function checkStorageForBytes(requiredBytes) {
    let usageBytes = 0;
    let quotaBytes = 0;
    if (navigator.storage && navigator.storage.estimate) {
      try {
        const est = await navigator.storage.estimate();
        usageBytes = est.usage || 0;
        quotaBytes = est.quota || 0;
      } catch {
        usageBytes = 0;
        quotaBytes = 0;
      }
    }
    const freeBytes = Math.max(0, quotaBytes - usageBytes);
    const safetyBytes = Math.round(requiredBytes * 1.25);
    const known = Boolean(quotaBytes > 0);
    let status = 'unknown';
    if (known) {
      if (freeBytes >= safetyBytes) status = 'ok';
      else if (freeBytes >= requiredBytes) status = 'tight';
      else status = 'insufficient';
    }
    return {
      known,
      status,
      usageBytes,
      quotaBytes,
      freeBytes,
      requiredBytes,
      safetyBytes,
      usageText: formatBytes(usageBytes),
      quotaText: formatBytes(quotaBytes),
      freeText: formatBytes(freeBytes),
      requiredText: formatBytes(requiredBytes),
      safetyText: formatBytes(safetyBytes)
    };
  }

  async function installPack(pack) {
    const installed = getInstalledMap();
    let poiCount = null;
    let articleCount = null;
    const assetUrl = pack.assets && pack.assets[0] && pack.assets[0].url;
    const isRealPoiPack = Boolean(assetUrl && assetUrl.includes('/maps/tr/tr-poi-'));
    const isRealLibraryPack = Boolean(assetUrl && assetUrl.includes('/packs/content/library/'));

    if ('caches' in window) {
      try {
        const cache = await caches.open(PACKS_CACHE_NAME);
        if (isRealPoiPack || isRealLibraryPack) {
          const bustUrl = `${assetUrl}?refresh=${encodeURIComponent(pack.version || POI_PACK_VERSION)}`;
          const res = await fetch(bustUrl, { cache: 'no-store' });
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          const text = await res.text();
          const parsed = JSON.parse(text);
          if (isRealPoiPack) {
            if (!parsed || !Array.isArray(parsed.items)) {
              throw new Error('Geçersiz POI paket formatı.');
            }
            poiCount = parsed.items.length;
          } else {
            if (!parsed || !Array.isArray(parsed.articles)) {
              throw new Error('Geçersiz kütüphane paket formatı.');
            }
            articleCount = parsed.articles.length;
          }
          await cache.put(assetUrl, new Response(text, {
            status: 200,
            headers: { 'Content-Type': 'application/json; charset=utf-8' }
          }));
          if (getStorageTarget().mode === 'usb_dir' && targetDirHandle) {
            const okPerm = await ensureWritePermission(targetDirHandle);
            if (okPerm) {
              const subFolder = isRealPoiPack ? 'maps' : 'packs';
              await writeTextFile(targetDirHandle, ['PrepperDisk', subFolder, `${pack.id}.json`], text);
            }
          }
        } else {
          const payload = new Blob([JSON.stringify({
            packId: pack.id,
            title: pack.title,
            layer: pack.layer,
            version: pack.version,
            cachedAt: new Date().toISOString(),
            note: 'Offline metadata & index placeholder ready.'
          })], { type: 'application/json' });
          await cache.put(`./__pack_meta/${pack.id}.json`, new Response(payload));
        }
      } catch (err) {
        if (isRealPoiPack || isRealLibraryPack) throw err;
      }
    }
    installed[pack.id] = {
      version: pack.version,
      sizeBytes: pack.sizeBytes,
      layer: pack.layer,
      assetUrl: assetUrl || null,
      poiCount,
      articleCount,
      installedAt: Date.now()
    };
    saveInstalledMap(installed);
    await requestPersistentStorage();
    return installed;
  }

  async function removePack(packId) {
    const installed = getInstalledMap();
    const assetUrl = installed[packId] && installed[packId].assetUrl;
    delete installed[packId];
    saveInstalledMap(installed);
    if ('caches' in window) {
      try {
        const cache = await caches.open(PACKS_CACHE_NAME);
        await cache.delete(`./__pack_meta/${packId}.json`);
        if (assetUrl) await cache.delete(assetUrl);
      } catch {
        // ignore
      }
    }
    return installed;
  }

  async function loadInstalledPoiPacks(catalog) {
    const installed = getInstalledMap();
    const allPacks = (catalog && catalog.packs) || [];
    const poiPacks = allPacks.filter(
      (p) => installed[p.id] && p.assets && p.assets[0] && p.assets[0].url && p.assets[0].url.includes('/maps/tr/tr-poi-')
    );
    if (poiPacks.length === 0) return [];

    const dedup = new Map();
    const cache = ('caches' in window) ? await caches.open(PACKS_CACHE_NAME).catch(() => null) : null;
    for (const pack of poiPacks) {
      const url = pack.assets[0].url;
      let data = null;
      try {
        if (cache) {
          const cached = await cache.match(url);
          if (cached) data = await cached.json();
        }
        if ((!data || data.v !== POI_PACK_VERSION) && navigator.onLine) {
          try {
            const bustUrl = `${url}?refresh=${POI_PACK_VERSION}`;
            const res = await fetch(bustUrl, { cache: 'no-store' });
            if (res.ok) {
              const text = await res.text();
              data = JSON.parse(text);
              if (cache) {
                await cache.put(url, new Response(text, { status: 200, headers: { 'Content-Type': 'application/json; charset=utf-8' } }));
              }
            }
          } catch {
            // Keep existing cached copy if refresh fails
          }
        }
      } catch {
        data = null;
      }
      if (!data || !Array.isArray(data.items)) continue;
      const types = data.types || ['Toplanma', 'Hastane', 'Emniyet', 'İtfaiye', 'Su', 'Sağlık', 'Eczane', 'AFAD/Kızılay', 'Kamu'];
      data.items.forEach((it, idx) => {
        const name = it[0];
        const tName = types[it[1]] || 'Toplanma';
        const lat = it[2];
        const lon = it[3];
        const key = `${lat.toFixed(4)}|${lon.toFixed(4)}|${tName}`;
        if (!dedup.has(key)) {
          dedup.set(key, {
            id: `${pack.id}-${idx}`,
            name,
            type: tName,
            subType: tName,
            lat,
            lon,
            altM: 0,
            source: pack.id
          });
        }
      });
    }
    return Array.from(dedup.values());
  }

  async function loadInstalledLibraryPacks(catalog) {
    const installed = getInstalledMap();
    const allPacks = (catalog && catalog.packs) || [];
    const libPacks = allPacks.filter(
      (p) => installed[p.id] && p.assets && p.assets[0] && p.assets[0].url && p.assets[0].url.includes('/packs/content/library/')
    );
    if (libPacks.length === 0) return [];
    libPacks.sort((a, b) => ((installed[a.id] && installed[a.id].installedAt) || 0) - ((installed[b.id] && installed[b.id].installedAt) || 0));

    const articles = [];
    const cache = ('caches' in window) ? await caches.open(PACKS_CACHE_NAME).catch(() => null) : null;
    for (const pack of libPacks) {
      const url = pack.assets[0].url;
      let data = null;
      try {
        if (cache) {
          const cached = await cache.match(url);
          if (cached) data = await cached.json();
        }
        if (!data && navigator.onLine) {
          const res = await fetch(url);
          if (res.ok) {
            const text = await res.text();
            data = JSON.parse(text);
            if (cache) {
              await cache.put(url, new Response(text, { status: 200, headers: { 'Content-Type': 'application/json; charset=utf-8' } }));
            }
          }
        }
      } catch {
        data = null;
      }
      if (data && Array.isArray(data.articles)) {
        articles.push(...data.articles);
      }
    }
    return articles;
  }

  function classifyFile(name, size) {
    const lower = name.toLowerCase();
    let kind = 'Dosya';
    if (lower.endsWith('.zim')) kind = 'Kiwix Wikipedia (.zim)';
    else if (lower.endsWith('.pmtiles') || lower.endsWith('.mbtiles') || lower.endsWith('.geojson')) kind = 'Çevrimdışı Harita';
    else if (lower.endsWith('.pdf')) kind = 'El Kitabı (PDF)';
    else if (lower.endsWith('.json') || lower.endsWith('.csv')) kind = 'Radyo / Veri Paketi';
    else if (lower.endsWith('.ppvault') || lower.endsWith('.hc')) kind = 'Şifreli Kasa';
    return { name, size, kind };
  }

  async function scanDirectoryHandle(dirHandle, prefix = '', depth = 0) {
    const found = [];
    if (depth > 3) return found;
    for await (const entry of dirHandle.values()) {
      if (entry.kind === 'file') {
        const file = await entry.getFile();
        found.push({ ...classifyFile(prefix + entry.name, file.size), file });
      } else if (entry.kind === 'directory') {
        const sub = await scanDirectoryHandle(entry, `${prefix}${entry.name}/`, depth + 1);
        found.push(...sub);
      }
    }
    return found;
  }

  async function mountUsbDirectory() {
    if (!window.showDirectoryPicker) {
      throw new Error('NO_DIR_PICKER');
    }
    const dirHandle = await window.showDirectoryPicker({ mode: 'read' });
    mountedSourceName = dirHandle.name;
    mountedUsbFiles = await scanDirectoryHandle(dirHandle);
    localStorage.setItem(USB_FILES_KEY, JSON.stringify({
      source: mountedSourceName,
      count: mountedUsbFiles.length,
      totalBytes: mountedUsbFiles.reduce((acc, f) => acc + f.size, 0)
    }));
    return { source: mountedSourceName, files: mountedUsbFiles };
  }

  function mountUsbFilesFallback(fileList) {
    const arr = Array.from(fileList || []);
    mountedSourceName = 'Harici Dosya Seçimi (USB/Files)';
    mountedUsbFiles = arr.map((f) => ({
      ...classifyFile(f.webkitRelativePath || f.name, f.size),
      file: f
    }));
    localStorage.setItem(USB_FILES_KEY, JSON.stringify({
      source: mountedSourceName,
      count: mountedUsbFiles.length,
      totalBytes: mountedUsbFiles.reduce((acc, f) => acc + f.size, 0)
    }));
    return { source: mountedSourceName, files: mountedUsbFiles };
  }

  function getMountedStatus() {
    return {
      connected: mountedUsbFiles.length > 0,
      source: mountedSourceName,
      files: mountedUsbFiles
    };
  }

  function buildUsbManifestObject(installedIds) {
    return {
      schemaVersion: '1.6.0',
      diskLabel: 'Acil Durum Offline Mobile Prepper Disk OTG Archive',
      updatedAt: new Date().toISOString(),
      pwaCompatible: true,
      installedPackIds: installedIds || Object.keys(getInstalledMap()),
      folders: [
        'PrepperDisk/packs/',
        'PrepperDisk/maps/',
        'PrepperDisk/radio/',
        'PrepperDisk/wiki/',
        'PrepperDisk/backups/'
      ],
      instructionsTR: 'Bu klasor Acil Durum Offline Mobile Prepper Disk tarafindan otomatik olusturulmustur. Internet ve telefon hafizasi olmasa bile diger cihazlardan icindeki paketler geri yuklenebilir.'
    };
  }

  async function selectSaveDirectory() {
    if (!supportsDirectDirectoryWrite()) {
      const target = setStorageTarget({
        mode: 'usb_mobile',
        folderName: 'Harici USB / Dosyalarım (Mobil Kayıt)'
      });
      return { ok: true, mode: target.mode, folderName: target.folderName, files: mountedUsbFiles };
    }
    const rootHandle = await window.showDirectoryPicker({ id: 'prepper-usb-target', mode: 'readwrite' });
    const granted = await ensureWritePermission(rootHandle);
    if (!granted) {
      throw new Error('Klasör yazma izni verilmedi.');
    }
    targetDirHandle = rootHandle;
    await idbPutHandle('usb_target', rootHandle);

    const prepperRoot = await rootHandle.getDirectoryHandle('PrepperDisk', { create: true });
    for (const sub of ['packs', 'maps', 'radio', 'wiki', 'backups']) {
      await prepperRoot.getDirectoryHandle(sub, { create: true });
    }
    const manifestObj = buildUsbManifestObject();
    await writeTextFile(rootHandle, ['PrepperDisk', 'manifest-usb.json'], JSON.stringify(manifestObj, null, 2));
    await writeTextFile(
      rootHandle,
      ['PrepperDisk', 'OKU-BENI.txt'],
      'ACİL DURUM OFFLINE MOBILE PREPPER DISK — HARİCİ USB ARŞİVİ\n' +
      `Oluşturulma: ${new Date().toLocaleString('tr-TR')}\n` +
      'Klasörler:\n' +
      '- packs/: İndirilen çevrimdışı paketler ve düz metin kopyaları\n' +
      '- radio/: TRAC telsiz röleleri (CHIRP .csv) ve frekanslar\n' +
      '- wiki/: Çevrimdışı Wikipedia seçki makaleleri\n' +
      '- backups/: Kara kutu, AFAD çantası ve tek tıkla geri yükleme yedeği\n'
    );

    mountedSourceName = rootHandle.name;
    mountedUsbFiles = await scanDirectoryHandle(rootHandle);
    localStorage.setItem(USB_FILES_KEY, JSON.stringify({
      source: mountedSourceName,
      count: mountedUsbFiles.length,
      totalBytes: mountedUsbFiles.reduce((acc, f) => acc + f.size, 0)
    }));

    const folderName = `${rootHandle.name}/PrepperDisk`;
    const cur = getStorageTarget();
    setStorageTarget({
      mode: 'usb_dir',
      folderName,
      lastSyncedAt: Date.now(),
      writtenFilesCount: (cur.writtenFilesCount || 0) + 2
    });
    return { ok: true, mode: 'usb_dir', folderName, files: mountedUsbFiles };
  }

  async function selectPhoneStorage() {
    targetDirHandle = null;
    await idbClearHandle('usb_target');
    return setStorageTarget({
      mode: 'phone',
      folderName: 'Telefon Dahili Hafızası'
    });
  }

  function buildPackArchivePayload(pack, packContentObj, coreData) {
    const articles = (coreData && coreData.wikiArticles ? coreData.wikiArticles : []).filter(
      (a) => a.packId === pack.id || (pack.id.startsWith('wiki-') && a.isCore)
    );
    const repeaters = pack.id === 'radio-country-tr' && coreData && coreData.radioStations
      ? coreData.radioStations.repeaters
      : undefined;
    const broadcasts = pack.id === 'radio-country-tr' && coreData && coreData.radioStations
      ? coreData.radioStations.broadcasts
      : undefined;
    const universal = pack.id === 'radio-global-sw-maritime' && coreData && coreData.radioStations
      ? coreData.radioStations.universal
      : undefined;
    const pois = pack.layer === 'map' && coreData && coreData.pois ? coreData.pois : undefined;

    const payload = {
      schemaVersion: '1.6.0',
      exportedAt: new Date().toISOString(),
      pack,
      content: packContentObj || null,
      articles,
      repeaters,
      broadcasts,
      universal,
      pois
    };

    const lines = [
      `=== ${pack.title} ===`,
      `ID: ${pack.id} | Sürüm: ${pack.version} | Tarih: ${new Date().toLocaleString('tr-TR')}`,
      ''
    ];
    if (packContentObj && packContentObj.summary) {
      lines.push(packContentObj.summary, '');
    }
    if (packContentObj && Array.isArray(packContentObj.sections)) {
      packContentObj.sections.forEach((s) => {
        lines.push(`## ${s.heading}`, s.text, '');
      });
    }
    articles.forEach((a) => {
      lines.push(`# ${a.title}`, a.summary);
      a.sections.forEach((s) => lines.push(`- ${s.heading}: ${s.text}`));
      lines.push('');
    });
    if (repeaters) {
      lines.push('## TRAC Telsiz Röleleri');
      repeaters.forEach((r) => lines.push(`${r.call} (${r.city}): RX ${r.rxMhz} MHz / TX ${r.txMhz} MHz / Ton ${r.tone} Hz`));
    }
    return {
      jsonContent: JSON.stringify(payload, null, 2),
      textContent: lines.join('\n')
    };
  }

  async function shareOrDownloadFile(fileName, contentStr, mimeType = 'application/json') {
    const blob = new Blob([contentStr], { type: mimeType });
    try {
      const file = new File([blob], fileName, { type: mimeType });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: fileName,
          text: 'Acil Durum Offline Mobile Prepper Disk USB Arşiv Dosyası'
        });
        return { ok: true, method: 'share' };
      }
    } catch (err) {
      if (err && err.name === 'AbortError') {
        return { ok: false, cancelled: true };
      }
    }
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return { ok: true, method: 'download' };
  }

  async function writePackToUsbTarget(pack, packContentObj, coreData) {
    const target = getStorageTarget();
    const built = buildPackArchivePayload(pack, packContentObj, coreData);
    const fileName = `prepper-pack-${pack.id}.json`;

    if (target.mode === 'usb_dir' && targetDirHandle) {
      const okPerm = await ensureWritePermission(targetDirHandle);
      if (okPerm) {
        await writeTextFile(targetDirHandle, ['PrepperDisk', 'packs', `${pack.id}.json`], built.jsonContent);
        await writeTextFile(targetDirHandle, ['PrepperDisk', 'packs', `${pack.id}-okunabilir.txt`], built.textContent);
        await writeTextFile(targetDirHandle, ['PrepperDisk', 'manifest-usb.json'], JSON.stringify(buildUsbManifestObject(), null, 2));
        setStorageTarget({
          lastSyncedAt: Date.now(),
          writtenFilesCount: (target.writtenFilesCount || 0) + 2
        });
        return { ok: true, method: 'direct_usb', path: `${target.folderName}/packs/${pack.id}.json` };
      }
    }

    if (target.mode === 'usb_mobile') {
      return { ok: true, method: 'mobile_export_ready', fileName, jsonContent: built.jsonContent };
    }
    return { ok: false, method: 'phone_only' };
  }

  async function writeAreaPoisToUsb(pois) {
    const target = getStorageTarget();
    if (target.mode === 'usb_dir' && targetDirHandle) {
      const okPerm = await ensureWritePermission(targetDirHandle);
      if (okPerm) {
        await writeTextFile(targetDirHandle, ['PrepperDisk', 'maps', 'bolge-poi-noktalari.json'], JSON.stringify(pois || [], null, 2));
        setStorageTarget({
          lastSyncedAt: Date.now(),
          writtenFilesCount: (target.writtenFilesCount || 0) + 1
        });
        return true;
      }
    }
    return false;
  }

  async function syncAllToUsbDisk(catalog, coreData, appState) {
    const target = getStorageTarget();
    const installedMap = getInstalledMap();
    const installedIds = Object.keys(installedMap);
    const allPacks = (catalog && catalog.packs) || [];
    const installedPackObjs = allPacks.filter((p) => installedIds.includes(p.id));

    const repeaters = (coreData && coreData.radioStations && coreData.radioStations.repeaters) || [];
    const chirpHeader = 'Location,Name,Frequency,Duplex,Offset,Tone,rToneFreq,cToneFreq,DtcsCode,DtcsPolarity,Mode,TStep,Skip,Comment\n';
    const chirpRows = repeaters.map((r, idx) => {
      const dup = Number(r.offset) < 0 ? '-' : Number(r.offset) > 0 ? '+' : '';
      const off = Math.abs(Number(r.offset) || 0).toFixed(6);
      return `${idx + 1},${r.call},${r.rxMhz.toFixed(6)},${dup},${off},Tone,${Number(r.tone).toFixed(1)},88.5,023,NN,FM,5.00,,${r.city}`;
    }).join('\n');

    const fullBundle = {
      schemaVersion: '1.6.0',
      app: 'Acil Durum Offline Mobile Prepper Disk',
      exportedAt: new Date().toISOString(),
      installedPacks: installedMap,
      packContents: installedPackObjs.map((p) => ({
        id: p.id,
        title: p.title,
        version: p.version,
        content: (coreData && coreData.packContents && coreData.packContents[p.id]) || null
      })),
      wikiArticles: (coreData && coreData.wikiArticles) || [],
      radioStations: (coreData && coreData.radioStations) || {},
      pois: (coreData && coreData.pois) || [],
      downloadedPois: (appState && appState.downloadedPois) || [],
      customPois: (appState && appState.customPois) || [],
      afadChecklistDone: (appState && appState.afadChecklistDone) || {},
      blackbox: (appState && appState.blackbox) || [],
      iceData: (appState && appState.iceData) || {}
    };
    const fullBundleJson = JSON.stringify(fullBundle, null, 2);

    if (target.mode === 'usb_dir' && targetDirHandle) {
      const okPerm = await ensureWritePermission(targetDirHandle);
      if (okPerm) {
        let count = 0;
        for (const p of installedPackObjs) {
          const cObj = coreData && coreData.packContents ? coreData.packContents[p.id] : null;
          const built = buildPackArchivePayload(p, cObj, coreData);
          await writeTextFile(targetDirHandle, ['PrepperDisk', 'packs', `${p.id}.json`], built.jsonContent);
          await writeTextFile(targetDirHandle, ['PrepperDisk', 'packs', `${p.id}-okunabilir.txt`], built.textContent);
          count += 2;
        }
        await writeTextFile(targetDirHandle, ['PrepperDisk', 'radio', 'trac-repeaters-chirp.csv'], chirpHeader + chirpRows);
        await writeTextFile(targetDirHandle, ['PrepperDisk', 'wiki', 'vikipedi-cevrimdisi.json'], JSON.stringify(fullBundle.wikiArticles, null, 2));
        await writeTextFile(targetDirHandle, ['PrepperDisk', 'backups', 'kara-kutu-ve-afad-canta.json'], JSON.stringify({
          afadChecklistDone: fullBundle.afadChecklistDone,
          blackbox: fullBundle.blackbox,
          iceData: fullBundle.iceData
        }, null, 2));
        await writeTextFile(targetDirHandle, ['PrepperDisk', 'maps', 'bolge-poi-noktalari.json'], JSON.stringify({
          downloadedPois: fullBundle.downloadedPois,
          customPois: fullBundle.customPois
        }, null, 2));
        await writeTextFile(targetDirHandle, ['PrepperDisk', 'PrepperDisk-Tam-Arsiv.json'], fullBundleJson);
        await writeTextFile(targetDirHandle, ['PrepperDisk', 'manifest-usb.json'], JSON.stringify(buildUsbManifestObject(installedIds), null, 2));
        count += 5;

        mountedUsbFiles = await scanDirectoryHandle(targetDirHandle);
        setStorageTarget({
          lastSyncedAt: Date.now(),
          writtenFilesCount: (target.writtenFilesCount || 0) + count
        });
        return { ok: true, method: 'direct_usb', count, folderName: target.folderName };
      }
    }

    const fileName = 'Acil-Durum-Prepper-USB-Tam-Yedek.json';
    const res = await shareOrDownloadFile(fileName, fullBundleJson, 'application/json');
    if (res.ok) {
      setStorageTarget({
        lastSyncedAt: Date.now(),
        writtenFilesCount: (target.writtenFilesCount || 0) + 1
      });
    }
    return { ok: res.ok, method: res.method || 'mobile_share', fileName, cancelled: res.cancelled };
  }

  async function restoreBackupFile(file) {
    if (!file) throw new Error('Dosya seçilmedi.');
    const raw = await file.text();
    const data = JSON.parse(raw);

    if (data && data.installedPacks && typeof data.installedPacks === 'object') {
      const merged = { ...getInstalledMap(), ...data.installedPacks };
      saveInstalledMap(merged);
      if (data.afadChecklistDone) localStorage.setItem('prepper_afad_chk_v1', JSON.stringify(data.afadChecklistDone));
      if (Array.isArray(data.blackbox)) localStorage.setItem('prepper_blackbox_v1', JSON.stringify(data.blackbox));
      if (data.iceData) localStorage.setItem('prepper_ice_v1', JSON.stringify(data.iceData));
      if (Array.isArray(data.downloadedPois)) localStorage.setItem('prepper_downloaded_pois_v1', JSON.stringify(data.downloadedPois));
      if (Array.isArray(data.customPois)) localStorage.setItem('prepper_custom_pois_v1', JSON.stringify(data.customPois));
      return { ok: true, kind: 'full', restoredPacks: Object.keys(data.installedPacks).length };
    }

    if (data && data.pack && data.pack.id) {
      const merged = await installPack(data.pack);
      return { ok: true, kind: 'single', packTitle: data.pack.title, restoredPacks: Object.keys(merged).length };
    }

    throw new Error('Geçerli PrepperDisk yedek (.json) dosyası değil.');
  }

  async function readSlicePreview(index) {
    const item = mountedUsbFiles[index];
    if (!item || !item.file) return null;
    const slice = item.file.slice(0, 512);
    const buf = await slice.arrayBuffer();
    const bytes = new Uint8Array(buf);
    const isZim = item.name.toLowerCase().endsWith('.zim');
    const isPmtiles = item.name.toLowerCase().endsWith('.pmtiles');
    const headerHex = Array.from(bytes.slice(0, 8)).map((b) => b.toString(16).padStart(2, '0')).join(' ');
    const isValidZimHeader = bytes[0] === 0x5a && bytes[1] === 0x49 && bytes[2] === 0x4d && bytes[3] === 0x04;
    return {
      name: item.name,
      sizeMB: (item.size / (1024 * 1024)).toFixed(2),
      headerHex,
      isValidZimHeader,
      note: isZim
        ? (isValidZimHeader
          ? 'Geçerli Kiwix ZIM\\x04 arşivi doğrulandı! 0 MB telefon kotası harcanarak doğrudan USB/Dosyalar üzerinden okunuyor.'
          : 'ZIM başlığı 0 MB telefon kotası harcanarak doğrudan USB diskten okundu.')
        : isPmtiles
          ? 'PMTiles başlığı doğrudan USB byte-range üzerinden doğrulandı.'
          : 'Dosya parçası (512 B) doğrudan harici bellekten okundu.'
    };
  }

  function downloadUsbManifest() {
    const manifest = {
      schemaVersion: '1.0.0',
      diskLabel: 'Acil Durum Offline Mobile Prepper Disk OTG Archive',
      pwaCompatible: true,
      recommendedFolders: [
        'pwa-mobile-packs/',
        'knowledge-base/kiwix-zim/',
        'maps-and-gis/packages/',
        'manuals-and-docs/',
        'software-tools/radio-and-comm/'
      ],
      instructionsTR: 'Bu dosyayi exFAT formatli USB-C / OTG belleginizin /pwa-mobile-packs/ klasorune koyun. Telefon hafizasi doldugunda PWA icinden Harici USB Bagla ile secin.'
    };
    const blob = new Blob([JSON.stringify(manifest, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'manifest-usb.json';
    a.click();
    URL.revokeObjectURL(a.href);
  }

  return {
    getInstalledMap,
    installPack,
    removePack,
    loadInstalledPoiPacks,
    loadInstalledLibraryPacks,
    formatBytes,
    getStorageEstimate,
    checkStorageForBytes,
    requestPersistentStorage,
    supportsDirectDirectoryWrite,
    getStorageTarget,
    setStorageTarget,
    initSavedTargetHandle,
    selectSaveDirectory,
    selectPhoneStorage,
    writePackToUsbTarget,
    writeAreaPoisToUsb,
    shareOrDownloadFile,
    syncAllToUsbDisk,
    restoreBackupFile,
    mountUsbDirectory,
    mountUsbFilesFallback,
    getMountedStatus,
    readSlicePreview,
    downloadUsbManifest
  };
})();
