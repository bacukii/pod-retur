const state = {
  baseImg: null,
  baseMetrics: null,
  headerImg: null,
  replyOffsetMin: 15,
  adjustedReplyTime: null,
  height: 272,
  sourceY: 0,
  targetY: 0,
  clearHeaderBg: true,
  headerBgColor: '#ffffff',
  analyzing: false
};

// Low-res analysis (0.55–0.65 = balance speed vs accuracy on mobile)
const ANALYSIS_SCALE = 0.58;

// Debounce renderCanvas so slider drags stay smooth
let renderTimer = null;
function scheduleRender() {
  if (renderTimer) clearTimeout(renderTimer);
  renderTimer = setTimeout(() => {
    renderCanvas();
    renderTimer = null;
  }, 90);
}

const icons = {
  check: '<svg aria-hidden="true" class="w-4 h-4 fill-current" viewBox="0 0 512 512"><path d="M256 512A256 256 0 1 0 256 0a256 256 0 1 0 0 512zM369 209L241 337c-9.4 9.4-24.6 9.4-33.9 0l-64-64c-9.4-9.4-9.4-24.6 0-33.9s24.6-9.4 33.9 0l47 47L335 175c9.4-9.4 24.6-9.4 33.9 0s9.4 24.6 0 33.9z"/></svg>',
  offline: '<svg aria-hidden="true" class="w-4 h-4 fill-current" viewBox="0 0 640 512"><path d="M38.8 5.1C28.4-3.1 13.3-1.2 5.1 9.2S-1.2 34.7 9.2 42.9l592 464c10.4 8.2 25.5 6.3 33.7-4.1s6.3-25.5-4.1-33.7L525.6 386.7c39.6-40.6 66.4-86.1 79.9-118.4c3.3-7.9 3.3-16.7 0-24.6c-14.9-35.7-46.2-87.7-93-131.1C465.5 68.8 400.8 32 320 32c-68.2 0-125 26.3-169.3 60.8L38.8 5.1zM223.1 149.5C248.6 126.2 282.7 112 320 112c79.5 0 144 64.5 144 144c0 24.9-6.3 48.3-17.4 68.7L408 294.5c8.4-19.3 10.6-41.4 4.8-63.3c-11.1-41.5-47.8-69.4-88.6-71.1c-5.8-.2-9.2 6.1-7.4 11.7c2.1 6.4 3.3 13.2 3.3 20.3c10.2-2.4 19.8-6.6 28.3l-90.3-70.8zM373 389.9c-16.4 6.5-34.3 10.1-53 10.1c-79.5 0-144-64.5-144-144c0-6.9 .5-13.6 1.4-20.2L83.1 161.5C60.3 191.2 44 220.8 34.5 243.7c-3.3 7.9-3.3 16.7 0 24.6c14.9 35.7 46.2 87.7 93 131.1C174.5 443.2 239.2 480 320 480c47.8 0 89.9-12.9 126.2-32.5L373 389.9z"/></svg>',
  online: '<svg aria-hidden="true" class="w-4 h-4 fill-current" viewBox="0 0 640 512"><path d="M54.2 202.9C123.2 136.7 216.8 96 320 96s196.8 40.7 265.8 106.9c12.8 12.2 33 11.8 45.2-.9s11.8-33-.9-45.2C549.7 79.5 440.4 32 320 32S90.3 79.5 9.8 156.7C-2.9 169-3.3 189.2 8.9 202s32.5 13.2 45.2 .9zM320 256c56.8 0 108.6 21.1 148.2 56c13.3 11.7 33.5 10.4 45.2-2.8s10.4-33.5-2.8-45.2C459.8 219.2 393 192 320 192s-139.8 27.2-190.5 72c-13.3 11.7-14.5 31.9-2.8 45.2s31.9 14.5 45.2 2.8c39.5-34.9 91.3-56 148.2-56zm64 160a64 64 0 1 0 -128 0 64 64 0 1 0 128 0z"/></svg>'
};

let ui = {};
let controls = {};
let toastTimer = null;
let lastOnlineState = navigator.onLine;
let digitTemplatesCache = null;
let swRegistration = null;

// Ambil jam referensi utama (prioritas jam pada bubble balasan, lalu bubble pesan keluar)
function getBaseTimestamp(metrics) {
  if (!metrics) return null;
  if (metrics.replyBubble && metrics.replyBubble.replyTimeStr) {
    return metrics.replyBubble.replyTimeStr;
  }
  return metrics.outgoingTimeStr || null;
}

// Hitung jam balasan dengan selisih acak +10 sampai +30 menit
function computeShiftedReplyTime(baseTimeStr) {
  let hh = 8;
  let mm = 15;
  const match = /^(\d{1,2}):(\d{2})$/.exec((baseTimeStr || '').trim());
  if (match) {
    hh = Math.min(23, Math.max(0, parseInt(match[1], 10)));
    mm = Math.min(59, Math.max(0, parseInt(match[2], 10)));
  } else {
    const now = new Date();
    hh = now.getHours();
    mm = now.getMinutes();
  }

  const offsetMin = Math.floor(Math.random() * 21) + 10; // 10 - 30 menit
  const totalMin = (hh * 60 + mm + offsetMin) % 1440;
  const newH = Math.floor(totalMin / 60);
  const newM = totalMin % 60;
  const formatted = `${String(newH).padStart(2, '0')}:${String(newM).padStart(2, '0')}`;

  return {
    baseFormatted: `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`,
    offsetMin,
    replyTime: formatted
  };
}

// Komponen Input Sync (Number + Slider + Plus/Minus)
function setupControl(inputId, sliderId, decId, incId, stateKey) {
  const input = document.getElementById(inputId);
  const slider = document.getElementById(sliderId);
  const btnDec = document.getElementById(decId);
  const btnInc = document.getElementById(incId);

  const updateVal = (newVal, force = false) => {
    if (ui.toggleLock.checked && !force) return;
    let num = parseInt(newVal, 10) || 0;

    const min = parseInt(slider.min, 10);
    const max = parseInt(slider.max, 10);
    if (num < min) num = min;
    if (num > max) num = max;

    input.value = num;
    slider.value = num;
    state[stateKey] = num;

    try {
      localStorage.setItem('pod_retur_state', JSON.stringify({
        height: state.height,
        sourceY: state.sourceY,
        targetY: state.targetY
      }));
    } catch (err) {
      console.warn('Gagal menyimpan preferensi lokal:', err);
    }

    scheduleRender();
  };

  input.addEventListener('input', (e) => updateVal(e.target.value));
  slider.addEventListener('input', (e) => updateVal(e.target.value));
  btnDec.addEventListener('click', () => updateVal(parseInt(input.value, 10) - 1));
  btnInc.addEventListener('click', () => updateVal(parseInt(input.value, 10) + 1));

  return { input, slider, btnDec, btnInc, updateVal };
}

