const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];
const SECRET_UNLOCK_KEY = 'pod_retur_v2_unlocked';
const _0x7c1d = 'pod_retur_owner_session_v1';
const _0x9f2a = 'e54a857326f367da321df1d57d332f12';

const state = {
  isOwnerVerified: false,
  isV2Unlocked: false,
  mode: '1chat', // '1chat' (default) | '3day'
  baseImg: null,
  baseMetrics: null,
  headerImg: null,
  oneChatOffsetMin: 15,
  oneChatReplyTime: null,
  dayLabels: ['Friday', 'Yesterday', 'Today'],
  times: ['08:15', '08:08', '09:39'],
  height: 275,
  sourceY: 0,
  targetY: 0,
  ghostingEnabled: true,
  ghostingColor: '#ffffff'
};

const icons = {
  check: '<svg aria-hidden="true" class="w-4 h-4 fill-current" viewBox="0 0 512 512"><path d="M256 512A256 256 0 1 0 256 0a256 256 0 1 0 0 512zM369 209L241 337c-9.4 9.4-24.6 9.4-33.9 0l-64-64c-9.4-9.4-9.4-24.6 0-33.9s24.6-9.4 33.9 0l47 47L335 175c9.4-9.4 24.6-9.4 33.9 0s9.4 24.6 0 33.9z"/></svg>',
  offline: '<svg aria-hidden="true" class="w-4 h-4 fill-current" viewBox="0 0 640 512"><path d="M38.8 5.1C28.4-3.1 13.3-1.2 5.1 9.2S-1.2 34.7 9.2 42.9l592 464c10.4 8.2 25.5 6.3 33.7-4.1s6.3-25.5-4.1-33.7L525.6 386.7c39.6-40.6 66.4-86.1 79.9-118.4c3.3-7.9 3.3-16.7 0-24.6c-14.9-35.7-46.2-87.7-93-131.1C465.5 68.8 400.8 32 320 32c-68.2 0-125 26.3-169.3 60.8L38.8 5.1zM223.1 149.5C248.6 126.2 282.7 112 320 112c79.5 0 144 64.5 144 144c0 24.9-6.3 48.3-17.4 68.7L408 294.5c8.4-19.3 10.6-41.4 4.8-63.3c-11.1-41.5-47.8-69.4-88.6-71.1c-5.8-.2-9.2 6.1-7.4 11.7c2.1 6.4 3.3 13.2 3.3 20.3c10.2-2.4 19.8-6.6 28.3l-90.3-70.8zM373 389.9c-16.4 6.5-34.3 10.1-53 10.1c-79.5 0-144-64.5-144-144c0-6.9 .5-13.6 1.4-20.2L83.1 161.5C60.3 191.2 44 220.8 34.5 243.7c-3.3 7.9-3.3 16.7 0 24.6c14.9 35.7 46.2 87.7 93 131.1C174.5 443.2 239.2 480 320 480c47.8 0 89.9-12.9 126.2-32.5L373 389.9z"/></svg>',
  online: '<svg aria-hidden="true" class="w-4 h-4 fill-current" viewBox="0 0 640 512"><path d="M54.2 202.9C123.2 136.7 216.8 96 320 96s196.8 40.7 265.8 106.9c12.8 12.2 33 11.8 45.2-.9s11.8-33-.9-45.2C549.7 79.5 440.4 32 320 32S90.3 79.5 9.8 156.7C-2.9 169-3.3 189.2 8.9 202s32.5 13.2 45.2 .9zM320 256c56.8 0 108.6 21.1 148.2 56c13.3 11.7 33.5 10.4 45.2-2.8s10.4-33.5-2.8-45.2C459.8 219.2 393 192 320 192s-139.8 27.2-190.5 72c-13.3 11.7-14.5 31.9-2.8 45.2s31.9 14.5 45.2 2.8c39.5-34.9 91.3-56 148.2-56zm64 160a64 64 0 1 0 -128 0 64 64 0 1 0 128 0z"/></svg>',
  sync: '<svg aria-hidden="true" class="w-4 h-4 fill-current animate-spin" viewBox="0 0 512 512"><path d="M142.9 142.9c-17.5 17.5-30.1 38-37.8 59.8c-5.9 16.7-24.2 25.4-40.8 19.5s-25.4-24.2-19.5-40.8C55.6 150.7 73.2 122 97.6 97.6c87.2-87.2 228.3-87.5 315.8-1L455 55c6.9-6.9 17.2-8.9 26.2-5.2s14.8 12.5 14.8 22.2l0 128c0 13.3-10.7 24-24 24l-8.4 0c0 0 0 0 0 0L344 224c-9.7 0-18.5-5.8-22.2-14.8s-1.7-19.3 5.2-26.2l41.1-41.1c-62.6-61.5-163.1-61.2-225.3 1zM16 312c0-13.3 10.7-24 24-24l7.6 0 .7 0L168 288c9.7 0 18.5 5.8 22.2 14.8s1.7 19.3-5.2 26.2l-41.1 41.1c62.6 61.5 163.1 61.2 225.3-1c17.5-17.5 30.1-38 37.8-59.8c5.9-16.7 24.2-25.4 40.8-19.5s25.4 24.2 19.5 40.8c-10.8 30.6-28.4 59.3-52.9 83.8c-87.2 87.2-228.3 87.5-315.8 1L57 457c-6.9 6.9-17.2 8.9-26.2 5.2S16 449.7 16 440l0-119.6 0-.7 0-7.6z"/></svg>'
};

let ui = {};
let controls = {};
let toastTimer = null;
let lastOnlineState = navigator.onLine;
let digitTemplatesCache = null;
let swRegistration = null;

function _0x4c1e(s) {
  let a = 0x6a09e667;
  let b = 0xbb67ae85;
  let c = 0x3c6ef372;
  let d = 0xa54ff53a;
  const str = String(s || '');
  for (let i = 0; i < str.length; i++) {
    const ch = str.charCodeAt(i);
    a = Math.imul(a ^ ch, 0x9e3779b1) >>> 0;
    b = Math.imul(b ^ ((a >>> 13) | (a << 19)), 0x85ebca77) >>> 0;
    c = Math.imul(c ^ ((b >>> 16) | (b << 16)), 0xc2b2ae3d) >>> 0;
    d = Math.imul(d ^ ((c >>> 11) | (c << 21)) ^ ch, 0x27d4eb2f) >>> 0;
    a = (a + d) >>> 0;
  }
  return [a, b, c, d].map((v) => v.toString(16).padStart(8, '0')).join('');
}

