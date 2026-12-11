window.PrepperTools = (() => {
  let audioCtx = null;

  function getAudioCtx() {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playTone(freq = 3000, durationMs = 200, type = 'sine', gainVal = 0.6) {
    const ctx = getAudioCtx();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(gainVal, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + durationMs / 1000);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + durationMs / 1000 + 0.02);
  }

  // --- 1. KPR Metronomu (105 BPM) ---
  let cprTimer = null;
  let cprCount = 0;
  function toggleCprMetronome(onTick) {
    if (cprTimer) {
      clearInterval(cprTimer);
      cprTimer = null;
      return false;
    }
    cprCount = 0;
    const step = () => {
      cprCount += 1;
      playTone(cprCount % 30 === 1 ? 980 : 660, 75, 'triangle', 0.65);
      if (navigator.vibrate) navigator.vibrate(40);
      if (onTick) onTick(cprCount);
    };
    step();
    cprTimer = setInterval(step, Math.round(60000 / 105));
    return true;
  }

  // --- 2. Sürekli 3 kHz Enkaz Düdüğü ---
  let whistleTimer = null;
  function toggleWhistle(onChange) {
    if (whistleTimer) {
      clearInterval(whistleTimer);
      whistleTimer = null;
      if (onChange) onChange(false);
      return false;
    }
    const pulse = () => playTone(3000, 420, 'square', 0.45);
    pulse();
    whistleTimer = setInterval(pulse, 560);
    if (onChange) onChange(true);
    return true;
  }

  // --- 3. Mors SOS Flaşörü (Ekran + Android Torch denemesi) ---
  let sosTimer = null;
  function toggleMorseSos(onFrame) {
    if (sosTimer) {
      clearTimeout(sosTimer);
      sosTimer = null;
      if (onFrame) onFrame(false);
      return false;
    }
    // ... --- ... pattern in unit steps (1 unit = 180ms)
    const seq = [1,0,1,0,1,0, 0,0, 3,0,3,0,3,0, 0,0, 1,0,1,0,1, 0,0,0,0,0];
    let idx = 0;
    const tick = () => {
      if (!sosTimer) return;
      const units = seq[idx % seq.length];
      const isOn = units > 0 && idx % 2 === 0;
      if (onFrame) onFrame(isOn);
      if (isOn) playTone(1850, units * 160, 'sine', 0.35);
      idx += 1;
      sosTimer = setTimeout(tick, (units || 1) * 180);
    };
    sosTimer = setTimeout(tick, 10);
    return true;
  }

  // --- 4. Aralıklı Enkaz Beacon Modu ---
  let beaconInterval = null;
  function startBeacon(intervalSec, onPulse, onTickCountdown) {
    stopBeacon();
    let remaining = intervalSec;
    const fire = () => {
      if (onPulse) onPulse(true);
      playTone(3000, 1800, 'square', 0.55);
      if (navigator.vibrate) navigator.vibrate([250, 120, 250]);
      setTimeout(() => { if (onPulse) onPulse(false); }, 1900);
    };
    fire();
    beaconInterval = setInterval(() => {
      remaining -= 1;
      if (remaining <= 0) {
        remaining = intervalSec;
        fire();
      }
      if (onTickCountdown) onTickCountdown(remaining);
    }, 1000);
  }

  function stopBeacon() {
    if (beaconInterval) {
      clearInterval(beaconInterval);
      beaconInterval = null;
    }
  }

  // --- 5. Akustik DTMF Telsiz Konum Modemi ---
  const DTMF_ROW = [697, 770, 852, 941];
  const DTMF_COL = [1209, 1336, 1477, 1633];
  const DTMF_MAP = {
    '1': [0,0], '2': [0,1], '3': [0,2],
    '4': [1,0], '5': [1,1], '6': [1,2],
    '7': [2,0], '8': [2,1], '9': [2,2],
    '*': [3,0], '0': [3,1], '#': [3,2],
    '.': [3,3], '-': [0,3], ',': [1,3]
  };

  function playAcousticLocation(lat, lon, onDone) {
    const ctx = getAudioCtx();
    if (!ctx) return '';
    const payload = `*${lat.toFixed(4)},${lon.toFixed(4)}#`;
    let delay = 0;
    for (const ch of payload) {
      const pair = DTMF_MAP[ch];
      if (pair) {
        setTimeout(() => {
          playTone(DTMF_ROW[pair[0]], 110, 'sine', 0.35);
          playTone(DTMF_COL[pair[1]], 110, 'sine', 0.35);
        }, delay);
        delay += 150;
      }
    }
    if (onDone) setTimeout(onDone, delay + 50);
    return payload;
  }

  function toNatoPhonetic(text) {
    const map = {
      '0': 'Sıfır', '1': 'Bir', '2': 'İki', '3': 'Üç', '4': 'Dört',
      '5': 'Beş', '6': 'Altı', '7': 'Yedi', '8': 'Sekiz', '9': 'Dokuz',
      'A': 'Alfa', 'B': 'Bravo', 'C': 'Charlie', 'D': 'Delta', 'E': 'Echo',
      'F': 'Foxtrot', 'G': 'Golf', 'H': 'Hotel', 'I': 'India', 'J': 'Juliett',
      'K': 'Kilo', 'L': 'Lima', 'M': 'Mike', 'N': 'November', 'O': 'Oscar',
      'P': 'Papa', 'Q': 'Quebec', 'R': 'Romeo', 'S': 'Sierra', 'T': 'Tango',
      'U': 'Uniform', 'V': 'Victor', 'W': 'Whiskey', 'X': 'X-ray', 'Y': 'Yankee', 'Z': 'Zulu',
      '.': 'Nokta', ',': 'Virgül', ' ': '/'
    };
    return text.toUpperCase().split('').map((c) => map[c] || c).join(' • ');
  }

  // --- 6. Enkaz Dinleme Ses Filtresi (300 - 3000 Hz) ---
  let micStream = null;
  let micSource = null;
  let micGainNode = null;
  async function startRubbleAudioFilter(gainMultiplier = 2.0) {
    const ctx = getAudioCtx();
    if (!ctx || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      throw new Error('Mikrofon API bu tarayıcıda desteklenmiyor.');
    }
    micStream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false }
    });
    micSource = ctx.createMediaStreamSource(micStream);
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 300;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 3000;
    micGainNode = ctx.createGain();
    micGainNode.gain.value = gainMultiplier;
    micSource.connect(hp);
    hp.connect(lp);
    lp.connect(micGainNode);
    micGainNode.connect(ctx.destination);
  }

  function setRubbleGain(val) {
    if (micGainNode) micGainNode.gain.value = val;
  }

  function stopRubbleAudioFilter() {
    if (micStream) {
      micStream.getTracks().forEach((tr) => tr.stop());
      micStream = null;
    }
    if (micSource) {
      try { micSource.disconnect(); } catch {}
      micSource = null;
    }
    micGainNode = null;
  }

  // --- 7. Koordinat, MGRS, Mesafe ve Astronomi Matematiği ---
  function toDMS(deg, isLat) {
    const dir = isLat ? (deg >= 0 ? 'N' : 'S') : (deg >= 0 ? 'E' : 'W');
    const abs = Math.abs(deg);
    const d = Math.floor(abs);
    const mFloat = (abs - d) * 60;
    const m = Math.floor(mFloat);
    const s = ((mFloat - m) * 60).toFixed(1);
    return `${d}°${String(m).padStart(2, '0')}'${String(s).padStart(4, '0')}"${dir}`;
  }

  function toUTM(lat, lon) {
    const zone = Math.floor((lon + 180) / 6) + 1;
    const bands = 'CDEFGHJKLMNPQRSTUVWX';
    const bandIdx = Math.min(19, Math.max(0, Math.floor((lat + 80) / 8)));
    const band = bands[bandIdx];

    const a = 6378137.0;
    const f = 1 / 298.257223563;
    const k0 = 0.9996;
    const e2 = 2 * f - f * f;
    const ep2 = e2 / (1 - e2);

    const latRad = (lat * Math.PI) / 180;
    const lonRad = (lon * Math.PI) / 180;
    const lonOrigin = ((zone - 1) * 6 - 180 + 3) * (Math.PI / 180);

    const N = a / Math.sqrt(1 - e2 * Math.sin(latRad) ** 2);
    const T = Math.tan(latRad) ** 2;
    const C = ep2 * Math.cos(latRad) ** 2;
    const A = Math.cos(latRad) * (lonRad - lonOrigin);

    const M = a * (
      (1 - e2 / 4 - (3 * e2 ** 2) / 64 - (5 * e2 ** 3) / 256) * latRad -
      ((3 * e2) / 8 + (3 * e2 ** 2) / 32 + (45 * e2 ** 3) / 1024) * Math.sin(2 * latRad) +
      ((15 * e2 ** 2) / 256 + (45 * e2 ** 3) / 1024) * Math.sin(4 * latRad) -
      ((35 * e2 ** 3) / 3072) * Math.sin(6 * latRad)
    );

    const easting = Math.round(
      k0 * N * (A + ((1 - T + C) * A ** 3) / 6 + ((5 - 18 * T + T ** 2 + 72 * C - 58 * ep2) * A ** 5) / 120) + 500000
    );
    let northing = k0 * (
      M + N * Math.tan(latRad) * (
        A ** 2 / 2 +
        ((5 - T + 9 * C + 4 * C ** 2) * A ** 4) / 24 +
        ((61 - 58 * T + T ** 2 + 600 * C - 330 * ep2) * A ** 6) / 720
      )
    );
    if (lat < 0) northing += 10000000;
    northing = Math.round(northing);
    return { zone, band, easting, northing, text: `${zone}${band} ${easting} ${northing}` };
  }

  function toMGRS(lat, lon) {
    const utm = toUTM(lat, lon);
    const set = ((utm.zone - 1) % 6) + 1;
    const e100k = ['ABCDEFGH', 'JKLMNPQR', 'STUVWXYZ'][(set - 1) % 3];
    const n100k = (set % 2 === 1) ? 'ABCDEFGHJKLMNPQRSTUV' : 'FGHJKLMNPQRSTUVABCDE';
    const col = Math.floor(utm.easting / 100000) - 1;
    const row = Math.floor(utm.northing / 100000) % 20;
    const sq = (e100k[Math.max(0, Math.min(7, col))] || 'A') + (n100k[Math.max(0, Math.min(19, row))] || 'A');
    const e5 = String(utm.easting % 100000).padStart(5, '0');
    const n5 = String(utm.northing % 100000).padStart(5, '0');
    return `${utm.zone}${utm.band}${sq} ${e5} ${n5}`;
  }

  function haversineKm(lat1, lon1, lat2, lon2) {
    const R = 6371;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a = Math.sin(dLat / 2) ** 2 +
      Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
    return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  function bearingDeg(lat1, lon1, lat2, lon2) {
    const f1 = (lat1 * Math.PI) / 180;
    const f2 = (lat2 * Math.PI) / 180;
    const dl = ((lon2 - lon1) * Math.PI) / 180;
    const y = Math.sin(dl) * Math.cos(f2);
    const x = Math.cos(f1) * Math.sin(f2) - Math.sin(f1) * Math.cos(f2) * Math.cos(dl);
    return (Math.atan2(y, x) * (180 / Math.PI) + 360) % 360;
  }

  function compassLabel(deg) {
    const dirs = ['K', 'KD', 'D', 'GD', 'G', 'GB', 'B', 'KB'];
    return dirs[Math.round(deg / 45) % 8];
  }

  function calcSunInfo(lat, lon, date = new Date()) {
    const start = new Date(date.getFullYear(), 0, 0);
    const dayOfYear = Math.floor((date - start) / 86400000);
    const decl = 23.44 * Math.sin(((2 * Math.PI) / 365) * (dayOfYear - 81));
    const latRad = (lat * Math.PI) / 180;
    const declRad = (decl * Math.PI) / 180;
    const cosH = Math.max(-0.99, Math.min(0.99, -Math.tan(latRad) * Math.tan(declRad)));
    const Hdeg = (Math.acos(cosH) * 180) / Math.PI;
    const tzHours = -date.getTimezoneOffset() / 60;
    const solarNoon = 12 + tzHours - lon / 15;
    const sunriseH = solarNoon - Hdeg / 15;
    const sunsetH = solarNoon + Hdeg / 15;
    const fmt = (h) => {
      const norm = ((h % 24) + 24) % 24;
      const hh = Math.floor(norm);
      const mm = Math.floor((norm - hh) * 60);
      return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
    };
    const nowH = date.getHours() + date.getMinutes() / 60;
    const hourAngle = (nowH - solarNoon) * 15 * (Math.PI / 180);
    const azRad = Math.atan2(
      Math.sin(hourAngle),
      Math.cos(hourAngle) * Math.sin(latRad) - Math.tan(declRad) * Math.cos(latRad)
    );
    const sunAzimuth = Math.round(((azRad * 180) / Math.PI + 180 + 360) % 360);
    return { sunrise: fmt(sunriseH), sunset: fmt(sunsetH), sunAzimuth };
  }

  function calcRadioHorizonKm(h1m, h2m) {
    const a = Math.max(1, Number(h1m) || 1);
    const b = Math.max(1, Number(h2m) || 1);
    return (3.57 * (Math.sqrt(a) + Math.sqrt(b))).toFixed(1);
  }

  function calcAntennaCm(freqMhz) {
    const f = Math.max(1, Number(freqMhz) || 145.5);
    const fullWaveCm = (29979.2 / f) * 0.95;
    return {
      fullCm: fullWaveCm.toFixed(1),
      halfCm: (fullWaveCm / 2).toFixed(1),
      quarterCm: (fullWaveCm / 4).toFixed(1)
    };
  }

  function parseCoordString(text) {
    const match = String(text || '').match(/(-?\d{1,2}\.\d{3,})\s*[,;\s]\s*(-?\d{1,3}\.\d{3,})/);
    if (!match) return null;
    const lat = parseFloat(match[1]);
    const lon = parseFloat(match[2]);
    if (Math.abs(lat) > 90 || Math.abs(lon) > 180) return null;
    return { lat, lon };
  }

  function exportChirpCsv(repeaters) {
    const header = 'Location,Name,Frequency,Duplex,Offset,Tone,rToneFreq,cToneFreq,DtcsCode,DtcsPolarity,Mode,TStep,Skip,Comment\n';
    const rows = repeaters.map((r, i) =>
      `${i + 1},${r.call},${r.rxMhz.toFixed(6)},-,${Math.abs(parseFloat(r.offset)).toFixed(6)},Tone,${r.tone.toFixed(1)},${r.tone.toFixed(1)},023,NN,${r.mode},12.50,,${r.city}`
    ).join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'prepper_disk_chirp_repeaters.csv';
    a.click();
    URL.revokeObjectURL(a.href);
  }

  // --- 8. Hesaplayıcılar (Klorlama, ORS, Tayınlama) ---
  function calcChlorine(liters, bleachPct, isCloudy) {
    const L = Math.max(0.5, Number(liters) || 1);
    const pct = Math.max(1, Number(bleachPct) || 5);
    // Standard EPA/CDC: ~2 drops of 5-6% per 1L clear water; double if cloudy or halved if 10%
    const factor = (5 / pct) * (isCloudy ? 2 : 1);
    const drops = Math.max(1, Math.round(L * 2 * factor));
    const ml = (drops * 0.05).toFixed(2);
    return { drops, ml };
  }

  function calcRationing(liters, people, tempC) {
    const L = Math.max(0, Number(liters) || 0);
    const P = Math.max(1, Number(people) || 1);
    const T = Number(tempC) || 20;
    const minLPerPerson = T >= 30 ? 3.0 : T >= 22 ? 2.2 : 1.8;
    const days = L / (P * minLPerPerson);
    return {
      dailyBudgetMl: Math.round(minLPerPerson * 1000),
      totalDays: days.toFixed(1)
    };
  }

  function calcFalloutDecay(hoursAfterBlast) {
    const h = Math.max(0.25, Math.min(720, Number(hoursAfterBlast) || 1));
    const remainingPct = h < 1 ? 100 : Math.min(100, 100 * Math.pow(h, -1.2));
    const foldReduction = 100 / Math.max(0.001, remainingPct);
    let statusLabel = 'KRİTİK: SIĞINAKTA KAL (ÇIKMA)';
    let statusColor = 'var(--red)';
    let safeExitNote = 'İlk 48 saat dışarıdaki serpinti ölümcül olabilir. Tam sızdırmazlık ve sığınak zorunludur.';
    if (h >= 336) {
      statusLabel = 'DÜŞÜK SERPİNTİ (%0.1 ALTI)';
      statusColor = 'var(--green)';
      safeExitNote = 'İlk radyasyon %99.9 azaldı. Yine de toz kaldırmadan maske ve kapalı gıda kuralıyla hareket edin.';
    } else if (h >= 48) {
      statusLabel = 'KISA ZORUNLU ÇIKIŞ (MASKE İLE)';
      statusColor = 'var(--orange)';
      safeExitNote = 'Radyasyon %1 civarına düştü. Sadece su/sağlık için FFP3 maske + gözlükle çok kısa çıkış yapılabilir.';
    }
    return {
      hours: h,
      remainingPct: remainingPct >= 1 ? remainingPct.toFixed(1) : remainingPct.toFixed(2),
      foldReduction: Math.round(foldReduction),
      statusLabel,
      statusColor,
      safeExitNote
    };
  }

  // --- 8b. Potasyum İyodür (KI) Pratik Ölçü Rehberi (Tablet / Çay Kaşığı / Şırınga) ---
  function calcIodineDose(ageGroup = 'adult', form = 'tab65') {
    const mgMap = { adult: 130, child: 65, toddler: 32, newborn: 16 };
    const ageLabelMap = {
      adult: 'Yetişkin / 12+ yaş',
      child: 'Çocuk (3–12 yaş)',
      toddler: 'Bebek (1 ay–3 yaş)',
      newborn: 'Yenidoğan (<1 ay)'
    };
    const mg = mgMap[ageGroup] || 130;
    let simpleAction = '';
    let detail = '';

    if (form === 'tab65') {
      if (ageGroup === 'adult') {
        simpleAction = '2 Tam Tablet (65 mg x 2)';
        detail = 'Tek seferde 2 tam tablet (toplam 130 mg) su ile yutun.';
      } else if (ageGroup === 'child') {
        simpleAction = '1 Tam Tablet (65 mg)';
        detail = 'Tek seferde 1 tam 65 mg tablet verin (yutamıyorsa ezip sütle/suyla karıştırın).';
      } else if (ageGroup === 'toddler') {
        simpleAction = '½ (Yarım) Tablet';
        detail = '1 adet 65 mg tableti ortadan ikiye bölüp yarısını ezin ve içirin (veya Çay Kaşığı yöntemini kullanın).';
      } else {
        simpleAction = '¼ (Çeyrek) Tablet — Suda Eritin';
        detail = 'Yenidoğanda tablet kırmak zordur: 1 adet 65 mg tableti ezip 4 çay kaşığı suda eritin → sadece 1 çay kaşığı verin.';
      }
    } else if (form === 'tab130') {
      if (ageGroup === 'adult') {
        simpleAction = '1 Tam Tablet (130 mg)';
        detail = 'Tek seferde 1 tam 130 mg tablet su ile yutun.';
      } else if (ageGroup === 'child') {
        simpleAction = '½ (Yarım) Tablet';
        detail = '1 adet 130 mg tableti çizgiden ikiye kırıp yarım tablet verin.';
      } else if (ageGroup === 'toddler') {
        simpleAction = '¼ (Çeyrek) Tablet — Suda Eritin';
        detail = '1 adet 130 mg tableti ezip 4 çay kaşığı suda eritin → 1 çay kaşığı verin (kalanını dökün).';
      } else {
        simpleAction = '½ (Yarım) Çay Kaşığı Eriyik (16 mg)';
        detail = '1 adet 130 mg tableti ezip 4 çay kaşığı suda tam eritin → sadece YARIM (½) çay kaşığı verin.';
      }
    } else if (form === 'spoon') {
      if (ageGroup === 'adult') {
        simpleAction = '130 mg Ezilmiş Tablet (Tam Karışım)';
        detail = 'Yetişkinlerde tablet direkt yutulabilir (veya 1 tam 130 mg / 2 adet 65 mg tableti ezip tamamını 1 bardakta için).';
      } else if (ageGroup === 'child') {
        simpleAction = '2 Çay Kaşığı (130 mg eriyik) veya Tam 65 mg';
        detail = '1 adet 130 mg tableti 4 çay kaşığı suda eritin → 2 çay kaşığı verin (veya 1 adet 65 mg tableti ezip tamamını verin).';
      } else if (ageGroup === 'toddler') {
        simpleAction = '1 Çay Kaşığı Eriyik (FDA Yöntemi)';
        detail = '1 adet 130 mg tableti ezip 4 çay kaşığı (20 mL) temiz su/sütte eritin → sadece 1 çay kaşığı verin.';
      } else {
        simpleAction = '½ (Yarım) Çay Kaşığı Eriyik (FDA Yöntemi)';
        detail = '1 adet 130 mg tableti ezip 4 çay kaşığı (20 mL) suda iyice eritin → sadece ½ (yarım) çay kaşığı verin.';
      }
    } else {
      // liquid65 (65 mg/mL hazır şurup / ölçekli şırınga)
      const ml = ageGroup === 'adult' ? '2 mL' : ageGroup === 'child' ? '1 mL' : ageGroup === 'toddler' ? '0.5 mL' : '0.25 mL';
      simpleAction = `${ml} (Ölçekli Oral Şırınga)`;
      detail = `Yalnızca eczaneden gelen hazır 65 mg/mL KI şurubunun kendi ölçekli damlalık/şırıngasıyla tam ${ml} verin.`;
    }

    return {
      ageLabel: ageLabelMap[ageGroup] || ageLabelMap.adult,
      mg,
      simpleAction,
      detail,
      warning: '⚠️ Tentürdiyot / Batikon ASLA içilmez! Sadece resmi AFAD/Sağlık uyarısında 24 saatlik tek doz alın (rastgele damla saymayın).'
    };
  }

  // --- 9. ICE Kilit Ekranı Duvar Kağıdı Üretici (1080x1920 PNG) ---
  function generateIceWallpaper({ name, blood, allergy, meds, contact }) {
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1920;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, 1080, 1920);

    ctx.fillStyle = '#FF3B30';
    ctx.fillRect(0, 260, 1080, 150);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 54px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ACİL DURUM KİMLİK (ICE)', 540, 355);

    ctx.textAlign = 'left';
    const cardX = 80;
    let y = 510;
    const rows = [
      ['AD SOYAD', name || 'Belirtilmedi', '#FFFFFF'],
      ['KAN GRUBU', blood || 'Bilinmiyor', '#FF3B30'],
      ['KRİTİK ALERJİ', allergy || 'Yok', '#FF9500'],
      ['KRONİK HASTALIK / İLAÇ', meds || 'Yok', '#00D1FF'],
      ['YAKIN İRTİBAT', contact || 'Belirtilmedi', '#30D158']
    ];

    rows.forEach(([label, val, color]) => {
      ctx.fillStyle = '#16181D';
      ctx.fillRect(cardX, y, 920, 185);
      ctx.strokeStyle = '#262932';
      ctx.lineWidth = 4;
      ctx.strokeRect(cardX, y, 920, 185);

      ctx.fillStyle = '#9E9EA7';
      ctx.font = 'bold 30px sans-serif';
      ctx.fillText(label, cardX + 36, y + 58);

      ctx.fillStyle = color;
      ctx.font = 'bold 50px sans-serif';
      ctx.fillText(String(val).slice(0, 28), cardX + 36, y + 138);
      y += 220;
    });

    ctx.fillStyle = '#9E9EA7';
    ctx.font = '32px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('ACİL DURUM OFFLINE • MOBILE PREPPER DISK', 540, 1780);

    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = 'prepper_ice_kilit_ekrani.png';
    a.click();
    return url;
  }

  // --- 10. Deterministik Çevrimdışı Görsel Koordinat Matrisi SVG ---
  function renderCoordinateMatrixSvg(text) {
    const size = 13;
    let seed = 2166136261;
    for (let i = 0; i < text.length; i += 1) {
      seed ^= text.charCodeAt(i);
      seed = Math.imul(seed, 16777619);
    }
    let cells = '';
    for (let r = 0; r < size; r += 1) {
      for (let c = 0; c < size; c += 1) {
        const isCorner = (r < 3 && c < 3) || (r < 3 && c >= size - 3) || (r >= size - 3 && c < 3);
        seed = Math.imul(seed ^ (r * 31 + c), 1664525) + 1013904223;
        const on = isCorner || ((seed >>> 24) & 1) === 1;
        if (on) {
          cells += `<rect x="${c * 10 + 10}" y="${r * 10 + 10}" width="8" height="8" rx="1.5" fill="${isCorner ? '#00D1FF' : '#FFFFFF'}"/>`;
        }
      }
    }
    return `<svg viewBox="0 0 150 150" width="132" height="132" style="background:#0B0C0F;border:1px solid #262932;border-radius:10px">${cells}</svg>`;
  }

  return {
    playTone,
    toggleCprMetronome,
    toggleWhistle,
    toggleMorseSos,
    startBeacon,
    stopBeacon,
    playAcousticLocation,
    toNatoPhonetic,
    startRubbleAudioFilter,
    setRubbleGain,
    stopRubbleAudioFilter,
    toDMS,
    toUTM,
    toMGRS,
    haversineKm,
    bearingDeg,
    compassLabel,
    calcSunInfo,
    calcRadioHorizonKm,
    calcAntennaCm,
    parseCoordString,
    exportChirpCsv,
    calcChlorine,
    calcRationing,
    calcFalloutDecay,
    calcIodineDose,
    generateIceWallpaper,
    renderCoordinateMatrixSvg
  };
})();
