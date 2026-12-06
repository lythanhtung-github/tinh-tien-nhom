/**
 * ============================================
   EXPENSE SPLITTER - SETTLEMENT MODULE
   Optimal payment settlement calculations and management
   ============================================
 */

const SETTLEMENT = (function() {
  'use strict';

  // ===== PRIVATE STATE =====
  let initialized = false;

  // ===== INITIALIZATION =====
  function initialize() {
    if (initialized) return;
    
    STATE.subscribe('settlements', onSettlementsChange);
    STATE.subscribe('memberSummaries', onSummariesChange);
    
    console.log('[Settlement] Module initialized');
    initialized = true;
  }

  function onSettlementsChange(settlements) {
    if (window.RENDER) {
      RENDER.renderSettlementList();
    }
  }

  function onSummariesChange(summaries) {
    // Recalculate settlements when summaries change
    if (STATE.settlements) {
      STATE.settlements = CALCULATIONS.calculateOptimalSettlements(STATE.memberSummaries);
      STATE.notify('settlements', STATE.settlements);
    }
  }

  // ===== SETTLEMENT DATA =====
  function getSettlements() {
    return STATE.settlements.map(s => ({
      ...s,
      amountFormatted: UTILS.formatVND(s.amount),
      status: s.status || 'pending',
      id: s.id || UTILS.generateId('settlement')
    }));
  }

  function getSettlementSummary() {
    const settlements = STATE.settlements;
    
    if (settlements.length === 0) {
      return {
        hasTransactions: false,
        message: 'Mọi người đã cân bằng! ✨',
        transactionCount: 0,
        totalAmount: 0
      };
    }

    const totalAmount = settlements.reduce((sum, s) => sum + s.amount, 0);
    const completedCount = settlements.filter(s => s.status === 'completed').length;
    const pendingCount = settlements.filter(s => s.status === 'pending').length;

    return {
      hasTransactions: true,
      message: `Cần ${settlements.length} giao dịch để cân bằng`,
      transactionCount: settlements.length,
      completedCount,
      pendingCount,
      totalAmount,
      totalAmountFormatted: UTILS.formatVND(settlements.reduce((sum, s) => sum + s.amount, 0)),
      isFullySettled: pendingCount === 0
    };
  }

  // ===== SETTLEMENT ACTIONS =====
  function markAsCompleted(settlementId) {
    const settlement = STATE.settlements.find(s => 
      s.id === settlementId || 
      (s.fromMemberId + '->' + s.toMemberId) === settlementId
    );
    
    if (!settlement) return false;
    
    settlement.status = 'completed';
    STATE.notify('settlements', [...STATE.settlements]);
    
    // Update member balances in state (for display only)
    STATE.showToast(`Đã xác nhận: ${settlement.fromName} → ${settlement.toName} (${UTILS.formatVND(settlement.amount)})`, 'success');
    return true;
  }

  function markAsPending(settlementId) {
    const settlement = STATE.settlements.find(s => 
      s.id === settlementId || 
      (s.fromMemberId + '->' + s.toMemberId) === settlementId
    );
    
    if (!settlement) return false;
    
    settlement.status = 'pending';
    STATE.notify('settlements', [...STATE.settlements]);
    
    STATE.showToast(`Đã đánh dấu chờ thanh toán: ${settlement.fromName} → ${settlement.toName}`, 'info');
    return true;
  }

  function toggleSettlementStatus(settlementId) {
    const settlement = STATE.settlements.find(s => 
      s.id === settlementId || 
      (s.fromMemberId + '->' + s.toMemberId) === settlementId
    );
    
    if (!settlement) return false;
    
    settlement.status = settlement.status === 'completed' ? 'pending' : 'completed';
    STATE.notify('settlements', [...STATE.settlements]);
    
    const statusText = settlement.status === 'completed' ? 'hoàn tất' : 'chờ thanh toán';
    STATE.showToast(`Đã cập nhật: ${settlement.fromName} → ${settlement.toName} (${statusText})`, 'success');
    return true;
  }

  function markAllCompleted() {
    let count = 0;
    STATE.settlements.forEach(s => {
      if (s.status === 'pending') {
        s.status = 'completed';
        count++;
      }
    });
    
    if (count > 0) {
      STATE.notify('settlements', [...STATE.settlements]);
      STATE.showToast(`Đã xác nhận ${count} giao dịch`, 'success');
    }
    return count;
  }

  function markAllPending() {
    let count = 0;
    STATE.settlements.forEach(s => {
      if (s.status === 'completed') {
        s.status = 'pending';
        count++;
      }
    });
    
    if (count > 0) {
      STATE.notify('settlements', [...STATE.settlements]);
      STATE.showToast(`Đã đánh dấu ${count} giao dịch chờ thanh toán`, 'info');
    }
    return count;
  }

  // ===== SETTLEMENT EXPORT DATA =====
  function getExportData() {
    return {
      summary: getSettlementSummary(),
      settlements: STATE.settlements.map(s => ({
        fromName: s.fromName,
        toName: s.toName,
        amount: s.amount,
        amountFormatted: UTILS.formatVND(s.amount),
        status: s.status
      }))
    };
  }

  // ===== RENDER HELPERS =====
  function renderSettlementList() {
    if (window.RENDER) {
      RENDER.renderSettlementList();
    }
  }

  // ===== EXPORT =====
  return {
    initialize,
    getSettlements,
    getSettlementSummary,
    markAsCompleted,
    markAsPending,
    toggleSettlementStatus,
    markAllCompleted,
    markAllPending,
    getExportData,
    renderSettlementList
  };
})();

// Auto-initialize
if (typeof window !== 'undefined') {
  window.SETTLEMENT = SETTLEMENT;
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = SETTLEMENT;
}