/**
 * ============================================
   EXPENSE SPLITTER - MAIN ENTRY POINT
   Application initialization and bootstrapping
   ============================================
 */

// ===== GLOBAL ERROR HANDLING =====
window.addEventListener('error', (event) => {
  console.error('[Global Error]', event.error);
  if (CONFIG.dev.debug) {
    TOAST.error(`Lỗi: ${event.error?.message || 'Unknown error'}`);
  }
});

window.addEventListener('unhandledrejection', (event) => {
  console.error('[Unhandled Rejection]', event.reason);
  if (CONFIG.dev.debug) {
    TOAST.error(`Lỗi promise: ${event.reason?.message || 'Unknown error'}`);
  }
});

// ===== INITIALIZATION SEQUENCE =====
async function initializeApp() {
  console.log('%c🚀 Expense Splitter - Starting...', 'color: #7C3AED; font-size: 16px; font-weight: bold');
  console.log(`%cVersion: ${CONFIG.app.version}`, 'color: #94A3B8');
  console.log(`%cBuild: ${new Date().toISOString()}`, 'color: #94A3B8');

  // Show loading state
  showLoadingScreen();

  try {
    // Phase 1: Initialize core modules (no dependencies)
    console.log('[Init] Phase 1: Core modules...');
    CONFIG.validate();
    UTILS.onReady(() => {
      DROPDOWN.initialize();
      TOAST.initialize();
      MODAL.initialize();
      CONFIRM.initialize();
    });

    // Phase 2: Initialize state & storage
    console.log('[Init] Phase 2: State & Storage...');
    const data = STORAGE.loadData();
    STATE.initialize(data);

    // Phase 3: Initialize calculation & validation
    console.log('[Init] Phase 3: Calculations & Validation...');
    // CALCULATIONS and VALIDATION are stateless, ready to use

    // Phase 4: Initialize sync
    console.log('[Init] Phase 4: Google Sheets Sync...');
    SYNC.initialize();

    // Phase 5: Initialize modules
    console.log('[Init] Phase 5: Feature modules...');
    MEMBERS.initialize();
    EXPENSES.initialize();
    SUMMARY.initialize();
    SETTLEMENT.initialize();
    EXPORT.initialize();

    // Phase 6: Initialize render engine
    console.log('[Init] Phase 6: Render engine...');
    RENDER.initialize();

    // Phase 7: Render initial UI
    console.log('[Init] Phase 7: Initial render...');
    RENDER.renderAll();

    // Phase 8: Setup event listeners
    console.log('[Init] Phase 8: Event listeners...');
    setupGlobalEventListeners();

    // Phase 9: Auto-sync if enabled
    if (CONFIG.sync.autoSyncOnLoad && navigator.onLine) {
      console.log('[Init] Phase 9: Auto-sync...');
      // Non-blocking
      setTimeout(() => SYNC.pullFromSheets(), 1000);
    }

    // Hide loading screen
    hideLoadingScreen();

    // Success!
    console.log('%c✅ Expense Splitter - Ready!', 'color: #10B981; font-size: 16px; font-weight: bold');
    
    // Show welcome toast on first visit
    if (!STORAGE.getStorage('hasVisited')) {
      STORAGE.setStorage('hasVisited', true);
      setTimeout(() => {
        TOAST.success('Chào mừng đến với Expense Splitter! 🎉', { 
          title: 'Chào mừng',
          duration: 4000 
        });
      }, 500);
    }

    // Log performance
    if (CONFIG.dev.debug) {
      console.log('[Init] Total modules loaded:', Object.keys(window).filter(k => 
        ['CONFIG', 'UTILS', 'STORAGE', 'VALIDATION', 'CALCULATIONS', 'STATE', 'SYNC', 'MEMBERS', 'EXPENSES', 'SUMMARY', 'SETTLEMENT', 'EXPORT', 'MODAL', 'TOAST', 'DROPDOWN', 'CONFIRM', 'RENDER'].includes(k)
      ).length);
    }

  } catch (error) {
    console.error('[Init] Fatal error:', error);
    hideLoadingScreen();
    TOAST.error('Không thể khởi tạo ứng dụng: ' + error.message, { duration: 10000 });
  }
}

