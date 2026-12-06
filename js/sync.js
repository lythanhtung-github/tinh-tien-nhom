/**
 * ============================================
   EXPENSE SPLITTER - GOOGLE SHEETS SYNC
   Bidirectional sync: CSV pull + Apps Script push
   ============================================
 */

const SYNC = (function() {
  'use strict';

  // ===== PRIVATE STATE =====
  let abortController = null;
  let syncInProgress = false;

  // ===== HELPERS =====
  function getConfig() {
    return {
      sheetId: CONFIG.sheets.sheetId,
      memberGid: CONFIG.sheets.memberGid,
      dataGid: CONFIG.sheets.dataGid,
      appsScriptUrl: CONFIG.sheets.appsScriptUrl,
      csvUrls: CONFIG.sheets.csvUrls,
      fetchTimeout: CONFIG.sync.fetchTimeout,
      maxRetries: CONFIG.sync.maxRetries,
      retryDelayBase: CONFIG.sync.retryDelayBase
    };
  }

  // ===== FETCH WITH TIMEOUT =====
  async function fetchWithTimeout(url, options = {}, timeout = 15000) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);
    
    try {
      const response = await fetch(url, {
        ...options,
        signal: controller.signal
      });
      clearTimeout(timeoutId);
      return response;
    } catch (error) {
      clearTimeout(timeoutId);
      if (error.name === 'AbortError') {
        throw new Error('Request timeout');
      }
      throw error;
    }
  }

  // ===== CSV PARSING (RFC 4180) =====
  function parseCSV(csvText) {
    if (!csvText || !csvText.trim()) return [];
    
    const lines = csvText.trim().split('\n');
    if (lines.length < 2) return [];
    
    const headers = parseCSVLine(lines[0]).map(h => h.trim().replace(/^"|"$/g, ''));
    
    return lines.slice(1).map(line => {
      const values = parseCSVLine(line);
      const obj = {};
      headers.forEach((h, i) => {
        obj[h] = (values[i] || '').trim().replace(/^"|"$/g, '');
      });
      return obj;
    });
  }

  function parseCSVLine(line) {
    const result = [];
    let current = '';
    let inQuotes = false;
    
    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      if (char === '"') {
        if (inQuotes && line[i + 1] === '"') {
          current += '"';
          i++; // Skip escaped quote
        } else {
          inQuotes = !inQuotes;
        }
      } else if (char === ',' && !inQuotes) {
        result.push(current);
        current = '';
      } else {
        current += char;
      }
    }
    result.push(current);
    return result;
  }

  // ===== TRANSFORM SHEET DATA =====
  function transformSheetData(sheetMembers, sheetExpenses) {
    // Transform members
    const members = sheetMembers.map(m => ({
      id: m.id,
      name: m.name,
      joinedDate: m.joinedDate,
      status: m.status || 'active',
      avatarUrl: m.avatarUrl || null,
      color: m.color || null,
      createdAt: m.createdAt || UTILS.getNowISO(),
      updatedAt: m.updatedAt || UTILS.getNowISO(),
      syncedAt: UTILS.getNowISO()
    }));

    // Transform expenses
    const expenses = sheetExpenses.map(e => {
      let participantIds = [];
      if (e.participantIds) {
        if (Array.isArray(e.participantIds)) {
          participantIds = e.participantIds;
        } else if (typeof e.participantIds === 'string') {
          participantIds = e.participantIds.split(';').map(id => id.trim()).filter(Boolean);
        }
      }
      
      return {
        id: e.id,
        name: e.name,
        amount: parseInt(e.amount) || 0,
        payerId: e.payerId,
        participantIds,
        date: e.date,
        note: e.note || '',
        category: e.category || 'other',
        createdAt: e.createdAt || UTILS.getNowISO(),
        updatedAt: e.updatedAt || UTILS.getNowISO(),
        syncedAt: UTILS.getNowISO()
      };
    });

    return { members, expenses };
  }

  // ===== MERGE STRATEGY =====
  function mergeSheetData(localData, sheetMembers, sheetExpenses) {
    const sheetMemberMap = new Map(sheetMembers.map(m => [m.id, m]));
    const sheetExpenseMap = new Map(sheetExpenses.map(e => [e.id, e]));
    const localMemberMap = new Map(localData.members.map(m => [m.id, m]));
    const localExpenseMap = new Map(localData.expenses.map(e => [e.id, e]));

    // Merge Members: Sheet authority for existing, Local preserved for new
    const mergedMembers = [];

    // Sheet members (authoritative for existing IDs)
    sheetMembers.forEach(sm => {
      const local = localMemberMap.get(sm.id);
      mergedMembers.push({
        ...sm,
        // Preserve local-only fields
        avatarUrl: sm.avatarUrl || local?.avatarUrl,
        color: sm.color || local?.color || CONFIG.getMemberColor(mergedMembers.length),
        // Keep earliest createdAt
        createdAt: local?.createdAt || sm.createdAt,
        syncedAt: UTILS.getNowISO()
      });
    });

    // Local-only members (new, not in sheet yet)
    localData.members.forEach(lm => {
      if (!sheetMemberMap.has(lm.id) && lm.status !== 'deleted') {
        mergedMembers.push({
          ...lm,
          syncedAt: null // Pending sync
        });
      }
    });

    // Merge Expenses: Same strategy
    const mergedExpenses = [];

    sheetExpenses.forEach(se => {
      const local = localExpenseMap.get(se.id);
      mergedExpenses.push({
        ...se,
        createdAt: local?.createdAt || se.createdAt,
        syncedAt: UTILS.getNowISO()
      });
    });

    localData.expenses.forEach(le => {
      if (!sheetExpenseMap.has(le.id)) {
        mergedExpenses.push({
          ...le,
          syncedAt: null // Pending sync
        });
      }
    });

    // Sort expenses newest first
    mergedExpenses.sort((a, b) => new Date(b.date) - new Date(a.date));

    return {
      ...localData,
      members: mergedMembers,
      expenses: mergedExpenses,
      group: { ...localData.group, updatedAt: UTILS.getNowISO() },
      settings: { 
        ...localData.settings, 
        lastSyncAt: UTILS.getNowISO() 
      }
    };
  }

  // ===== PULL FROM SHEETS (GET CSV) =====
  async function pullFromSheets() {
    const config = getConfig();
    
    STATE.setSyncStatus('pending');
    STATE.setSyncProgress(10);
    
    try {
      // Fetch both sheets in parallel
      const [memberRes, expenseRes] = await Promise.all([
        fetchWithTimeout(config.csvUrls.members, {}, config.fetchTimeout),
        fetchWithTimeout(config.csvUrls.expenses, {}, config.fetchTimeout)
      ]);

      if (!memberRes.ok) throw new Error(`Members sheet: HTTP ${memberRes.status}`);
      if (!expenseRes.ok) throw new Error(`Expenses sheet: HTTP ${expenseRes.status}`);

      STATE.setSyncProgress(50);

      const [memberCsv, expenseCsv] = await Promise.all([
        memberRes.text(),
        expenseRes.text()
      ]);

      STATE.setSyncProgress(70);

      // Parse CSV
      const sheetMembers = parseCSV(memberCsv);
      const sheetExpenses = parseCSV(expenseCsv);

      // Transform
      const { members, expenses } = transformSheetData(sheetMembers, sheetExpenses);

      STATE.setSyncProgress(85);

      // Merge with local data
      const localData = STATE.getData();
      const merged = mergeSheetData(localData, members, expenses);

      // Save to LocalStorage
      await STATE.forceSave(merged);
      
      // Update state (will trigger recompute via setData)
      STATE.setData(merged);

      STATE.setSyncProgress(100);
      STATE.setSyncStatus('synced');
      
      STATE.showToast(`Đồng bộ thành công: ${members.length} thành viên, ${expenses.length} khoản chi`, 'success');
      
      return { success: true, members: members.length, expenses: expenses.length };

    } catch (error) {
      console.error('[Sync] Pull failed:', error);
      STATE.setSyncStatus('error');
      STATE.showToast('Lỗi tải dữ liệu: ' + error.message, 'error');
      return { success: false, error: error.message };
    }
  }

  // ===== PUSH TO SHEETS (POST TO APPS SCRIPT) =====
  async function pushToSheets() {
    const config = getConfig();
    const data = STATE.getData();
    
    if (!config.appsScriptUrl || config.appsScriptUrl.includes('YOUR_DEPLOYMENT_ID')) {
      throw new Error('Apps Script URL chưa được cấu hình');
    }

    // Collect pending items (syncedAt === null, not deleted)
    const pendingMembers = data.members.filter(m => 
      m.syncedAt === null && m.status !== 'deleted'
    );
    const pendingExpenses = data.expenses.filter(e => 
      e.syncedAt === null
    );

    if (pendingMembers.length === 0 && pendingExpenses.length === 0) {
      STATE.showToast('Không có thay đổi mới để đồng bộ', 'info');
      return { success: true, message: 'No changes to sync' };
    }

    STATE.setSyncStatus('pending');
    STATE.setSyncProgress(10);
    STATE.showToast(`Đang gửi ${pendingMembers.length} thành viên, ${pendingExpenses.length} khoản chi...`, 'info');

    try {
      const payload = {
        action: 'sync',
        members: pendingMembers.map(m => ({
          id: m.id,
          name: m.name,
          joinedDate: m.joinedDate,
          status: m.status,
          avatarUrl: m.avatarUrl || '',
          color: m.color || CONFIG.getMemberColor(0).hex,
          createdAt: m.createdAt,
          updatedAt: m.updatedAt
        })),
        expenses: pendingExpenses.map(e => ({
          id: e.id,
          name: e.name,
          amount: e.amount,
          payerId: e.payerId,
          participantIds: Array.isArray(e.participantIds) ? e.participantIds.join(';') : e.participantIds,
          date: e.date,
          note: e.note || '',
          category: e.category || 'other',
          createdAt: e.createdAt,
          updatedAt: e.updatedAt
        }))
      };

      STATE.setSyncProgress(50);

      const response = await fetchWithTimeout(config.appsScriptUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      }, config.fetchTimeout);

      STATE.setSyncProgress(80);

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`HTTP ${response.status}: ${errorText}`);
      }

      const result = await response.json();

      if (!result.success) {
        throw new Error(result.error || 'Unknown error from Apps Script');
      }

      STATE.setSyncProgress(90);

      // Update syncedAt for successfully pushed items
      const updatedData = STATE.getData();
      const now = UTILS.getNowISO();
      
      updatedData.members.forEach(m => {
        if (pendingMembers.some(pm => pm.id === m.id)) m.syncedAt = now;
      });
      updatedData.expenses.forEach(e => {
        if (pendingExpenses.some(pe => pe.id === e.id)) e.syncedAt = now;
      });

      await STATE.forceSave(updatedData);
      STATE.setData(updatedData);

      STATE.setSyncProgress(100);
      STATE.setSyncStatus('synced');
      
      const msg = `Đồng bộ thành công: ${result.updated?.members || pendingMembers.length} TV, ${result.updated?.expenses || pendingExpenses.length} KC`;
      STATE.showToast(msg, 'success');
      
      return { success: true, result };

    } catch (error) {
      console.error('[Sync] Push failed:', error);
      STATE.setSyncStatus('error');
      STATE.showToast('Lỗi gửi dữ liệu: ' + error.message, 'error');
      return { success: false, error: error.message };
    }
  }

  // ===== FULL SYNC (PULL + PUSH) =====
  async function fullSync() {
    if (syncInProgress) {
      return { success: false, error: 'Sync already in progress' };
    }
    
    syncInProgress = true;
    STATE.setSyncStatus('pending');
    
    try {
      // 1. Pull latest from sheets
      const pullResult = await pullFromSheets();
      if (!pullResult.success) {
        throw new Error(pullResult.error);
      }
      
      // 2. Push local changes
      const pushResult = await pushToSheets();
      
      // 3. Final pull to get server timestamps
      await pullFromSheets();
      
      return { success: true, pullResult, pushResult };
      
    } catch (error) {
      console.error('[Sync] Full sync failed:', error);
      STATE.setSyncStatus('error');
      return { success: false, error: error.message };
    } finally {
      syncInProgress = false;
    }
  }

  // ===== RETRY WITH BACKOFF =====
  async function withRetry(fn, maxRetries = 3, baseDelay = 1000) {
    let lastError;
    
    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        return await fn();
      } catch (error) {
        lastError = error;
        if (attempt < maxRetries) {
          const delay = baseDelay * Math.pow(2, attempt) + Math.random() * 1000;
          console.warn(`[Sync] Attempt ${attempt + 1} failed, retrying in ${Math.round(delay)}ms:`, error.message);
          await new Promise(resolve => setTimeout(resolve, delay));
        }
      }
    }
    
    throw lastError;
  }

  // ===== OFFLINE DETECTION =====
  function setupOfflineDetection() {
    window.addEventListener('online', () => {
      STATE.setSyncStatus('pending');
      STATE.showToast('Đã online - Đang đồng bộ...', 'info');
      // Auto sync when coming online
      if (CONFIG.sync.autoSyncOnLoad) {
        setTimeout(() => pullFromSheets(), 1000);
      }
    });

    window.addEventListener('offline', () => {
      STATE.setSyncStatus('offline');
      STATE.showToast('Mất kết nối mạng - Chế độ ngoại tuyến', 'warning');
    });
  }

  // ===== AUTO SYNC =====
  let autoSyncInterval = null;

  function startAutoSync() {
    if (CONFIG.sync.syncIntervalMinutes > 0) {
      const intervalMs = CONFIG.sync.syncIntervalMinutes * 60 * 1000;
      
      autoSyncInterval = setInterval(() => {
        if (!STATE.getState().ui.syncStatus === 'pending' && navigator.onLine) {
          pullFromSheets();
        }
      }, intervalMs);
      
      console.log(`[Sync] Auto-sync started: every ${CONFIG.sync.syncIntervalMinutes} minutes`);
    }
  }

  function stopAutoSync() {
    if (autoSyncInterval) {
      clearInterval(autoSyncInterval);
      autoSyncInterval = null;
      console.log('[Sync] Auto-sync stopped');
    }
  }

  // ===== EXPORT/IMPORT CSV =====
  function exportToCSV() {
    const data = STATE.getData();
    
    // Member CSV
    const memberHeaders = ['id','name','joinedDate','status','avatarUrl','color','createdAt','updatedAt','syncedAt'];
    const memberRows = data.members
      .filter(m => m.status !== 'deleted')
      .map(m => memberHeaders.map(h => escapeCSV(m[h] || '')).join(','));
    const memberCsv = [memberHeaders.join(','), ...memberRows].join('\n');
    
    // Expense CSV
    const expenseHeaders = ['id','name','amount','payerId','participantIds','date','note','category','createdAt','updatedAt','syncedAt'];
    const expenseRows = data.expenses.map(e => 
      expenseHeaders.map(h => {
        let val = e[h];
        if (h === 'participantIds') val = (e.participantIds || []).join(';');
        return escapeCSV(val || '');
      }).join(',')
    );
    const expenseCsv = [expenseHeaders.join(','), ...expenseRows].join('\n');
    
    return { memberCsv, expenseCsv };
  }

  function escapeCSV(value) {
    const str = String(value);
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return '"' + str.replace(/"/g, '""') + '"';
    }
    return str;
  }

  function downloadCSV(csv, filename) {
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  function exportAllCSV() {
    const { memberCsv, expenseCsv } = exportToCSV();
    const date = UTILS.getTodayISO();
    downloadCSV(memberCsv, `members-${date}.csv`);
    downloadCSV(expenseCsv, `expenses-${date}.csv`);
    STATE.showToast('Đã xuất file CSV', 'success');
  }

  // ===== INITIALIZATION =====
  function initialize() {
    setupOfflineDetection();
    if (CONFIG.sync.autoSyncOnLoad) {
      // Small delay to let app initialize
      setTimeout(() => {
        if (navigator.onLine) {
          pullFromSheets();
        }
      }, 500);
    }
    startAutoSync();
    console.log('[Sync] Initialized');
  }

  function cleanup() {
    stopAutoSync();
    window.removeEventListener('online', setupOfflineDetection);
    window.removeEventListener('offline', setupOfflineDetection);
  }

  // ===== EXPORT =====
  return {
    // Core sync
    pullFromSheets,
    pushToSheets,
    fullSync,
    
    // CSV
    exportToCSV,
    downloadCSV,
    exportAllCSV,
    
    // Auto sync
    startAutoSync,
    stopAutoSync,
    
    // Lifecycle
    initialize,
    cleanup,
    
    // Status
    get isSyncing() { return syncInProgress; }
  };
})();

// Global access
window.SYNC = SYNC;

// Export for modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = SYNC;
}