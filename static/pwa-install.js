// PWA Installation and Management

let deferredPrompt;
let swRegistration;

// Initialize PWA
function initPWA() {
  // Register service worker
  if ('serviceWorker' in navigator) {
    registerServiceWorker();
  }

  // Handle install prompt
  window.addEventListener('beforeinstallprompt', (e) => {
    console.log('[PWA] Install prompt available');
    e.preventDefault();
    deferredPrompt = e;
    showInstallButton();
  });

  // Handle successful installation
  window.addEventListener('appinstalled', () => {
    console.log('[PWA] App installed successfully');
    deferredPrompt = null;
    hideInstallButton();
    showNotification('App installed! You can now use it offline.', 'success');
  });

  // Check if already installed
  if (window.matchMedia('(display-mode: standalone)').matches) {
    console.log('[PWA] Running in standalone mode');
    document.body.classList.add('pwa-installed');
  }

  // Request notification permission
  requestNotificationPermission();
}

// Register service worker
async function registerServiceWorker() {
  try {
    swRegistration = await navigator.serviceWorker.register('/static/service-worker.js', {
      scope: '/'
    });

    console.log('[PWA] Service Worker registered:', swRegistration.scope);

    // Check for updates
    swRegistration.addEventListener('updatefound', () => {
      const newWorker = swRegistration.installing;
      
      newWorker.addEventListener('statechange', () => {
        if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
          showUpdateNotification();
        }
      });
    });

    // Subscribe to push notifications
    subscribeToPushNotifications();

  } catch (error) {
    console.error('[PWA] Service Worker registration failed:', error);
  }
}

// Show install button
function showInstallButton() {
  const installBanner = document.createElement('div');
  installBanner.id = 'pwa-install-banner';
  installBanner.innerHTML = `
    <div style="
      position: fixed;
      bottom: 20px;
      left: 50%;
      transform: translateX(-50%);
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 16px 24px;
      border-radius: 12px;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
      z-index: 10000;
      display: flex;
      align-items: center;
      gap: 16px;
      max-width: 90%;
      animation: slideUp 0.3s ease-out;
    ">
      <div style="flex: 1;">
        <div style="font-weight: 700; font-size: 16px; margin-bottom: 4px;">
          📱 Install AI Coach App
        </div>
        <div style="font-size: 13px; opacity: 0.9;">
          Get the full app experience with offline access
        </div>
      </div>
      <button onclick="installPWA()" style="
        background: white;
        color: #667eea;
        border: none;
        padding: 10px 20px;
        border-radius: 8px;
        font-weight: 700;
        cursor: pointer;
        font-size: 14px;
      ">
        Install
      </button>
      <button onclick="dismissInstallBanner()" style="
        background: transparent;
        color: white;
        border: none;
        padding: 8px;
        cursor: pointer;
        font-size: 20px;
        opacity: 0.8;
      ">
        ×
      </button>
    </div>
  `;

  document.body.appendChild(installBanner);
}

// Hide install button
function hideInstallButton() {
  const banner = document.getElementById('pwa-install-banner');
  if (banner) {
    banner.remove();
  }
}

// Dismiss install banner
function dismissInstallBanner() {
  hideInstallButton();
  localStorage.setItem('pwa-install-dismissed', Date.now());
}

// Install PWA
async function installPWA() {
  if (!deferredPrompt) {
    console.log('[PWA] Install prompt not available');
    return;
  }

  deferredPrompt.prompt();
  const { outcome } = await deferredPrompt.userChoice;
  
  console.log('[PWA] User choice:', outcome);
  
  if (outcome === 'accepted') {
    console.log('[PWA] User accepted installation');
  } else {
    console.log('[PWA] User dismissed installation');
  }
  
  deferredPrompt = null;
  hideInstallButton();
}

// Show update notification
function showUpdateNotification() {
  const updateBanner = document.createElement('div');
  updateBanner.id = 'pwa-update-banner';
  updateBanner.innerHTML = `
    <div style="
      position: fixed;
      top: 20px;
      left: 50%;
      transform: translateX(-50%);
      background: #10b981;
      color: white;
      padding: 16px 24px;
      border-radius: 12px;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
      z-index: 10000;
      display: flex;
      align-items: center;
      gap: 16px;
      max-width: 90%;
      animation: slideDown 0.3s ease-out;
    ">
      <div style="flex: 1;">
        <div style="font-weight: 700; font-size: 16px; margin-bottom: 4px;">
          🎉 Update Available
        </div>
        <div style="font-size: 13px; opacity: 0.9;">
          A new version is ready to install
        </div>
      </div>
      <button onclick="updatePWA()" style="
        background: white;
        color: #10b981;
        border: none;
        padding: 10px 20px;
        border-radius: 8px;
        font-weight: 700;
        cursor: pointer;
        font-size: 14px;
      ">
        Update Now
      </button>
      <button onclick="document.getElementById('pwa-update-banner').remove()" style="
        background: transparent;
        color: white;
        border: none;
        padding: 8px;
        cursor: pointer;
        font-size: 20px;
        opacity: 0.8;
      ">
        ×
      </button>
    </div>
  `;

  document.body.appendChild(updateBanner);
}

