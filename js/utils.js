/**
 * ============================================
   EXPENSE SPLITTER - UTILITY FUNCTIONS
   ============================================
 */

const UTILS = (function() {
  'use strict';

  // ===== ID GENERATION =====
  let idCounter = 0;

  function generateId(prefix = 'id') {
    const timestamp = Date.now().toString(36);
    const random = Math.random().toString(36).substring(2, 8);
    idCounter = (idCounter + 1) % 1000;
    return `${prefix}_${timestamp}_${random}_${idCounter.toString(36).padStart(3, '0')}`;
  }

  function generateMemberId() {
    return generateId('member');
  }

  function generateExpenseId() {
    return generateId('expense');
  }

  function generateGroupId() {
    return generateId('group');
  }

  // ===== CURRENCY FORMATTING (Integer VND) =====
  function formatVND(amount) {
    if (typeof amount !== 'number') amount = parseInt(amount) || 0;
    if (amount === 0) return '0đ';
    
    const formatted = new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
    
    return formatted.replace('₫', 'đ');
  }

  function formatVNDCompact(amount) {
    if (typeof amount !== 'number') amount = parseInt(amount) || 0;
    
    if (amount >= 1000000000) {
      return (amount / 1000000000).toFixed(1).replace('.0', '') + ' tỷ';
    }
    if (amount >= 1000000) {
      return (amount / 1000000).toFixed(1).replace('.0', '') + ' triệu';
    }
    if (amount >= 1000) {
      return (amount / 1000).toFixed(1).replace('.0', '') + 'k';
    }
    return formatVND(amount);
  }

  function formatVNDWithSign(amount) {
    const sign = amount > 0 ? '+' : '';
    return sign + formatVND(amount);
  }

  function parseVND(str) {
    if (typeof str === 'number') return str;
    if (!str) return 0;
    return parseInt(String(str).replace(/[^\d-]/g, '')) || 0;
  }

  function parseVNDInput(str) {
    // For input fields: "100.000" -> 100000
    if (typeof str === 'number') return str;
    if (!str) return 0;
    return parseInt(str.replace(/[^\d]/g, '')) || 0;
  }

  // ===== DATE FORMATTING =====
  function formatDate(dateStr, options = {}) {
    if (!dateStr) return '';
    
    const date = typeof dateStr === 'string' ? new Date(dateStr) : dateStr;
    if (isNaN(date.getTime())) return dateStr;
    
    const defaultOptions = {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    };
    
    return date.toLocaleDateString('vi-VN', { ...defaultOptions, ...options });
  }

  function formatDateTime(dateStr) {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return dateStr;
    return date.toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  function formatRelativeTime(dateStr) {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return dateStr;
    
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);
    
    if (diffMins < 1) return 'Vừa xong';
    if (diffMins < 60) return `${diffMins} phút trước`;
    if (diffHours < 24) return `${diffHours} giờ trước`;
    if (diffDays < 7) return `${diffDays} ngày trước`;
    return formatDate(dateStr);
  }

  function getTodayISO() {
    const now = new Date();
    return now.toISOString().split('T')[0];
  }

  function getNowISO() {
    return new Date().toISOString();
  }

  function isToday(dateStr) {
    return dateStr === getTodayISO();
  }

  function isPastDate(dateStr) {
    return dateStr < getTodayISO();
  }

  function addDays(dateStr, days) {
    const date = new Date(dateStr);
    date.setDate(date.getDate() + days);
    return date.toISOString().split('T')[0];
  }

  // ===== STRING UTILITIES =====
  function capitalize(str) {
    if (!str) return '';
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
  }

  function capitalizeWords(str) {
    if (!str) return '';
    return str.split(' ').map(capitalize).join(' ');
  }

  function truncate(str, maxLength = 50, suffix = '...') {
    if (!str) return '';
    if (str.length <= maxLength) return str;
    return str.slice(0, maxLength - suffix.length) + suffix;
  }

  function slugify(str) {
    if (!str) return '';
    return str
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '')
      .replace(/[\s_-]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }

  function escapeHtml(str) {
    if (!str) return '';
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  function unescapeHtml(str) {
    if (!str) return '';
    const div = document.createElement('div');
    div.innerHTML = str;
    return div.textContent || div.innerText || '';
  }

  // ===== ARRAY UTILITIES =====
  function uniqueBy(arr, keyFn) {
    const seen = new Set();
    return arr.filter(item => {
      const key = keyFn(item);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }

  function groupBy(arr, keyFn) {
    return arr.reduce((groups, item) => {
      const key = keyFn(item);
      if (!groups[key]) groups[key] = [];
      groups[key].push(item);
      return groups;
    }, {});
  }

  function sortBy(arr, keyFn, order = 'asc') {
    const sorted = [...arr].sort((a, b) => {
      const aVal = keyFn(a);
      const bVal = keyFn(b);
      if (aVal < bVal) return order === 'asc' ? -1 : 1;
      if (aVal > bVal) return order === 'asc' ? 1 : -1;
      return 0;
    });
    return sorted;
  }

  function shuffle(arr) {
    const shuffled = [...arr];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }

  function chunk(arr, size) {
    const chunks = [];
    for (let i = 0; i < arr.length; i += size) {
      chunks.push(arr.slice(i, i + size));
    }
    return chunks;
  }

  function flatten(arr) {
    return arr.reduce((flat, item) => flat.concat(Array.isArray(item) ? flatten(item) : item), []);
  }

  // ===== OBJECT UTILITIES =====
  function deepClone(obj) {
    if (obj === null || typeof obj !== 'object') return obj;
    if (obj instanceof Date) return new Date(obj);
    if (obj instanceof Array) return obj.map(deepClone);
    if (obj instanceof Object) {
      const cloned = {};
      for (const key in obj) {
        if (obj.hasOwnProperty(key)) {
          cloned[key] = deepClone(obj[key]);
        }
      }
      return cloned;
    }
    return obj;
  }

  function omit(obj, keys) {
    const result = { ...obj };
    keys.forEach(key => delete result[key]);
    return result;
  }

  function pick(obj, keys) {
    const result = {};
    keys.forEach(key => {
      if (key in obj) result[key] = obj[key];
    });
    return result;
  }

  function isEmpty(obj) {
    if (obj === null || obj === undefined) return true;
    if (Array.isArray(obj)) return obj.length === 0;
    if (typeof obj === 'object') return Object.keys(obj).length === 0;
    return false;
  }

  // ===== NUMBER UTILITIES =====
  function clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
  }

  function round(value, decimals = 0) {
    const factor = Math.pow(10, decimals);
    return Math.round(value * factor) / factor;
  }

  function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function randomFloat(min, max) {
    return Math.random() * (max - min) + min;
  }

  // ===== COLOR UTILITIES =====
  function hexToRgb(hex) {
    const cleanHex = hex.replace('#', '');
    const bigint = parseInt(cleanHex, 16);
    return {
      r: (bigint >> 16) & 255,
      g: (bigint >> 8) & 255,
      b: bigint & 255
    };
  }

  function rgbToHex(r, g, b) {
    return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1).toUpperCase();
  }

  function lightenHex(hex, amount = 0.2) {
    const { r, g, b } = hexToRgb(hex);
    return rgbToHex(
      Math.round(r + (255 - r) * amount),
      Math.round(g + (255 - g) * amount),
      Math.round(b + (255 - b) * amount)
    );
  }

  function darkenHex(hex, amount = 0.2) {
    const { r, g, b } = hexToRgb(hex);
    return rgbToHex(
      Math.round(r * (1 - amount)),
      Math.round(g * (1 - amount)),
      Math.round(b * (1 - amount))
    );
  }

  function getContrastColor(hex) {
    const { r, g, b } = hexToRgb(hex);
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return luminance > 0.5 ? '#000000' : '#FFFFFF';
  }

  // ===== DOM UTILITIES =====
  function createElement(html) {
    const template = document.createElement('template');
    template.innerHTML = html.trim();
    return template.content.firstChild;
  }

  function createElementFromString(str) {
    const div = document.createElement('div');
    div.innerHTML = str.trim();
    return div.firstElementChild;
  }

  function removeElement(element) {
    if (element && element.parentNode) {
      element.parentNode.removeChild(element);
    }
  }

  function insertAfter(newNode, referenceNode) {
    referenceNode.parentNode.insertBefore(newNode, referenceNode.nextSibling);
  }

  function getElementOffset(element) {
    const rect = element.getBoundingClientRect();
    return {
      top: rect.top + window.scrollY,
      left: rect.left + window.scrollX,
      width: rect.width,
      height: rect.height
    };
  }

  function isInViewport(element) {
    const rect = element.getBoundingClientRect();
    return (
      rect.top >= 0 &&
      rect.left >= 0 &&
      rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) &&
      rect.right <= (window.innerWidth || document.documentElement.clientWidth)
    );
  }

  function scrollToElement(element, options = {}) {
    element.scrollIntoView({
      behavior: 'smooth',
      block: 'nearest',
      inline: 'nearest',
      ...options
    });
  }

  // ===== EVENT UTILITIES =====
  function debounce(fn, delay) {
    let timeoutId;
    return function(...args) {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => fn.apply(this, args), delay);
    };
  }

  function throttle(fn, limit) {
    let inThrottle;
    return function(...args) {
      if (!inThrottle) {
        fn.apply(this, args);
        inThrottle = true;
        setTimeout(() => inThrottle = false, limit);
      }
    };
  }

  function rafThrottle(fn) {
    let rafId;
    return function(...args) {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        fn.apply(this, args);
        rafId = null;
      });
    };
  }

  function onReady(fn) {
    if (document.readyState !== 'loading') {
      fn();
    } else {
      document.addEventListener('DOMContentLoaded', fn);
    }
  }

  // ===== STORAGE UTILITIES =====
  function setStorage(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (e) {
      console.error('Storage set error:', e);
      return false;
    }
  }

  function getStorage(key, defaultValue = null) {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : defaultValue;
    } catch (e) {
      console.error('Storage get error:', e);
      return defaultValue;
    }
  }

  function removeStorage(key) {
    try {
      localStorage.removeItem(key);
      return true;
    } catch (e) {
      console.error('Storage remove error:', e);
      return false;
    }
  }

  function clearStorage() {
    try {
      localStorage.clear();
      return true;
    } catch (e) {
      console.error('Storage clear error:', e);
      return false;
    }
  }

  // ===== VALIDATION HELPERS =====
  function isValidEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  }

  function isValidPhone(phone) {
    const re = /^[+]?[(]?[0-9]{1,3}[)]?[-\s.]?[(]?[0-9]{1,3}[)]?[-\s.]?[0-9]{4,6}$/;
    return re.test(phone);
  }

  function isValidUrl(url) {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  }

  function isValidHexColor(color) {
    const re = /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/;
    return re.test(color);
  }

  function isPositiveInteger(value) {
    const num = parseInt(value);
    return !isNaN(num) && num > 0 && Number.isInteger(num);
  }

  // ===== EXPORT =====
  return {
    // ID
    generateId,
    generateMemberId,
    generateExpenseId,
    generateGroupId,
    
    // Currency
    formatVND,
    formatVNDCompact,
    formatVNDWithSign,
    parseVND,
    parseVNDInput,
    
    // Date
    formatDate,
    formatDateTime,
    formatRelativeTime,
    getTodayISO,
    getNowISO,
    isToday,
    isPastDate,
    addDays,
    
    // String
    capitalize,
    capitalizeWords,
    truncate,
    slugify,
    escapeHtml,
    unescapeHtml,
    
    // Array
    uniqueBy,
    groupBy,
    sortBy,
    shuffle,
    chunk,
    flatten,
    
    // Object
    deepClone,
    omit,
    pick,
    isEmpty,
    
    // Number
    clamp,
    round,
    randomInt,
    randomFloat,
    
    // Color
    hexToRgb,
    rgbToHex,
    lightenHex,
    darkenHex,
    getContrastColor,
    
    // DOM
    createElement,
    createElementFromString,
    removeElement,
    insertAfter,
    getElementOffset,
    isInViewport,
    scrollToElement,
    
    // Event
    debounce,
    throttle,
    rafThrottle,
    onReady,
    
    // Storage
    setStorage,
    getStorage,
    removeStorage,
    clearStorage,
    
    // Validation
    isValidEmail,
    isValidPhone,
    isValidUrl,
    isValidHexColor,
    isPositiveInteger
  };
})();

// Global access
window.UTILS = UTILS;

// Export for modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = UTILS;
}