// ===== LOADING SCREEN =====
function showLoadingScreen() {
  const loadingHTML = `
    <div id="loading-screen" class="loading-screen">
      <div class="loading-content">
        <div class="loading-logo">
          <div class="loading-icon">💸</div>
        </div>
        <h1 class="loading-title">Expense Splitter</h1>
        <p class="loading-subtitle">Gen Z Pop Finance</p>
        <div class="loading-spinner">
          <div class="spinner-ring"></div>
        </div>
        <p class="loading-text">Đang khởi tạo...</p>
      </div>
    </div>
  `;
  document.body.insertAdjacentHTML('afterbegin', loadingHTML);
}

function hideLoadingScreen() {
  const loading = document.getElementById('loading-screen');
  if (loading) {
    loading.classList.add('fade-out');
    setTimeout(() => loading.remove(), 500);
  }
}

// ===== GLOBAL EVENT LISTENERS =====
function setupGlobalEventListeners() {
  // Keyboard shortcuts
  document.addEventListener('keydown', (e) => {
    // Ctrl/Cmd + N: New expense
    if ((e.ctrlKey || e.metaKey) && e.key === 'n') {
      e.preventDefault();
      EXPENSES.openAddExpenseModal();
    }
    // Ctrl/Cmd + S: Sync
    if ((e.ctrlKey || e.metaKey) && e.key === 's') {
      e.preventDefault();
      SYNC.fullSync();
    }
    // Ctrl/Cmd + E: Export
    if ((e.ctrlKey || e.metaKey) && e.key === 'e') {
      e.preventDefault();
      EXPORT.exportJSON();
    }
    // Escape: Close modals
    if (e.key === 'Escape') {
      MODAL.close();
    }
  });

  // Form submissions
  document.addEventListener('submit', (e) => {
    if (e.target.id === 'modal-form') {
      e.preventDefault();
      MODAL.handleSubmit();
    }
  });

  // Click outside dropdowns
  document.addEventListener('click', (e) => {
    DROPDOWN.handleOutsideClick(e);
  });

  // Keyboard navigation for dropdowns
  document.addEventListener('keydown', (e) => {
    DROPDOWN.handleKeydown(e);
  });

  // Service Worker registration
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js')
      .then(reg => console.log('[SW] Registered:', reg.scope))
      .catch(err => console.warn('[SW] Registration failed:', err));
  }

  // Prevent zoom on input focus (iOS)
  document.addEventListener('focusin', (e) => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT') {
      if (window.innerWidth < 768) {
        e.target.style.fontSize = '16px';
      }
    }
  });
}

// ===== PWA INSTALL PROMPT =====
let deferredPrompt = null;

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredPrompt = e;
  showInstallPrompt();
});

function showInstallPrompt() {
  if (!deferredPrompt) return;
  
  // Show after 30 seconds
  setTimeout(() => {
    TOAST.info('Cài đặt ứng dụng để dùng offline!', {
      title: '📱 Cài đặt App',
      action: { label: 'Cài đặt', callback: 'installApp' },
      duration: 10000
    });
  }, 30000);
}

window.installApp = async function() {
  if (!deferredPrompt) return;
  
  deferredPrompt.prompt();
  const { outcome } = await deferredPrompt.userChoice;
  
  if (outcome === 'accepted') {
    TOAST.success('Đã cài đặt ứng dụng!', { title: 'Thành công' });
  }
  deferredPrompt = null;
};

// ===== THEME HANDLING =====
function applyTheme(theme) {
  if (theme === 'system') {
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    document.documentElement.dataset.theme = prefersDark ? 'dark' : 'light';
  } else {
    document.documentElement.dataset.theme = theme;
  }
}

// Listen for theme changes
window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
  const settings = STATE.getData()?.settings;
  if (settings?.theme === 'system') {
    applyTheme('system');
  }
});

// Apply initial theme
UTILS.onReady(() => {
  const settings = STATE.getData()?.settings;
  applyTheme(settings?.theme || 'dark');
});

// ===== DEBUG HELPERS (Dev only) =====
if (CONFIG.dev.debug) {
  window.DEBUG = {
    state: () => STATE.getSnapshot(),
    storage: () => STORAGE.getStorageInfo(),
    sync: () => SYNC.fullSync(),
    render: () => RENDER.renderAll(),
    config: CONFIG,
    modules: { MEMBERS, EXPENSES, SUMMARY, SETTLEMENT, EXPORT }
  };
  
  console.log('%c🔧 Debug mode enabled. Use window.DEBUG for helpers.', 'color: #F59E0B');
}

// ===== START APP =====
// Use DOMContentLoaded for fastest start
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeApp);
} else {
  initializeApp();
}

// ===== EXPORT FOR MODULES =====
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { initializeApp };
}