function updateNetworkStatus(notifyUser = false) {
  const isOnline = navigator.onLine;
  ui.networkDot.className = isOnline
    ? 'status-dot status-dot-online'
    : 'status-dot status-dot-offline';
  ui.networkLabel.textContent = isOnline ? 'Online' : 'Offline';

  if (notifyUser && isOnline !== lastOnlineState) {
    if (isOnline) {
      showToast(`${icons.online} Koneksi kembali pulih`, false);
    } else {
      showToast(`${icons.offline} Anda sedang offline (Mode PWA aktif)`, true);
    }
  }
  lastOnlineState = isOnline;
}

function init() {
  ui = {
    uploadBase: document.getElementById('uploadBase'),
    uploadHeader: document.getElementById('uploadHeader'),
    toggleLock: document.getElementById('toggleLock'),
    lockText: document.getElementById('lockText'),
    cropControls: document.getElementById('cropControls'),
    canvasSingle: document.getElementById('canvasSingle'),
    exportSection: document.getElementById('exportSection'),
    replyOffsetBadge: document.getElementById('replyOffsetBadge'),
    btnRerollTime: document.getElementById('btnRerollTime'),
    finalImageSingle: document.getElementById('finalImageSingle'),
    btnDownloadSingle: document.getElementById('btnDownloadSingle'),
    toastNotif: document.getElementById('toastNotif'),
    networkDot: document.getElementById('networkDot'),
    networkLabel: document.getElementById('networkLabel')
  };

  if (navigator.storage && navigator.storage.persist) {
    navigator.storage.persist().catch(() => {});
  }

  // Tombol acak ulang menit balasan
  ui.btnRerollTime.addEventListener('click', () => {
    if (!state.baseMetrics) return;
    const baseTime = getBaseTimestamp(state.baseMetrics);
    const shifted = computeShiftedReplyTime(baseTime);
    state.replyOffsetMin = shifted.offsetMin;
    state.adjustedReplyTime = shifted.replyTime;
    updateOffsetBadge();
    scheduleRender();
    showToast(`${icons.check} Jeda diubah: +${shifted.offsetMin} mnt (${shifted.replyTime})`);
  });

  // Upload listeners
  ui.uploadBase.addEventListener('change', (e) => handleUpload(e, 'base'));
  ui.uploadHeader.addEventListener('change', (e) => handleUpload(e, 'header'));

  // Crop controls
  controls.height = setupControl('valHeight', 'sliderHeight', 'decHeight', 'incHeight', 'height');
  controls.sourceY = setupControl('valSourceY', 'sliderSourceY', 'decSourceY', 'incSourceY', 'sourceY');
  controls.targetY = setupControl('valTargetY', 'sliderTargetY', 'decTargetY', 'incTargetY', 'targetY');

  let savedState = null;
  try {
    savedState = JSON.parse(localStorage.getItem('pod_retur_state'));
  } catch (err) {
    savedState = null;
  }

  if (savedState) {
    controls.height.updateVal(savedState.height ?? 272, true);
    controls.sourceY.updateVal(savedState.sourceY ?? 0, true);
    controls.targetY.updateVal(savedState.targetY ?? 0, true);
  } else {
    controls.height.updateVal(272, true);
    controls.sourceY.updateVal(0, true);
    controls.targetY.updateVal(0, true);
  }

  ui.toggleLock.addEventListener('change', handleLock);
  handleLock({ target: ui.toggleLock });

  // Download listener
  ui.btnDownloadSingle.addEventListener('click', downloadRenderedImage);

  // Inisialisasi & pantau status jaringan berlapis + pemicu cek update SW
  updateNetworkStatus(false);
  window.addEventListener('offline', () => updateNetworkStatus(true));
  window.addEventListener('online', () => {
    updateNetworkStatus(true);
    if (swRegistration) swRegistration.update().catch(() => {});
  });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      updateNetworkStatus(true);
      if (swRegistration) swRegistration.update().catch(() => {});
    }
  });

  // Registrasi Service Worker dengan pembaruan otomatis tanpa HTTP cache
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).then((reg) => {
        swRegistration = reg;
        reg.update().catch(() => {});

        if (reg.waiting) {
          reg.waiting.postMessage({ type: 'SKIP_WAITING' });
        }

        reg.addEventListener('updatefound', () => {
          const newWorker = reg.installing;
          if (!newWorker) return;

          newWorker.addEventListener('statechange', () => {
            if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
              newWorker.postMessage({ type: 'SKIP_WAITING' });
            }
          });
        });
      }).catch((err) => {
        console.error('Registrasi Service Worker gagal:', err);
      });

      let refreshing = false;
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (refreshing) return;
        refreshing = true;
        window.location.reload();
      });
    });
  }
}

function handleLock(e) {
  const isLocked = e.target.checked;
  ui.lockText.textContent = isLocked ? 'LOCKED' : 'UNLOCKED';
  ui.lockText.className = isLocked
    ? 'text-xs font-bold uppercase tracking-wider text-red-400'
    : 'text-xs font-bold uppercase tracking-wider text-slate-400';

  if (isLocked) {
    ui.cropControls.classList.add('hidden');
  } else {
    ui.cropControls.classList.remove('hidden');
  }

  ['height', 'sourceY', 'targetY'].forEach((key) => {
    const { input, slider, btnDec, btnInc } = controls[key];
    input.disabled = isLocked;
    slider.disabled = isLocked;
    btnDec.disabled = isLocked;
    btnInc.disabled = isLocked;
  });
}

function compressImage(file, maxWidth = 1080, quality = 0.95) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.onload = (e) => {
      const img = new Image();
      img.onerror = () => reject(new Error('Format gambar tidak valid.'));
      img.onload = () => {
        if (img.width <= maxWidth) {
          resolve(img);
          return;
        }

        const canvas = document.createElement('canvas');
        const scale = maxWidth / img.width;
        canvas.width = maxWidth;
        canvas.height = Math.round(img.height * scale);

        const tempCtx = canvas.getContext('2d');
        tempCtx.drawImage(img, 0, 0, canvas.width, canvas.height);

        const compressedImg = new Image();
        compressedImg.onload = () => resolve(compressedImg);
        compressedImg.src = canvas.toDataURL('image/jpeg', quality);
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  });
}

