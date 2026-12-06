/**
 * ============================================
   EXPENSE SPLITTER - STATE MANAGEMENT
   Central state store with reactive updates
   ============================================
 */

const STATE = (function() {
  'use strict';

  // ===== PRIVATE STATE =====
  let state = {
    // Raw data from storage
    data: null,
    
    // Computed (derived)
    members: [],
    expenses: [],
    memberSummaries: [],
    groupTotals: null,
    settlements: [],
    
    // UI State
    ui: {
      // Group
      groupName: '',
      editingGroupName: false,
      
      // Members
      selectedMemberIds: new Set(),
      editingMemberId: null,
      showAddMember: false,
      
      // Expenses
      editingExpenseId: null,
      showAddExpense: false,
      expenseForm: {
        name: '',
        amount: '',
        payerId: '',
        participantIds: [],
        date: '',
        note: '',
        category: 'other'
      },
      expenseFilter: {
        payerId: null,
        category: null,
        dateFrom: null,
        dateTo: null
      },
      
      // Modals
      modalOpen: null, // 'addMember' | 'editMember' | 'addExpense' | 'editExpense' | 'deleteConfirm' | 'expenseDetail' | 'settings' | 'sync'
      modalData: null,
      
      // Sync
      syncStatus: 'never', // 'never' | 'pending' | 'synced' | 'error' | 'offline'
      lastSyncAt: null,
      syncProgress: 0,
      
      // Toast
      toasts: [],
      
      // Loading
      isLoading: false,
      isSaving: false,
      
      // Layout
      sidebarOpen: false,
      rightPanelOpen: false,
      
      // Member color assignment
      nextColorIndex: 0
    },
    
    // Meta
    meta: {
      initialized: false,
      lastSaved: null,
      hasUnsavedChanges: false
    }
  };

  // ===== SUBSCRIBERS =====
  const subscribers = new Map(); // key -> Set<callback>
  let subscriberId = 0;

  // ===== HELPERS =====
  function notify(key, value) {
    const subs = subscribers.get(key);
    if (subs) {
      subs.forEach(cb => cb(value, state));
    }
    // Also notify wildcard subscribers
    const wildSubs = subscribers.get('*');
    if (wildSubs) {
      wildSubs.forEach(cb => cb(key, value, state));
    }
  }

  function setPath(obj, path, value) {
    const keys = path.split('.');
    const lastKey = keys.pop();
    let current = obj;
    for (const key of keys) {
      if (!(key in current)) current[key] = {};
      current = current[key];
    }
    current[lastKey] = value;
  }

  function getPath(obj, path) {
    return path.split('.').reduce((o, k) => (o || {})[k], obj);
  }

  // ===== SUBSCRIPTION =====
  function subscribe(key, callback) {
    const id = ++subscriberId;
    if (!subscribers.has(key)) {
      subscribers.set(key, new Set());
    }
    subscribers.get(key).add(callback);
    
    // Return unsubscribe function
    return () => {
      const subs = subscribers.get(key);
      if (subs) {
        subs.delete(callback);
        if (subs.size === 0) subscribers.delete(key);
      }
    };
  }

  // ===== STATE MUTATIONS =====
  function setState(path, value) {
    const oldValue = getPath(state, path);
    if (oldValue === value) return; // No change
    
    setPath(state, path, value);
    notify(path, value);
    notify('*', { path, value, oldValue });
    
    // Mark unsaved changes for data mutations
    if (path.startsWith('data.') || path.startsWith('ui.') && !path.includes('modalOpen') && !path.includes('toasts')) {
      state.meta.hasUnsavedChanges = true;
    }
  }

  function updateState(path, updater) {
    const current = getPath(state, path);
    const newValue = typeof updater === 'function' ? updater(current) : updater;
    setState(path, newValue);
  }

  // ===== DATA ACCESSORS =====
  function getData() {
    return state.data;
  }

  function setData(data) {
    state.data = data;
    notify('data', data);
    recomputeAll();
  }

  // ===== COMPUTED PROPERTIES =====
  function recomputeAll() {
    if (!state.data) return;
    
    // Filter active members
    state.members = state.data.members.filter(m => m.status === 'active');
    notify('members', state.members);
    
    // Sort expenses newest first
    state.expenses = [...state.data.expenses].sort((a, b) => 
      new Date(b.date) - new Date(a.date)
    );
    notify('expenses', state.expenses);
    
    // Recompute summaries
    recomputeSummaries();
    recomputeSettlements();
    recomputeGroupTotals();
  }

  function recomputeSummaries() {
    if (!state.data) return;
    
    const activeMembers = state.data.members.filter(m => m.status === 'active');
    state.memberSummaries = CALCULATIONS.calculateAllSummaries(state.data.expenses, activeMembers);
    notify('memberSummaries', state.memberSummaries);
  }

  function recomputeGroupTotals() {
    if (!state.data) return;
    
    const activeMembers = state.data.members.filter(m => m.status === 'active');
    state.groupTotals = CALCULATIONS.calculateGroupTotals(state.data.expenses, activeMembers);
    notify('groupTotals', state.groupTotals);
  }

  function recomputeSettlements() {
    state.settlements = CALCULATIONS.calculateOptimalSettlements(state.memberSummaries);
    notify('settlements', state.settlements);
  }

  // ===== MEMBER OPERATIONS =====
  function addMember(member) {
    if (!state.data) return;
    
    const newMember = {
      ...member,
      id: member.id || UTILS.generateMemberId(),
      status: 'active',
      createdAt: member.createdAt || UTILS.getNowISO(),
      updatedAt: UTILS.getNowISO(),
      syncedAt: null
    };
    
    state.data.members.push(newMember);
    setState('data.members', [...state.data.members]);
    recomputeAll();
    
    // Select new member in expense form
    state.ui.selectedMemberIds.add(newMember.id);
    setState('ui.selectedMemberIds', new Set(state.ui.selectedMemberIds));
    
    return newMember;
  }

  function updateMember(memberId, updates) {
    if (!state.data) return;
    
    const index = state.data.members.findIndex(m => m.id === memberId);
    if (index === -1) return false;
    
    state.data.members[index] = {
      ...state.data.members[index],
      ...updates,
      updatedAt: UTILS.getNowISO()
    };
    
    setState('data.members', [...state.data.members]);
    recomputeAll();
    return true;
  }

  function deleteMember(memberId, hardDelete = false) {
    if (!state.data) return false;
    
    const index = state.data.members.findIndex(m => m.id === memberId);
    if (index === -1) return false;
    
    if (hardDelete) {
      state.data.members.splice(index, 1);
    } else {
      state.data.members[index].status = 'deleted';
      state.data.members[index].updatedAt = UTILS.getNowISO();
    }
    
    // Remove from participantIds in expenses
    state.data.expenses.forEach(expense => {
      expense.participantIds = expense.participantIds.filter(id => id !== memberId);
    });
    
    setState('data.members', [...state.data.members]);
    setState('data.expenses', [...state.data.expenses]);
    recomputeAll();
    return true;
  }

  function restoreMember(memberId) {
    if (!state.data) return false;
    
    const index = state.data.members.findIndex(m => m.id === memberId && m.status === 'deleted');
    if (index === -1) return false;
    
    state.data.members[index].status = 'active';
    state.data.members[index].updatedAt = UTILS.getNowISO();
    
    setState('data.members', [...state.data.members]);
    recomputeAll();
    return true;
  }

  // ===== EXPENSE OPERATIONS =====
  function addExpense(expense) {
    if (!state.data) return;
    
    const newExpense = {
      ...expense,
      id: expense.id || UTILS.generateExpenseId(),
      participantIds: Array.isArray(expense.participantIds) ? expense.participantIds : [],
      createdAt: expense.createdAt || UTILS.getNowISO(),
      updatedAt: UTILS.getNowISO(),
      syncedAt: null
    };
    
    state.data.expenses.unshift(newExpense); // Newest first
    setState('data.expenses', [...state.data.expenses]);
    recomputeAll();
    return newExpense;
  }

  function updateExpense(expenseId, updates) {
    if (!state.data) return false;
    
    const index = state.data.expenses.findIndex(e => e.id === expenseId);
    if (index === -1) return false;
    
    state.data.expenses[index] = {
      ...state.data.expenses[index],
      ...updates,
      participantIds: Array.isArray(updates.participantIds) ? updates.participantIds : state.data.expenses[index].participantIds,
      updatedAt: UTILS.getNowISO()
    };
    
    setState('data.expenses', [...state.data.expenses]);
    recomputeAll();
    return true;
  }

  function deleteExpense(expenseId) {
    if (!state.data) return false;
    
    const index = state.data.expenses.findIndex(e => e.id === expenseId);
    if (index === -1) return false;
    
    state.data.expenses.splice(index, 1);
    setState('data.expenses', [...state.data.expenses]);
    recomputeAll();
    return true;
  }

  // ===== GROUP OPERATIONS =====
  function updateGroupName(name) {
    if (!state.data) return;
    
    state.data.group.name = name;
    state.data.group.updatedAt = UTILS.getNowISO();
    state.ui.groupName = name;
    setState('data.group', { ...state.data.group });
    notify('groupName', name);
  }

  // ===== SELECTION OPERATIONS =====
  function toggleMemberSelection(memberId) {
    const newSet = new Set(state.ui.selectedMemberIds);
    if (newSet.has(memberId)) {
      newSet.delete(memberId);
    } else {
      newSet.add(memberId);
    }
    setState('ui.selectedMemberIds', newSet);
  }

  function selectAllMembers() {
    const allIds = new Set(state.members.map(m => m.id));
    setState('ui.selectedMemberIds', allIds);
  }

  function clearMemberSelection() {
    setState('ui.selectedMemberIds', new Set());
  }

  // ===== EXPENSE FORM =====
  function updateExpenseForm(field, value) {
    state.ui.expenseForm[field] = value;
    setState(`ui.expenseForm.${field}`, value);
  }

  function resetExpenseForm() {
    state.ui.expenseForm = {
      name: '',
      amount: '',
      payerId: '',
      participantIds: [],
      date: UTILS.getTodayISO(),
      note: '',
      category: 'other'
    };
    setState('ui.expenseForm', { ...state.ui.expenseForm });
  }

  function setExpenseFormFromEdit(expense) {
    state.ui.expenseForm = {
      name: expense.name,
      amount: String(expense.amount),
      payerId: expense.payerId,
      participantIds: [...expense.participantIds],
      date: expense.date,
      note: expense.note || '',
      category: expense.category || 'other'
    };
    setState('ui.expenseForm', { ...state.ui.expenseForm });
  }

  // ===== EXPENSE FILTER =====
  function setExpenseFilter(filter) {
    state.ui.expenseFilter = { ...state.ui.expenseFilter, ...filter };
    setState('ui.expenseFilter', { ...state.ui.expenseFilter });
  }

  function getFilteredExpenses() {
    let filtered = state.expenses;
    const f = state.ui.expenseFilter;
    
    if (f.payerId) {
      filtered = filtered.filter(e => e.payerId === f.payerId);
    }
    if (f.category) {
      filtered = filtered.filter(e => e.category === f.category);
    }
    if (f.dateFrom) {
      filtered = filtered.filter(e => e.date >= f.dateFrom);
    }
    if (f.dateTo) {
      filtered = filtered.filter(e => e.date <= f.dateTo);
    }
    
    return filtered;
  }

  // ===== MODAL MANAGEMENT =====
  function openModal(type, data = null) {
    state.ui.modalOpen = type;
    state.ui.modalData = data;
    setState('ui.modalOpen', type);
    setState('ui.modalData', data);
  }

  function closeModal() {
    state.ui.modalOpen = null;
    state.ui.modalData = null;
    setState('ui.modalOpen', null);
    setState('ui.modalData', null);
  }

  // ===== TOAST NOTIFICATIONS =====
  function showToast(message, type = 'info', duration = 3000, action = null) {
    const toast = {
      id: UTILS.generateId('toast'),
      message,
      type, // 'success' | 'error' | 'warning' | 'info'
      duration,
      action, // { label, callback }
      timestamp: Date.now()
    };
    
    state.ui.toasts = [...state.ui.toasts, toast];
    setState('ui.toasts', [...state.ui.toasts]);
    
    // Auto remove
    if (duration > 0) {
      setTimeout(() => {
        removeToast(toast.id);
      }, duration);
    }
    
    return toast.id;
  }

  function removeToast(id) {
    state.ui.toasts = state.ui.toasts.filter(t => t.id !== id);
    setState('ui.toasts', [...state.ui.toasts]);
  }

  function clearToasts() {
    state.ui.toasts = [];
    setState('ui.toasts', []);
  }

  // ===== SYNC STATE =====
  function setSyncStatus(status) {
    state.ui.syncStatus = status;
    if (status === 'synced') {
      state.ui.lastSyncAt = UTILS.getNowISO();
    }
    setState('ui.syncStatus', status);
    setState('ui.lastSyncAt', state.ui.lastSyncAt);
  }

  function setSyncProgress(progress) {
    state.ui.syncProgress = Math.max(0, Math.min(100, progress));
    setState('ui.syncProgress', state.ui.syncProgress);
  }

  // ===== LAYOUT =====
  function toggleSidebar() {
    state.ui.sidebarOpen = !state.ui.sidebarOpen;
    setState('ui.sidebarOpen', state.ui.sidebarOpen);
  }

  function toggleRightPanel() {
    state.ui.rightPanelOpen = !state.ui.rightPanelOpen;
    setState('ui.rightPanelOpen', state.ui.rightPanelOpen);
  }

  // ===== LOADING =====
  function setLoading(loading) {
    state.ui.isLoading = loading;
    setState('ui.isLoading', loading);
  }

  function setSaving(saving) {
    state.ui.isSaving = saving;
    setState('ui.isSaving', saving);
  }

  // ===== COLOR ASSIGNMENT =====
  function getNextMemberColor() {
    const usedColors = new Set(state.members.map(m => m.color).filter(Boolean));
    const colors = CONFIG.memberColors;
    
    for (let i = 0; i < colors.length; i++) {
      const idx = (state.ui.nextColorIndex + i) % colors.length;
      if (!usedColors.has(colors[idx].hex)) {
        state.ui.nextColorIndex = (idx + 1) % colors.length;
        return colors[idx];
      }
    }
    
    // All colors used, cycle
    const color = colors[state.ui.nextColorIndex % colors.length];
    state.ui.nextColorIndex = (state.ui.nextColorIndex + 1) % colors.length;
    return color;
  }

  // ===== INITIALIZATION =====
  function initialize(data) {
    state.data = data;
    state.ui.groupName = data.group?.name || '';
    state.ui.nextColorIndex = data.members.filter(m => m.color).length % CONFIG.memberColors.length;
    
    recomputeAll();
    state.meta.initialized = true;
    
    // Subscribe to storage changes
    STORAGE.onStorageChange((newData) => {
      if (newData) {
        setData(newData);
      }
    });
    
    // Setup auto-save
    STORAGE.setupAutoSave(() => state.data);
    
    console.log('[State] Initialized');
  }

  // ===== RESET =====
  function reset() {
    state = {
      data: null,
      members: [],
      expenses: [],
      memberSummaries: [],
      groupTotals: null,
      settlements: [],
      ui: {
        groupName: '',
        editingGroupName: false,
        selectedMemberIds: new Set(),
        editingMemberId: null,
        showAddMember: false,
        editingExpenseId: null,
        showAddExpense: false,
        expenseForm: {
          name: '', amount: '', payerId: '', participantIds: [],
          date: '', note: '', category: 'other'
        },
        expenseFilter: { payerId: null, category: null, dateFrom: null, dateTo: null },
        modalOpen: null,
        modalData: null,
        syncStatus: 'never',
        lastSyncAt: null,
        syncProgress: 0,
        toasts: [],
        isLoading: false,
        isSaving: false,
        sidebarOpen: false,
        rightPanelOpen: false,
        nextColorIndex: 0
      },
      meta: { initialized: false, lastSaved: null, hasUnsavedChanges: false }
    };
    
    // Notify all subscribers of reset
    subscribers.forEach((subs, key) => {
      if (key !== '*') {
        subs.forEach(cb => cb(getPath(state, key), state));
      }
    });
  }

  // ===== DEBUG =====
  function getSnapshot() {
    return JSON.parse(JSON.stringify(state, (key, value) => {
      if (key === 'selectedMemberIds') return Array.from(value);
      return value;
    }));
  }

  // ===== EXPORT =====
  return {
    // Core
    getState: () => state,
    getData,
    setData,
    initialize,
    reset,
    getSnapshot,
    
    // Subscriptions
    subscribe,
    setState,
    updateState,
    
    // Data operations
    addMember,
    updateMember,
    deleteMember,
    restoreMember,
    addExpense,
    updateExpense,
    deleteExpense,
    updateGroupName,
    
    // Selection
    toggleMemberSelection,
    selectAllMembers,
    clearMemberSelection,
    
    // Expense form
    updateExpenseForm,
    resetExpenseForm,
    setExpenseFormFromEdit,
    
    // Filters
    setExpenseFilter,
    getFilteredExpenses,
    
    // Modals
    openModal,
    closeModal,
    
    // Toasts
    showToast,
    removeToast,
    clearToasts,
    
    // Sync
    setSyncStatus,
    setSyncProgress,
    
    // Layout
    toggleSidebar,
    toggleRightPanel,
    
    // Loading
    setLoading,
    setSaving,
    
    // Color
    getNextMemberColor,
    
    // Computed getters
    get members() { return state.members; },
    get expenses() { return state.expenses; },
    get memberSummaries() { return state.memberSummaries; },
    get groupTotals() { return state.groupTotals; },
    get settlements() { return state.settlements; },
    get ui() { return state.ui; },
    get meta() { return state.meta; }
  };
})();

// Global access
window.STATE = STATE;

// Export for modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = STATE;
}