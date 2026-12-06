/**
 * ============================================
   EXPENSE SPLITTER - STORAGE LAYER
   LocalStorage wrapper with schema validation, migration, and auto-save
   ============================================
 */

const STORAGE = (function() {
  'use strict';

  // ===== CONSTANTS =====
  const STORAGE_KEY = CONFIG.storage.key;
  const CURRENT_VERSION = CONFIG.storage.version;
  const AUTO_SAVE_DEBOUNCE = CONFIG.storage.autoSaveDebounce;

  // ===== DEFAULT DATA STRUCTURE =====
  function getDefaultData() {
    return {
      version: CURRENT_VERSION,
      group: {
        id: CONFIG.app.defaultGroupId,
        name: CONFIG.app.defaultGroupName,
        createdAt: UTILS.getNowISO(),
        updatedAt: UTILS.getNowISO()
      },
      members: [],
      expenses: [],
      settings: {
        currency: CONFIG.currency.code,
        dateFormat: CONFIG.date.format,
        language: CONFIG.app.language,
        autoSyncOnLoad: CONFIG.sync.autoSyncOnLoad,
        syncIntervalMinutes: CONFIG.sync.syncIntervalMinutes,
        theme: CONFIG.app.theme,
        lastSyncAt: null
      }
    };
  }

  // ===== SCHEMA VALIDATION =====
  function validateSchema(data) {
    const errors = [];
    const warnings = [];

    if (!data) {
      errors.push('Data is null or undefined');
      return { valid: false, errors, warnings };
    }

    // Check version
    if (!data.version) {
      warnings.push('Missing version, assuming legacy');
      data.version = '0.9.0';
    }

    // Check group
    if (!data.group || !data.group.id || !data.group.name) {
      errors.push('Invalid group structure');
    }

    // Check members array
    if (!Array.isArray(data.members)) {
      errors.push('Members must be an array');
    } else {
      const memberIds = new Set();
      data.members.forEach((member, index) => {
        if (!member.id) errors.push(`Member ${index}: missing id`);
        if (!member.name) errors.push(`Member ${index}: missing name`);
        if (!member.joinedDate) errors.push(`Member ${index}: missing joinedDate`);
        if (!member.status) errors.push(`Member ${index}: missing status`);
        if (memberIds.has(member.id)) errors.push(`Member ${index}: duplicate id ${member.id}`);
        memberIds.add(member.id);
      });
    }

    // Check expenses array
    if (!Array.isArray(data.expenses)) {
      errors.push('Expenses must be an array');
    } else {
      const expenseIds = new Set();
      data.expenses.forEach((expense, index) => {
        if (!expense.id) errors.push(`Expense ${index}: missing id`);
        if (!expense.name) errors.push(`Expense ${index}: missing name`);
        if (typeof expense.amount !== 'number' || expense.amount <= 0) {
          errors.push(`Expense ${index}: invalid amount`);
        }
        if (!expense.payerId) errors.push(`Expense ${index}: missing payerId`);
        if (!Array.isArray(expense.participantIds) || expense.participantIds.length === 0) {
          errors.push(`Expense ${index}: missing or empty participantIds`);
        }
        if (!expense.date) errors.push(`Expense ${index}: missing date`);
        if (expenseIds.has(expense.id)) errors.push(`Expense ${index}: duplicate id ${expense.id}`);
        expenseIds.add(expense.id);
      });
    }

    // Check settings
    if (!data.settings) {
      warnings.push('Missing settings, using defaults');
      data.settings = getDefaultData().settings;
    }

    return { valid: errors.length === 0, errors, warnings };
  }

  // ===== MIGRATION =====
  function migrate(data) {
    const fromVersion = data.version || '0.9.0';
    
    if (fromVersion === CURRENT_VERSION) {
      return data; // Already current
    }

    console.log(`[Storage] Migrating from ${fromVersion} to ${CURRENT_VERSION}`);

    let migrated = deepClone(data);

    // Migration from 0.9.0 or earlier
    if (compareVersions(fromVersion, '1.0.0') < 0) {
      migrated = migrateTo100(migrated);
    }

    // Future migrations would go here
    // if (compareVersions(fromVersion, '1.1.0') < 0) { migrated = migrateTo110(migrated); }

    migrated.version = CURRENT_VERSION;
    return migrated;
  }

  function migrateTo100(data) {
    const migrated = deepClone(data);
    const now = UTILS.getNowISO();

    // Ensure group has timestamps
    if (migrated.group) {
      migrated.group.createdAt = migrated.group.createdAt || now;
      migrated.group.updatedAt = migrated.group.updatedAt || now;
    }

    // Ensure members have all required fields
    if (Array.isArray(migrated.members)) {
      migrated.members = migrated.members.map(member => ({
        ...member,
        status: member.status || 'active',
        avatarUrl: member.avatarUrl || null,
        color: member.color || CONFIG.getMemberColor(Math.floor(Math.random() * 10)).hex,
        createdAt: member.createdAt || now,
        updatedAt: member.updatedAt || now,
        syncedAt: member.syncedAt || null
      }));
    }

    // Ensure expenses have all required fields
    if (Array.isArray(migrated.expenses)) {
      migrated.expenses = migrated.expenses.map(expense => ({
        ...expense,
        category: expense.category || 'other',
        note: expense.note || '',
        participantIds: Array.isArray(expense.participantIds) 
          ? expense.participantIds 
          : (expense.participantIds ? String(expense.participantIds).split(';') : []),
        createdAt: expense.createdAt || now,
        updatedAt: expense.updatedAt || now,
        syncedAt: expense.syncedAt || null
      }));
    }

    // Ensure settings
    if (!migrated.settings) {
      migrated.settings = getDefaultData().settings;
    } else {
      migrated.settings = {
        ...getDefaultData().settings,
        ...migrated.settings
      };
    }

    return migrated;
  }

  function compareVersions(v1, v2) {
    const parts1 = v1.split('.').map(Number);
    const parts2 = v2.split('.').map(Number);
    for (let i = 0; i < Math.max(parts1.length, parts2.length); i++) {
      const p1 = parts1[i] || 0;
      const p2 = parts2[i] || 0;
      if (p1 < p2) return -1;
      if (p1 > p2) return 1;
    }
    return 0;
  }

  // ===== DEEP CLONE =====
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

  // ===== LOAD DATA =====
  function loadData() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      
      if (!raw) {
        console.log('[Storage] No data found, returning default');
        return getDefaultData();
      }

      const parsed = JSON.parse(raw);
      
      // Validate
      const validation = validateSchema(parsed);
      if (!validation.valid) {
        console.error('[Storage] Validation failed:', validation.errors);
        console.log('[Storage] Returning default data');
        return getDefaultData();
      }

      if (validation.warnings.length > 0) {
        validation.warnings.forEach(w => console.warn('[Storage] Warning:', w));
      }

      // Migrate if needed
      if (parsed.version !== CURRENT_VERSION) {
        console.log('[Storage] Migrating data...');
        return migrate(parsed);
      }

      console.log('[Storage] Data loaded successfully');
      return parsed;

    } catch (error) {
      console.error('[Storage] Load error:', error);
      console.log('[Storage] Returning default data');
      return getDefaultData();
    }
  }

  // ===== SAVE DATA =====
  let saveTimeout = null;
  let pendingData = null;

  function saveData(data, immediate = false) {
    pendingData = deepClone(data);
    pendingData.group.updatedAt = UTILS.getNowISO();
    pendingData.settings.lastSyncAt = pendingData.settings.lastSyncAt || null;

    if (immediate) {
      return flushSave();
    }

    // Debounced save
    clearTimeout(saveTimeout);
    saveTimeout = setTimeout(() => {
      flushSave();
    }, AUTO_SAVE_DEBOUNCE);

    return Promise.resolve();
  }

  function flushSave() {
    if (!pendingData) return Promise.resolve();

    try {
      const dataToSave = deepClone(pendingData);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(dataToSave));
      console.log('[Storage] Data saved');
      pendingData = null;
      return Promise.resolve();
    } catch (error) {
      console.error('[Storage] Save error:', error);
      
      // Handle quota exceeded
      if (error.name === 'QuotaExceededError' || error.code === 22) {
        console.warn('[Storage] Quota exceeded, attempting to free space...');
        // Could implement cleanup here
      }
      
      return Promise.reject(error);
    }
  }

  // Force immediate save (for critical operations)
  function forceSave(data) {
    return saveData(data, true);
  }

  // ===== CLEAR / RESET =====
  function clearData() {
    try {
      localStorage.removeItem(STORAGE_KEY);
      clearTimeout(saveTimeout);
      pendingData = null;
      console.log('[Storage] Data cleared');
      return Promise.resolve();
    } catch (error) {
      console.error('[Storage] Clear error:', error);
      return Promise.reject(error);
    }
  }

  function resetToDefault() {
    const defaultData = getDefaultData();
    return forceSave(defaultData);
  }

  // ===== EXPORT / IMPORT =====
  function exportData() {
    const data = loadData();
    const exportData = {
      exportVersion: '1.0.0',
      exportedAt: UTILS.getNowISO(),
      appVersion: CONFIG.app.version,
      data: deepClone(data)
    };
    return exportData;
  }

  function importData(jsonData) {
    try {
      let data;
      
      if (typeof jsonData === 'string') {
        data = JSON.parse(jsonData);
      } else {
        data = jsonData;
      }

      // Handle export format
      if (data.data) {
        data = data.data;
      }

      // Validate
      const validation = validateSchema(data);
      if (!validation.valid) {
        throw new Error('Invalid import data: ' + validation.errors.join(', '));
      }

      // Migrate if needed
      if (data.version !== CURRENT_VERSION) {
        data = migrate(data);
      }

      // Save
      return forceSave(data);
    } catch (error) {
      console.error('[Storage] Import error:', error);
      return Promise.reject(error);
    }
  }

  // ===== BACKUP =====
  function createBackup() {
    const data = exportData();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const filename = `expense-splitter-backup-${UTILS.getTodayISO()}.json`;
    
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    
    URL.revokeObjectURL(url);
    console.log('[Storage] Backup created:', filename);
  }

  // ===== STORAGE EVENT LISTENER =====
  function onStorageChange(callback) {
    window.addEventListener('storage', (event) => {
      if (event.key === STORAGE_KEY && event.newValue !== event.oldValue) {
        callback(event.newValue ? JSON.parse(event.newValue) : null);
      }
    });
  }

  // ===== DEBUG / INFO =====
  function getStorageInfo() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const size = raw ? new Blob([raw]).size : 0;
      const data = raw ? JSON.parse(raw) : null;
      
      return {
        exists: !!raw,
        sizeBytes: size,
        sizeKB: (size / 1024).toFixed(2),
        version: data?.version || 'unknown',
        memberCount: data?.members?.length || 0,
        expenseCount: data?.expenses?.length || 0,
        lastSyncAt: data?.settings?.lastSyncAt || null,
        groupName: data?.group?.name || 'unknown'
      };
    } catch (error) {
      return { error: error.message };
    }
  }

  // ===== AUTO-SAVE SETUP =====
  function setupAutoSave(getCurrentState) {
    // Save on page unload
    window.addEventListener('beforeunload', () => {
      if (pendingData) {
        flushSave();
      }
    });

    // Save on visibility change (tab switch)
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && pendingData) {
        flushSave();
      }
    });

    // Periodic save
    setInterval(() => {
      if (pendingData) {
        flushSave();
      }
    }, 30000); // Every 30 seconds
  }

  // ===== EXPORT =====
  return {
    // Core
    loadData,
    saveData,
    forceSave,
    clearData,
    resetToDefault,
    
    // Import/Export
    exportData,
    importData,
    createBackup,
    
    // Events
    onStorageChange,
    setupAutoSave,
    
    // Info
    getStorageInfo,
    
    // Constants
    STORAGE_KEY,
    CURRENT_VERSION
  };
})();

// Global access
window.STORAGE = STORAGE;

// Export for modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = STORAGE;
}