// Cek piksel area bubble pesan keluar (hijau lembut)
function isOutgoingBubbleColor(r, g, b) {
  return (
    g >= 226 &&
    r >= 186 && r <= 238 &&
    b >= 180 && b <= 232 &&
    (g - r) >= 16 &&
    (g - b) >= 20
  );
}

// Cek piksel area bubble pesan masuk (putih netral, toleran kompresi JPEG)
function isIncomingBubbleWhite(r, g, b) {
  return (
    r >= 243 &&
    g >= 243 &&
    b >= 243 &&
    (r - b) <= 6 &&
    Math.abs(r - g) <= 5
  );
}

// Cek apakah piksel di dalam bubble putih merupakan tinta abu-abu jam
function isReplyInkPixel(r, g, b) {
  if ((r - b) > 8) return false;
  const lum = 0.299 * r + 0.587 * g + 0.114 * b;
  return lum < 228;
}

// Hitung vektor fitur & profil kontur kiri-kanan dari matriks luminansi [gridH x gridW]
function extractDigitFeatures(vec, gridW, gridH) {
  const leftProfile = new Float32Array(gridH);
  const rightProfile = new Float32Array(gridH);

  for (let gy = 0; gy < gridH; gy++) {
    let firstX = gridW;
    let lastX = -1;
    for (let gx = 0; gx < gridW; gx++) {
      if (vec[gy * gridW + gx] >= 0.32) {
        if (gx < firstX) firstX = gx;
        if (gx > lastX) lastX = gx;
      }
    }
    if (lastX >= firstX) {
      leftProfile[gy] = firstX / (gridW - 1);
      rightProfile[gy] = lastX / (gridW - 1);
    } else {
      leftProfile[gy] = 0.5;
      rightProfile[gy] = 0.5;
    }
  }

  return { vec, leftProfile, rightProfile };
}

// Buat template grid 16x20 + profil kontur untuk digit 0-9 dari font standar mobile
function getDigitTemplates() {
  if (digitTemplatesCache) return digitTemplatesCache;

  const gridW = 16;
  const gridH = 20;
  const tempCanvas = document.createElement('canvas');
  tempCanvas.width = 64;
  tempCanvas.height = 64;
  const tCtx = tempCanvas.getContext('2d', { willReadFrequently: true });

  const templates = [];
  for (let d = 0; d <= 9; d++) {
    tCtx.fillStyle = '#FFFFFF';
    tCtx.fillRect(0, 0, 64, 64);
    tCtx.fillStyle = '#000000';
    tCtx.font = '500 22px Roboto, "Segoe UI", Helvetica, Arial, sans-serif';
    tCtx.textBaseline = 'top';
    tCtx.fillText(String(d), 14, 14);

    const imgData = tCtx.getImageData(0, 0, 64, 64).data;
    let minX = 64, maxX = -1, minY = 64, maxY = -1;
    for (let y = 0; y < 64; y++) {
      for (let x = 0; x < 64; x++) {
        const lum = imgData[(y * 64 + x) * 4];
        if (lum < 225) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }

    const bw = Math.max(1, maxX - minX + 1);
    const bh = Math.max(1, maxY - minY + 1);
    const vec = new Float32Array(gridW * gridH);

    for (let gy = 0; gy < gridH; gy++) {
      const fy = minY + (gy / (gridH - 1)) * (bh - 1);
      const y0 = Math.floor(fy);
      const y1 = Math.min(63, y0 + 1);
      const wy = fy - y0;

      for (let gx = 0; gx < gridW; gx++) {
        const fx = minX + (gx / (gridW - 1)) * (bw - 1);
        const x0 = Math.floor(fx);
        const x1 = Math.min(63, x0 + 1);
        const wx = fx - x0;

        const l00 = imgData[(y0 * 64 + x0) * 4];
        const l10 = imgData[(y0 * 64 + x1) * 4];
        const l01 = imgData[(y1 * 64 + x0) * 4];
        const l11 = imgData[(y1 * 64 + x1) * 4];

        const lum = (1 - wy) * ((1 - wx) * l00 + wx * l10) + wy * ((1 - wx) * l01 + wx * l11);
        vec[gy * gridW + gx] = (255 - lum) / 255;
      }
    }

    const feats = extractDigitFeatures(vec, gridW, gridH);
    templates.push({
      digit: d,
      aspect: bw / bh,
      vec: feats.vec,
      leftProfile: feats.leftProfile,
      rightProfile: feats.rightProfile
    });
  }

  digitTemplatesCache = templates;
  return templates;
}

// Kenali 1 digit dari potongan blob piksel dengan interpolasi bilinear & profil kontur
function classifyDigitFromBlob(data, imgW, blob) {
  const templates = getDigitTemplates();
  const gridW = 16;
  const gridH = 20;

  const bw = Math.max(1, blob.x2 - blob.x1 + 1);
  const bh = Math.max(1, blob.y2 - blob.y1 + 1);
  const aspect = bw / bh;

  if (aspect < 0.44) {
    return 1;
  }

  const getLum = (x, y) => {
    const cx = Math.max(blob.x1, Math.min(blob.x2, x));
    const cy = Math.max(blob.y1, Math.min(blob.y2, y));
    const idx = (cy * imgW + cx) * 4;
    return 0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2];
  };

  let minLum = 255;
  let maxLum = 0;
  for (let y = blob.y1; y <= blob.y2; y++) {
    for (let x = blob.x1; x <= blob.x2; x++) {
      const lum = getLum(x, y);
      if (lum < minLum) minLum = lum;
      if (lum > maxLum) maxLum = lum;
    }
  }

  const lumSpan = Math.max(18, maxLum - minLum);
  const vec = new Float32Array(gridW * gridH);

  for (let gy = 0; gy < gridH; gy++) {
    const fy = blob.y1 + (gy / (gridH - 1)) * (bh - 1);
    const y0 = Math.floor(fy);
    const y1 = Math.min(blob.y2, y0 + 1);
    const wy = fy - y0;

    for (let gx = 0; gx < gridW; gx++) {
      const fx = blob.x1 + (gx / (gridW - 1)) * (bw - 1);
      const x0 = Math.floor(fx);
      const x1 = Math.min(blob.x2, x0 + 1);
      const wx = fx - x0;

      const l00 = getLum(x0, y0);
      const l10 = getLum(x1, y0);
      const l01 = getLum(x0, y1);
      const l11 = getLum(x1, y1);

      const lum = (1 - wy) * ((1 - wx) * l00 + wx * l10) + wy * ((1 - wx) * l01 + wx * l11);
      vec[gy * gridW + gx] = Math.max(0, Math.min(1, (maxLum - lum) / lumSpan));
    }
  }

  const feats = extractDigitFeatures(vec, gridW, gridH);

  let bestDigit = 0;
  let bestScore = -Infinity;

  for (let t = 0; t < templates.length; t++) {
    const tpl = templates[t];
    if (tpl.digit === 1 && aspect > 0.54) continue;

    let dot = 0;
    let normA = 0;
    let normB = 0;
    for (let i = 0; i < vec.length; i++) {
      dot += vec[i] * tpl.vec[i];
      normA += vec[i] * vec[i];
      normB += tpl.vec[i] * tpl.vec[i];
    }
    const sim = dot / (Math.sqrt(normA * normB) || 1);

    let profileDiff = 0;
    for (let gy = 0; gy < gridH; gy++) {
      profileDiff += Math.abs(feats.leftProfile[gy] - tpl.leftProfile[gy]);
      profileDiff += Math.abs(feats.rightProfile[gy] - tpl.rightProfile[gy]);
    }
    const profileSim = 1 - profileDiff / (gridH * 2);

    const aspectPenalty = Math.abs(aspect - tpl.aspect) * 0.25;
    const score = sim * 0.65 + profileSim * 0.35 - aspectPenalty;

    if (score > bestScore) {
      bestScore = score;
      bestDigit = tpl.digit;
    }
  }

  return bestDigit;
}

