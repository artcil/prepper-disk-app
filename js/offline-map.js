window.PrepperOfflineMap = (() => {
  const TILE_CACHE = 'prepper-map-tiles-v2';
  const TILE_SIZE = 256;

  const OVERPASS_MIRRORS = [
    'https://overpass.openstreetmap.fr/api/interpreter',
    'https://overpass-api.de/api/interpreter',
    'https://lz4.overpass-api.de/api/interpreter',
    'https://z.overpass-api.de/api/interpreter'
  ];

  const STYLES = {
    street: {
      label: '☀️ Sokak',
      url: (z, x, y) => `https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/${z}/${y}/${x}`,
      bg: '#16181D'
    },
    dark: {
      label: '🌑 Koyu',
      url: (z, x, y) => `https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/${z}/${y}/${x}`,
      bg: '#181A20'
    },
    topo: {
      label: '⛰️ Topoğrafya',
      url: (z, x, y) => `https://a.tile.opentopomap.org/${z}/${x}/${y}.png`,
      bg: '#121512'
    },
    satellite: {
      label: '🛰️ Uydu',
      url: (z, x, y) => `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${y}/${x}`,
      bg: '#080B0E'
    }
  };

  function lonToTileX(lon, z) {
    return ((lon + 180) / 360) * Math.pow(2, z);
  }

  function latToTileY(lat, z) {
    const rad = (lat * Math.PI) / 180;
    return ((1 - Math.log(Math.tan(rad) + 1 / Math.cos(rad)) / Math.PI) / 2) * Math.pow(2, z);
  }

  function tileXToLon(x, z) {
    return (x / Math.pow(2, z)) * 360 - 180;
  }

  function tileYToLat(y, z) {
    const n = Math.PI - (2 * Math.PI * y) / Math.pow(2, z);
    return (180 / Math.PI) * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n)));
  }

  function buildTileUrls({ centerLat, centerLon, zoomLevels = [11, 12, 13, 14], radiusTiles = 2, style = 'dark' }) {
    const st = STYLES[style] || STYLES.dark;
    const urls = [];
    for (const z of zoomLevels) {
      const cx = Math.floor(lonToTileX(centerLon, z));
      const cy = Math.floor(latToTileY(centerLat, z));
      const r = z <= 11 ? 1 : z === 12 ? 2 : radiusTiles;
      const maxT = Math.pow(2, z) - 1;
      for (let dx = -r; dx <= r; dx += 1) {
        for (let dy = -r; dy <= r; dy += 1) {
          const tx = Math.max(0, Math.min(maxT, cx + dx));
          const ty = Math.max(0, Math.min(maxT, cy + dy));
          urls.push(st.url(z, tx, ty));
        }
      }
    }
    return [...new Set(urls)];
  }

  async function downloadAreaTiles({ centerLat, centerLon, zoomLevels = [11, 12, 13, 14], radiusTiles = 2, style = 'dark', onProgress }) {
    if (!('caches' in window)) {
      throw new Error('Tarayıcı önbelleği (HTTPS) bu ortamda kullanılamıyor.');
    }
    const cache = await caches.open(TILE_CACHE);
    const urls = buildTileUrls({ centerLat, centerLon, zoomLevels, radiusTiles, style });
    let done = 0;
    let saved = 0;
    const batchSize = 6;

    for (let i = 0; i < urls.length; i += batchSize) {
      const batch = urls.slice(i, i + batchSize);
      await Promise.all(
        batch.map(async (url) => {
          try {
            const existing = await cache.match(url);
            if (existing) {
              saved += 1;
            } else {
              const res = await fetch(url, { mode: 'cors' });
              if (res && res.ok) {
                await cache.put(url, res.clone());
                saved += 1;
              }
            }
          } catch {
            // Skip failed tile offline
          } finally {
            done += 1;
            if (onProgress) onProgress({ done, total: urls.length, saved });
          }
        })
      );
    }
    return { total: urls.length, saved };
  }

  async function getCachedTileCount() {
    if (!('caches' in window)) return 0;
    try {
      const cache = await caches.open(TILE_CACHE);
      const keys = await cache.keys();
      return keys.length;
    } catch {
      return 0;
    }
  }

  async function clearMapTiles() {
    if (!('caches' in window)) return;
    await caches.delete(TILE_CACHE);
  }

  function approxDistMeters(lat1, lon1, lat2, lon2) {
    const dLat = (lat2 - lat1) * 111320;
    const dLon = (lon2 - lon1) * 111320 * Math.cos((lat1 * Math.PI) / 180);
    return Math.hypot(dLat, dLon);
  }

  function classifyOsmElement(el) {
    const t = el.tags || {};
    const rawName = t.name || t['name:tr'] || t['name:en'] || '';
    const nl = rawName.toLowerCase();
    const am = t.amenity || '';
    if (
      t.healthcare === 'blood_donation'
      || ((/\bafad\b/.test(nl) || nl.includes('il afet') || /\bakom\b/.test(nl)) && !nl.includes('yer hareketi'))
      || ((nl.includes('kızılay') || nl.includes('kizilay')) && /(şube|sube|merkez|kan|afet|toplum|başkan|baskan)/.test(nl))
    ) {
      return { type: 'AFAD/Kızılay', subType: 'AFAD / Kızılay', name: rawName || 'AFAD / Kızılay Merkezi', priority: 1 };
    }
    if (am === 'townhall' || (t.office === 'government' && /(belediye|kaymakam|valili)/i.test(rawName))) {
      return { type: 'Kamu', subType: 'Belediye / Kaymakamlık', name: rawName || 'Belediye / Kaymakamlık', priority: 1 };
    }
    if (t.emergency === 'assembly_point') {
      return { type: 'Toplanma', subType: 'Toplanma Alanı', name: rawName || 'Afet Toplanma Alanı', priority: 1 };
    }
    if (am === 'hospital') {
      return { type: 'Hastane', subType: 'Hastane', name: rawName || 'Hastane', priority: 1 };
    }
    if (am === 'police') {
      return { type: 'Emniyet', subType: 'Emniyet / Polis', name: rawName || 'Emniyet / Polis Merkezi', priority: 1 };
    }
    if (am === 'fire_station') {
      return { type: 'İtfaiye', subType: 'İtfaiye', name: rawName || 'İtfaiye İstasyonu', priority: 1 };
    }
    if (am === 'drinking_water' || t.natural === 'spring') {
      return { type: 'Su', subType: 'İçme Suyu / Çeşme', name: rawName || 'İçme Suyu / Çeşme', priority: 1 };
    }
    if (am === 'clinic') {
      return { type: 'Sağlık', subType: 'Sağlık Merkezi', name: rawName || 'Sağlık Merkezi', priority: 2 };
    }
    if (t.leisure === 'park' && rawName) {
      return { type: 'Toplanma', subType: 'Açık Alan / Park', name: rawName, priority: 2 };
    }
    if (am === 'pharmacy') {
      return { type: 'Eczane', subType: 'Eczane', name: rawName || 'Eczane', priority: 3 };
    }
    return null;
  }

  async function downloadAreaPois({ centerLat, centerLon, radiusM = 3000, onStatus }) {
    const lat = Number(centerLat).toFixed(5);
    const lon = Number(centerLon).toFixed(5);
    const parkR = Math.min(radiusM, 2500);
    const query = `[out:json][timeout:12];(nwr["amenity"~"^(hospital|clinic|pharmacy|police|fire_station|drinking_water|townhall)$"](around:${radiusM},${lat},${lon});nwr["office"="government"](around:${radiusM},${lat},${lon});nwr["healthcare"="blood_donation"](around:${radiusM},${lat},${lon});nwr["emergency"="assembly_point"](around:${radiusM},${lat},${lon});nwr["natural"="spring"](around:${radiusM},${lat},${lon});way["leisure"="park"]["name"](around:${parkR},${lat},${lon}););out center;`;

    let lastErr = null;
    for (let i = 0; i < OVERPASS_MIRRORS.length; i += 1) {
      const url = OVERPASS_MIRRORS[i];
      if (onStatus) onStatus(`Sunucu ${i + 1}/${OVERPASS_MIRRORS.length} sorgulanıyor...`);
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 12000);
      try {
        const res = await fetch(url, {
          method: 'POST',
          mode: 'cors',
          signal: ctrl.signal,
          headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
          body: 'data=' + encodeURIComponent(query)
        });
        clearTimeout(timer);
        if (!res.ok) {
          lastErr = new Error(`HTTP ${res.status}`);
          continue;
        }
        const data = await res.json();
        if (!data || !Array.isArray(data.elements)) {
          lastErr = new Error('Geçersiz OSM yanıtı');
          continue;
        }

        const dedup = new Map();
        data.elements.forEach((el) => {
          const pLat = el.lat != null ? el.lat : (el.center && el.center.lat);
          const pLon = el.lon != null ? el.lon : (el.center && el.center.lon);
          if (typeof pLat !== 'number' || typeof pLon !== 'number') return;
          const cls = classifyOsmElement(el);
          if (!cls) return;
          const distM = approxDistMeters(centerLat, centerLon, pLat, pLon);
          const key = `${cls.name.trim().toLowerCase()}|${cls.type}`;
          const existing = dedup.get(key);
          if (!existing || distM < existing._distM) {
            dedup.set(key, {
              id: `osm-${el.type}-${el.id}`,
              name: cls.name,
              type: cls.type,
              subType: cls.subType,
              lat: Number(pLat.toFixed(6)),
              lon: Number(pLon.toFixed(6)),
              altM: 0,
              source: 'osm',
              _priority: cls.priority,
              _distM: distM
            });
          }
        });

        const sortedAll = Array.from(dedup.values()).sort((a, b) => a._distM - b._distM);
        let pharmacyCount = 0;
        let parkCount = 0;
        const capped = [];
        for (const item of sortedAll) {
          if (item.subType === 'Eczane') {
            if (pharmacyCount >= 25) continue;
            pharmacyCount += 1;
          } else if (item.subType === 'Açık Alan / Park') {
            if (parkCount >= 35) continue;
            parkCount += 1;
          }
          const { _priority, _distM, ...clean } = item;
          capped.push(clean);
          if (capped.length >= 220) break;
        }

        const counts = { Toplanma: 0, Hastane: 0, Emniyet: 0, İtfaiye: 0, Su: 0, Sağlık: 0, Eczane: 0, 'AFAD/Kızılay': 0, Kamu: 0 };
        capped.forEach((p) => {
          if (counts[p.type] != null) counts[p.type] += 1;
        });
        return { pois: capped, mirror: url, counts };
      } catch (err) {
        clearTimeout(timer);
        lastErr = err;
      }
    }
    throw new Error('OpenStreetMap sunucuları şu an yoğun; birkaç saniye sonra tekrar deneyin.' + (lastErr ? ` (${lastErr.message})` : ''));
  }

  function createMapController(canvas, initialOpts = {}) {
    let centerLat = initialOpts.lat ?? 40.99281;
    let centerLon = initialOpts.lon ?? 29.02714;
    let zoom = initialOpts.zoom ?? 13;
    let style = initialOpts.style ?? 'dark';
    let overlay = {
      gps: initialOpts.gps || null,
      headingDeg: initialOpts.headingDeg || 0,
      targetCoord: initialOpts.targetCoord || null,
      pois: initialOpts.pois || []
    };
    const onSelectPoi = initialOpts.onSelectPoi || null;

    const imgCache = new Map();
    const loadingSet = new Set();
    let destroyed = false;
    let rafId = null;

    function requestDraw() {
      if (destroyed || rafId) return;
      rafId = requestAnimationFrame(() => {
        rafId = null;
        draw();
      });
    }

    async function loadTileImage(url) {
      if (imgCache.has(url) || loadingSet.has(url)) return;
      loadingSet.add(url);
      try {
        let blobUrl = null;
        if ('caches' in window) {
          const cache = await caches.open(TILE_CACHE);
          const cached = await cache.match(url);
          if (cached) {
            const b = await cached.blob();
            blobUrl = URL.createObjectURL(b);
          } else if (navigator.onLine) {
            const res = await fetch(url, { mode: 'cors' });
            if (res && res.ok) {
              await cache.put(url, res.clone());
              const b = await res.blob();
              blobUrl = URL.createObjectURL(b);
            }
          }
        }
        if (blobUrl) {
          const img = new Image();
          img.onload = () => {
            imgCache.set(url, img);
            requestDraw();
          };
          img.onerror = () => {
            imgCache.set(url, 'ERR');
            URL.revokeObjectURL(blobUrl);
          };
          img.src = blobUrl;
        } else {
          const img = new Image();
          img.crossOrigin = 'anonymous';
          img.onload = () => {
            imgCache.set(url, img);
            requestDraw();
          };
          img.onerror = () => { imgCache.set(url, 'ERR'); };
          img.src = url;
        }
      } catch {
        imgCache.set(url, 'ERR');
      } finally {
        loadingSet.delete(url);
      }
    }

    function latLonToScreen(lat, lon, w, h) {
      const cx = lonToTileX(centerLon, zoom);
      const cy = latToTileY(centerLat, zoom);
      const px = lonToTileX(lon, zoom);
      const py = latToTileY(lat, zoom);
      return {
        x: w / 2 + (px - cx) * TILE_SIZE,
        y: h / 2 + (py - cy) * TILE_SIZE
      };
    }

    function draw() {
      if (destroyed || !canvas) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(280, Math.round(rect.width || 360));
      const h = Math.max(240, Math.round(rect.height || 320));
      if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
      }
      const ctx = canvas.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const st = STYLES[style] || STYLES.dark;
      ctx.fillStyle = st.bg;
      ctx.fillRect(0, 0, w, h);

      const cx = lonToTileX(centerLon, zoom);
      const cy = latToTileY(centerLat, zoom);
      const startX = Math.floor(cx - w / (2 * TILE_SIZE)) - 1;
      const endX = Math.floor(cx + w / (2 * TILE_SIZE)) + 1;
      const startY = Math.floor(cy - h / (2 * TILE_SIZE)) - 1;
      const endY = Math.floor(cy + h / (2 * TILE_SIZE)) + 1;
      const maxT = Math.pow(2, zoom);

      for (let tx = startX; tx <= endX; tx += 1) {
        for (let ty = startY; ty <= endY; ty += 1) {
          if (ty < 0 || ty >= maxT) continue;
          const wrappedX = ((tx % maxT) + maxT) % maxT;
          const sx = Math.round(w / 2 + (tx - cx) * TILE_SIZE);
          const sy = Math.round(h / 2 + (ty - cy) * TILE_SIZE);
          const url = st.url(zoom, wrappedX, ty);
          const cached = imgCache.get(url);

          if (cached && cached !== 'ERR') {
            ctx.drawImage(cached, sx, sy, TILE_SIZE + 0.5, TILE_SIZE + 0.5);
          } else {
            ctx.strokeStyle = '#1E2128';
            ctx.lineWidth = 1;
            ctx.strokeRect(sx, sy, TILE_SIZE, TILE_SIZE);
            ctx.fillStyle = '#3B404E';
            ctx.font = '10px monospace';
            ctx.fillText(cached === 'ERR' ? 'Çevrimdışı (karo yok)' : `z${zoom}/${wrappedX}/${ty}`, sx + 10, sy + 20);
            if (!cached) loadTileImage(url);
          }
        }
      }

      // Draw line from GPS to target
      if (overlay.gps && overlay.targetCoord) {
        const p1 = latLonToScreen(overlay.gps.lat, overlay.gps.lon, w, h);
        const p2 = latLonToScreen(overlay.targetCoord.lat, overlay.targetCoord.lon, w, h);
        ctx.save();
        ctx.setLineDash([6, 5]);
        ctx.strokeStyle = '#30D158';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();
        ctx.restore();
      }

      // Draw POIs (Viewport-culled for 60fps performance even with 50,000+ nationwide POIs)
      const cxT = lonToTileX(centerLon, zoom);
      const cyT = latToTileY(centerLat, zoom);
      const halfSpanX = (w / 2 + 40) / TILE_SIZE;
      const halfSpanY = (h / 2 + 40) / TILE_SIZE;
      const minLon = tileXToLon(cxT - halfSpanX, zoom);
      const maxLon = tileXToLon(cxT + halfSpanX, zoom);
      const maxLat = tileYToLat(cyT - halfSpanY, zoom);
      const minLat = tileYToLat(cyT + halfSpanY, zoom);

      const poisList = overlay.pois || [];
      const inView = [];
      let selectedPoi = null;
      for (let i = 0; i < poisList.length; i += 1) {
        const p = poisList[i];
        const isSel = overlay.targetCoord && overlay.targetCoord.name === p.name;
        if (isSel) selectedPoi = p;
        if (p.lat >= minLat && p.lat <= maxLat && p.lon >= minLon && p.lon <= maxLon) {
          inView.push(p);
        }
      }
      let drawSet = inView;
      if (inView.length > 350) {
        drawSet = inView
          .map((p) => ({ p, d: (p.lat - centerLat) ** 2 + (p.lon - centerLon) ** 2 }))
          .sort((a, b) => a.d - b.d)
          .slice(0, 350)
          .map((x) => x.p);
      }
      if (selectedPoi && !drawSet.includes(selectedPoi)) {
        drawSet.push(selectedPoi);
      }
      // Put selected last so it draws on top, and draw labels for selected first
      drawSet.sort((a, b) => {
        const aSel = overlay.targetCoord && overlay.targetCoord.name === a.name ? 1 : 0;
        const bSel = overlay.targetCoord && overlay.targetCoord.name === b.name ? 1 : 0;
        return aSel - bSel;
      });

      const poiColor = (t) => {
        if (t === 'AFAD/Kızılay') return '#FF2D55';
        if (t === 'Kamu') return '#818CF8';
        if (t === 'Hastane') return '#FF3B30';
        if (t === 'Sağlık') return '#FF6482';
        if (t === 'Eczane') return '#BF5AF2';
        if (t === 'Emniyet') return '#FF9500';
        if (t === 'İtfaiye') return '#FF6B00';
        if (t === 'Özel') return '#FFD60A';
        if (t && t.includes('Su')) return '#00D1FF';
        return '#30D158';
      };

      const drawnLabels = [];
      for (let i = drawSet.length - 1; i >= 0; i -= 1) {
        const p = drawSet[i];
        const pt = latLonToScreen(p.lat, p.lon, w, h);
        const isSel = overlay.targetCoord && overlay.targetCoord.name === p.name;
        ctx.fillStyle = poiColor(p.type);
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, isSel ? 8.5 : 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = isSel ? 2.5 : 1.3;
        ctx.stroke();

        const overlaps = drawnLabels.some((lbl) => Math.abs(lbl.x - pt.x) < 92 && Math.abs(lbl.y - pt.y) < 18);
        if (isSel || (!overlaps && drawnLabels.length < 20)) {
          drawnLabels.push({ x: pt.x, y: pt.y });
          ctx.font = 'bold 10px sans-serif';
          const label = p.name.split(' ').slice(0, 2).join(' ');
          const tw = ctx.measureText(label).width;
          ctx.fillStyle = isSel ? 'rgba(0,0,0,0.92)' : 'rgba(0,0,0,0.72)';
          ctx.fillRect(pt.x + 8, pt.y - 8, tw + 8, 16);
          ctx.fillStyle = isSel ? '#30D158' : '#FFFFFF';
          ctx.fillText(label, pt.x + 12, pt.y + 3);
        }
      }

      // Draw User GPS Dot + Live Heading Cone
      if (overlay.gps) {
        const up = latLonToScreen(overlay.gps.lat, overlay.gps.lon, w, h);
        const rad = ((overlay.headingDeg - 90) * Math.PI) / 180;
        ctx.save();
        ctx.fillStyle = 'rgba(0, 209, 255, 0.28)';
        ctx.beginPath();
        ctx.moveTo(up.x, up.y);
        ctx.arc(up.x, up.y, 34, rad - 0.42, rad + 0.42);
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        ctx.fillStyle = '#00D1FF';
        ctx.beginPath();
        ctx.arc(up.x, up.y, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2.5;
        ctx.stroke();
      }

      // Zoom & attribution pill
      ctx.fillStyle = 'rgba(0,0,0,0.72)';
      ctx.fillRect(8, h - 24, 155, 18);
      ctx.fillStyle = '#9E9EA7';
      ctx.font = '10px monospace';
      ctx.fillText(`z${zoom} • Esri / OpenTopoMap`, 14, h - 11);
    }

    // Pan & Tap interactions
    let dragging = false;
    let movedDist = 0;
    let lastX = 0;
    let lastY = 0;

    function panByPixels(dx, dy) {
      const cx = lonToTileX(centerLon, zoom) - dx / TILE_SIZE;
      const cy = latToTileY(centerLat, zoom) - dy / TILE_SIZE;
      centerLon = Math.max(-180, Math.min(180, tileXToLon(cx, zoom)));
      centerLat = Math.max(-85, Math.min(85, tileYToLat(cy, zoom)));
      requestDraw();
    }

    function handleTap(clientX, clientY) {
      if (!onSelectPoi) return;
      const rect = canvas.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      const cxT = lonToTileX(centerLon, zoom);
      const cyT = latToTileY(centerLat, zoom);
      const halfSpanX = (rect.width / 2 + 40) / TILE_SIZE;
      const halfSpanY = (rect.height / 2 + 40) / TILE_SIZE;
      const minLon = tileXToLon(cxT - halfSpanX, zoom);
      const maxLon = tileXToLon(cxT + halfSpanX, zoom);
      const maxLat = tileYToLat(cyT - halfSpanY, zoom);
      const minLat = tileYToLat(cyT + halfSpanY, zoom);

      let closest = null;
      let bestDist = 24;
      for (const p of overlay.pois || []) {
        if (p.lat < minLat || p.lat > maxLat || p.lon < minLon || p.lon > maxLon) continue;
        const pt = latLonToScreen(p.lat, p.lon, rect.width, rect.height);
        const d = Math.hypot(pt.x - x, pt.y - y);
        if (d < bestDist) {
          bestDist = d;
          closest = p;
        }
      }
      if (closest) onSelectPoi(closest);
    }

    canvas.addEventListener('pointerdown', (e) => {
      dragging = true;
      movedDist = 0;
      lastX = e.clientX;
      lastY = e.clientY;
      try { canvas.setPointerCapture(e.pointerId); } catch {}
    });

    canvas.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      movedDist += Math.hypot(dx, dy);
      lastX = e.clientX;
      lastY = e.clientY;
      panByPixels(dx, dy);
    });

    canvas.addEventListener('pointerup', (e) => {
      if (dragging && movedDist < 8) handleTap(e.clientX, e.clientY);
      dragging = false;
    });

    canvas.addEventListener('pointercancel', () => { dragging = false; });

    requestDraw();

    return {
      setCenter(lat, lon, z) {
        centerLat = lat;
        centerLon = lon;
        if (z != null) zoom = Math.max(6, Math.min(16, z));
        requestDraw();
      },
      zoomIn() {
        zoom = Math.min(16, zoom + 1);
        requestDraw();
        return zoom;
      },
      zoomOut() {
        zoom = Math.max(6, zoom - 1);
        requestDraw();
        return zoom;
      },
      setStyle(nextStyle) {
        if (STYLES[nextStyle]) {
          style = nextStyle;
          requestDraw();
        }
      },
      updateOverlay(next) {
        overlay = { ...overlay, ...next };
        requestDraw();
      },
      getCenter: () => ({ lat: centerLat, lon: centerLon }),
      getZoom: () => zoom,
      destroy() {
        destroyed = true;
        if (rafId) cancelAnimationFrame(rafId);
      }
    };
  }

  return {
    STYLES,
    downloadAreaTiles,
    downloadAreaPois,
    getCachedTileCount,
    clearMapTiles,
    createMapController
  };
})();