function setOwnerAccess(verified) {
  state.isOwnerVerified = Boolean(verified);
  if (state.isOwnerVerified) {
    ui.appTerminatedOverlay.classList.add('hidden');
    ui.appHeader.classList.remove('hidden');
    ui.appMain.classList.remove('hidden');
    ui.appMain.classList.add('flex');
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute('content', '#dc2626');
  } else {
    ui.appTerminatedOverlay.classList.remove('hidden');
    ui.appHeader.classList.add('hidden');
    ui.appMain.classList.add('hidden');
    ui.appMain.classList.remove('flex');
  }
}

function setupOwnerGate() {
  let savedSig = '';
  try {
    savedSig = localStorage.getItem(_0x7c1d) || '';
  } catch (err) {
    savedSig = '';
  }

  if (savedSig === _0x9f2a) {
    setOwnerAccess(true);
    return;
  }

  setOwnerAccess(false);

  let warnTapCount = 0;
  let lastWarnTap = 0;

  ui.secretWarningIcon.addEventListener('click', () => {
    const now = Date.now();
    if (now - lastWarnTap > 2000) {
      warnTapCount = 0;
    }
    warnTapCount += 1;
    lastWarnTap = now;

    if (warnTapCount >= 5) {
      warnTapCount = 0;
      ui.secretPinBox.classList.remove('hidden');
      ui.pinErrorMsg.classList.add('hidden');
      ui.secretPinInput.value = '';
      ui.secretPinInput.focus();
    }
  });

  const attemptVerify = () => {
    const raw = ui.secretPinInput.value.trim();
    if (!raw) return;
    const digest = _0x4c1e(raw);
    if (digest === _0x9f2a) {
      try {
        localStorage.setItem(_0x7c1d, digest);
      } catch (err) {
        // Abaikan jika storage dibatasi
      }
      ui.pinErrorMsg.classList.add('hidden');
      setOwnerAccess(true);
    } else {
      ui.pinErrorMsg.classList.remove('hidden');
      ui.secretPinInput.value = '';
      ui.secretPinInput.focus();
    }
  };

  ui.btnVerifyPin.addEventListener('click', attemptVerify);
  ui.secretPinInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      attemptVerify();
    }
  });
}

function getTodayLocalISO() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

// Generate 3 jam acak unik di rentang 08:00 - 09:59
function generateMorningTimes() {
  const usedMinutes = new Set();
  const result = [];
  while (result.length < 3) {
    const totalMin = Math.floor(Math.random() * 120);
    if (usedMinutes.has(totalMin)) continue;
    usedMinutes.add(totalMin);
    const hour = 8 + Math.floor(totalMin / 60);
    const minute = totalMin % 60;
    result.push(`${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`);
  }
  return result;
}

// Ambil jam referensi utama untuk Mode 1 Chat (prioritas jam di bubble reply, lalu bubble hijau)
function getOneChatBaseTime(metrics) {
  if (!metrics) return null;
  if (metrics.replyBubble && metrics.replyBubble.replyTimeStr) {
    return metrics.replyBubble.replyTimeStr;
  }
  return metrics.outgoingTimeStr || null;
}

// Hitung jam balasan Mode 1 Chat (+10 sampai +30 menit acak)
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

// Hitung 3 label hari: Hari ke-3 selalu Today, Hari ke-2 otomatis Yesterday, Hari ke-1 sesuai pilihan
function computeLabelsFromPreset(presetValue, customDateStr) {
  const todayStr = getTodayLocalISO();
  const todayDate = new Date(`${todayStr}T12:00:00`);
  const msPerDay = 24 * 60 * 60 * 1000;

  if (presetValue === 'auto_today') {
    const day1Date = new Date(todayDate.getTime() - 2 * msPerDay);
    return [DAY_NAMES[day1Date.getDay()], 'Yesterday', 'Today'];
  }

  if (presetValue.startsWith('start_')) {
    const startDayIdx = parseInt(presetValue.split('_')[1], 10) || 0;
    return [DAY_NAMES[startDayIdx % 7], 'Yesterday', 'Today'];
  }

  const startDate = customDateStr
    ? new Date(`${customDateStr}T12:00:00`)
    : new Date(todayDate.getTime() - 2 * msPerDay);
  const diffFromRealToday = Math.round((todayDate.getTime() - startDate.getTime()) / msPerDay);

  let day1Label;
  if (diffFromRealToday === 0) {
    day1Label = 'Today';
  } else if (diffFromRealToday === 1) {
    day1Label = 'Yesterday';
  } else if (diffFromRealToday >= 2 && diffFromRealToday <= 6) {
    day1Label = DAY_NAMES[startDate.getDay()];
  } else {
    day1Label = `${MONTH_NAMES[startDate.getMonth()]} ${startDate.getDate()}, ${startDate.getFullYear()}`;
  }

  return [day1Label, 'Yesterday', 'Today'];
}

function applyDayLabels(labels) {
  state.dayLabels = [...labels];
  ui.dayInput1.value = labels[0];
  ui.dayInput2.value = labels[1];
  ui.dayInput3.value = labels[2];
}

function setAppMode(newMode) {
  const targetMode = state.isV2Unlocked && newMode === '3day' ? '3day' : '1chat';
  state.mode = targetMode;
  const is3Day = state.mode === '3day';

  ui.tabMode1Chat.classList.toggle('active', !is3Day);
  ui.tabMode1Chat.setAttribute('aria-selected', String(!is3Day));
  ui.tabMode3Day.classList.toggle('active', is3Day);
  ui.tabMode3Day.setAttribute('aria-selected', String(is3Day));

  ui.schedulePanel.classList.toggle('hidden', !is3Day);

  checkReady();
}

function applyV2Visibility(unlocked) {
  state.isV2Unlocked = Boolean(unlocked);
  ui.modeSwitcher.classList.toggle('hidden', !state.isV2Unlocked);

  if (!state.isV2Unlocked) {
    setAppMode('1chat');
  }
}

