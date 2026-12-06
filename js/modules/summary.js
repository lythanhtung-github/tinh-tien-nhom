/**
 * ============================================
   EXPENSE SPLITTER - SUMMARY MODULE
   Financial summaries, totals, and balance calculations
   ============================================
 */

const SUMMARY = (function() {
  'use strict';

  // ===== PRIVATE STATE =====
  let initialized = false;

  // ===== INITIALIZATION =====
  function initialize() {
    if (initialized) return;
    
    STATE.subscribe('memberSummaries', onSummariesChange);
    STATE.subscribe('groupTotals', onTotalsChange);
    
    console.log('[Summary] Module initialized');
    initialized = true;
  }

  function onSummariesChange(summaries) {
    if (window.RENDER) {
      RENDER.renderSummaryCards();
      RENDER.renderBalanceTable();
    }
  }

  function onTotalsChange(totals) {
    if (window.RENDER) {
      RENDER.renderGroupTotals();
    }
  }

  // ===== SUMMARY CARDS =====
  function getSummaryCards() {
    const totals = STATE.groupTotals;
    if (!totals) return [];

    const activeMembers = STATE.members.filter(m => m.status === 'active');
    const positiveMembers = STATE.memberSummaries.filter(s => s.balance > 0);
    const negativeMembers = STATE.memberSummaries.filter(s => s.balance < 0);

    return [
      {
        id: 'total',
        label: 'TỔNG CHI TIÊU',
        value: totals.totalExpenses,
        formattedValue: UTILS.formatVND(totals.totalExpenses),
        icon: '💰',
        gradient: 'var(--gradient-primary)',
        type: 'total'
      },
      {
        id: 'positive',
        label: 'ĐƯỢC NHẬN',
        value: positiveMembers.reduce((sum, s) => sum + s.balance, 0),
        formattedValue: UTILS.formatVND(positiveMembers.reduce((sum, s) => sum + s.balance, 0)),
        icon: '📥',
        gradient: 'var(--gradient-success)',
        type: 'positive',
        count: positiveMembers.length
      },
      {
        id: 'negative',
        label: 'PHẢI TRẢ',
        value: Math.abs(negativeMembers.reduce((sum, s) => sum + s.balance, 0)),
        formattedValue: UTILS.formatVND(Math.abs(negativeMembers.reduce((sum, s) => sum + s.balance, 0))),
        icon: '📤',
        gradient: 'var(--gradient-danger)',
        type: 'negative',
        count: negativeMembers.length
      },
      {
        id: 'balanced',
        label: 'ĐÃ CÂN BẰNG',
        value: STATE.memberSummaries.filter(s => s.balance === 0).length,
        formattedValue: String(STATE.memberSummaries.filter(s => s.balance === 0).length),
        icon: '✅',
        gradient: 'var(--gradient-neutral)',
        type: 'neutral'
      }
    ];
  }

  // ===== BALANCE TABLE =====
  function getBalanceTableData() {
    return STATE.memberSummaries.map(summary => {
      const member = STATE.members.find(m => m.id === summary.memberId);
      return {
        memberId: summary.memberId,
        name: summary.name,
        color: summary.color,
        avatarUrl: summary.avatarUrl,
        paid: summary.paid,
        paidFormatted: UTILS.formatVND(summary.paid),
        owed: summary.owed,
        owedFormatted: UTILS.formatVND(summary.owed),
        balance: summary.balance,
        balanceFormatted: UTILS.formatVNDWithSign(summary.balance),
        balanceClass: summary.balance > 0 ? 'positive' : (summary.balance < 0 ? 'negative' : 'zero'),
        isCreditor: summary.balance > 0,
        isDebtor: summary.balance < 0,
        isBalanced: summary.balance === 0,
        colorGradient: member?.colorGradient || summary.color
      };
    });
  }

  // ===== TOTALS INFO =====
  function getTotalsInfo() {
    const totals = STATE.groupTotals;
    if (!totals) return null;

    return {
      totalExpenses: totals.totalExpenses,
      totalExpensesFormatted: UTILS.formatVND(totals.totalExpenses),
      totalPaid: totals.totalPaid,
      totalPaidFormatted: UTILS.formatVND(totals.totalPaid),
      totalOwed: totals.totalOwed,
      totalOwedFormatted: UTILS.formatVND(totals.totalOwed),
      totalBalance: totals.totalBalance,
      totalBalanceFormatted: UTILS.formatVNDWithSign(totals.totalBalance),
      expenseCount: totals.expenseCount,
      memberCount: totals.memberCount,
      isBalanced: totals.totalBalance === 0 && totals.totalPaid === totals.totalExpenses
    };
  }

  // ===== VALIDATION =====
  function validateTotals() {
    return CALCULATIONS.validateFinancialIntegrity(
      STATE.data.expenses, 
      STATE.data.members
    );
  }

  // ===== RENDER HELPERS =====
  function renderSummaryCards() {
    if (window.RENDER) {
      RENDER.renderSummaryCards();
    }
  }

  function renderBalanceTable() {
    if (window.RENDER) {
      RENDER.renderBalanceTable();
    }
  }

  function renderGroupTotals() {
    if (window.RENDER) {
      RENDER.renderGroupTotals();
    }
  }

  // ===== EXPORT DATA FOR EXPORT MODULE =====
  function getExportData() {
    return {
      totals: getTotalsInfo(),
      summaryCards: getSummaryCards(),
      balanceTable: getBalanceTableData(),
      settlements: STATE.settlements.map(s => ({
        fromName: s.fromName,
        toName: s.toName,
        amount: s.amount,
        amountFormatted: UTILS.formatVND(s.amount)
      }))
    };
  }

  // ===== EXPORT =====
  return {
    initialize,
    getSummaryCards,
    getBalanceTableData,
    getTotalsInfo,
    validateTotals,
    renderSummaryCards,
    renderBalanceTable,
    renderGroupTotals,
    getExportData
  };
})();

// Auto-initialize
if (typeof window !== 'undefined') {
  window.SUMMARY = SUMMARY;
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = SUMMARY;
}