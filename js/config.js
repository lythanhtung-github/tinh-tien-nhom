/**
 * ============================================
   EXPENSE SPLITTER - APP CONFIGURATION
   ============================================
 */

const CONFIG = {
  // ===== APP INFO =====
  app: {
    name: 'Expense Splitter',
    shortName: 'Chia Tiền',
    version: '1.0.0',
    description: 'Web app chia tiền ăn uống, đi chơi, sinh hoạt nhóm - Gen Z Pop Style'
  },

  // ===== GOOGLE SHEETS CONFIG =====
  sheets: {
    // Sheet ID từ URL: https://docs.google.com/spreadsheets/d/{ID}/edit
    sheetId: '1UHklK3mX1MoygDbSa2J6jftrVxD7qATIa90gEXh82u4',
    
    // GID của tab MEMBER (mặc định tab đầu = 0)
    memberGid: '0',
    
    // GID của tab DATA (lấy từ URL khi click tab DATA: .../edit#gid=123456789)
    dataGid: 'YOUR_DATA_GID_HERE',
    
    // Apps Script Web App URL (sau khi deploy)
    // Format: https://script.google.com/macros/s/{DEPLOYMENT_ID}/exec
    appsScriptUrl: 'https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec',
    
    // CSV Export URLs (Read-only, public access)
    csvUrls: {
      members: `https://docs.google.com/spreadsheets/d/1UHklK3mX1MoygDbSa2J6jftrVxD7qATIa90gEXh82u4/export?format=csv&gid=0`,
      expenses: `https://docs.google.com/spreadsheets/d/1UHklK3mX1MoygDbSa2J6jftrVxD7qATIa90gEXh82u4/export?format=csv&gid=YOUR_DATA_GID_HERE`
    }
  },

  // ===== SYNC SETTINGS =====
  sync: {
    // Tự động sync khi mở app
    autoSyncOnLoad: true,
    
    // Sync định kỳ (phút), 0 = tắt
    syncIntervalMinutes: 5,
    
    // Thời gian timeout cho fetch (ms)
    fetchTimeout: 15000,
    
    // Retry attempts khi sync thất bại
    maxRetries: 3,
    
    // Retry delay base (ms)
    retryDelayBase: 1000
  },

  // ===== STORAGE =====
  storage: {
    // LocalStorage key
    key: 'expense_splitter_data',
    
    // Schema version
    version: '1.0.0',
    
    // Auto-save debounce (ms)
    autoSaveDebounce: 300,
    
    // Max expenses before warning
    maxExpensesWarning: 500
  },

  // ===== CURRENCY & FORMATTING =====
  currency: {
    code: 'VND',
    symbol: 'đ',
    locale: 'vi-VN',
    // Sử dụng số nguyên (cents) để tránh lỗi float
    // 1000 = 1.000đ, 100000 = 100.000đ
    useInteger: true
  },

  date: {
    format: 'DD/MM/YYYY',
    inputFormat: 'YYYY-MM-DD', // HTML date input
    locale: 'vi-VN'
  },

  // ===== APP SETTINGS =====
  app: {
    language: 'vi',
    theme: 'dark', // 'dark' | 'light' | 'system'
    
    // Group defaults
    defaultGroupName: 'Nhóm mới',
    defaultGroupId: 'group_001',
    
    // Member defaults
    maxMemberNameLength: 50,
    maxMembers: 20,
    
    // Expense defaults
    maxExpenseNameLength: 100,
    maxExpenseAmount: 999999999,
    maxNoteLength: 500,
    maxExpenses: 1000,
    
    // Categories
    categories: {
      food: { label: '🍔 Ăn uống', color: '#EF4444', icon: '🍔', gradient: 'linear-gradient(135deg, #EF4444 0%, #F87171 100%)' },
      transport: { label: '🚌 Di chuyển', color: '#06B6D4', icon: '🚌', gradient: 'linear-gradient(135deg, #06B6D4 0%, #22D3EE 100%)' },
      entertainment: { label: '🎮 Giải trí', color: '#7C3AED', icon: '🎮', gradient: 'linear-gradient(135deg, #7C3AED 0%, #A855F7 100%)' },
      shopping: { label: '🛍️ Mua sắm', color: '#EC4899', icon: '🛍️', gradient: 'linear-gradient(135deg, #EC4899 0%, #F472B6 100%)' },
      bills: { label: '📄 Hóa đơn', color: '#F59E0B', icon: '📄', gradient: 'linear-gradient(135deg, #F59E0B 0%, #FBBF24 100%)' },
      other: { label: '📦 Khác', color: '#64748B', icon: '📦', gradient: 'linear-gradient(135deg, #64748B 0%, #94A3B8 100%)' }
    },
    
    // Default category
    defaultCategory: 'other'
  },

  // ===== MEMBER COLOR PALETTE (10 distinct) =====
  memberColors: [
    { id: 1, hex: '#7C3AED', name: 'Violet', gradient: 'linear-gradient(135deg, #7C3AED 0%, #A855F7 100%)' },
    { id: 2, hex: '#EC4899', name: 'Pink', gradient: 'linear-gradient(135deg, #EC4899 0%, #F472B6 100%)' },
    { id: 3, hex: '#06B6D4', name: 'Cyan', gradient: 'linear-gradient(135deg, #06B6D4 0%, #22D3EE 100%)' },
    { id: 4, hex: '#F59E0B', name: 'Amber', gradient: 'linear-gradient(135deg, #F59E0B 0%, #FBBF24 100%)' },
    { id: 5, hex: '#10B981', name: 'Emerald', gradient: 'linear-gradient(135deg, #10B981 0%, #34D399 100%)' },
    { id: 6, hex: '#EF4444', name: 'Red', gradient: 'linear-gradient(135deg, #EF4444 0%, #F87171 100%)' },
    { id: 7, hex: '#8B5CF6', name: 'Purple', gradient: 'linear-gradient(135deg, #8B5CF6 0%, #A78BFA 100%)' },
    { id: 8, hex: '#F97316', name: 'Orange', gradient: 'linear-gradient(135deg, #F97316 0%, #FB923C 100%)' },
    { id: 9, hex: '#EAB308', name: 'Yellow', gradient: 'linear-gradient(135deg, #EAB308 0%, #FACC15 100%)' },
    { id: 10, hex: '#14B8A6', name: 'Teal', gradient: 'linear-gradient(135deg, #14B8A6 0%, #2DD4BF 100%)' }
  ],

  // ===== UI SETTINGS =====
  ui: {
    // Animation durations
    animation: {
      fast: 150,
      base: 250,
      slow: 350,
      stagger: 50
    },
    
    // Toast
    toast: {
      duration: 3000,
      maxVisible: 5,
      position: 'bottom-center' // 'top-right' | 'bottom-center'
    },
    
    // Modal
    modal: {
      closeOnBackdrop: true,
      closeOnEscape: true,
      trapFocus: true
    },
    
    // Breakpoints (match CSS)
    breakpoints: {
      sm: 320,
      md: 480,
      lg: 640,
      xl: 768,
      '2xl': 1024,
      '3xl': 1440
    }
  },

  // ===== PWA =====
  pwa: {
    name: 'Expense Splitter',
    shortName: 'Chia Tiền',
    description: 'Chia tiền ăn uống, đi chơi, sinh hoạt nhóm',
    themeColor: '#7C3AED',
    backgroundColor: '#0A0A0F',
    display: 'standalone',
    orientation: 'portrait-primary',
    scope: '/',
    startUrl: './index.html'
  },

  // ===== DEVELOPMENT =====
  dev: {
    debug: true,
    logLevel: 'info', // 'debug' | 'info' | 'warn' | 'error'
    mockSheets: false, // Set true to use mock data instead of real sheets
    skipServiceWorker: false
  }
};

