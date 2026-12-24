const state = {
  baseImg: null,
  headerImg: null,
  height: 275,
  sourceY: 0,
  targetY: 0,
  ghostingEnabled: true,
  ghostingColor: '#ffffff'
};

const ICON_PATHS = {
  check: {
    viewBox: '0 0 512 512',
    d: 'M256 512A256 256 0 1 0 256 0a256 256 0 1 0 0 512zM369 209L241 337c-9.4 9.4-24.6 9.4-33.9 0l-64-64c-9.4-9.4-9.4-24.6 0-33.9s24.6-9.4 33.9 0l47 47L335 175c9.4-9.4 24.6-9.4 33.9 0s9.4 24.6 0 33.9z'
  },
  offline: {
    viewBox: '0 0 640 512',
    d: 'M38.8 5.1C28.4-3.1 13.3-1.2 5.1 9.2S-1.2 34.7 9.2 42.9l592 464c10.4 8.2 25.5 6.3 33.7-4.1s6.3-25.5-4.1-33.7L525.6 386.7c39.6-40.6 66.4-86.1 79.9-118.4c3.3-7.9 3.3-16.7 0-24.6c-14.9-35.7-46.2-87.7-93-131.1C465.5 68.8 400.8 32 320 32c-68.2 0-125 26.3-169.3 60.8L38.8 5.1zM223.1 149.5C248.6 126.2 282.7 112 320 112c79.5 0 144 64.5 144 144c0 24.9-6.3 48.3-17.4 68.7L408 294.5c8.4-19.3 10.6-41.4 4.8-63.3c-11.1-41.5-47.8-69.4-88.6-71.1c-5.8-.2-9.2 6.1-7.4 11.7c2.1 6.4 3.3 13.2 3.3 20.3c0 10.2-2.4 19.8-6.6 28.3l-90.3-70.8zM373 389.9c-16.4 6.5-34.3 10.1-53 10.1c-79.5 0-144-64.5-144-144c0-6.9 .5-13.6 1.4-20.2L83.1 161.5C60.3 191.2 44 220.8 34.5 243.7c-3.3 7.9-3.3 16.7 0 24.6c14.9 35.7 46.2 87.7 93 131.1C174.5 443.2 239.2 480 320 480c47.8 0 89.9-12.9 126.2-32.5L373 389.9z'
  },
  online: {
    viewBox: '0 0 640 512',
    d: 'M54.2 202.9C123.2 136.7 216.8 96 320 96s196.8 40.7 265.8 106.9c12.8 12.2 33 11.8 45.2-.9s11.8-33-.9-45.2C549.7 79.5 440.4 32 320 32S90.3 79.5 9.8 156.7C-2.9 169-3.3 189.2 8.9 202s32.5 13.2 45.2 .9zM320 256c56.8 0 108.6 21.1 148.2 56c13.3 11.7 33.5 10.4 45.2-2.8s10.4-33.5-2.8-45.2C459.8 219.2 393 192 320 192s-139.8 27.2-190.5 72c-13.3 11.7-14.5 31.9-2.8 45.2s31.9 14.5 45.2 2.8c39.5-34.9 91.3-56 148.2-56zm64 160a64 64 0 1 0 -128 0 64 64 0 1 0 128 0z'
  },
  alert: {
    viewBox: '0 0 512 512',
    d: 'M256 512A256 256 0 1 0 256 0a256 256 0 1 0 0 512zm0-384c13.3 0 24 10.7 24 24V264c0 13.3-10.7 24-24 24s-24-10.7-24-24V152c0-13.3 10.7-24 24-24zM224 352a32 32 0 1 1 64 0 32 32 0 1 1 -64 0z'
  }
};

const ui = {
  uploadBase: document.getElementById('uploadBase'),
  uploadHeader: document.getElementById('uploadHeader'),
  toggleLock: document.getElementById('toggleLock'),
  lockText: document.getElementById('lockText'),
  cropControls: document.getElementById('cropControls'),
  canvas: document.getElementById('hiddenCanvas'),
  exportSection: document.getElementById('exportSection'),
  finalImage: document.getElementById('finalImage'),
  btnDownload: document.getElementById('btnDownload'),
  toastNotif: document.getElementById('toastNotif'),
  toastIcon: document.getElementById('toastIcon'),
  toastText: document.getElementById('toastText'),
  networkDot: document.getElementById('networkDot'),
  networkLabel: document.getElementById('networkLabel'),
  installBanner: document.getElementById('installBanner'),
  installHint: document.getElementById('installHint'),
  btnInstallPwa: document.getElementById('btnInstallPwa'),
  btnDismissInstall: document.getElementById('btnDismissInstall'),
  updateBanner: document.getElementById('updateBanner'),
  btnReloadApp: document.getElementById('btnReloadApp'),
  btnDismissUpdate: document.getElementById('btnDismissUpdate')
};