// Ekstrak jam HH:MM dari kumpulan blob
function recognizeTimeFromBlobs(data, imgW, digitBlobs, isInkFn) {
  if (!digitBlobs || digitBlobs.length === 0) return null;

  const expanded = [];
  const heights = digitBlobs.map((b) => b.y2 - b.y1 + 1).sort((a, b) => a - b);
  const medianH = heights[Math.floor(heights.length / 2)] || 10;

  for (let i = 0; i < digitBlobs.length; i++) {
    const b = digitBlobs[i];
    const bw = b.x2 - b.x1 + 1;
    const bh = b.y2 - b.y1 + 1;
    if (bh >= medianH * 0.68 && bw > bh * 0.92 && bw <= bh * 1.65) {
      const midX = Math.floor((b.x1 + b.x2) / 2);
      expanded.push({ x1: b.x1, x2: midX, y1: b.y1, y2: b.y2 });
      expanded.push({ x1: midX + 1, x2: b.x2, y1: b.y1, y2: b.y2 });
    } else if (bh >= medianH * 0.68 && bw > bh * 1.65 && bw <= bh * 3.8) {
      const parts = bw > bh * 2.5 ? 4 : 3;
      const step = bw / parts;
      for (let p = 0; p < parts; p++) {
        const px1 = Math.round(b.x1 + p * step);
        const px2 = p === parts - 1 ? b.x2 : Math.round(b.x1 + (p + 1) * step) - 1;
        if (px2 >= px1) {
          expanded.push({ x1: px1, x2: px2, y1: b.y1, y2: b.y2 });
        }
      }
    } else {
      expanded.push(b);
    }
  }

  const maxH = Math.max(...expanded.map((b) => b.y2 - b.y1 + 1));

  const numericBlobs = expanded.filter((b) => {
    const bh = b.y2 - b.y1 + 1;
    if (bh < maxH * 0.70) return false;

    const midY1 = b.y1 + Math.floor(bh * 0.38);
    const midY2 = b.y1 + Math.ceil(bh * 0.62);
    let midInk = 0;
    for (let y = midY1; y <= midY2; y++) {
      for (let x = b.x1; x <= b.x2; x++) {
        const idx = (y * imgW + x) * 4;
        if (isInkFn(data[idx], data[idx + 1], data[idx + 2])) {
          midInk++;
        }
      }
    }
    return midInk >= 1;
  });

  if (numericBlobs.length < 4) return null;

  const four = numericBlobs.slice(-4);
  const d0 = classifyDigitFromBlob(data, imgW, four[0]);
  const d1 = classifyDigitFromBlob(data, imgW, four[1]);
  const d2 = classifyDigitFromBlob(data, imgW, four[2]);
  const d3 = classifyDigitFromBlob(data, imgW, four[3]);

  const hh = d0 * 10 + d1;
  const mm = d2 * 10 + d3;
  if (hh < 0 || hh > 23 || mm < 0 || mm > 59) return null;

  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}

