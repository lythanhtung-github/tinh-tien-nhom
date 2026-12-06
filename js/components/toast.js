/**
 * ============================================
   EXPENSE SPLITTER - TOAST COMPONENT
   Stackable notifications with slide-up bounce animation
   ============================================
 */

const TOAST = (function() {
  'use strict';

  // ===== PRIVATE STATE =====
  let initialized = false;
  let toastContainer = null;

  // ===== INITIALIZATION =====
  function initialize() {
    if (initialized) return;
    
    createContainer();
    initialized = true;
    console.log('[Toast] Component initialized');
  }

  function createContainer() {
    if (document.getElementById('toast-container')) return;
    
    toastContainer = document.createElement('div');
    toastContainer.id = 'toast-container';
    toastContainer.className = 'toast-container';
    toastContainer.setAttribute('role', 'region');
    toastContainer.setAttribute('aria-label', 'Thông báo');
    toastContainer.setAttribute('aria-live', 'polite');
    document.body.appendChild(toastContainer);
  }

  // ===== TOAST TYPES =====
  const ICONS = {
    success: '✅',
    error: '❌',
    warning: '⚠️',
    info: 'ℹ️'
  };

  const ICON_BG = {
    success: 'var(--color-success-light)',
    error: 'var(--color-danger-light)',
    warning: 'var(--color-warning-light)',
    info: 'var(--color-primary-light)'
  };

  const ICON_COLOR = {
    success: 'var(--color-success)',
    error: 'var(--color-danger)',
    warning: 'var(--color-warning)',
    info: 'var(--color-primary)'
  };

  // ===== SHOW TOAST =====
  function show(message, type = 'info', options = {}) {
    if (!initialized) initialize();
    
    const {
      title = '',
      duration = 3000,
      action = null,
      persistent = false
    } = options;

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.dataset.id = UTILS.generateId('toast');
    toast.setAttribute('role', 'alert');
    toast.setAttribute('aria-live', 'polite');
    
    toast.innerHTML = `
      <div class="toast-icon" style="background: ${ICON_BG[type]}; color: ${ICON_COLOR[type]}">
        ${ICONS[type]}
      </div>
      <div class="toast-content">
        ${title ? `<div class="toast-title">${escapeHtml(title)}</div>` : ''}
        <div class="toast-message">${escapeHtml(message)}</div>
      </div>
      ${action ? `
        <button class="toast-action" onclick="TOAST.handleAction('${action.label}', '${action.callback}')">
          ${escapeHtml(action.label)}
        </button>
      ` : ''}
      <button class="toast-close" aria-label="Đóng" onclick="TOAST.remove('${toast.dataset.id}')">✕</button>
    `;

    // Add to container
    toastContainer.appendChild(toast);
    
    // Trigger animation
    requestAnimationFrame(() => {
      toast.classList.add('show');
    });

    // Auto remove
    if (!persistent && duration > 0) {
      setTimeout(() => remove(toast.dataset.id), duration);
    }

    // Limit max toasts
    limitToasts();

    return toast.dataset.id;
  }

  // ===== CONVENIENCE METHODS =====
  function success(message, options = {}) {
    return show(message, 'success', { title: 'Thành công', ...options });
  }

  function error(message, options = {}) {
    return show(message, 'error', { title: 'Lỗi', duration: 5000, ...options });
  }

  function warning(message, options = {}) {
    return show(message, 'warning', { title: 'Cảnh báo', duration: 4000, ...options });
  }

  function info(message, options = {}) {
    return show(message, 'info', { title: 'Thông báo', ...options });
  }

  function loading(message, options = {}) {
    return show(message, 'info', { title: 'Đang xử lý', duration: 0, persistent: true, ...options });
  }

  // ===== REMOVE TOAST =====
  function remove(id) {
    const toast = toastContainer.querySelector(`[data-id="${id}"]`);
    if (!toast) return;
    
    toast.classList.add('exit');
    toast.addEventListener('animationend', () => {
      toast.remove();
    }, { once: true });
  }

  function clear() {
    toastContainer.querySelectorAll('.toast').forEach(toast => {
      toast.classList.add('exit');
      toast.addEventListener('animationend', () => toast.remove(), { once: true });
    });
  }

  // ===== LIMIT TOASTS =====
  function limitToasts() {
    const maxToasts = 5;
    const toasts = toastContainer.querySelectorAll('.toast:not(.exit)');
    if (toasts.length > maxToasts) {
      // Remove oldest
      for (let i = 0; i < toasts.length - maxToasts; i++) {
        remove(toasts[i].dataset.id);
      }
    }
  }

  // ===== ACTION HANDLER =====
  function handleAction(label, callbackName) {
    const callback = window[callbackName];
    if (typeof callback === 'function') {
      callback();
    }
  }

  // ===== ESCAPE HTML =====
  function escapeHtml(str) {
    if (!str) return '';
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  // ===== PUBLIC API =====
  return {
    initialize,
    show,
    success,
    error,
    warning,
    info,
    loading,
    remove,
    clear,
    handleAction
  };
})();

// Global access
window.TOAST = TOAST;

// Integration with STATE.showToast
if (typeof window !== 'undefined') {
  // Override STATE.showToast to use TOAST component
  const originalShowToast = STATE.showToast;
  STATE.showToast = function(message, type, duration) {
    return TOAST.show(message, type, { duration });
  };
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = TOAST;
}