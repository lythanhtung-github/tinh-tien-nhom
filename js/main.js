/**
 * ============================================
   EXPENSE SPLITTER - MAIN ENTRY POINT
   Application initialization and bootstrapping
   ============================================
 */

// ===== SAFE GLOBAL ACCESS HELPERS =====
function getGlobal(name) {
  const val = window[name];
  if (!val) {
    console.warn(`[Main] Global ${name} not yet defined`);
  }
  return val;
}

function safeInit(name, initFn) {
  const module = getGlobal(name);
  if (module && typeof initFn === 'function') {
    try {
      initFn(module);
      console.log(`[Init] ${name} initialized`);
      return true;
    } catch (e) {
      console.error(`[Init] ${name} init failed:`, e);
      return false;
    }
  }
  console.warn(`[Init] ${name} not available, skipping`);
  return false;
}

// ===== GLOBAL ERROR HANDLING =====
window.addEventListener('error', (event) => {
  console.error('[Global Error]', event.error);
  const toast = getGlobal('TOAST');
  if (toast && getGlobal('CONFIG')?.dev?.debug) {
    toast.error(`Lỗi: ${event.error?.message || 'Unknown error'}`);
  }
});

window.addEventListener('unhandledrejection', (event) => {
  console.error('[Unhandled Rejection]', event.reason);
  const toast = getGlobal('TOAST');
  if (toast && getGlobal('CONFIG')?.dev?.debug) {
    toast.error(`Lỗi promise: ${event.reason?.message || 'Unknown error'}`);
  }
});

// ===== INITIALIZATION SEQUENCE =====
async function initializeApp() {
  console.log('%c🚀 Expense Splitter - Starting...', 'color: #7C3AED; font-size: 16px; font-weight: bold');
  console.log(`%cVersion: ${getGlobal('CONFIG')?.app?.version || '1.0.0'}`, 'color: #94A3B8');
  console.log(`%cBuild: ${new Date().toISOString()}`, 'color: #94A3B8');

  // Show loading state
  showLoadingScreen();

  try {
    // Validate config first
    const config = getGlobal('CONFIG');
    if (config && config.validate) {
      const validation = config.validate();
      if (!validation.valid) {
        console.error('[Init] Config validation failed:', validation.errors);
      }
    }

    // Phase 1: Initialize core modules (no dependencies)
    console.log('[Init] Phase 1: Core modules...');
    
    // Wait for DOM ready then initialize components
    const utils = getGlobal('UTILS');
    if (utils && utils.onReady) {
      utils.onReady(() => {
        safeInit('DROPDOWN', m => m.initialize?.());
        safeInit('TOAST', m => m.initialize?.());
        safeInit('MODAL', m => m.initialize?.());
        safeInit('CONFIRM', m => m.initialize?.());
        safeInit('DROPDOWN', m => m.initialize?.());
      });
    } else {
      // Fallback if UTILS not ready
      if (document.readyState !== 'loading') {
        safeInit('DROPDOWN', m => m.initialize?.());
        safeInit('TOAST', m => m.initialize?.());
        safeInit('MODAL', m => m.initialize?.());
        safeInit('CONFIRM', m => m.initialize?.());
      } else {
        document.addEventListener('DOMContentLoaded', () => {
          safeInit('DROPDOWN', m => m.initialize?.());
          safeInit('TOAST', m => m.initialize?.());
          safeInit('MODAL', m => m.initialize?.());
          safeInit('CONFIRM', m => m.initialize?.());
        });
      }
    }

    // Phase 2: Initialize state & storage
    console.log('[Init] Phase 2: State & Storage...');
    const storage = getGlobal('STORAGE');
    const state = getGlobal('STATE');
    
    if (!storage || !state) {
      throw new Error('STORAGE or STATE not loaded');
    }
    
    const data = storage.loadData();
    state.initialize(data);

    // Phase 3: Initialize calculation & validation
    console.log('[Init] Phase 3: Calculations & Validation...');
    // CALCULATIONS and VALIDATION are stateless, ready to use

    // Phase 4: Initialize sync
    console.log('[Init] Phase 4: Google Sheets Sync...');
    safeInit('SYNC', m => m.initialize?.());

    // Phase 5: Initialize modules
    console.log('[Init] Phase 5: Feature modules...');
    safeInit('MEMBERS', m => m.initialize?.());
    safeInit('EXPENSES', m => m.initialize?.());
    safeInit('SUMMARY', m => m.initialize?.());
    safeInit('SETTLEMENT', m => m.initialize?.());
    safeInit('EXPORT', m => m.initialize?.());

    // Phase 6: Initialize render engine
    console.log('[Init] Phase 6: Render engine...');
    safeInit('RENDER', m => m.initialize?.());

    // Phase 7: Render initial UI
    console.log('[Init] Phase 7: Initial render...');
    const render = getGlobal('RENDER');
    if (render && render.renderAll) {
      render.renderAll();
    }

    // Phase 8: Setup event listeners
    console.log('[Init] Phase 8: Event listeners...');
    setupGlobalEventListeners();

    // Phase 9: Auto-sync if enabled
    const config = getGlobal('CONFIG');
    if (config?.sync?.autoSyncOnLoad && navigator.onLine) {
      console.log('[Init] Phase 9: Auto-sync...');
      setTimeout(() => {
        const sync = getGlobal('SYNC');
        if (sync && sync.pullFromSheets) sync.pullFromSheets();
      }, 1000);
    }

    // Hide loading screen
    hideLoadingScreen();

    // Success!
    console.log('%c✅ Expense Splitter - Ready!', 'color: #10B981; font-size: 16px; font-weight: bold');
    
    // Show welcome toast on first visit
    const storage = getGlobal('STORAGE');
    const toast = getGlobal('TOAST');
    if (storage && toast) {
      if (!storage.getStorage('hasVisited')) {
        storage.setStorage('hasVisited', true);
        setTimeout(() => {
          toast.success('Chào mừng đến với Expense Splitter! 🎉', { 
            title: 'Chào mừng',
            duration: 4000 
          });
        }, 500);
      }
    }

    // Log performance
    if (getGlobal('CONFIG')?.dev?.debug) {
      const modules = ['CONFIG', 'UTILS', 'STORAGE', 'VALIDATION', 'CALCULATIONS', 'STATE', 'SYNC', 'MEMBERS', 'EXPENSES', 'SUMMARY', 'SETTLEMENT', 'EXPORT', 'MODAL', 'TOAST', 'DROPDOWN', 'CONFIRM', 'RENDER'];
      const loaded = modules.filter(name => !!getGlobal(name)).length;
      console.log(`[Init] Modules loaded: ${loaded}/${modules.length}`);
    }

  } catch (error) {
    console.error('[Init] Fatal error:', error);
    hideLoadingScreen();
    const toast = getGlobal('TOAST');
    if (toast) {
      toast.error('Không thể khởi tạo ứng dụng: ' + error.message, { duration: 10000 });
    }
  }
}