// Deteksi bubble putih balasan di bawah bubble pesan keluar + koordinat & angka jam aslinya
function detectIncomingReplyBubble(data, bw, bh, scale, bubbleBottom, footerTopY, outgoingTimeBox) {
  const scanStartY = bubbleBottom + Math.round(6 * scale);
  const scanEndY = footerTopY - Math.round(12 * scale);
  if (scanEndY <= scanStartY + Math.round(24 * scale)) return null;

  const leftSearchStart = Math.round(20 * scale);
  const leftMaxBound = Math.round(bw * 0.34);
  const rightSearchEnd = Math.round(bw * 0.90);
  const minTotalWhitePerRow = Math.round(65 * scale);

  let replyTop = -1;
  let replyBottom = -1;
  const rowBounds = new Map();

  for (let y = scanStartY; y <= scanEndY; y++) {
    let firstWhiteX = -1;
    for (let x = leftSearchStart; x <= leftMaxBound; x++) {
      const idx = (y * bw + x) * 4;
      if (isIncomingBubbleWhite(data[idx], data[idx + 1], data[idx + 2])) {
        firstWhiteX = x;
        break;
      }
    }

    if (firstWhiteX !== -1) {
      let lastWhiteX = firstWhiteX;
      let wallpaperRun = 0;

      for (let x = firstWhiteX; x <= rightSearchEnd; x++) {
        const idx = (y * bw + x) * 4;
        const r = data[idx], g = data[idx + 1], b = data[idx + 2];

        if (isIncomingBubbleWhite(r, g, b)) {
          lastWhiteX = x;
          wallpaperRun = 0;
        } else if ((r - b) >= 8) {
          // Keluar ke wallpaper krem di luar bubble: hentikan pemindaian baris ini
          wallpaperRun++;
          if (wallpaperRun >= 2) {
            break;
          }
        } else {
          // Masih di dalam bubble (teks/angka jam/anti-aliasing abu-abu netral): lanjutkan ke kanan
          wallpaperRun = 0;
        }
      }

      if (lastWhiteX - firstWhiteX >= minTotalWhitePerRow) {
        if (replyTop === -1) replyTop = y;
        replyBottom = y;
        rowBounds.set(y, { left: firstWhiteX, right: lastWhiteX });
        continue;
      }
    }

    if (replyTop !== -1 && y - replyBottom > Math.round(8 * scale)) {
      break;
    }
  }

  if (replyTop === -1 || replyBottom - replyTop < Math.round(24 * scale)) {
    return null;
  }

  const allLefts = [];
  const allRights = [];
  rowBounds.forEach((b) => {
    allLefts.push(b.left);
    allRights.push(b.right);
  });
  allLefts.sort((a, b) => a - b);
  allRights.sort((a, b) => a - b);

  const replyLeft = allLefts.length
    ? allLefts[Math.floor(allLefts.length / 2)]
    : Math.round(52 * scale);
  const replyRight = allRights.length
    ? allRights[Math.floor(allRights.length / 2)]
    : Math.round(315 * scale);

  // Sampel warna putih bersih di dalam bubble reply
  const sampleX = Math.min(replyRight - 4, replyLeft + Math.round(12 * scale));
  const sampleY = Math.min(replyBottom - 3, replyTop + Math.round(6 * scale));
  const sIdx = (sampleY * bw + sampleX) * 4;
  const replyBgColor = isIncomingBubbleWhite(data[sIdx], data[sIdx + 1], data[sIdx + 2])
    ? `rgb(${data[sIdx]}, ${data[sIdx + 1]}, ${data[sIdx + 2]})`
    : 'rgb(255, 255, 255)';

  // Pindai hanya baris bawah bubble putih tempat jam (HH:MM) berada
  const outW = outgoingTimeBox
    ? Math.max(Math.round(42 * scale), outgoingTimeBox.x2 - outgoingTimeBox.x1)
    : Math.round(68 * scale);
  const outH = outgoingTimeBox
    ? Math.max(Math.round(12 * scale), outgoingTimeBox.y2 - outgoingTimeBox.y1)
    : Math.round(20 * scale);

  const edgeMargin = Math.max(1, Math.round(2 * scale));
  const rScanTop = Math.max(replyTop + Math.round(4 * scale), replyBottom - Math.round(outH * 1.95));
  const rScanBottom = Math.max(rScanTop + 4, replyBottom - edgeMargin);
  const rScanLeft = Math.max(replyLeft + Math.round(10 * scale), replyRight - Math.round(outW + 56 * scale));
  const rScanRight = Math.max(rScanLeft + 6, replyRight - edgeMargin);

  const rBlobs = [];
  let curBlob = null;

  for (let x = rScanLeft; x <= rScanRight; x++) {
    let inkPixels = 0;
    let colTop = 99999;
    let colBot = -1;

    for (let y = rScanTop; y <= rScanBottom; y++) {
      const rb = rowBounds.get(y);
      if (!rb) continue;
      if (x < rb.left + edgeMargin || x > rb.right - edgeMargin) continue;

      const idx = (y * bw + x) * 4;
      const r = data[idx], g = data[idx + 1], b = data[idx + 2];
      if (isReplyInkPixel(r, g, b)) {
        inkPixels++;
        if (y < colTop) colTop = y;
        if (y > colBot) colBot = y;
      }
    }

    if (inkPixels >= 1) {
      if (!curBlob) {
        curBlob = { x1: x, x2: x, y1: colTop, y2: colBot };
      } else {
        curBlob.x2 = x;
        if (colTop < curBlob.y1) curBlob.y1 = colTop;
        if (colBot > curBlob.y2) curBlob.y2 = colBot;
      }
    } else if (curBlob) {
      rBlobs.push(curBlob);
      curBlob = null;
    }
  }
  if (curBlob) rBlobs.push(curBlob);

  // Filter hanya blob pada zona jam di sudut kanan bawah bubble putih
  const timestampZoneLeft = replyRight - Math.round(outW + 32 * scale);
  const baselineBlobs = rBlobs.filter(
    (b) =>
      b.x2 >= timestampZoneLeft &&
      (b.y2 - b.y1) >= Math.max(4, Math.round(outH * 0.45)) &&
      (b.y2 - b.y1) <= Math.round(outH * 1.50)
  );

  let replyTimeBox;
  let replyTimeStr = null;
  let leftNeighborGap = Math.round(16 * scale);

  if (baselineBlobs.length >= 1) {
    const selected = [baselineBlobs[baselineBlobs.length - 1]];
    const maxRight = selected[0].x2;
    const refBottomY = selected[0].y2;
    const maxTimestampWidth = Math.max(Math.round(56 * scale), Math.round(outW * 1.25));
    const maxCharGap = Math.max(4, Math.round(11 * scale));

    for (let i = baselineBlobs.length - 2; i >= 0; i--) {
      const candidate = baselineBlobs[i];
      const gap = selected[0].x1 - candidate.x2;
      const totalW = maxRight - candidate.x1;
      const candH = candidate.y2 - candidate.y1 + 1;
      const baselineDiff = Math.abs(candidate.y2 - refBottomY);

      if (
        selected.length < 5 &&
        gap <= maxCharGap &&
        totalW <= maxTimestampWidth &&
        candH <= Math.round(outH * 1.30) &&
        baselineDiff <= Math.max(3, Math.round(4 * scale))
      ) {
        selected.unshift(candidate);
      } else {
        leftNeighborGap = Math.max(2, gap);
        break;
      }
    }

    const firstSelectedX1 = selected[0].x1;
    for (let i = rBlobs.length - 1; i >= 0; i--) {
      if (rBlobs[i].x2 < firstSelectedX1 - 2) {
        leftNeighborGap = Math.max(2, firstSelectedX1 - rBlobs[i].x2);
        break;
      }
    }

    replyTimeStr = recognizeTimeFromBlobs(data, bw, selected, isReplyInkPixel);

    replyTimeBox = {
      x1: Math.min(...selected.map((b) => b.x1)),
      x2: Math.max(...selected.map((b) => b.x2)),
      y1: Math.min(...selected.map((b) => b.y1)),
      y2: Math.max(...selected.map((b) => b.y2))
    };
  } else {
    const rightPad = Math.max(4, Math.round(14 * scale));
    const botPad = outgoingTimeBox
      ? Math.max(Math.round(8 * scale), Math.min(Math.round(24 * scale), bubbleBottom - outgoingTimeBox.y2))
      : Math.round(14 * scale);
    replyTimeBox = {
      x1: replyRight - rightPad - outW,
      x2: replyRight - rightPad,
      y1: replyBottom - botPad - outH,
      y2: replyBottom - botPad
    };
  }

  // Sampel warna tinta abu-abu asli dari piksel tinta di dalam replyTimeBox
  const inkSamples = [];
  for (let y = replyTimeBox.y1; y <= replyTimeBox.y2; y++) {
    for (let x = replyTimeBox.x1; x <= replyTimeBox.x2; x++) {
      const idx = (y * bw + x) * 4;
      const r = data[idx], g = data[idx + 1], b = data[idx + 2];
      if (isReplyInkPixel(r, g, b)) {
        const lum = 0.299 * r + 0.587 * g + 0.114 * b;
        inkSamples.push({ r, g, b, lum });
      }
    }
  }

  let replyTimeInkColor = 'rgb(102, 119, 129)';
  if (inkSamples.length >= 4) {
    inkSamples.sort((a, b) => a.lum - b.lum);
    const coreCount = Math.max(3, Math.floor(inkSamples.length * 0.30));
    let sumR = 0, sumG = 0, sumB = 0;
    for (let i = 0; i < coreCount; i++) {
      sumR += inkSamples[i].r;
      sumG += inkSamples[i].g;
      sumB += inkSamples[i].b;
    }
    replyTimeInkColor = `rgb(${Math.round(sumR / coreCount)}, ${Math.round(sumG / coreCount)}, ${Math.round(sumB / coreCount)})`;
  }

  return {
    replyTop,
    replyBottom,
    replyLeft,
    replyRight,
    replyBgColor,
    replyTimeBox,
    replyTimeInkColor,
    replyTimeStr,
    leftNeighborGap
  };
}