// Update PWA
function updatePWA() {
  if (swRegistration && swRegistration.waiting) {
    swRegistration.waiting.postMessage({ type: 'SKIP_WAITING' });
    window.location.reload();
  }
}

// Request notification permission
async function requestNotificationPermission() {
  if (!('Notification' in window)) {
    console.log('[PWA] Notifications not supported');
    return;
  }

  if (Notification.permission === 'granted') {
    console.log('[PWA] Notification permission already granted');
    return;
  }

  if (Notification.permission !== 'denied') {
    // Show custom permission request UI
    setTimeout(() => {
      showNotificationPermissionPrompt();
    }, 5000); // Wait 5 seconds after page load
  }
}

// Show notification permission prompt
function showNotificationPermissionPrompt() {
  const promptBanner = document.createElement('div');
  promptBanner.id = 'notification-permission-banner';
  promptBanner.innerHTML = `
    <div style="
      position: fixed;
      bottom: 20px;
      left: 50%;
      transform: translateX(-50%);
      background: white;
      color: #374151;
      padding: 16px 24px;
      border-radius: 12px;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.2);
      z-index: 10000;
      display: flex;
      align-items: center;
      gap: 16px;
      max-width: 90%;
      border: 2px solid #e5e7eb;
    ">
      <div style="font-size: 32px;">🔔</div>
      <div style="flex: 1;">
        <div style="font-weight: 700; font-size: 16px; margin-bottom: 4px;">
          Enable Notifications
        </div>
        <div style="font-size: 13px; color: #6b7280;">
          Get reminders for check-ins, habits, and coach messages
        </div>
      </div>
      <button onclick="enableNotifications()" style="
        background: #667eea;
        color: white;
        border: none;
        padding: 10px 20px;
        border-radius: 8px;
        font-weight: 700;
        cursor: pointer;
        font-size: 14px;
      ">
        Enable
      </button>
      <button onclick="document.getElementById('notification-permission-banner').remove()" style="
        background: transparent;
        color: #6b7280;
        border: none;
        padding: 8px;
        cursor: pointer;
        font-size: 20px;
      ">
        ×
      </button>
    </div>
  `;

  document.body.appendChild(promptBanner);
}

// Enable notifications
async function enableNotifications() {
  try {
    const permission = await Notification.requestPermission();
    
    if (permission === 'granted') {
      console.log('[PWA] Notification permission granted');
      showNotification('Notifications enabled! You\'ll receive reminders and updates.', 'success');
      subscribeToPushNotifications();
    } else {
      console.log('[PWA] Notification permission denied');
    }
    
    const banner = document.getElementById('notification-permission-banner');
    if (banner) banner.remove();
    
  } catch (error) {
    console.error('[PWA] Error requesting notification permission:', error);
  }
}

// Subscribe to push notifications
async function subscribeToPushNotifications() {
  if (!swRegistration) {
    console.log('[PWA] Service Worker not registered yet');
    return;
  }

  try {
    // Check if already subscribed
    let subscription = await swRegistration.pushManager.getSubscription();
    
    if (!subscription) {
      // Subscribe to push notifications
      // Note: You'll need to generate VAPID keys for production
      const vapidPublicKey = 'YOUR_VAPID_PUBLIC_KEY_HERE';
      
      subscription = await swRegistration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(vapidPublicKey)
      });
      
      console.log('[PWA] Push subscription created:', subscription);
      
      // Send subscription to server
      await fetch('/api/client/push-subscription', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(subscription)
      });
    }
  } catch (error) {
    console.error('[PWA] Error subscribing to push notifications:', error);
  }
}

// Helper function to convert VAPID key
function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - base64String.length % 4) % 4);
  const base64 = (base64String + padding)
    .replace(/\-/g, '+')
    .replace(/_/g, '/');

  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);

  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

// Check online/offline status
window.addEventListener('online', () => {
  console.log('[PWA] Back online');
  showNotification('You\'re back online! Syncing data...', 'info');
  
  // Trigger background sync
  if ('serviceWorker' in navigator && 'sync' in swRegistration) {
    swRegistration.sync.register('sync-checkins');
    swRegistration.sync.register('sync-habits');
  }
});

window.addEventListener('offline', () => {
  console.log('[PWA] Gone offline');
  showNotification('You\'re offline. Changes will sync when you\'re back online.', 'warning');
});

// Add CSS animations
const style = document.createElement('style');
style.textContent = `
  @keyframes slideUp {
    from {
      transform: translateX(-50%) translateY(100px);
      opacity: 0;
    }
    to {
      transform: translateX(-50%) translateY(0);
      opacity: 1;
    }
  }

  @keyframes slideDown {
    from {
      transform: translateX(-50%) translateY(-100px);
      opacity: 0;
    }
    to {
      transform: translateX(-50%) translateY(0);
      opacity: 1;
    }
  }

  .pwa-installed .nav-header::before {
    content: '📱 ';
  }
`;
document.head.appendChild(style);

// Initialize on page load
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initPWA);
} else {
  initPWA();
}

console.log('[PWA] Installation script loaded');