// ===== LOADING SCREEN =====
function showLoadingScreen() {
  // Loading screen already in HTML, just ensure it's visible
  const loading = document.getElementById('loading-screen');
  if (loading) {
    loading.style.display = 'flex';
  }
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
      const expenses = getGlobal('EXPENSES');
      if (expenses?.openAddExpenseModal) expenses.openAddExpenseModal();
    }
    // Ctrl/Cmd + S: Sync
    if ((e.ctrlKey || e.metaKey) && e.key === 's') {
      e.preventDefault();
      const sync = getGlobal('SYNC');
      if (sync?.fullSync) sync.fullSync();
    }
    // Ctrl/Cmd + E: Export
    if ((e.ctrlKey || e.metaKey) && e.key === 'e') {
      e.preventDefault();
      const exportModule = getGlobal('EXPORT');
      if (exportModule?.exportJSON) exportModule.exportJSON();
    }
    // Escape: Close modals
    if (e.key === 'Escape') {
      const modal = getGlobal('MODAL');
      if (modal?.close) modal.close();
    }
  });

  // Form submissions
  document.addEventListener('submit', (e) => {
    if (e.target.id === 'modal-form') {
      e.preventDefault();
      const modal = getGlobal('MODAL');
      if (modal?.handleSubmit) modal.handleSubmit();
    }
  });

  // Click outside dropdowns
  document.addEventListener('click', (e) => {
    const dropdown = getGlobal('DROPDOWN');
    if (dropdown?.handleOutsideClick) dropdown.handleOutsideClick(e);
  });

  // Keyboard navigation for dropdowns
  document.addEventListener('keydown', (e) => {
    const dropdown = getGlobal('DROPDOWN');
    if (dropdown?.handleKeydown) dropdown.handleKeydown(e);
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
  
  setTimeout(() => {
    const toast = getGlobal('TOAST');
    if (toast) {
      toast.info('Cài đặt ứng dụng để dùng offline!', {
        title: '📱 Cài đặt App',
        action: { label: 'Cài đặt', callback: 'installApp' },
        duration: 10000
      });
    }
  }, 30000);
}

window.installApp = async function() {
  if (!deferredPrompt) return;
  
  deferredPrompt.prompt();
  const { outcome } = await deferredPrompt.userChoice;
  
  if (outcome === 'accepted') {
    const toast = getGlobal('TOAST');
    if (toast) toast.success('Đã cài đặt ứng dụng!', { title: 'Thành công' });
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
  const state = getGlobal('STATE');
  const settings = state?.getData()?.settings;
  if (settings?.theme === 'system') {
    applyTheme('system');
  }
});

// Apply initial theme
const utils = getGlobal('UTILS');
if (utils && utils.onReady) {
  utils.onReady(() => {
    const state = getGlobal('STATE');
    const settings = state?.getData()?.settings;
    applyTheme(settings?.theme || 'dark');
  });
}

// ===== DEBUG HELPERS (Dev only) =====
const config = getGlobal('CONFIG');
if (config?.dev?.debug) {
  window.DEBUG = {
    state: () => getGlobal('STATE')?.getSnapshot?.(),
    storage: () => getGlobal('STORAGE')?.getStorageInfo?.(),
    sync: () => getGlobal('SYNC')?.fullSync?.(),
    render: () => getGlobal('RENDER')?.renderAll?.(),
    config: getGlobal('CONFIG'),
    modules: { 
      MEMBERS: getGlobal('MEMBERS'), 
      EXPENSES: getGlobal('EXPENSES'), 
      SUMMARY: getGlobal('SUMMARY'), 
      SETTLEMENT: getGlobal('SETTLEMENT'), 
      EXPORT: getGlobal('EXPORT') 
    }
  };
  
  console.log('%c🔧 Debug mode enabled. Use window.DEBUG for helpers.', 'color: #F59E0B');
}

// ===== START APP =====
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeApp);
} else {
  initializeApp();
}

// ===== EXPORT FOR MODULES =====
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { initializeApp };
}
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