// Pindai koordinat elemen layout & sampel warna tinta jam pada screenshot utama
// Analisis dilakukan di resolusi rendah (ANALYSIS_SCALE) lalu koordinat di-scale balik
function analyzeBaseScreenshot(img) {
  const fullW = img.width;
  const fullH = img.height;
  const aw = Math.max(320, Math.round(fullW * ANALYSIS_SCALE));
  const ah = Math.round(fullH * (aw / fullW));
  const invScale = fullW / aw;

  const scanCanvas = document.createElement('canvas');
  scanCanvas.width = aw;
  scanCanvas.height = ah;
  const sCtx = scanCanvas.getContext('2d', { willReadFrequently: true });
  sCtx.drawImage(img, 0, 0, aw, ah);

  const imgData = sCtx.getImageData(0, 0, aw, ah);
  const data = imgData.data;
  const bw = aw;
  const bh = ah;
  const scale = bw / 1080; // relative scale for thresholds

  const getPixel = (x, y) => {
    const idx = (y * bw + x) * 4;
    return [data[idx], data[idx + 1], data[idx + 2]];
  };

  // 1. Deteksi batas vertikal & horizontal bubble pesan keluar
  const minOutgoingRowPixels = Math.floor(bw * 0.25);
  const scanStartY = Math.floor(bh * 0.10);
  const scanEndY = Math.floor(bh * 0.92);

  let bubbleTop = -1;
  let bubbleBottom = -1;

  for (let y = scanStartY; y <= scanEndY; y++) {
    let rowCount = 0;
    for (let x = Math.floor(bw * 0.15); x < Math.floor(bw * 0.96); x += 3) {
      const [r, g, b] = getPixel(x, y);
      if (isOutgoingBubbleColor(r, g, b)) rowCount += 3;
    }
    if (rowCount >= minOutgoingRowPixels) {
      if (bubbleTop === -1) bubbleTop = y;
      bubbleBottom = y;
    }
  }

  if (bubbleTop === -1 || bubbleBottom <= bubbleTop + Math.round(60 * scale)) {
    bubbleTop = Math.round(585 * scale);
    bubbleBottom = Math.round(1150 * scale);
  }

  const midY = Math.floor((bubbleTop + bubbleBottom) / 2);
  let bubbleLeft = Math.round(168 * scale);
  let bubbleRight = bw - Math.round(38 * scale);

  for (let x = Math.round(60 * scale); x < Math.round(bw * 0.65); x++) {
    const [r, g, b] = getPixel(x, midY);
    if (isOutgoingBubbleColor(r, g, b)) {
      bubbleLeft = x;
      break;
    }
  }
  for (let x = bw - Math.round(10 * scale); x > Math.round(bw * 0.55); x--) {
    const [r, g, b] = getPixel(x, midY);
    if (isOutgoingBubbleColor(r, g, b)) {
      bubbleRight = x;
      break;
    }
  }

  // 2. Deteksi presisi area 4 digit jam (HH:MM) di sebelah kiri indikator status kirim
  const timeScanTop = Math.max(bubbleTop + Math.round(10 * scale), bubbleBottom - Math.round(48 * scale));
  const timeScanBottom = Math.max(timeScanTop + 8, bubbleBottom - Math.round(6 * scale));
  const timeScanLeft = Math.max(bubbleLeft + Math.round(20 * scale), bubbleRight - Math.round(210 * scale));
  const timeScanRight = Math.min(bw - 4, bubbleRight - Math.round(8 * scale));

  const blobs = [];
  let currentBlob = null;

  for (let x = timeScanLeft; x <= timeScanRight; x++) {
    let inkPixels = 0;
    let colTop = 99999;
    let colBot = -1;

    for (let y = timeScanTop; y <= timeScanBottom; y++) {
      const [r, g, b] = getPixel(x, y);
      if (!isOutgoingBubbleColor(r, g, b)) {
        inkPixels++;
        if (y < colTop) colTop = y;
        if (y > colBot) colBot = y;
      }
    }

    if (inkPixels >= 1) {
      if (!currentBlob) {
        currentBlob = { x1: x, x2: x, y1: colTop, y2: colBot };
      } else {
        currentBlob.x2 = x;
        if (colTop < currentBlob.y1) currentBlob.y1 = colTop;
        if (colBot > currentBlob.y2) currentBlob.y2 = colBot;
      }
    } else if (currentBlob) {
      blobs.push(currentBlob);
      currentBlob = null;
    }
  }
  if (currentBlob) blobs.push(currentBlob);

  const nonTickBlobs = blobs.filter((b) => {
    const cx = Math.floor((b.x1 + b.x2) / 2);
    if (cx >= bubbleRight - Math.round(56 * scale)) return false;
    if (cx < bubbleRight - Math.round(170 * scale)) return false;

    let coloredInk = 0;
    let totalInk = 0;
    for (let y = b.y1; y <= b.y2; y++) {
      for (let x = b.x1; x <= b.x2; x++) {
        const [r, g, bVal] = getPixel(x, y);
        if (!isOutgoingBubbleColor(r, g, bVal)) {
          totalInk++;
          if ((g - r) >= 24 || (bVal - r) >= 30) {
            coloredInk++;
          }
        }
      }
    }
    return totalInk > 0 && coloredInk / totalInk < 0.45;
  });

  const isOutgoingInk = (r, g, b) => !isOutgoingBubbleColor(r, g, b);
  const outgoingTimeStr = recognizeTimeFromBlobs(data, bw, nonTickBlobs, isOutgoingInk);

  let timeBox;
  if (nonTickBlobs.length >= 1) {
    timeBox = {
      x1: Math.min(...nonTickBlobs.map((b) => b.x1)),
      x2: Math.max(...nonTickBlobs.map((b) => b.x2)),
      y1: Math.min(...nonTickBlobs.map((b) => b.y1)),
      y2: Math.max(...nonTickBlobs.map((b) => b.y2))
    };
  } else {
    timeBox = {
      x1: bubbleRight - Math.round(156 * scale),
      x2: bubbleRight - Math.round(76 * scale),
      y1: bubbleBottom - Math.round(36 * scale),
      y2: bubbleBottom - Math.round(15 * scale)
    };
  }

  // 3. Deteksi area bar input bawah (step lebih besar untuk kecepatan)
  let footerTopY = bh - Math.round(154 * scale);
  for (let y = bh - Math.round(18 * scale); y > bh - Math.round(260 * scale); y -= 2) {
    let whitePillPixels = 0;
    for (let x = Math.round(110 * scale); x < Math.round(740 * scale); x += 5) {
      const [r, g, b] = getPixel(x, y);
      if (r >= 248 && g >= 248 && b >= 248) whitePillPixels += 5;
    }
    if (whitePillPixels >= Math.round(500 * scale)) {
      footerTopY = y - Math.round(14 * scale);
    }
  }
  footerTopY = Math.max(bh - Math.round(230 * scale), Math.min(bh - Math.round(110 * scale), footerTopY));

  // 4. Deteksi bubble putih balasan (reply area) di bawah bubble pesan keluar
  const replyBubble = detectIncomingReplyBubble(data, bw, bh, scale, bubbleBottom, footerTopY, timeBox);

  // Scale semua koordinat kembali ke resolusi penuh
  const S = invScale;
  const sc = (v) => Math.round(v * S);

  const metrics = {
    bw: fullW,
    bh: fullH,
    scale: fullW / 1080,
    bubbleTop: sc(bubbleTop),
    bubbleBottom: sc(bubbleBottom),
    bubbleLeft: sc(bubbleLeft),
    bubbleRight: sc(bubbleRight),
    timeBox: {
      x1: sc(timeBox.x1),
      x2: sc(timeBox.x2),
      y1: sc(timeBox.y1),
      y2: sc(timeBox.y2)
    },
    outgoingTimeStr,
    footerTopY: sc(footerTopY),
    replyBubble: null
  };

  if (replyBubble) {
    metrics.replyBubble = {
      replyTop: sc(replyBubble.replyTop),
      replyBottom: sc(replyBubble.replyBottom),
      replyLeft: sc(replyBubble.replyLeft),
      replyRight: sc(replyBubble.replyRight),
      replyBgColor: replyBubble.replyBgColor,
      replyTimeBox: {
        x1: sc(replyBubble.replyTimeBox.x1),
        x2: sc(replyBubble.replyTimeBox.x2),
        y1: sc(replyBubble.replyTimeBox.y1),
        y2: sc(replyBubble.replyTimeBox.y2)
      },
      replyTimeInkColor: replyBubble.replyTimeInkColor,
      replyTimeStr: replyBubble.replyTimeStr,
      leftNeighborGap: Math.round((replyBubble.leftNeighborGap || 12) * S)
    };
  }

  return metrics;
}