// ===== HELPER FUNCTIONS =====

// Get category config
CONFIG.getCategory = function(categoryKey) {
  return this.app.categories[categoryKey] || this.app.categories.other;
};

// Get all categories as array
CONFIG.getCategoriesArray = function() {
  return Object.entries(this.app.categories).map(([key, value]) => ({
    key,
    ...value
  }));
};

// Get member color by index (cycles through palette)
CONFIG.getMemberColor = function(index) {
  const colors = this.memberColors;
  return colors[index % colors.length];
};

// Get member color by hex
CONFIG.getMemberColorByHex = function(hex) {
  return this.memberColors.find(c => c.hex === hex) || this.memberColors[0];
};

// Get sheet CSV URL
CONFIG.getCsvUrl = function(type) {
  return this.sheets.csvUrls[type];
};

// Get apps script URL
CONFIG.getAppsScriptUrl = function() {
  return this.sheets.appsScriptUrl;
};

// Format currency (integer VND → formatted string)
CONFIG.formatCurrency = function(amount) {
  if (typeof amount !== 'number') amount = parseInt(amount) || 0;
  return new Intl.NumberFormat(this.currency.locale, {
    style: 'currency',
    currency: this.currency.code,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount).replace('₫', this.currency.symbol);
};

// Parse currency string → integer
CONFIG.parseCurrency = function(str) {
  if (typeof str === 'number') return str;
  return parseInt(str.replace(/[^\d]/g, '')) || 0;
};

// Format date
CONFIG.formatDate = function(dateStr) {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return dateStr;
  return date.toLocaleDateString(this.date.locale, {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });
};

// Validate config
CONFIG.validate = function() {
  const errors = [];
  
  if (!this.sheets.sheetId) errors.push('Missing sheetId');
  if (!this.sheets.memberGid) errors.push('Missing memberGid');
  if (this.sheets.dataGid === 'YOUR_DATA_GID_HERE') errors.push('dataGid not configured');
  if (this.sheets.appsScriptUrl === 'https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec') errors.push('appsScriptUrl not configured');
  
  return {
    valid: errors.length === 0,
    errors
  };
};

// Export for modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = CONFIG;
}

// Global access
window.CONFIG = CONFIG;