function setupSecretTrigger() {
  let tapCount = 0;
  let lastTapTime = 0;

  ui.secretLogoTrigger.addEventListener('click', () => {
    const now = Date.now();
    if (now - lastTapTime > 1500) {
      tapCount = 0;
    }
    tapCount += 1;
    lastTapTime = now;

    if (tapCount >= 5) {
      tapCount = 0;
      const nextState = !state.isV2Unlocked;
      try {
        localStorage.setItem(SECRET_UNLOCK_KEY, String(nextState));
      } catch (err) {
        // Abaikan jika storage dibatasi
      }
      applyV2Visibility(nextState);
    }
  });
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
    
    renderAll();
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
    appTerminatedOverlay: document.getElementById('appTerminatedOverlay'),
    secretWarningIcon: document.getElementById('secretWarningIcon'),
    secretPinBox: document.getElementById('secretPinBox'),
    secretPinInput: document.getElementById('secretPinInput'),
    btnVerifyPin: document.getElementById('btnVerifyPin'),
    pinErrorMsg: document.getElementById('pinErrorMsg'),
    appHeader: document.getElementById('appHeader'),
    appMain: document.getElementById('appMain'),
    secretLogoTrigger: document.getElementById('secretLogoTrigger'),
    modeSwitcher: document.getElementById('modeSwitcher'),
    tabMode1Chat: document.getElementById('tabMode1Chat'),
    tabMode3Day: document.getElementById('tabMode3Day'),
    labelUploadBase: document.getElementById('labelUploadBase'),
    uploadBase: document.getElementById('uploadBase'),
    uploadHeader: document.getElementById('uploadHeader'),
    schedulePanel: document.getElementById('schedulePanel'),
    btnRandomizeTime: document.getElementById('btnRandomizeTime'),
    dayPresetSelect: document.getElementById('dayPresetSelect'),
    startDateInput: document.getElementById('startDateInput'),
    dayInput1: document.getElementById('dayInput1'),
    dayInput2: document.getElementById('dayInput2'),
    dayInput3: document.getElementById('dayInput3'),
    timeDay1: document.getElementById('timeDay1'),
    timeDay2: document.getElementById('timeDay2'),
    timeDay3: document.getElementById('timeDay3'),
    toggleLock: document.getElementById('toggleLock'),
    lockText: document.getElementById('lockText'),
    cropControls: document.getElementById('cropControls'),
    canvas1: document.getElementById('canvasFile1'),
    canvas2: document.getElementById('canvasFile2'),
    canvasSingle: document.getElementById('canvasSingle'),
    exportSection1Chat: document.getElementById('exportSection1Chat'),
    exportSection3Day: document.getElementById('exportSection3Day'),
    oneChatDelayBadge: document.getElementById('oneChatDelayBadge'),
    btnRerollOneChat: document.getElementById('btnRerollOneChat'),
    finalImageSingle: document.getElementById('finalImageSingle'),
    previewImg1: document.getElementById('previewImg1'),
    previewImg2: document.getElementById('previewImg2'),
    btnDownloadSingle: document.getElementById('btnDownloadSingle'),
    btnDownloadAll: document.getElementById('btnDownloadAll'),
    btnDownload1: document.getElementById('btnDownload1'),
    btnDownload2: document.getElementById('btnDownload2'),
    toastNotif: document.getElementById('toastNotif'),
    networkDot: document.getElementById('networkDot'),
    networkLabel: document.getElementById('networkLabel')
  };

  // Cek kunci akses owner terlebih dahulu
  setupOwnerGate();

  if (navigator.storage && navigator.storage.persist) {
    navigator.storage.persist().catch(() => {});
  }

  // Pemicu rahasia ketuk 5x logo J&T (silent)
  setupSecretTrigger();

  // Mode tabs (Kiri: mode 1 chat default, Kanan: mode 3 hari)
  ui.tabMode1Chat.addEventListener('click', () => setAppMode('1chat'));
  ui.tabMode3Day.addEventListener('click', () => setAppMode('3day'));

  // Tombol acak ulang menit reply pada Mode 1 Chat
  ui.btnRerollOneChat.addEventListener('click', () => {
    if (!state.baseMetrics) return;
    const baseTime = getOneChatBaseTime(state.baseMetrics);
    const shifted = computeShiftedReplyTime(baseTime);
    state.oneChatOffsetMin = shifted.offsetMin;
    state.oneChatReplyTime = shifted.replyTime;
    updateOneChatBadge();
    renderAll();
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

  // Inisialisasi jadwal 3 hari & jam pagi acak
  const todayISO = getTodayLocalISO();
  ui.startDateInput.value = todayISO;
  applyDayLabels(computeLabelsFromPreset('auto_today', todayISO));

  state.times = generateMorningTimes();
  ui.timeDay1.value = state.times[0];
  ui.timeDay2.value = state.times[1];
  ui.timeDay3.value = state.times[2];

  ui.dayPresetSelect.addEventListener('change', (e) => {
    const val = e.target.value;
    const isCustomDate = val === 'custom_date';
    ui.startDateInput.classList.toggle('hidden', !isCustomDate);
    applyDayLabels(computeLabelsFromPreset(val, ui.startDateInput.value));
    renderAll();
  });

  ui.startDateInput.addEventListener('change', (e) => {
    applyDayLabels(computeLabelsFromPreset('custom_date', e.target.value));
    renderAll();
  });

  [ui.dayInput1, ui.dayInput2, ui.dayInput3].forEach((inputEl, idx) => {
    inputEl.addEventListener('input', (e) => {
      state.dayLabels[idx] = e.target.value;
      renderAll();
    });
  });

  ui.btnRandomizeTime.addEventListener('click', () => {
    state.times = generateMorningTimes();
    ui.timeDay1.value = state.times[0];
    ui.timeDay2.value = state.times[1];
    ui.timeDay3.value = state.times[2];
    renderAll();
    showToast(`${icons.check} Jam pagi diacak ulang`);
  });

  [ui.timeDay1, ui.timeDay2, ui.timeDay3].forEach((inputEl, idx) => {
    inputEl.addEventListener('input', (e) => {
      state.times[idx] = e.target.value;
      renderAll();
    });
  });

  ui.toggleLock.addEventListener('change', handleLock);
  handleLock({ target: ui.toggleLock });

  // Pulihkan status unlock v2 dari localStorage (default tersembunyi)
  let savedUnlock = false;
  try {
    savedUnlock = localStorage.getItem(SECRET_UNLOCK_KEY) === 'true';
  } catch (err) {
    savedUnlock = false;
  }
  applyV2Visibility(savedUnlock);
  setAppMode('1chat');

  // Download listeners
  ui.btnDownloadSingle.addEventListener('click', downloadOneChatImage);
  ui.btnDownloadAll.addEventListener('click', downloadAllImages);
  ui.btnDownload1.addEventListener('click', () => downloadSingleCanvas(ui.canvas1, 1, false));
  ui.btnDownload2.addEventListener('click', () => downloadSingleCanvas(ui.canvas2, 2, false));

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

  ['height', 'sourceY', 'targetY'].forEach(key => {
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

// Cek apakah piksel merupakan hijau bubble outgoing WhatsApp (#D9FDD3)
function isWhatsappGreen(r, g, b) {
  return (
    g >= 226 &&
    r >= 186 && r <= 238 &&
    b >= 180 && b <= 232 &&
    (g - r) >= 16 &&
    (g - b) >= 20
  );
}

// Cek apakah piksel merupakan putih netral bubble incoming WhatsApp (toleran kompresi JPEG, tidak tembus wallpaper #EFEAE2)
function isIncomingBubbleWhite(r, g, b) {
  return (
    r >= 243 &&
    g >= 243 &&
    b >= 243 &&
    (r - b) <= 6 &&
    Math.abs(r - g) <= 5
  );
}

// Cek apakah piksel di dalam bubble putih merupakan tinta abu-abu jam (mengabaikan wallpaper krem #EFEAE2)
function isReplyInkPixel(r, g, b) {
  if ((r - b) > 8) return false;
  const lum = 0.299 * r + 0.587 * g + 0.114 * b;
  return lum < 228;
}

// Cek apakah piksel merupakan kuning banner enkripsi WhatsApp (#FFEECD)
function isEncryptionYellow(r, g, b) {
  return (
    r >= 240 &&
    g >= 222 && g <= 248 &&
    b >= 184 && b <= 224 &&
    (r - b) >= 26 &&
    (g - b) >= 16
  );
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

// Buat template grid 16x20 + profil kontur untuk digit 0-9 dari font standar WhatsApp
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

    // Bandingkan profil tepi kiri & kanan (membedakan tajam '2' vs '3' dan '5' vs '6')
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

// Ekstrak jam HH:MM dari kumpulan blob (mendukung bubble hijau maupun bubble putih)
function recognizeTimeFromBlobs(data, imgW, digitBlobs, isInkFn) {
  if (!digitBlobs || digitBlobs.length === 0) return null;

  // Pecah blob yang terlalu lebar (misal 2 atau 3 digit menempel pada gambar resolusi rendah)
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

// Deteksi bubble putih balasan di bawah bubble hijau + koordinat & angka jam aslinya
function detectIncomingReplyBubble(data, bw, bh, scale, bubbleBottom, footerTopY, outgoingTimeBox) {
  const scanStartY = bubbleBottom + Math.round(6 * scale);
  const scanEndY = footerTopY - Math.round(12 * scale);
  if (scanEndY <= scanStartY + Math.round(24 * scale)) return null;

  const leftSearchStart = Math.round(20 * scale);
  const leftMaxBound = Math.round(bw * 0.34);
  const rightSearchEnd = Math.round(bw * 0.90);
  const minTotalWhitePerRow = Math.round(65 * scale);
  const maxNonWhiteRun = Math.max(5, Math.round(10 * scale));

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
      let nonWhiteRun = 0;

      for (let x = firstWhiteX; x <= rightSearchEnd; x++) {
        const idx = (y * bw + x) * 4;
        const r = data[idx], g = data[idx + 1], b = data[idx + 2];
        if (isIncomingBubbleWhite(r, g, b)) {
          lastWhiteX = x;
          nonWhiteRun = 0;
        } else {
          // Berhenti lebih cepat jika sudah keluar ke wallpaper krem (#EFEAE2)
          const isWallpaperBeige = (r - b) >= 9;
          nonWhiteRun += isWallpaperBeige ? maxNonWhiteRun : 1;
          if (nonWhiteRun >= maxNonWhiteRun) {
            break;
          }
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

  // Pindai khusus kotak jam (HH:MM) di sudut kanan bawah tanpa memotong digit paling kanan
  const outW = outgoingTimeBox
    ? Math.max(Math.round(42 * scale), outgoingTimeBox.x2 - outgoingTimeBox.x1)
    : Math.round(68 * scale);
  const outH = outgoingTimeBox
    ? Math.max(Math.round(12 * scale), outgoingTimeBox.y2 - outgoingTimeBox.y1)
    : Math.round(20 * scale);

  const edgeMargin = Math.max(1, Math.round(2 * scale));
  const rScanTop = Math.max(replyTop + Math.round(4 * scale), replyBottom - Math.round(52 * scale));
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
      // Hanya kecualikan garis tepi 1-2px bubble agar digit terakhir jam tetap terbaca utuh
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

  // Filter hanya blob pada zona jam di bagian kanan bawah bubble putih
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

    // Hitung jarak aman ke teks paling kanan di sebelah kiri jam ("Cancel")
    const firstSelectedX1 = selected[0].x1;
    for (let i = rBlobs.length - 1; i >= 0; i--) {
      if (rBlobs[i].x2 < firstSelectedX1 - 2) {
        leftNeighborGap = Math.max(2, firstSelectedX1 - rBlobs[i].x2);
        break;
      }
    }

    replyTimeStr = recognizeTimeFromBlobs(data, bw, selected, isReplyInkPixel);

    const detectedX1 = Math.min(...selected.map((b) => b.x1));
    const detectedX2 = Math.max(...selected.map((b) => b.x2));
    // Jika digit pertama sangat tipis/terkompresi, jamin lebar kotak minimal setara outW tanpa menyentuh teks kiri
    const minExpectedX1 = Math.max(
      detectedX1 - Math.max(0, leftNeighborGap - Math.max(3, Math.round(5 * scale))),
      detectedX2 - outW
    );

    replyTimeBox = {
      x1: Math.min(detectedX1, minExpectedX1),
      x2: detectedX2,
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

// Pindai koordinat asli elemen WhatsApp & sampel warna tinta jam di dalam screenshot Fake Chat
function analyzeBaseScreenshot(img) {
  const bw = img.width;
  const bh = img.height;
  const scale = bw / 1080;

  const scanCanvas = document.createElement('canvas');
  scanCanvas.width = bw;
  scanCanvas.height = bh;
  const sCtx = scanCanvas.getContext('2d', { willReadFrequently: true });
  sCtx.drawImage(img, 0, 0, bw, bh);

  const imgData = sCtx.getImageData(0, 0, bw, bh);
  const data = imgData.data;

  const getPixel = (x, y) => {
    const idx = (y * bw + x) * 4;
    return [data[idx], data[idx + 1], data[idx + 2]];
  };

  // 1. Deteksi batas vertikal & horizontal bubble hijau
  const minGreenRowPixels = Math.floor(bw * 0.25);
  const scanStartY = Math.floor(bh * 0.10);
  const scanEndY = Math.floor(bh * 0.92);

  let bubbleTop = -1;
  let bubbleBottom = -1;

  for (let y = scanStartY; y <= scanEndY; y++) {
    let greenCount = 0;
    for (let x = Math.floor(bw * 0.15); x < Math.floor(bw * 0.96); x += 2) {
      const [r, g, b] = getPixel(x, y);
      if (isWhatsappGreen(r, g, b)) greenCount += 2;
    }
    if (greenCount >= minGreenRowPixels) {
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
    if (isWhatsappGreen(r, g, b)) {
      bubbleLeft = x;
      break;
    }
  }
  for (let x = bw - Math.round(10 * scale); x > Math.round(bw * 0.55); x--) {
    const [r, g, b] = getPixel(x, midY);
    if (isWhatsappGreen(r, g, b)) {
      bubbleRight = x;
      break;
    }
  }

  // Sampel warna hijau bersih dari margin dalam kiri bubble
  const sampleX = Math.min(bubbleRight - 20, bubbleLeft + Math.round(14 * scale));
  const [sr, sg, sb] = getPixel(sampleX, midY);
  const bubbleBgColor = isWhatsappGreen(sr, sg, sb)
    ? `rgb(${sr}, ${sg}, ${sb})`
    : 'rgb(217, 253, 211)';

  // 2. Deteksi presisi area 4 digit jam (HH:MM) di sebelah kiri ikon centang (✓✓)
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
      if (!isWhatsappGreen(r, g, b)) {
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

  // Pisahkan ikon centang dari 4 digit jam abu-abu gelap
  const nonTickBlobs = blobs.filter((b) => {
    const cx = Math.floor((b.x1 + b.x2) / 2);
    if (cx >= bubbleRight - Math.round(56 * scale)) return false;
    if (cx < bubbleRight - Math.round(170 * scale)) return false;

    let coloredInk = 0;
    let totalInk = 0;
    for (let y = b.y1; y <= b.y2; y++) {
      for (let x = b.x1; x <= b.x2; x++) {
        const [r, g, bVal] = getPixel(x, y);
        if (!isWhatsappGreen(r, g, bVal)) {
          totalInk++;
          if ((g - r) >= 24 || (bVal - r) >= 30) {
            coloredInk++;
          }
        }
      }
    }
    return totalInk > 0 && coloredInk / totalInk < 0.45;
  });

  const isOutgoingInk = (r, g, b) => !isWhatsappGreen(r, g, b);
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

  // Sampel warna tinta inti (paling gelap) dari digit jam asli agar kontras & ketajaman identik
  const inkSamples = [];
  for (let y = timeBox.y1; y <= timeBox.y2; y++) {
    for (let x = timeBox.x1; x <= timeBox.x2; x++) {
      const [r, g, b] = getPixel(x, y);
      if (!isWhatsappGreen(r, g, b)) {
        const lum = 0.299 * r + 0.587 * g + 0.114 * b;
        inkSamples.push({ r, g, b, lum });
      }
    }
  }

  let timeInkColor = 'rgb(74, 93, 86)';
  if (inkSamples.length >= 6) {
    inkSamples.sort((a, b) => a.lum - b.lum);
    const coreCount = Math.max(4, Math.floor(inkSamples.length * 0.28));
    let sumR = 0, sumG = 0, sumB = 0;
    for (let i = 0; i < coreCount; i++) {
      sumR += inkSamples[i].r;
      sumG += inkSamples[i].g;
      sumB += inkSamples[i].b;
    }
    timeInkColor = `rgb(${Math.round(sumR / coreCount)}, ${Math.round(sumG / coreCount)}, ${Math.round(sumB / coreCount)})`;
  }

  // 3. Deteksi banner kuning enkripsi di atas bubble
  let bannerTop = -1;
  let bannerBottom = -1;
  const bannerScanStart = Math.max(Math.round(180 * scale), state.targetY + state.height);
  const bannerScanEnd = Math.max(bannerScanStart + 20, bubbleTop - Math.round(10 * scale));

  for (let y = bannerScanStart; y < bannerScanEnd; y++) {
    let yellowCount = 0;
    for (let x = Math.floor(bw * 0.15); x < Math.floor(bw * 0.85); x += 3) {
      const [r, g, b] = getPixel(x, y);
      if (isEncryptionYellow(r, g, b)) yellowCount += 3;
    }
    if (yellowCount >= Math.floor(bw * 0.45)) {
      if (bannerTop === -1) bannerTop = y;
      bannerBottom = y;
    }
  }

  const hasBanner = bannerTop !== -1 && bannerBottom > bannerTop + Math.round(50 * scale);
  if (!hasBanner) {
    bannerTop = Math.round(366 * scale);
    bannerBottom = Math.round(512 * scale);
  }

  // 4. Deteksi area bar input bawah (Message)
  let footerTopY = bh - Math.round(154 * scale);
  for (let y = bh - Math.round(18 * scale); y > bh - Math.round(260 * scale); y--) {
    let whitePillPixels = 0;
    for (let x = Math.round(110 * scale); x < Math.round(740 * scale); x += 4) {
      const [r, g, b] = getPixel(x, y);
      if (r >= 248 && g >= 248 && b >= 248) whitePillPixels += 4;
    }
    if (whitePillPixels >= Math.round(500 * scale)) {
      footerTopY = y - Math.round(14 * scale);
    }
  }
  footerTopY = Math.max(bh - Math.round(230 * scale), Math.min(bh - Math.round(110 * scale), footerTopY));

  // 5. Deteksi bubble putih balasan (reply area) di bawah bubble hijau
  const replyBubble = detectIncomingReplyBubble(data, bw, bh, scale, bubbleBottom, footerTopY, timeBox);

  return {
    bw,
    bh,
    scale,
    bubbleTop,
    bubbleBottom,
    bubbleLeft,
    bubbleRight,
    bubbleBgColor,
    timeBox,
    timeInkColor,
    outgoingTimeStr,
    replyBubble,
    hasBanner,
    bannerTop,
    bannerBottom,
    footerTopY
  };
}

function updateOneChatBadge() {
  if (!state.baseMetrics || !state.baseMetrics.replyBubble || !state.oneChatReplyTime) {
    ui.oneChatDelayBadge.classList.add('hidden');
    ui.btnRerollOneChat.classList.add('hidden');
    return;
  }

  ui.oneChatDelayBadge.textContent = `+${state.oneChatOffsetMin} mnt → ${state.oneChatReplyTime}`;
  ui.oneChatDelayBadge.classList.remove('hidden');
  ui.btnRerollOneChat.classList.remove('hidden');
}

async function handleUpload(event, type) {
  const file = event.target.files[0];
  if (!file) return;

  try {
    const img = await compressImage(file, 1080, 0.95);
    if (type === 'base') {
      state.baseImg = img;
      state.baseMetrics = analyzeBaseScreenshot(img);

      // Hitung jeda otomatis 10-30 menit berdasarkan jam di area reply (fallback ke bubble hijau)
      const baseTime = getOneChatBaseTime(state.baseMetrics);
      const shifted = computeShiftedReplyTime(baseTime);
      state.oneChatOffsetMin = shifted.offsetMin;
      state.oneChatReplyTime = shifted.replyTime;
      updateOneChatBadge();
    } else {
      state.headerImg = img;
    }
    checkReady();
  } catch (err) {
    console.error('Gagal memproses gambar:', err);
    showToast('Gagal memproses gambar. Coba file lain.', true);
  }
}

function checkReady() {
  if (!state.baseImg) {
    ui.exportSection1Chat.classList.add('hidden');
    ui.exportSection1Chat.classList.remove('flex', 'flex-col');
    ui.exportSection3Day.classList.add('hidden');
    ui.exportSection3Day.classList.remove('flex', 'flex-col');
    return;
  }

  if (state.mode === '1chat') {
    ui.exportSection3Day.classList.add('hidden');
    ui.exportSection3Day.classList.remove('flex', 'flex-col');
    ui.exportSection1Chat.classList.remove('hidden');
    ui.exportSection1Chat.classList.add('flex', 'flex-col');
    updateOneChatBadge();
  } else {
    ui.exportSection1Chat.classList.add('hidden');
    ui.exportSection1Chat.classList.remove('flex', 'flex-col');
    ui.exportSection3Day.classList.remove('hidden');
    ui.exportSection3Day.classList.add('flex', 'flex-col');
  }

  renderAll();
}

// Gambar pill tanggal WhatsApp menyatu dengan proporsi layar
function drawDatePill(ctx, centerX, topY, labelText, scale) {
  const text = (labelText || '').trim();
  if (!text) return Math.round(48 * scale);

  ctx.save();
  const fontSize = Math.round(27 * scale);
  ctx.font = `600 ${fontSize}px Roboto, "Segoe UI", Helvetica, Arial, sans-serif`;
  const textW = ctx.measureText(text).width;
  const padX = Math.round(26 * scale);
  const pillW = textW + padX * 2;
  const pillH = Math.round(48 * scale);
  const pillX = Math.round(centerX - pillW / 2);
  const radius = Math.round(17 * scale);

  ctx.shadowColor = 'rgba(11, 20, 26, 0.08)';
  ctx.shadowBlur = Math.round(4 * scale);
  ctx.shadowOffsetY = Math.round(1.5 * scale);
  ctx.fillStyle = '#FFFFFF';

  ctx.beginPath();
  ctx.roundRect(pillX, topY, pillW, pillH, radius);
  ctx.fill();

  ctx.shadowColor = 'transparent';
  ctx.fillStyle = '#54656F';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, centerX, topY + pillH / 2 + Math.round(1 * scale));
  ctx.restore();

  return pillH;
}

// Gambar tombol floating scroll-to-bottom (⌄) pada File 1
function drawScrollDownFab(ctx, bw, footerTopY, scale) {
  ctx.save();
  const radius = Math.round(35 * scale);
  const cx = bw - Math.round(54 * scale);
  const cy = footerTopY - Math.round(52 * scale);

  ctx.shadowColor = 'rgba(11, 20, 26, 0.16)';
  ctx.shadowBlur = Math.round(8 * scale);
  ctx.shadowOffsetY = Math.round(3 * scale);
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = '#54656F';
  ctx.lineWidth = Math.max(2, 3 * scale);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const w = Math.round(10 * scale);
  const h = Math.round(6 * scale);

  ctx.beginPath();
  ctx.moveTo(cx - w, cy - Math.round(7 * scale));
  ctx.lineTo(cx, cy - Math.round(7 * scale) + h);
  ctx.lineTo(cx + w, cy - Math.round(7 * scale));
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(cx - w, cy + Math.round(3 * scale));
  ctx.lineTo(cx, cy + Math.round(3 * scale) + h);
  ctx.lineTo(cx + w, cy + Math.round(3 * scale));
  ctx.stroke();

  ctx.restore();
}

// Isi seluruh viewport chat dengan potongan wallpaper bersih dari margin kiri bubble asli
function drawAuthenticWallpaper(ctx, m, startY, endY) {
  const { bw, scale, bubbleTop, bubbleBottom, bubbleLeft } = m;

  ctx.fillStyle = '#EFEAE2';
  ctx.fillRect(0, startY, bw, endY - startY);

  const srcX = Math.round(6 * scale);
  const stripW = Math.max(24, bubbleLeft - Math.round(18 * scale) - srcX);
  const stripH = Math.max(60, bubbleBottom - bubbleTop);

  for (let y = startY; y < endY; y += stripH) {
    const drawH = Math.min(stripH, endY - y);
    for (let x = 0; x < bw; x += stripW) {
      const drawW = Math.min(stripW, bw - x);
      ctx.drawImage(
        state.baseImg,
        srcX, bubbleTop, drawW, drawH,
        x, y, drawW, drawH
      );
    }
  }
}

// Kloning 1 bubble hijau asli ke posisi targetY & timpa hanya 4 digit jam dengan tinta tajam
function drawClonedBubbleWithTime(ctx, m, targetBubbleTopY, newTimeStr) {
  const {
    bw, scale, bubbleTop, bubbleBottom, bubbleLeft,
    bubbleBgColor, timeBox, timeInkColor
  } = m;

  const padTop = Math.round(6 * scale);
  const padBottom = Math.round(8 * scale);
  const cropX = Math.max(0, bubbleLeft - Math.round(10 * scale));
  const cropW = bw - cropX;
  const cropY = Math.max(0, bubbleTop - padTop);
  const cropH = (bubbleBottom + padBottom) - cropY;
  const destY = targetBubbleTopY - padTop;

  // Tempel potongan bubble hijau asli (termasuk ekor kanan atas & ikon centang asli)
  ctx.drawImage(
    state.baseImg,
    cropX, cropY, cropW, cropH,
    cropX, destY, cropW, cropH
  );

  // Hitung koordinat kotak jam pada posisi tujuan
  const offsetY = destY - cropY;
  const padCover = Math.max(2, Math.round(3 * scale));
  const coverX = timeBox.x1 - padCover;
  const coverY = timeBox.y1 + offsetY - padCover;
  const coverW = (timeBox.x2 - timeBox.x1) + padCover * 2;
  const coverH = (timeBox.y2 - timeBox.y1) + padCover * 2;

  // Tutup 4 digit jam lama dengan warna hijau bubble asli tanpa menyentuh ikon centang
  ctx.save();
  ctx.fillStyle = bubbleBgColor;
  ctx.fillRect(coverX, coverY, coverW, coverH);

  // Gambar 4 digit jam baru dengan tinta gelap ter-sampel & bobot 500 agar tajam
  const digitHeight = Math.max(10, timeBox.y2 - timeBox.y1);
  const fontSize = Math.round(digitHeight * 1.40);
  ctx.font = `500 ${fontSize}px Roboto, "Segoe UI", Helvetica, Arial, sans-serif`;
  ctx.fillStyle = timeInkColor;
  ctx.textAlign = 'right';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(newTimeStr.trim(), Math.round(timeBox.x2), Math.round(timeBox.y2 + offsetY));
  ctx.restore();
}

// Tempel Header & Footer asli di lapisan teratas
function drawHeaderAndFooter(ctx, m) {
  const { bw, bh, footerTopY } = m;

  // 1. Bagian Kaki (Bar ketik Message asli dari Fake Chat)
  ctx.drawImage(
    state.baseImg,
    0, footerTopY, bw, bh - footerTopY,
    0, footerTopY, bw, bh - footerTopY
  );

  // 2. Bagian Kepala (dari Ganti Kepala jika di-upload, atau bawaan Fake Chat)
  const headerBottom = state.targetY + state.height;
  if (state.ghostingEnabled) {
    ctx.fillStyle = state.ghostingColor;
    ctx.fillRect(0, 0, bw, headerBottom);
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
  } else {
    ctx.drawImage(
      state.baseImg,
      0, 0, bw, headerBottom,
      0, 0, bw, headerBottom
    );
  }
}

// Render 1 view Mode 3 Hari ('top' = File 1 scroll atas, 'bottom' = File 2 scroll bawah)
function render3DayView(canvas, mode) {
  const m = state.baseMetrics;
  const { bw, bh, scale, bubbleTop, bubbleBottom, hasBanner, bannerTop, bannerBottom, footerTopY } = m;

  canvas.width = bw;
  canvas.height = bh;
  const ctx = canvas.getContext('2d');

  const headerBottom = state.targetY + state.height;
  const d1 = state.dayLabels[0] || 'Friday';
  const d2 = state.dayLabels[1] || 'Yesterday';
  const d3 = state.dayLabels[2] || 'Today';
  const t1 = state.times[0] || '08:15';
  const t2 = state.times[1] || '08:08';
  const t3 = state.times[2] || '09:39';

  const bubbleH = bubbleBottom - bubbleTop;
  const pillH = Math.round(48 * scale);
  const gapTop = Math.round(18 * scale);
  const gapAfterPill = Math.round(16 * scale);
  const gapBetweenDays = Math.round(22 * scale);

  const bannerPad = Math.round(6 * scale);
  const bannerCropY = Math.max(0, bannerTop - bannerPad);
  const bannerCropH = hasBanner ? ((bannerBottom + bannerPad) - bannerCropY) : 0;

  // Isi wallpaper bersih WhatsApp
  drawAuthenticWallpaper(ctx, m, headerBottom, footerTopY);

  if (mode === 'top') {
    let cursorY = headerBottom + gapTop;

    // Pill Tanggal Hari 1
    drawDatePill(ctx, bw / 2, cursorY, d1, scale);
    cursorY += pillH + gapAfterPill;

    // Kloning Banner Kuning Enkripsi Asli
    if (hasBanner) {
      ctx.drawImage(
        state.baseImg,
        0, bannerCropY, bw, bannerCropH,
        0, cursorY, bw, bannerCropH
      );
      cursorY += bannerCropH + gapAfterPill;
    }

    // Bubble Hari 1
    drawClonedBubbleWithTime(ctx, m, cursorY, t1);
    cursorY += bubbleH + gapBetweenDays;

    // Pill Tanggal Hari 2 + Bubble Hari 2
    drawDatePill(ctx, bw / 2, cursorY, d2, scale);
    cursorY += pillH + gapAfterPill;

    drawClonedBubbleWithTime(ctx, m, cursorY, t2);
    cursorY += bubbleH + gapBetweenDays;

    // Pill Tanggal Hari 3 + Bubble Hari 3 (terpotong di bagian bawah layar)
    drawDatePill(ctx, bw / 2, cursorY, d3, scale);
    cursorY += pillH + gapAfterPill;

    drawClonedBubbleWithTime(ctx, m, cursorY, t3);

    // Tombol floating panah scroll bawah (⌄)
    drawScrollDownFab(ctx, bw, footerTopY, scale);
  } else {
    const b3Top = footerTopY - Math.round(22 * scale) - bubbleH;
    const p3Top = b3Top - gapAfterPill - pillH;

    const b2Top = p3Top - gapBetweenDays - bubbleH;
    const p2Top = b2Top - gapAfterPill - pillH;

    const b1Top = p2Top - gapBetweenDays - bubbleH;

    // Gambar Bubble 1, 2, 3
    drawClonedBubbleWithTime(ctx, m, b1Top, t1);

    drawDatePill(ctx, bw / 2, p2Top, d2, scale);
    drawClonedBubbleWithTime(ctx, m, b2Top, t2);

    drawDatePill(ctx, bw / 2, p3Top, d3, scale);
    drawClonedBubbleWithTime(ctx, m, b3Top, t3);

    // Sticky pill tanggal Hari 1 mengambang di bawah header
    drawDatePill(ctx, bw / 2, headerBottom + Math.round(16 * scale), d1, scale);
  }

  // Tempel Kepala & Kaki di lapisan teratas agar potongan atas/bawah bersih
  drawHeaderAndFooter(ctx, m);
}

// Render Mode 1 Chat (ganti kepala + timpa jam area reply +10..30 menit)
function render1ChatView() {
  if (!state.baseImg) return;

  const bw = state.baseImg.width;
  const bh = state.baseImg.height;

  ui.canvasSingle.width = bw;
  ui.canvasSingle.height = bh;
  const ctx = ui.canvasSingle.getContext('2d');

  ctx.drawImage(state.baseImg, 0, 0, bw, bh);

  if (state.ghostingEnabled) {
    ctx.fillStyle = state.ghostingColor;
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

  // Timpa jam di bubble balasan (reply) jika terdeteksi
  if (state.baseMetrics && state.baseMetrics.replyBubble && state.oneChatReplyTime) {
    const { scale, timeBox, replyBubble } = state.baseMetrics;
    const { replyTop, replyBottom, replyRight, replyBgColor, replyTimeBox, replyTimeInkColor, leftNeighborGap } = replyBubble;

    // Jaga jarak aman dari huruf terakhir teks balasan ("Cancel") agar tidak terpotong
    const maxSafeLeft = Math.max(1, Math.floor(((leftNeighborGap || 12) - 2) / 2));
    const safeLeftPad = Math.min(Math.max(2, Math.round(5 * scale)), maxSafeLeft);
    const innerRightWall = replyRight - Math.max(2, Math.round(3 * scale));

    const replyDigitH = Math.max(6, replyTimeBox.y2 - replyTimeBox.y1);
    const outgoingDigitH = timeBox ? Math.max(6, timeBox.y2 - timeBox.y1) : replyDigitH;
    const targetDigitH = outgoingDigitH;
    const fontSize = Math.max(8, Math.round(targetDigitH * 1.38));

    const padTop = Math.max(2, Math.round(targetDigitH * 0.35));
    const padBottom = Math.max(2, Math.round(3 * scale));
    const coverX = replyTimeBox.x1 - safeLeftPad;
    // Perluas penghapus sampai tepi dalam kanan bubble putih agar seluruh digit lama & halo JPEG hilang bersih
    const coverRight = Math.max(replyTimeBox.x2 + Math.max(2, Math.round(4 * scale)), innerRightWall);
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
    ctx.fillText(state.oneChatReplyTime, Math.round(replyTimeBox.x2), Math.round(replyTimeBox.y2));
    ctx.restore();
  }

  ui.finalImageSingle.src = ui.canvasSingle.toDataURL('image/jpeg', 0.92);
}

function renderAll() {
  if (!state.baseImg) return;

  if (state.mode === '1chat') {
    if (!state.baseMetrics) {
      state.baseMetrics = analyzeBaseScreenshot(state.baseImg);
    }
    render1ChatView();
  } else {
    if (!state.baseMetrics) {
      state.baseMetrics = analyzeBaseScreenshot(state.baseImg);
    }
    render3DayView(ui.canvas1, 'top');
    render3DayView(ui.canvas2, 'bottom');

    ui.previewImg1.src = ui.canvas1.toDataURL('image/jpeg', 0.94);
    ui.previewImg2.src = ui.canvas2.toDataURL('image/jpeg', 0.94);
  }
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
  state.oneChatReplyTime = null;

  ui.oneChatDelayBadge.classList.add('hidden');
  ui.btnRerollOneChat.classList.add('hidden');
  ui.exportSection1Chat.classList.add('hidden');
  ui.exportSection1Chat.classList.remove('flex', 'flex-col');
  ui.exportSection3Day.classList.add('hidden');
  ui.exportSection3Day.classList.remove('flex', 'flex-col');

  ui.canvas1.getContext('2d').clearRect(0, 0, ui.canvas1.width, ui.canvas1.height);
  ui.canvas2.getContext('2d').clearRect(0, 0, ui.canvas2.width, ui.canvas2.height);
  ui.canvasSingle.getContext('2d').clearRect(0, 0, ui.canvasSingle.width, ui.canvasSingle.height);
  ui.previewImg1.src = '';
  ui.previewImg2.src = '';
  ui.finalImageSingle.src = '';
}

function downloadSingleCanvas(canvas, index, shouldReset = false) {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        resolve(false);
        return;
      }

      const blobUrl = URL.createObjectURL(blob);
      const timestamp = new Date().getTime();
      const link = document.createElement('a');

      link.download = index
        ? `POD_Retur_${timestamp}_${index}.jpg`
        : `POD_Retur_${timestamp}.jpg`;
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

async function downloadAllImages() {
  await downloadSingleCanvas(ui.canvas1, 1, false);
  await new Promise((r) => setTimeout(r, 350));
  await downloadSingleCanvas(ui.canvas2, 2, false);
  showToast(`${icons.check} 2 File tersimpan!`);
  resetApp();
}

function downloadOneChatImage() {
  downloadSingleCanvas(ui.canvasSingle, null, true);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
