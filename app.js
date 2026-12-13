const state = {
  baseImg: null,
  baseMetrics: null,
  headerImg: null,
  sendBackMin: 12,
  replyBackMin: 4,
  adjustedOutgoingTime: null,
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

let previewObjectUrl = null;
let renderSeq = 0;

function releaseImageResource(img) {
  if (img && typeof img.close === 'function') img.close();
}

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
let waitingWorker = null;

// Ambil jam acuan utama (prioritas jam pada bubble pesan keluar, lalu bubble balasan)
function getReferenceTimestamp(metrics) {
  if (!metrics) return null;
  if (metrics.outgoingTimeStr) {
    return metrics.outgoingTimeStr;
  }
  if (metrics.replyBubble && metrics.replyBubble.replyTimeStr) {
    return metrics.replyBubble.replyTimeStr;
  }
  return null;
}

// Hitung jam send dan reply mundur dari jam acuan: send < reply <= acuan
function computeBackwardChatTimes(baseTimeStr) {
  let hh = 17;
  let mm = 44;
  const match = /^(\d{1,2}):(\d{2})$/.exec((baseTimeStr || '').trim());
  if (match) {
    hh = Math.min(23, Math.max(0, parseInt(match[1], 10)));
    mm = Math.min(59, Math.max(0, parseInt(match[2], 10)));
  } else {
    const now = new Date();
    hh = now.getHours();
    mm = now.getMinutes();
  }

  const refTotal = hh * 60 + mm;
  const sendBackMin = Math.floor(Math.random() * 19) + 7; // mundur 7 - 25 menit dari acuan
  const maxReplyBack = Math.max(1, sendBackMin - 2);
  const replyBackMin = Math.floor(Math.random() * maxReplyBack) + 1; // lebih dekat ke acuan daripada send

  const sendTotal = (refTotal - sendBackMin + 1440) % 1440;
  const replyTotal = (refTotal - replyBackMin + 1440) % 1440;
  const fmt = (mins) => `${String(Math.floor(mins / 60)).padStart(2, '0')}:${String(mins % 60).padStart(2, '0')}`;

  return {
    baseFormatted: fmt(refTotal),
    sendBackMin,
    replyBackMin,
    outgoingTime: fmt(sendTotal),
    replyTime: fmt(replyTotal)
  };
}

// Komponen Input Sync (Number + Slider + Plus/Minus)
function setupControl(inputId, sliderId, decId, incId, stateKey) {
  const input = document.getElementById(inputId);
  const slider = document.getElementById(sliderId);
  const btnDec = document.getElementById(decId);
  const btnInc = document.getElementById(incId);

  const updateVal = (newVal, force = false, commitInput = true) => {
    if (ui.toggleLock.checked && !force) return;

    const min = parseInt(slider.min, 10);
    const max = parseInt(slider.max, 10);
    const parsed = parseInt(newVal, 10);

    if (!commitInput) {
      if (Number.isNaN(parsed)) return;
      const clamped = Math.min(max, Math.max(min, parsed));
      if (parsed > max) input.value = max;
      slider.value = clamped;
      state[stateKey] = clamped;
    } else {
      let num = Number.isNaN(parsed) ? min : parsed;
      if (num < min) num = min;
      if (num > max) num = max;
      input.value = num;
      slider.value = num;
      state[stateKey] = num;
    }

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

  input.addEventListener('input', (e) => updateVal(e.target.value, false, false));
  input.addEventListener('change', (e) => updateVal(e.target.value, false, true));
  input.addEventListener('blur', (e) => updateVal(e.target.value, false, true));
  slider.addEventListener('input', (e) => updateVal(e.target.value, false, true));
  btnDec.addEventListener('click', () => updateVal((parseInt(input.value, 10) || 0) - 1, false, true));
  btnInc.addEventListener('click', () => updateVal((parseInt(input.value, 10) || 0) + 1, false, true));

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
    networkLabel: document.getElementById('networkLabel'),
    swUpdateBanner: document.getElementById('swUpdateBanner'),
    btnReloadSw: document.getElementById('btnReloadSw')
  };

  if (navigator.storage && navigator.storage.persist) {
    navigator.storage.persist().catch(() => {});
  }

  // Tombol acak ulang menit balasan
  ui.btnRerollTime.addEventListener('click', () => {
    if (!state.baseMetrics) return;
    const baseTime = getReferenceTimestamp(state.baseMetrics);
    const shifted = computeBackwardChatTimes(baseTime);
    state.sendBackMin = shifted.sendBackMin;
    state.replyBackMin = shifted.replyBackMin;
    state.adjustedOutgoingTime = shifted.outgoingTime;
    state.adjustedReplyTime = shifted.replyTime;
    updateOffsetBadge();
    scheduleRender();
    showToast(`${icons.check} Kirim ${shifted.outgoingTime} (-${shifted.sendBackMin}m) · Balas ${shifted.replyTime} (-${shifted.replyBackMin}m)`);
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

  // Registrasi Service Worker dengan alur update aman tanpa memutus sesi edit aktif
  if (ui.btnReloadSw) {
    ui.btnReloadSw.addEventListener('click', () => {
      if (!waitingWorker) return;
      ui.btnReloadSw.disabled = true;
      ui.btnReloadSw.textContent = 'Memuat...';
      waitingWorker.postMessage({ type: 'SKIP_WAITING' });
    });
  }

  const handleSwUpdateReady = (worker) => {
    if (!worker) return;
    waitingWorker = worker;
    if (!state.baseImg) {
      worker.postMessage({ type: 'SKIP_WAITING' });
      return;
    }
    if (ui.swUpdateBanner) {
      ui.swUpdateBanner.classList.remove('hidden');
      ui.swUpdateBanner.classList.add('flex');
    }
  };

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).then((reg) => {
        swRegistration = reg;
        reg.update().catch(() => {});

        if (reg.waiting) {
          handleSwUpdateReady(reg.waiting);
        }

        reg.addEventListener('updatefound', () => {
          const newWorker = reg.installing;
          if (!newWorker) return;

          newWorker.addEventListener('statechange', () => {
            if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
              handleSwUpdateReady(newWorker);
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

async function compressImage(file, maxWidth = 1080) {
  const bitmap = await createImageBitmap(file);
  if (bitmap.width <= maxWidth) return bitmap;

  const scale = maxWidth / bitmap.width;
  const canvas = document.createElement('canvas');
  canvas.width = maxWidth;
  canvas.height = Math.round(bitmap.height * scale);

  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  const resizedBitmap = await createImageBitmap(canvas);
  canvas.width = 0;
  canvas.height = 0;
  return resizedBitmap;
}

// Hitung vektor fitur & profil kontur kiri-kanan dari matriks luminansi [gridH x gridW]
function extractDigitFeatures(vec, gridW, gridH) {
  const leftProfile = new Float32Array(gridH);
  const rightProfile = new Float32Array(gridH);
  for (let gy = 0; gy < gridH; gy++) {
    let firstX = gridW, lastX = -1;
    for (let gx = 0; gx < gridW; gx++) {
      if (vec[gy * gridW + gx] >= 0.32) {
        if (gx < firstX) firstX = gx;
        if (gx > lastX) lastX = gx;
      }
    }
    leftProfile[gy] = lastX >= firstX ? firstX / (gridW - 1) : 0.5;
    rightProfile[gy] = lastX >= firstX ? lastX / (gridW - 1) : 0.5;
  }
  return { vec, leftProfile, rightProfile };
}

// Buat template grid 16x20 + profil kontur untuk digit 0-9 dari font standar mobile
function getDigitTemplates() {
  if (digitTemplatesCache) return digitTemplatesCache;
  const gridW = 16, gridH = 20;
  const tempCanvas = document.createElement('canvas');
  tempCanvas.width = 64; tempCanvas.height = 64;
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
        if (imgData[(y * 64 + x) * 4] < 225) {
          if (x < minX) minX = x; if (x > maxX) maxX = x;
          if (y < minY) minY = y; if (y > maxY) maxY = y;
        }
      }
    }
    const bw = Math.max(1, maxX - minX + 1), bh = Math.max(1, maxY - minY + 1);
    const vec = new Float32Array(gridW * gridH);
    for (let gy = 0; gy < gridH; gy++) {
      const fy = minY + (gy / (gridH - 1)) * (bh - 1);
      const y0 = Math.floor(fy), y1 = Math.min(63, y0 + 1), wy = fy - y0;
      for (let gx = 0; gx < gridW; gx++) {
        const fx = minX + (gx / (gridW - 1)) * (bw - 1);
        const x0 = Math.floor(fx), x1 = Math.min(63, x0 + 1), wx = fx - x0;
        const lum = (1 - wy) * ((1 - wx) * imgData[(y0 * 64 + x0) * 4] + wx * imgData[(y0 * 64 + x1) * 4]) +
                    wy * ((1 - wx) * imgData[(y1 * 64 + x0) * 4] + wx * imgData[(y1 * 64 + x1) * 4]);
        vec[gy * gridW + gx] = (255 - lum) / 255;
      }
    }
    const feats = extractDigitFeatures(vec, gridW, gridH);
    templates.push({ digit: d, aspect: bw / bh, vec: feats.vec, leftProfile: feats.leftProfile, rightProfile: feats.rightProfile });
  }
  digitTemplatesCache = templates;
  return templates;
}

function createAnalysisEngine() {
  function detectDarkTheme(data, bw, bh) {
    let sumLum = 0, count = 0;
    for (let y = Math.floor(bh * 0.15); y < Math.floor(bh * 0.80); y += 8) {
      for (let x = Math.floor(bw * 0.15); x < Math.floor(bw * 0.85); x += 8) {
        const idx = (y * bw + x) * 4;
        sumLum += 0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2];
        count++;
      }
    }
    return count > 0 && (sumLum / count) < 95;
  }

  function isOutgoingBubbleColor(r, g, b, isDark) {
    if (!isDark) return g >= 226 && r >= 186 && r <= 238 && b >= 180 && b <= 232 && (g - r) >= 16 && (g - b) >= 20;
    return r <= 52 && g >= 62 && g <= 145 && b >= 50 && b <= 130 && (g - r) >= 24 && (g - b) >= -6;
  }

  function isIncomingBubbleBg(r, g, b, isDark) {
    if (!isDark) return r >= 243 && g >= 243 && b >= 243 && (r - b) <= 6 && Math.abs(r - g) <= 5;
    return r >= 24 && r <= 56 && g >= 34 && g <= 66 && b >= 40 && b <= 74 && (b - r) >= 2 && (b - r) <= 24 && Math.abs(g - r) <= 16;
  }

  function isWallpaperOutside(r, g, b, isDark) {
    return isDark ? (r <= 21 && g <= 29 && b <= 37) : ((r - b) >= 8);
  }

  function isReplyInkPixel(r, g, b, isDark) {
    const lum = 0.299 * r + 0.587 * g + 0.114 * b;
    return isDark ? lum > 82 : ((r - b) <= 8 && lum < 228);
  }

  function extractFeatures(vec, gridW, gridH) {
    const leftProfile = new Float32Array(gridH), rightProfile = new Float32Array(gridH);
    for (let gy = 0; gy < gridH; gy++) {
      let firstX = gridW, lastX = -1;
      for (let gx = 0; gx < gridW; gx++) {
        if (vec[gy * gridW + gx] >= 0.32) { if (gx < firstX) firstX = gx; if (gx > lastX) lastX = gx; }
      }
      leftProfile[gy] = lastX >= firstX ? firstX / (gridW - 1) : 0.5;
      rightProfile[gy] = lastX >= firstX ? lastX / (gridW - 1) : 0.5;
    }
    return { vec, leftProfile, rightProfile };
  }

  function classifyDigitFromBlob(data, imgW, blob, templates, isDark) {
    const gridW = 16, gridH = 20, bw = Math.max(1, blob.x2 - blob.x1 + 1), bh = Math.max(1, blob.y2 - blob.y1 + 1), aspect = bw / bh;
    if (aspect < 0.44) return 1;
    const getLum = (x, y) => {
      const idx = (Math.max(blob.y1, Math.min(blob.y2, y)) * imgW + Math.max(blob.x1, Math.min(blob.x2, x))) * 4;
      return 0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2];
    };
    let minLum = 255, maxLum = 0;
    for (let y = blob.y1; y <= blob.y2; y++) for (let x = blob.x1; x <= blob.x2; x++) {
      const lum = getLum(x, y); if (lum < minLum) minLum = lum; if (lum > maxLum) maxLum = lum;
    }
    const lumSpan = Math.max(18, maxLum - minLum), vec = new Float32Array(gridW * gridH);
    for (let gy = 0; gy < gridH; gy++) {
      const fy = blob.y1 + (gy / (gridH - 1)) * (bh - 1), y0 = Math.floor(fy), y1 = Math.min(blob.y2, y0 + 1), wy = fy - y0;
      for (let gx = 0; gx < gridW; gx++) {
        const fx = blob.x1 + (gx / (gridW - 1)) * (bw - 1), x0 = Math.floor(fx), x1 = Math.min(blob.x2, x0 + 1), wx = fx - x0;
        const lum = (1 - wy) * ((1 - wx) * getLum(x0, y0) + wx * getLum(x1, y0)) + wy * ((1 - wx) * getLum(x0, y1) + wx * getLum(x1, y1));
        vec[gy * gridW + gx] = Math.max(0, Math.min(1, isDark ? (lum - minLum) / lumSpan : (maxLum - lum) / lumSpan));
      }
    }
    const feats = extractFeatures(vec, gridW, gridH);
    let bestDigit = 0, bestScore = -Infinity;
    for (let t = 0; t < templates.length; t++) {
      const tpl = templates[t]; if (tpl.digit === 1 && aspect > 0.54) continue;
      let dot = 0, normA = 0, normB = 0;
      for (let i = 0; i < vec.length; i++) { dot += vec[i] * tpl.vec[i]; normA += vec[i] * vec[i]; normB += tpl.vec[i] * tpl.vec[i]; }
      let pDiff = 0;
      for (let gy = 0; gy < gridH; gy++) pDiff += Math.abs(feats.leftProfile[gy] - tpl.leftProfile[gy]) + Math.abs(feats.rightProfile[gy] - tpl.rightProfile[gy]);
      const score = (dot / (Math.sqrt(normA * normB) || 1)) * 0.65 + (1 - pDiff / (gridH * 2)) * 0.35 - Math.abs(aspect - tpl.aspect) * 0.25;
      if (score > bestScore) { bestScore = score; bestDigit = tpl.digit; }
    }
    return bestDigit;
  }

  function recognizeTimeFromBlobs(data, imgW, digitBlobs, isInkFn, templates, isDark) {
    if (!digitBlobs || digitBlobs.length === 0) return null;
    const expanded = [], heights = digitBlobs.map((b) => b.y2 - b.y1 + 1).sort((a, b) => a - b);
    const medianH = heights[Math.floor(heights.length / 2)] || 10;
    for (let i = 0; i < digitBlobs.length; i++) {
      const b = digitBlobs[i], bw = b.x2 - b.x1 + 1, bh = b.y2 - b.y1 + 1;
      if (bh >= medianH * 0.68 && bw > bh * 0.92 && bw <= bh * 1.65) {
        const midX = Math.floor((b.x1 + b.x2) / 2);
        expanded.push({ x1: b.x1, x2: midX, y1: b.y1, y2: b.y2 }, { x1: midX + 1, x2: b.x2, y1: b.y1, y2: b.y2 });
      } else if (bh >= medianH * 0.68 && bw > bh * 1.65 && bw <= bh * 3.8) {
        const parts = bw > bh * 2.5 ? 4 : 3, step = bw / parts;
        for (let p = 0; p < parts; p++) {
          const px1 = Math.round(b.x1 + p * step), px2 = p === parts - 1 ? b.x2 : Math.round(b.x1 + (p + 1) * step) - 1;
          if (px2 >= px1) expanded.push({ x1: px1, x2: px2, y1: b.y1, y2: b.y2 });
        }
      } else expanded.push(b);
    }
    const maxH = Math.max(...expanded.map((b) => b.y2 - b.y1 + 1));
    const numericBlobs = expanded.filter((b) => {
      const bh = b.y2 - b.y1 + 1; if (bh < maxH * 0.70) return false;
      for (let y = b.y1 + Math.floor(bh * 0.38); y <= b.y1 + Math.ceil(bh * 0.62); y++)
        for (let x = b.x1; x <= b.x2; x++) if (isInkFn(data[(y * imgW + x) * 4], data[(y * imgW + x) * 4 + 1], data[(y * imgW + x) * 4 + 2], isDark)) return true;
      return false;
    });
    if (numericBlobs.length < 4) return null;
    const four = numericBlobs.slice(-4);
    const hh = classifyDigitFromBlob(data, imgW, four[0], templates, isDark) * 10 + classifyDigitFromBlob(data, imgW, four[1], templates, isDark);
    const mm = classifyDigitFromBlob(data, imgW, four[2], templates, isDark) * 10 + classifyDigitFromBlob(data, imgW, four[3], templates, isDark);
    return (hh >= 0 && hh <= 23 && mm >= 0 && mm <= 59) ? `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}` : null;
  }



  function detectIncomingReplyBubble(data, bw, bh, scale, bubbleBottom, footerTopY, outgoingTimeBox, templates, isDark) {
    const scanStartY = bubbleBottom + Math.round(6 * scale);
    const scanEndY = footerTopY - Math.round(12 * scale);
    if (scanEndY <= scanStartY + Math.round(24 * scale)) return null;

    const leftSearchStart = Math.round(20 * scale), leftMaxBound = Math.round(bw * 0.34);
    const rightSearchEnd = Math.round(bw * 0.90), minTotalPerRow = Math.round(65 * scale);
    let replyTop = -1, replyBottom = -1;
    const rowBounds = new Map();

    for (let y = scanStartY; y <= scanEndY; y++) {
      let firstX = -1;
      for (let x = leftSearchStart; x <= leftMaxBound; x++) {
        const idx = (y * bw + x) * 4;
        if (isIncomingBubbleBg(data[idx], data[idx + 1], data[idx + 2], isDark)) { firstX = x; break; }
      }
      if (firstX !== -1) {
        let lastX = firstX, wallRun = 0;
        for (let x = firstX; x <= rightSearchEnd; x++) {
          const idx = (y * bw + x) * 4;
          const r = data[idx], g = data[idx + 1], b = data[idx + 2];
          if (isIncomingBubbleBg(r, g, b, isDark)) { lastX = x; wallRun = 0; }
          else if (isWallpaperOutside(r, g, b, isDark)) { if (++wallRun >= 2) break; }
          else { wallRun = 0; }
        }
        if (lastX - firstX >= minTotalPerRow) {
          if (replyTop === -1) replyTop = y;
          replyBottom = y;
          rowBounds.set(y, { left: firstX, right: lastX });
          continue;
        }
      }
      if (replyTop !== -1 && y - replyBottom > Math.round(8 * scale)) break;
    }

    if (replyTop === -1 || replyBottom - replyTop < Math.round(24 * scale)) return null;
    const allL = [], allR = [];
    rowBounds.forEach((b) => { allL.push(b.left); allR.push(b.right); });
    allL.sort((a, b) => a - b); allR.sort((a, b) => a - b);
    const replyLeft = allL.length ? allL[Math.floor(allL.length / 2)] : Math.round(52 * scale);
    const replyRight = allR.length ? allR[Math.floor(allR.length / 2)] : Math.round(315 * scale);

    const sIdx = (Math.min(replyBottom - 3, replyTop + Math.round(6 * scale)) * bw + Math.min(replyRight - 4, replyLeft + Math.round(12 * scale))) * 4;
    const replyBgColor = isIncomingBubbleBg(data[sIdx], data[sIdx + 1], data[sIdx + 2], isDark)
      ? `rgb(${data[sIdx]}, ${data[sIdx + 1]}, ${data[sIdx + 2]})`
      : (isDark ? 'rgb(31, 44, 52)' : 'rgb(255, 255, 255)');

    const outW = outgoingTimeBox ? Math.max(Math.round(42 * scale), outgoingTimeBox.x2 - outgoingTimeBox.x1) : Math.round(68 * scale);
    const outH = outgoingTimeBox ? Math.max(Math.round(12 * scale), outgoingTimeBox.y2 - outgoingTimeBox.y1) : Math.round(20 * scale);
    const edgeM = Math.max(1, Math.round(2 * scale));
    const rTop = Math.max(replyTop + Math.round(4 * scale), replyBottom - Math.round(outH * 1.95));
    const rBot = Math.max(rTop + 4, replyBottom - edgeM);
    const rLeft = Math.max(replyLeft + Math.round(10 * scale), replyRight - Math.round(outW + 56 * scale));
    const rRight = Math.max(rLeft + 6, replyRight - edgeM);

    const rBlobs = [];
    let cur = null;
    for (let x = rLeft; x <= rRight; x++) {
      let ink = 0, cTop = 99999, cBot = -1;
      for (let y = rTop; y <= rBot; y++) {
        const rb = rowBounds.get(y);
        if (!rb || x < rb.left + edgeM || x > rb.right - edgeM) continue;
        const idx = (y * bw + x) * 4;
        if (isReplyInkPixel(data[idx], data[idx + 1], data[idx + 2], isDark)) {
          ink++; if (y < cTop) cTop = y; if (y > cBot) cBot = y;
        }
      }
      if (ink >= 1) {
        if (!cur) cur = { x1: x, x2: x, y1: cTop, y2: cBot };
        else { cur.x2 = x; if (cTop < cur.y1) cur.y1 = cTop; if (cBot > cur.y2) cur.y2 = cBot; }
      } else if (cur) { rBlobs.push(cur); cur = null; }
    }
    if (cur) rBlobs.push(cur);

    const zoneL = replyRight - Math.round(outW * 1.45 + 36 * scale);
    const baseBlobs = rBlobs.filter((b) => b.x2 >= zoneL && (b.y2 - b.y1) >= Math.max(4, Math.round(outH * 0.45)) && (b.y2 - b.y1) <= Math.round(outH * 1.50));
    let replyTimeBox, replyTimeStr = null, leftNeighborGap = Math.round(16 * scale);

    if (baseBlobs.length >= 1) {
      const sel = [baseBlobs[baseBlobs.length - 1]];
      const maxR = sel[0].x2, refB = sel[0].y2;
      const maxGap = Math.max(6, Math.round(16 * scale));
      const maxSpanW = Math.max(Math.round(72 * scale), Math.round(outW * 1.55));
      for (let i = baseBlobs.length - 2; i >= 0; i--) {
        const cand = baseBlobs[i], gap = sel[0].x1 - cand.x2;
        if (sel.length < 7 && gap <= maxGap && (maxR - cand.x1) <= maxSpanW && (cand.y2 - cand.y1 + 1) <= Math.round(outH * 1.35) && Math.abs(cand.y2 - refB) <= Math.max(4, Math.round(5 * scale))) {
          sel.unshift(cand);
        } else { leftNeighborGap = Math.max(2, gap); break; }
      }
      for (let i = rBlobs.length - 1; i >= 0; i--) {
        if (rBlobs[i].x2 < sel[0].x1 - 2) { leftNeighborGap = Math.max(2, sel[0].x1 - rBlobs[i].x2); break; }
      }
      replyTimeStr = recognizeTimeFromBlobs(data, bw, sel, isReplyInkPixel, templates, isDark);
      const detX1 = Math.min(...sel.map((b) => b.x1));
      const detX2 = Math.max(...sel.map((b) => b.x2));
      const safeFullX1 = Math.max(replyLeft + Math.round(10 * scale), detX2 - Math.round(outW * 1.05));
      const finalX1 = (detX2 - detX1 < outW * 0.72 && leftNeighborGap >= Math.round(8 * scale)) ? Math.min(detX1, safeFullX1) : detX1;
      replyTimeBox = { x1: finalX1, x2: detX2, y1: Math.min(...sel.map((b) => b.y1)), y2: Math.max(...sel.map((b) => b.y2)) };
    } else {
      const rPad = Math.max(4, Math.round(14 * scale));
      const bPad = outgoingTimeBox ? Math.max(Math.round(8 * scale), Math.min(Math.round(24 * scale), bubbleBottom - outgoingTimeBox.y2)) : Math.round(14 * scale);
      replyTimeBox = { x1: replyRight - rPad - outW, x2: replyRight - rPad, y1: replyBottom - bPad - outH, y2: replyBottom - bPad };
    }

    const inkSamples = [];
    for (let y = replyTimeBox.y1; y <= replyTimeBox.y2; y++) {
      for (let x = replyTimeBox.x1; x <= replyTimeBox.x2; x++) {
        const idx = (y * bw + x) * 4;
        const r = data[idx], g = data[idx + 1], b = data[idx + 2];
        if (isReplyInkPixel(r, g, b, isDark)) inkSamples.push({ r, g, b, lum: 0.299 * r + 0.587 * g + 0.114 * b });
      }
    }
    let replyTimeInkColor = isDark ? 'rgb(134, 150, 160)' : 'rgb(102, 119, 129)';
    if (inkSamples.length >= 4) {
      inkSamples.sort((a, b) => isDark ? b.lum - a.lum : a.lum - b.lum);
      const cnt = Math.max(3, Math.floor(inkSamples.length * 0.30));
      let sR = 0, sG = 0, sB = 0;
      for (let i = 0; i < cnt; i++) { sR += inkSamples[i].r; sG += inkSamples[i].g; sB += inkSamples[i].b; }
      replyTimeInkColor = `rgb(${Math.round(sR / cnt)}, ${Math.round(sG / cnt)}, ${Math.round(sB / cnt)})`;
    }
    return { replyTop, replyBottom, replyLeft, replyRight, replyBgColor, replyTimeBox, replyTimeInkColor, replyTimeStr, leftNeighborGap };
  }

  function analyze(data, bw, bh, fullW, fullH, templates) {
    const invScale = fullW / bw, scale = bw / 1080, isDark = detectDarkTheme(data, bw, bh);
    const getPixel = (x, y) => { const idx = (y * bw + x) * 4; return [data[idx], data[idx + 1], data[idx + 2]]; };
    let bubbleTop = -1, bubbleBottom = -1;
    for (let y = Math.floor(bh * 0.10); y <= Math.floor(bh * 0.92); y++) {
      let rowCount = 0;
      for (let x = Math.floor(bw * 0.15); x < Math.floor(bw * 0.96); x += 3) {
        const [r, g, b] = getPixel(x, y);
        if (isOutgoingBubbleColor(r, g, b, isDark)) rowCount += 3;
      }
      if (rowCount >= Math.floor(bw * 0.25)) { if (bubbleTop === -1) bubbleTop = y; bubbleBottom = y; }
    }
    if (bubbleTop === -1 || bubbleBottom <= bubbleTop + Math.round(60 * scale)) { bubbleTop = Math.round(585 * scale); bubbleBottom = Math.round(1150 * scale); }

    const midY = Math.floor((bubbleTop + bubbleBottom) / 2);
    let bubbleLeft = Math.round(168 * scale), bubbleRight = bw - Math.round(38 * scale);
    for (let x = Math.round(60 * scale); x < Math.round(bw * 0.65); x++) { const [r, g, b] = getPixel(x, midY); if (isOutgoingBubbleColor(r, g, b, isDark)) { bubbleLeft = x; break; } }
    for (let x = bw - Math.round(10 * scale); x > Math.round(bw * 0.55); x--) { const [r, g, b] = getPixel(x, midY); if (isOutgoingBubbleColor(r, g, b, isDark)) { bubbleRight = x; break; } }

    const tTop = Math.max(bubbleTop + Math.round(10 * scale), bubbleBottom - Math.round(48 * scale));
    const tBot = Math.max(tTop + 8, bubbleBottom - Math.round(6 * scale));
    const tLeft = Math.max(bubbleLeft + Math.round(20 * scale), bubbleRight - Math.round(240 * scale));
    const tRight = Math.min(bw - 4, bubbleRight - Math.round(8 * scale));
    const blobs = []; let cur = null;
    for (let x = tLeft; x <= tRight; x++) {
      let ink = 0, cTop = 99999, cBot = -1;
      for (let y = tTop; y <= tBot; y++) {
        const [r, g, b] = getPixel(x, y);
        if (!isOutgoingBubbleColor(r, g, b, isDark)) { ink++; if (y < cTop) cTop = y; if (y > cBot) cBot = y; }
      }
      if (ink >= 1) { if (!cur) cur = { x1: x, x2: x, y1: cTop, y2: cBot }; else { cur.x2 = x; if (cTop < cur.y1) cur.y1 = cTop; if (cBot > cur.y2) cur.y2 = cBot; } }
      else if (cur) { blobs.push(cur); cur = null; }
    }
    if (cur) blobs.push(cur);

    const nonTick = blobs.filter((b) => {
      const cx = Math.floor((b.x1 + b.x2) / 2);
      if (cx >= bubbleRight - Math.round(46 * scale) || cx < bubbleRight - Math.round(215 * scale)) return false;
      let col = 0, tot = 0;
      for (let y = b.y1; y <= b.y2; y++) for (let x = b.x1; x <= b.x2; x++) {
        const [r, g, bv] = getPixel(x, y);
        if (!isOutgoingBubbleColor(r, g, bv, isDark)) { tot++; if ((bv - r) >= 48 && bv >= g) col++; }
      }
      return tot > 0 && col / tot < 0.40;
    });

    const outgoingTimeStr = recognizeTimeFromBlobs(data, bw, nonTick, (r, g, b, d) => !isOutgoingBubbleColor(r, g, b, d), templates, isDark);
    const timeBox = nonTick.length >= 1
      ? { x1: Math.min(...nonTick.map((b) => b.x1)), x2: Math.max(...nonTick.map((b) => b.x2)), y1: Math.min(...nonTick.map((b) => b.y1)), y2: Math.max(...nonTick.map((b) => b.y2)) }
      : { x1: bubbleRight - Math.round(156 * scale), x2: bubbleRight - Math.round(76 * scale), y1: bubbleBottom - Math.round(36 * scale), y2: bubbleBottom - Math.round(15 * scale) };

    let footerTopY = bh - Math.round(154 * scale);
    for (let y = bh - Math.round(18 * scale); y > bh - Math.round(260 * scale); y -= 2) {
      let pill = 0;
      for (let x = Math.round(110 * scale); x < Math.round(740 * scale); x += 5) {
        const [r, g, b] = getPixel(x, y);
        if (isDark ? (r >= 26 && r <= 56 && g >= 36 && g <= 66 && b >= 42 && b <= 74) : (r >= 248 && g >= 248 && b >= 248)) pill += 5;
      }
      if (pill >= Math.round(500 * scale)) footerTopY = y - Math.round(14 * scale);
    }
    footerTopY = Math.max(bh - Math.round(230 * scale), Math.min(bh - Math.round(110 * scale), footerTopY));

    const rb = detectIncomingReplyBubble(data, bw, bh, scale, bubbleBottom, footerTopY, timeBox, templates, isDark);
    const sc = (v) => Math.round(v * invScale);
    return {
      bw: fullW, bh: fullH, scale: fullW / 1080, isDarkMode: isDark,
      bubbleTop: sc(bubbleTop), bubbleBottom: sc(bubbleBottom), bubbleLeft: sc(bubbleLeft), bubbleRight: sc(bubbleRight),
      timeBox: { x1: sc(timeBox.x1), x2: sc(timeBox.x2), y1: sc(timeBox.y1), y2: sc(timeBox.y2) },
      outgoingTimeStr, footerTopY: sc(footerTopY),
      replyBubble: rb ? {
        replyTop: sc(rb.replyTop), replyBottom: sc(rb.replyBottom), replyLeft: sc(rb.replyLeft), replyRight: sc(rb.replyRight),
        replyBgColor: rb.replyBgColor,
        replyTimeBox: { x1: sc(rb.replyTimeBox.x1), x2: sc(rb.replyTimeBox.x2), y1: sc(rb.replyTimeBox.y1), y2: sc(rb.replyTimeBox.y2) },
        replyTimeInkColor: rb.replyTimeInkColor, replyTimeStr: rb.replyTimeStr,
        leftNeighborGap: Math.round((rb.leftNeighborGap || 12) * invScale)
      } : null
    };
  }
  return { analyze };
}

const syncAnalysisEngine = createAnalysisEngine();
let analysisWorker = null, workerReqId = 0;
const pendingAnalyses = new Map();

function getAnalysisWorker() {
  if (analysisWorker) return analysisWorker;
  if (typeof Worker === 'undefined' || typeof Blob === 'undefined') return null;
  try {
    const src = `const engine = (${createAnalysisEngine.toString()})(); self.onmessage = (e) => { const { id, buffer, bw, bh, fullW, fullH, templates } = e.data; self.postMessage({ id, metrics: engine.analyze(new Uint8ClampedArray(buffer), bw, bh, fullW, fullH, templates) }); };`;
    const url = URL.createObjectURL(new Blob([src], { type: 'application/javascript' }));
    analysisWorker = new Worker(url);
    URL.revokeObjectURL(url);
    analysisWorker.onmessage = (e) => { const fn = pendingAnalyses.get(e.data.id); if (fn) { pendingAnalyses.delete(e.data.id); fn(e.data.metrics); } };
    analysisWorker.onerror = () => { analysisWorker = null; pendingAnalyses.forEach((fn) => fn(null)); pendingAnalyses.clear(); };
    return analysisWorker;
  } catch (err) { return null; }
}

async function analyzeBaseScreenshot(img) {
  const fullW = img.width, fullH = img.height;
  const aw = Math.max(320, Math.round(fullW * ANALYSIS_SCALE));
  const ah = Math.round(fullH * (aw / fullW));
  const c = document.createElement('canvas'); c.width = aw; c.height = ah;
  c.getContext('2d').drawImage(img, 0, 0, aw, ah);
  const imgData = c.getContext('2d').getImageData(0, 0, aw, ah);
  c.width = 0; c.height = 0;

  const templates = getDigitTemplates();
  const worker = getAnalysisWorker();
  if (worker) {
    const id = ++workerReqId, buffer = imgData.data.buffer;
    const res = await new Promise((resolve) => {
      pendingAnalyses.set(id, resolve);
      worker.postMessage({ id, buffer, bw: aw, bh: ah, fullW, fullH, templates }, [buffer]);
    });
    if (res) return res;
  }
  return syncAnalysisEngine.analyze(imgData.data, aw, ah, fullW, fullH, templates);
}

function updateOffsetBadge() {
  if (!state.baseMetrics || (!state.adjustedOutgoingTime && !state.adjustedReplyTime)) {
    ui.replyOffsetBadge.classList.add('hidden');
    ui.btnRerollTime.classList.add('hidden');
    return;
  }

  const outPart = state.adjustedOutgoingTime ? `Kirim ${state.adjustedOutgoingTime} (-${state.sendBackMin}m)` : '';
  const repPart = (state.baseMetrics.replyBubble && state.adjustedReplyTime) ? `Balas ${state.adjustedReplyTime} (-${state.replyBackMin}m)` : '';
  ui.replyOffsetBadge.textContent = [outPart, repPart].filter(Boolean).join(' · ');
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
  const inputEl = event.target;
  const file = inputEl.files && inputEl.files[0];
  if (!file) return;

  try {
    if (type === 'base') setAnalyzing(true);
    const img = await compressImage(file, 1080);
    if (type === 'base') {
      releaseImageResource(state.baseImg);
      state.baseImg = img;
      state.baseMetrics = await analyzeBaseScreenshot(img);
      state.headerBgColor = state.baseMetrics.isDarkMode ? '#1f2c34' : '#ffffff';

      const baseTime = getReferenceTimestamp(state.baseMetrics);
      const shifted = computeBackwardChatTimes(baseTime);
      state.sendBackMin = shifted.sendBackMin;
      state.replyBackMin = shifted.replyBackMin;
      state.adjustedOutgoingTime = shifted.outgoingTime;
      state.adjustedReplyTime = shifted.replyTime;
      updateOffsetBadge();
    } else {
      releaseImageResource(state.headerImg);
      state.headerImg = img;
    }
    checkReady();
  } catch (err) {
    console.error('Gagal memproses gambar:', err);
    showToast('Gagal memproses gambar. Coba file lain.', true);
  } finally {
    inputEl.value = '';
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

  // Perbarui jam pada bubble pesan keluar (send) jika terdeteksi
  if (state.baseMetrics && state.baseMetrics.timeBox && state.adjustedOutgoingTime) {
    const { scale, isDarkMode, bubbleLeft, bubbleBottom, bubbleRight, timeBox } = state.baseMetrics;
    let outBgColor = isDarkMode ? 'rgb(0, 92, 75)' : 'rgb(217, 253, 211)';
    const outInkColor = isDarkMode ? 'rgb(167, 182, 178)' : 'rgb(102, 119, 129)';
    const digitH = Math.max(6, timeBox.y2 - timeBox.y1);
    const fontSize = Math.max(8, Math.round(digitH * 1.35));

    // Pindai batas kiri ikon centang biru pada piksel kanvas agar area hapus pas di semua HP
    const scanX0 = Math.max(0, Math.floor(timeBox.x1 + 24 * scale));
    const scanX1 = Math.min(bw - 1, Math.floor(bubbleRight - 6 * scale));
    const scanY0 = Math.max(0, Math.floor(timeBox.y1 - 2 * scale));
    const scanY1 = Math.min(bh - 1, Math.ceil(timeBox.y2 + 2 * scale));
    let tickStartX = null;
    if (scanX1 > scanX0 && scanY1 > scanY0) {
      const scanW = scanX1 - scanX0 + 1;
      const scanH = scanY1 - scanY0 + 1;
      const px = ctx.getImageData(scanX0, scanY0, scanW, scanH).data;
      for (let dx = 0; dx < scanW && tickStartX === null; dx++) {
        for (let dy = 0; dy < scanH; dy++) {
          const idx = (dy * scanW + dx) * 4;
          const r = px[idx], g = px[idx + 1], b = px[idx + 2];
          if ((b - r) >= 48 && b >= g) {
            tickStartX = scanX0 + dx;
            break;
          }
        }
      }
    }

    ctx.save();
    ctx.font = `500 ${fontSize}px Roboto, "Segoe UI", Helvetica, Arial, sans-serif`;
    const measuredW = Math.ceil(ctx.measureText(state.adjustedOutgoingTime).width);
    const origBoxW = Math.max(10, timeBox.x2 - timeBox.x1);
    const neededSpanW = Math.max(origBoxW, measuredW) + Math.max(12, Math.round(18 * scale));
    const coverRight = tickStartX !== null
      ? Math.max(timeBox.x2 + Math.max(2, Math.round(3 * scale)), tickStartX - Math.max(2, Math.round(3 * scale)))
      : Math.min(bubbleRight - Math.max(12, Math.round(24 * scale)), Math.max(timeBox.x2 + Math.max(6, Math.round(10 * scale)), bubbleRight - Math.round(50 * scale)));
    const minBubbleX = (bubbleLeft || 0) + Math.round(12 * scale);
    const coverX = Math.max(minBubbleX, Math.min(timeBox.x1 - Math.max(6, Math.round(10 * scale)), coverRight - neededSpanW));
    const sampleX = Math.max(0, Math.min(bw - 1, Math.round(coverRight - Math.max(10, 18 * scale))));
    const sampleY = Math.max(0, Math.min(bh - 1, Math.round(timeBox.y1 - Math.max(6, 10 * scale))));
    const bgPx = ctx.getImageData(sampleX, sampleY, 1, 1).data;
    if (!isDarkMode && bgPx[1] >= 220 && bgPx[0] >= 180 && (bgPx[1] - bgPx[0]) >= 14) outBgColor = `rgb(${bgPx[0]}, ${bgPx[1]}, ${bgPx[2]})`;
    else if (isDarkMode && bgPx[1] >= 58 && bgPx[1] <= 145 && (bgPx[1] - bgPx[0]) >= 20) outBgColor = `rgb(${bgPx[0]}, ${bgPx[1]}, ${bgPx[2]})`;
    const padTop = Math.max(5, Math.round(digitH * 0.45));
    const padBot = Math.max(4, Math.round(6 * scale));
    const coverY = Math.max(0, timeBox.y1 - padTop);
    const maxBottom = Math.min(bh, bubbleBottom - Math.max(1, Math.round(2 * scale)));
    const coverH = Math.max(8, Math.min(maxBottom - coverY, (timeBox.y2 - timeBox.y1) + padTop + padBot));
    const drawX = Math.round(coverRight - Math.max(2, Math.round(3 * scale)));

    ctx.fillStyle = outBgColor;
    ctx.fillRect(coverX, coverY, Math.max(8, coverRight - coverX), coverH);

    ctx.fillStyle = outInkColor;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(state.adjustedOutgoingTime, drawX, Math.round(timeBox.y2));
    ctx.restore();
  }

  // Perbarui jam di bubble balasan jika terdeteksi
  if (state.baseMetrics && state.baseMetrics.replyBubble && state.adjustedReplyTime) {
    const { scale, timeBox, replyBubble } = state.baseMetrics;
    const { replyTop, replyBottom, replyRight, replyBgColor, replyTimeBox, replyTimeInkColor, leftNeighborGap } = replyBubble;

    const maxSafeLeft = Math.max(1, Math.floor(((leftNeighborGap || 8) - 2) / 2));
    const safeLeftPad = Math.min(Math.max(1, Math.round(2 * scale)), maxSafeLeft);
    const innerRightWall = replyRight - Math.max(2, Math.round(3 * scale));

    const replyDigitH = Math.max(6, replyTimeBox.y2 - replyTimeBox.y1);
    const outgoingDigitH = timeBox ? Math.max(6, timeBox.y2 - timeBox.y1) : replyDigitH;
    const targetDigitH = Math.min(outgoingDigitH, Math.round(replyDigitH * 1.10));
    let fontSize = Math.max(8, Math.round(targetDigitH * 1.28));

    ctx.save();
    ctx.font = `500 ${fontSize}px Roboto, "Segoe UI", Helvetica, Arial, sans-serif`;

    const padTop = Math.max(1, Math.round(replyDigitH * 0.18));
    const padBottom = Math.max(2, Math.round(4 * scale));
    const minBubbleInnerX = replyBubble.replyLeft + Math.max(6, Math.round(10 * scale));
    const coverX = Math.max(minBubbleInnerX, replyTimeBox.x1 - safeLeftPad);
    const maxTextW = Math.max(8, replyTimeBox.x2 - coverX - 1);
    const measuredW = Math.ceil(ctx.measureText(state.adjustedReplyTime).width);
    if (measuredW > maxTextW) {
      fontSize = Math.max(7, Math.floor(fontSize * (maxTextW / measuredW)));
      ctx.font = `500 ${fontSize}px Roboto, "Segoe UI", Helvetica, Arial, sans-serif`;
    }
    const coverRight = Math.max(replyTimeBox.x2 + Math.max(2, Math.round(3 * scale)), innerRightWall);
    const coverY = Math.max(replyTop + Math.max(2, Math.round(3 * scale)), replyTimeBox.y1 - padTop);
    const maxCoverBottom = replyBottom - Math.max(1, Math.round(2 * scale));
    const coverBottom = Math.min(maxCoverBottom, replyTimeBox.y2 + padBottom);
    const coverW = Math.max(8, coverRight - coverX);
    const coverH = Math.max(6, coverBottom - coverY);

    ctx.fillStyle = replyBgColor;
    ctx.fillRect(coverX, coverY, coverW, coverH);

    ctx.fillStyle = replyTimeInkColor;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(state.adjustedReplyTime, Math.round(replyTimeBox.x2), Math.round(replyTimeBox.y2));
    ctx.restore();
  }

  const currentSeq = ++renderSeq;
  ui.canvasSingle.toBlob((blob) => {
    if (!blob || currentSeq !== renderSeq || !state.baseImg) return;
    const nextUrl = URL.createObjectURL(blob);
    if (previewObjectUrl) URL.revokeObjectURL(previewObjectUrl);
    previewObjectUrl = nextUrl;
    ui.finalImageSingle.src = nextUrl;
  }, 'image/jpeg', 0.92);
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

  if (previewObjectUrl) {
    URL.revokeObjectURL(previewObjectUrl);
    previewObjectUrl = null;
  }
  releaseImageResource(state.baseImg);
  releaseImageResource(state.headerImg);

  state.baseImg = null;
  state.baseMetrics = null;
  state.headerImg = null;
  state.adjustedOutgoingTime = null;
  state.adjustedReplyTime = null;

  ui.replyOffsetBadge.classList.add('hidden');
  ui.btnRerollTime.classList.add('hidden');
  ui.exportSection.classList.add('hidden');
  ui.exportSection.classList.remove('flex', 'flex-col');

  ui.canvasSingle.getContext('2d').clearRect(0, 0, ui.canvasSingle.width, ui.canvasSingle.height);
  ui.canvasSingle.width = 0;
  ui.canvasSingle.height = 0;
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
