// sw-register.js — service worker registration + install prompt

let deferredInstallPrompt = null;

function registerServiceWorker() {
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', async () => {
      try {
        const reg = await navigator.serviceWorker.register('./service-worker.js');
        console.log('[SW] Registered:', reg.scope);
      } catch (err) {
        console.warn('[SW] Registration failed:', err);
      }
    });
  }
}

function initInstallPrompt() {
  window.addEventListener('beforeinstallprompt', e => {
    e.preventDefault();
    deferredInstallPrompt = e;
    const btn = document.getElementById('install-btn');
    if (btn) btn.style.display = 'flex';
  });

  window.addEventListener('appinstalled', () => {
    const btn = document.getElementById('install-btn');
    if (btn) btn.style.display = 'none';
    deferredInstallPrompt = null;
    UI.showToast('App installed successfully! 🎉', 'success');
  });

  const btn = document.getElementById('install-btn');
  if (btn) {
    btn.addEventListener('click', async () => {
      if (!deferredInstallPrompt) return;
      deferredInstallPrompt.prompt();
      const { outcome } = await deferredInstallPrompt.userChoice;
      if (outcome === 'accepted') {
        UI.showToast('Installing DELSU Student Portal…', 'info');
      }
      deferredInstallPrompt = null;
      btn.style.display = 'none';
    });
  }
}
