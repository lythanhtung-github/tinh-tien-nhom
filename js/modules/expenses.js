/**
 * ============================================
   EXPENSE SPLITTER - EXPENSES MODULE
   CRUD operations for expenses with category & multi-select participants
   ============================================
 */

const EXPENSES = (function() {
  'use strict';

  // ===== PRIVATE STATE =====
  let initialized = false;

  // ===== INITIALIZATION =====
  function initialize() {
    if (initialized) return;
    
    // Subscribe to state changes
    STATE.subscribe('expenses', onExpensesChange);
    STATE.subscribe('members', onMembersChange);
    
    initialized = true;
    console.log('[Expenses] Module initialized');
  }

  function onExpensesChange(expenses) {
    // Trigger re-renders
    renderExpenseList();
    renderExpenseSummary();
    renderSettlement();
  }

  function onMembersChange(members) {
    // Update payer/participant selectors when members change
    renderPayerSelector();
    renderParticipantSelector();
  }

  // ===== EXPENSE CRUD =====
  function addExpense(formData) {
    // Validate
    const validation = VALIDATION.validateExpense(
      formData, 
      STATE.members, 
      STATE.expenses
    );
    
    if (!validation.valid) {
      STATE.showToast(validation.errors.join(', '), 'error');
      return null;
    }

    // Show warnings if any
    if (validation.warnings.length > 0) {
      validation.warnings.forEach(w => STATE.showToast(w, 'warning'));
    }

    const expense = {
      name: formData.name.trim(),
      amount: parseInt(formData.amount),
      payerId: formData.payerId,
      participantIds: formData.participantIds || [],
      date: formData.date || UTILS.getTodayISO(),
      note: formData.note?.trim() || '',
      category: formData.category || 'other'
    };

    const newExpense = STATE.addExpense(expense);
    if (newExpense) {
      STATE.showToast(`Đã thêm: ${newExpense.name} (${UTILS.formatVND(newExpense.amount)})`, 'success');
      
      // Reset form
      STATE.resetExpenseForm();
      STATE.closeModal();
      
      return newExpense;
    }
    return null;
  }

  function updateExpense(expenseId, formData) {
    // Validate
    const validation = VALIDATION.validateExpense(
      formData, 
      STATE.members, 
      STATE.expenses,
      expenseId
    );
    
    if (!validation.valid) {
      STATE.showToast(validation.errors.join(', '), 'error');
      return false;
    }

    if (validation.warnings.length > 0) {
      validation.warnings.forEach(w => STATE.showToast(w, 'warning'));
    }

    const updates = {
      name: formData.name.trim(),
      amount: parseInt(formData.amount),
      payerId: formData.payerId,
      participantIds: formData.participantIds || [],
      date: formData.date,
      note: formData.note?.trim() || '',
      category: formData.category || 'other'
    };

    const success = STATE.updateExpense(expenseId, updates);
    if (success) {
      STATE.showToast('Đã cập nhật khoản chi', 'success');
      STATE.closeModal();
    }
    return success;
  }

  function deleteExpense(expenseId) {
    const expense = STATE.expenses.find(e => e.id === expenseId);
    const name = expense?.name || 'Khoản chi';
    
    STATE.openModal('deleteConfirm', {
      type: 'expense',
      expenseId,
      title: 'Xóa khoản chi',
      message: `Bạn có chắc muốn xóa "${name}"? Hành động này không thể hoàn tác.`,
      confirmText: 'Xóa',
      variant: 'danger',
      onConfirm: () => confirmDeleteExpense(expenseId)
    });
  }

  function confirmDeleteExpense(expenseId) {
    const expense = STATE.expenses.find(e => e.id === expenseId);
    const name = expense?.name || 'Khoản chi';
    
    const success = STATE.deleteExpense(expenseId);
    if (success) {
      STATE.showToast(`Đã xóa: ${name}`, 'success');
    }
    return success;
  }

  // ===== EXPENSE DETAIL =====
  function getExpenseDetail(expenseId) {
    const expense = STATE.expenses.find(e => e.id === expenseId);
    if (!expense) return null;
    
    const shares = CALCULATIONS.calculateExpenseShares(expense, STATE.members);
    const payer = STATE.members.find(m => m.id === expense.payerId);
    
    return {
      ...expense,
      payerName: payer?.name || 'Unknown',
      payerColor: payer?.color,
      shares,
      totalShares: shares.reduce((sum, s) => sum + s.share, 0)
    };
  }

  // ===== EXPENSE FORM HELPERS =====
  function openAddExpenseModal() {
    // Set default payer to first member if not set
    const defaultPayer = STATE.members[0]?.id || '';
    
    STATE.updateExpenseForm('payerId', defaultPayer);
    STATE.updateExpenseForm('date', UTILS.getTodayISO());
    STATE.updateExpenseForm('category', 'other');
    
    // Default: all members participate
    const allMemberIds = STATE.members.map(m => m.id);
    STATE.updateExpenseForm('participantIds', allMemberIds);
    
    STATE.openModal('addExpense');
  }

  function openEditExpenseModal(expenseId) {
    const expense = STATE.expenses.find(e => e.id === expenseId);
    if (!expense) return;
    
    STATE.setExpenseFormFromEdit(expense);
    STATE.ui.editingExpenseId = expenseId;
    STATE.openModal('editExpense', expense);
  }

  function openExpenseDetailModal(expenseId) {
    const detail = getExpenseDetail(expenseId);
    if (!detail) return;
    
    STATE.openModal('expenseDetail', detail);
  }

  // ===== PAYER SELECTOR =====
  function renderPayerSelector() {
    if (window.RENDER) {
      RENDER.renderPayerSelector();
    }
  }

  function setPayer(payerId) {
    STATE.setPayer(payerId);
    if (window.RENDER) {
      RENDER.renderPayerSelector();
    }
  }

  // ===== PARTICIPANT SELECTOR =====
  function renderParticipantSelector() {
    if (window.RENDER) {
      RENDER.renderParticipantSelector();
    }
  }

  function toggleParticipant(memberId) {
    MEMBERS.toggleParticipantSelection(memberId);
  }

  function selectAllParticipants() {
    MEMBERS.selectAllParticipants();
  }

  function clearParticipants() {
    MEMBERS.clearParticipantSelection();
  }

  // ===== EXPENSE FILTER =====
  function setFilterPayer(payerId) {
    STATE.setExpenseFilter({ payerId });
    if (window.RENDER) {
      RENDER.renderExpenseList();
    }
  }

  function setFilterCategory(category) {
    STATE.setExpenseFilter({ category });
    if (window.RENDER) {
      RENDER.renderExpenseList();
    }
  }

  function setFilterDateRange(dateFrom, dateTo) {
    STATE.setExpenseFilter({ dateFrom, dateTo });
    if (window.RENDER) {
      RENDER.renderExpenseList();
    }
  }

  function clearFilters() {
    STATE.setExpenseFilter({ payerId: null, category: null, dateFrom: null, dateTo: null });
    if (window.RENDER) {
      RENDER.renderExpenseList();
    }
  }

  function getFilteredExpenses() {
    return STATE.getFilteredExpenses();
  }

  // ===== EXPENSE LIST RENDER =====
  function renderExpenseList() {
    if (window.RENDER) {
      RENDER.renderExpenseList();
    }
  }

  // ===== CATEGORY HELPERS =====
  function getCategoryInfo(categoryKey) {
    return CONFIG.getCategory(categoryKey);
  }

  function getAllCategories() {
    return CONFIG.getCategoriesArray();
  }

  function setCategory(categoryKey) {
    STATE.updateExpenseForm('category', categoryKey);
  }

  // ===== EXPENSE STATS =====
  function getExpenseStats() {
    const expenses = STATE.expenses;
    
    const totalAmount = expenses.reduce((sum, e) => sum + e.amount, 0);
    const totalCount = expenses.length;
    
    // By category
    const byCategory = {};
    expenses.forEach(e => {
      byCategory[e.category] = (byCategory[e.category] || 0) + e.amount;
    });
    
    // By payer
    const byPayer = {};
    expenses.forEach(e => {
      byPayer[e.payerId] = (byPayer[e.payerId] || 0) + e.amount;
    });
    
    // This month
    const now = new Date();
    const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const thisMonthExpenses = expenses.filter(e => new Date(e.date) >= thisMonthStart);
    const thisMonthAmount = thisMonthExpenses.reduce((sum, e) => sum + e.amount, 0);
    
    return {
      totalAmount,
      totalCount,
      byCategory,
      byPayer,
      thisMonthAmount,
      thisMonthCount: thisMonthExpenses.length,
      averagePerExpense: totalCount > 0 ? Math.round(totalAmount / totalCount) : 0
    };
  }

  // ===== EXPORT =====
  return {
    initialize,
    addExpense,
    updateExpense,
    deleteExpense,
    confirmDeleteExpense: deleteExpense,
    getExpenseDetail,
    openAddExpenseModal,
    openEditExpenseModal,
    openExpenseDetailModal,
    renderPayerSelector,
    setPayer,
    renderParticipantSelector,
    renderExpenseList,
    getCategoryInfo,
    getAllCategories,
    setCategory,
    getExpenseStats,
    setFilterPayer,
    setFilterCategory,
    setFilterDateRange,
    clearFilters,
    getFilteredExpenses
  };
})();

// Auto-initialize when state is ready
if (typeof window !== 'undefined') {
  window.EXPENSES = EXPENSES;
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = EXPENSES;
}