function updateOffsetBadge() {
  if (!state.baseMetrics || !state.baseMetrics.replyBubble || !state.adjustedReplyTime) {
    ui.replyOffsetBadge.classList.add('hidden');
    ui.btnRerollTime.classList.add('hidden');
    return;
  }

  ui.replyOffsetBadge.textContent = `+${state.replyOffsetMin} mnt → ${state.adjustedReplyTime}`;
  ui.replyOffsetBadge.classList.remove('hidden');
  ui.btnRerollTime.classList.remove('hidden');
}

function setAnalyzing(active) {
  state.analyzing = active;
  const el = document.getElementById('analyzingOverlay');
  if (el) {
    if (active) {
      el.classList.remove('hidden');
      el.classList.add('flex');
    } else {
      el.classList.add('hidden');
      el.classList.remove('flex');
    }
  }
}

async function handleUpload(event, type) {
  const file = event.target.files[0];
  if (!file) return;

  try {
    if (type === 'base') setAnalyzing(true);

    // Yield to UI so spinner can paint
    await new Promise((r) => setTimeout(r, 30));

    const img = await compressImage(file, 1080, 0.95);
    if (type === 'base') {
      state.baseImg = img;
      // Heavy analysis (now low-res)
      state.baseMetrics = analyzeBaseScreenshot(img);

      // Hitung jeda otomatis 10-30 menit berdasarkan jam di area balasan
      const baseTime = getBaseTimestamp(state.baseMetrics);
      const shifted = computeShiftedReplyTime(baseTime);
      state.replyOffsetMin = shifted.offsetMin;
      state.adjustedReplyTime = shifted.replyTime;
      updateOffsetBadge();
    } else {
      state.headerImg = img;
    }
    checkReady();
  } catch (err) {
    console.error('Gagal memproses gambar:', err);
    showToast('Gagal memproses gambar. Coba file lain.', true);
  } finally {
    if (type === 'base') setAnalyzing(false);
  }
}