const ctx = ui.canvas.getContext('2d');
let controls = {};
let toastTimer = null;
let renderFrameId = null;
let lastOnlineState = navigator.onLine;
let deferredInstallPrompt = null;
let waitingWorker = null;

function createIconSvg(iconName) {
  const def = ICON_PATHS[iconName] || ICON_PATHS.check;
  const svgNS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(svgNS, 'svg');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('class', 'w-4 h-4 fill-current');
  svg.setAttribute('viewBox', def.viewBox);

  const path = document.createElementNS(svgNS, 'path');
  path.setAttribute('d', def.d);
  svg.appendChild(path);
  return svg;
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
  btnDec.addEventListener('click', () => updateVal((parseInt(input.value, 10) || 0) - 1));
  btnInc.addEventListener('click', () => updateVal((parseInt(input.value, 10) || 0) + 1));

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
      showToast('Koneksi kembali pulih', false, 'online');
    } else {
      showToast('Anda sedang offline (Mode PWA aktif)', true, 'offline');
    }
  }
  lastOnlineState = isOnline;
}

function isStandaloneMode() {
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    window.navigator.standalone === true
  );
}

function isIosSafari() {
  const ua = window.navigator.userAgent;
  const isIos = /iPad|iPhone|iPod/.test(ua);
  const isSafari = /Safari/i.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS/i.test(ua);
  return isIos && isSafari;
}

function setupInstallPrompt() {
  if (isStandaloneMode()) return;

  let dismissed = false;
  try {
    dismissed = sessionStorage.getItem('pod_retur_install_dismissed') === '1';
  } catch (err) {
    dismissed = false;
  }

  ui.btnDismissInstall.addEventListener('click', () => {
    ui.installBanner.classList.add('hidden');
    try {
      sessionStorage.setItem('pod_retur_install_dismissed', '1');
    } catch (err) {
      // Abaikan jika sessionStorage tidak tersedia
    }
  });

  ui.btnInstallPwa.addEventListener('click', async () => {
    if (!deferredInstallPrompt) return;
    deferredInstallPrompt.prompt();
    try {
      await deferredInstallPrompt.userChoice;
    } catch (err) {
      console.warn('Prompt instalasi dibatalkan:', err);
    }
    deferredInstallPrompt = null;
    ui.installBanner.classList.add('hidden');
  });

  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferredInstallPrompt = event;
    if (!dismissed) {
      ui.btnInstallPwa.classList.remove('hidden');
      ui.installHint.textContent = 'Akses lebih cepat & siap digunakan offline.';
      ui.installBanner.classList.remove('hidden');
    }
  });

  window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    ui.installBanner.classList.add('hidden');
    showToast('Aplikasi berhasil diinstal!', false, 'check');
  });

  if (isIosSafari() && !dismissed) {
    ui.btnInstallPwa.classList.add('hidden');
    ui.installHint.textContent = 'Ketuk Bagikan > Tambah ke Layar Utama.';
    ui.installBanner.classList.remove('hidden');
  }
}

function showUpdateBanner(worker) {
  waitingWorker = worker;
  ui.updateBanner.classList.remove('hidden');
}