function checkReady() {
  if (!state.baseImg) {
    ui.exportSection.classList.add('hidden');
    ui.exportSection.classList.remove('flex', 'flex-col');
    return;
  }

  ui.exportSection.classList.remove('hidden');
  ui.exportSection.classList.add('flex', 'flex-col');
  updateOffsetBadge();
  scheduleRender();
}

// Render komposisi header kontak + penyesuaian waktu balasan
function renderCanvas() {
  if (!state.baseImg) return;

  // Metrics should already exist from handleUpload; avoid re-analyzing
  if (!state.baseMetrics) {
    state.baseMetrics = analyzeBaseScreenshot(state.baseImg);
  }

  const bw = state.baseImg.width;
  const bh = state.baseImg.height;

  ui.canvasSingle.width = bw;
  ui.canvasSingle.height = bh;
  const ctx = ui.canvasSingle.getContext('2d');

  ctx.drawImage(state.baseImg, 0, 0, bw, bh);

  if (state.clearHeaderBg) {
    ctx.fillStyle = state.headerBgColor;
    ctx.fillRect(0, 0, bw, state.targetY + state.height);
  }

  if (state.headerImg) {
    const cropH = state.height;
    const scaleH = bw / state.headerImg.width;
    const sourceH = cropH / scaleH;

    ctx.drawImage(
      state.headerImg,
      0, state.sourceY, state.headerImg.width, sourceH,
      0, state.targetY, bw, cropH
    );
  }

  // Perbarui jam di bubble balasan jika terdeteksi
  if (state.baseMetrics && state.baseMetrics.replyBubble && state.adjustedReplyTime) {
    const { scale, timeBox, replyBubble } = state.baseMetrics;
    const { replyTop, replyBottom, replyRight, replyBgColor, replyTimeBox, replyTimeInkColor, leftNeighborGap } = replyBubble;

    const maxSafeLeft = Math.max(1, Math.floor(((leftNeighborGap || 12) - 2) / 2));
    const safeLeftPad = Math.min(Math.max(2, Math.round(4 * scale)), maxSafeLeft);
    const innerRightWall = replyRight - Math.max(2, Math.round(3 * scale));

    const replyDigitH = Math.max(6, replyTimeBox.y2 - replyTimeBox.y1);
    const outgoingDigitH = timeBox ? Math.max(6, timeBox.y2 - timeBox.y1) : replyDigitH;
    const targetDigitH = outgoingDigitH;
    const fontSize = Math.max(8, Math.round(targetDigitH * 1.40));

    const padTop = Math.max(2, Math.round(targetDigitH * 0.35));
    const padBottom = Math.max(2, Math.round(3 * scale));
    const coverX = replyTimeBox.x1 - safeLeftPad;
    const coverRight = Math.max(replyTimeBox.x2 + Math.max(2, Math.round(3 * scale)), innerRightWall);
    const coverY = Math.max(replyTop + Math.max(2, Math.round(3 * scale)), replyTimeBox.y1 - padTop);
    const maxCoverBottom = replyBottom - Math.max(1, Math.round(2 * scale));
    const coverBottom = Math.min(maxCoverBottom, replyTimeBox.y2 + padBottom);
    const coverW = Math.max(8, coverRight - coverX);
    const coverH = Math.max(6, coverBottom - coverY);

    ctx.save();
    ctx.fillStyle = replyBgColor;
    ctx.fillRect(coverX, coverY, coverW, coverH);

    ctx.font = `500 ${fontSize}px Roboto, "Segoe UI", Helvetica, Arial, sans-serif`;
    ctx.fillStyle = replyTimeInkColor;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(state.adjustedReplyTime, Math.round(replyTimeBox.x2), Math.round(replyTimeBox.y2));
    ctx.restore();
  }

  ui.finalImageSingle.src = ui.canvasSingle.toDataURL('image/jpeg', 0.92);
}

function showToast(customMessage = null, isWarning = false) {
  if (toastTimer) {
    clearTimeout(toastTimer);
  }

  ui.toastNotif.innerHTML = customMessage || `${icons.check} Tersimpan!`;
  ui.toastNotif.className = isWarning 
    ? 'fixed bottom-20 left-1/2 -translate-x-1/2 bg-slate-600 text-white px-5 py-2.5 rounded-full shadow-xl text-sm font-bold tracking-wide transition-opacity duration-300 z-[100] flex items-center gap-2'
    : 'fixed bottom-20 left-1/2 -translate-x-1/2 bg-emerald-600 text-white px-5 py-2.5 rounded-full shadow-xl text-sm font-bold tracking-wide transition-opacity duration-300 z-[100] flex items-center gap-2';

  ui.toastNotif.classList.remove('opacity-0');

  toastTimer = setTimeout(() => {
    ui.toastNotif.classList.add('opacity-0');
    toastTimer = null;
  }, 2500);
}

function resetApp() {
  ui.uploadBase.value = '';
  ui.uploadHeader.value = '';

  state.baseImg = null;
  state.baseMetrics = null;
  state.headerImg = null;
  state.adjustedReplyTime = null;

  ui.replyOffsetBadge.classList.add('hidden');
  ui.btnRerollTime.classList.add('hidden');
  ui.exportSection.classList.add('hidden');
  ui.exportSection.classList.remove('flex', 'flex-col');

  ui.canvasSingle.getContext('2d').clearRect(0, 0, ui.canvasSingle.width, ui.canvasSingle.height);
  ui.finalImageSingle.src = '';
}

function downloadSingleCanvas(canvas, shouldReset = false) {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        resolve(false);
        return;
      }

      const blobUrl = URL.createObjectURL(blob);
      const timestamp = new Date().getTime();
      const link = document.createElement('a');

      link.download = `POD_Retur_${timestamp}.jpg`;
      link.href = blobUrl;

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(blobUrl), 2500);

      if (shouldReset) {
        showToast();
        resetApp();
      }
      resolve(true);
    }, 'image/jpeg', 0.94);
  });
}

function downloadRenderedImage() {
  downloadSingleCanvas(ui.canvasSingle, true);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