function setupServiceWorker() {
  if (!('serviceWorker' in navigator)) return;

  ui.btnReloadApp.addEventListener('click', () => {
    if (waitingWorker) {
      waitingWorker.postMessage({ type: 'SKIP_WAITING' });
    }
  });

  ui.btnDismissUpdate.addEventListener('click', () => {
    ui.updateBanner.classList.add('hidden');
  });

  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').then((reg) => {
      if (reg.waiting && navigator.serviceWorker.controller) {
        showUpdateBanner(reg.waiting);
      }

      reg.addEventListener('updatefound', () => {
        const newWorker = reg.installing;
        if (!newWorker) return;

        newWorker.addEventListener('statechange', () => {
          if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
            showUpdateBanner(newWorker);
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

function init() {
  // Minta browser mempertahankan storage offline
  if (navigator.storage && navigator.storage.persist) {
    navigator.storage.persist().catch(() => {});
  }

  ui.uploadBase.addEventListener('change', (e) => handleUpload(e, 'base'));
  ui.uploadHeader.addEventListener('change', (e) => handleUpload(e, 'header'));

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
    controls.height.updateVal(savedState.height ?? 275, true);
    controls.sourceY.updateVal(savedState.sourceY ?? 0, true);
    controls.targetY.updateVal(savedState.targetY ?? 0, true);
  } else {
    controls.height.updateVal(275, true);
    controls.sourceY.updateVal(0, true);
    controls.targetY.updateVal(0, true);
  }

  ui.toggleLock.addEventListener('change', handleLock);
  handleLock({ target: ui.toggleLock });

  ui.btnDownload.addEventListener('click', downloadImage);

  // Inisialisasi & pantau status jaringan berlapis
  updateNetworkStatus(false);
  window.addEventListener('offline', () => updateNetworkStatus(true));
  window.addEventListener('online', () => updateNetworkStatus(true));
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      updateNetworkStatus(true);
    }
  });

  setupInstallPrompt();
  setupServiceWorker();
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

function compressImage(file, maxWidth = 1080, quality = 0.80) {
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
        compressedImg.onerror = () => reject(new Error('Gagal mengompresi gambar.'));
        compressedImg.onload = () => resolve(compressedImg);
        compressedImg.src = canvas.toDataURL('image/jpeg', quality);
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  });
}

async function handleUpload(event, type) {
  const file = event.target.files[0];
  if (!file) return;

  try {
    const img = await compressImage(file, 1080, 0.80);
    if (type === 'base') {
      state.baseImg = img;
    } else {
      state.headerImg = img;
    }
    checkReady();
  } catch (err) {
    console.error('Gagal memproses gambar:', err);
    showToast('Gagal memproses gambar. Coba file lain.', true, 'alert');
  }
}

function checkReady() {
  if (state.baseImg) {
    ui.exportSection.classList.remove('hidden');
    ui.exportSection.classList.add('flex', 'flex-col');
    scheduleRender();
  }
}

function scheduleRender() {
  if (!state.baseImg) return;
  if (renderFrameId !== null) return;
  renderFrameId = window.requestAnimationFrame(() => {
    renderFrameId = null;
    render();
  });
}

function render() {
  if (!state.baseImg) return;

  const bw = state.baseImg.width;
  const bh = state.baseImg.height;

  ui.canvas.width = bw;
  ui.canvas.height = bh;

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

  ui.finalImage.src = ui.canvas.toDataURL('image/jpeg', 0.75);
}

function showToast(customMessage = null, isWarning = false, iconName = 'check') {
  if (toastTimer) {
    clearTimeout(toastTimer);
  }

  ui.toastIcon.replaceChildren(createIconSvg(iconName));
  ui.toastText.textContent = customMessage || 'Tersimpan!';
  ui.toastNotif.className = isWarning
    ? 'toast-notif toast-warning pointer-events-none'
    : 'toast-notif toast-success pointer-events-none';

  toastTimer = setTimeout(() => {
    ui.toastNotif.classList.add('opacity-0');
    toastTimer = null;
  }, 2500);
}

function resetApp() {
  if (renderFrameId !== null) {
    window.cancelAnimationFrame(renderFrameId);
    renderFrameId = null;
  }

  ui.uploadBase.value = '';
  ui.uploadHeader.value = '';

  state.baseImg = null;
  state.headerImg = null;

  ui.exportSection.classList.add('hidden');
  ui.exportSection.classList.remove('flex', 'flex-col');

  ctx.clearRect(0, 0, ui.canvas.width, ui.canvas.height);
  ui.finalImage.src = '';
}

function downloadImage() {
  if (renderFrameId !== null) {
    window.cancelAnimationFrame(renderFrameId);
    renderFrameId = null;
    render();
  }

  ui.canvas.toBlob((blob) => {
    if (!blob) return;

    const blobUrl = URL.createObjectURL(blob);
    const timestamp = new Date().getTime();
    const link = document.createElement('a');

    link.download = `POD_Retur_${timestamp}.jpg`;
    link.href = blobUrl;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(blobUrl), 2500);

    showToast();
    resetApp();
  }, 'image/jpeg', 0.72);
}

window.addEventListener('DOMContentLoaded', init);
