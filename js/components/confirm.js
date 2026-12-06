/**
 * ============================================
   EXPENSE SPLITTER - CONFIRM COMPONENT
   Confirmation dialogs for destructive actions
   ============================================
 */

const CONFIRM = (function() {
  'use strict';

  // ===== PRIVATE STATE =====
  let initialized = false;

  // ===== INITIALIZATION =====
  function initialize() {
    if (initialized) return;
    console.log('[Confirm] Component initialized');
    initialized = true;
  }

  // ===== CONFIRM DIALOG TYPES =====
  const CONFIRM_TYPES = {
    // Delete member
    deleteMember: {
      title: '⚠️ Xóa thành viên',
      icon: '👤',
      variant: 'danger'
    },
    
    // Delete expense
    deleteExpense: {
      title: '🗑️ Xóa khoản chi',
      icon: '💸',
      variant: 'danger'
    },
    
    // Clear all data
    clearAllData: {
      title: '⚠️ Xóa toàn bộ dữ liệu',
      icon: '💥',
      variant: 'danger',
      warning: 'Hành động này sẽ xóa VĨNH VIỄN tất cả thành viên, khoản chi và lịch sử. Không thể hoàn tác!'
    },
    
    // Restore member
    restoreMember: {
      title: '♻️ Khôi phục thành viên',
      icon: '♻️',
      variant: 'warning'
    },
    
    // Leave group
    leaveGroup: {
      title: '🚪 Rời khỏi nhóm',
      icon: '🚪',
      variant: 'warning'
    },
    
    // Sync overwrite
    syncOverwrite: {
      title: '🔄 Ghi đè dữ liệu',
      icon: '🔄',
      variant: 'warning',
      warning: 'Dữ liệu trên Google Sheets sẽ ghi đè lên dữ liệu hiện tại. Bạn có chắc chắn?'
    },
    
    // Delete all expenses
    deleteAllExpenses: {
      title: '🗑️ Xóa tất cả khoản chi',
      icon: '🗑️',
      variant: 'danger',
      warning: 'Sẽ xóa tất cả khoản chi và reset số dư về 0.'
    },
    
    // Reset settlement status
    resetSettlements: {
      title: '🔄 Reset thanh toán',
      icon: '🔄',
      variant: 'warning',
      warning: 'Sẽ đánh dấu tất cả giao dịch về trạng thái "chờ thanh toán".'
    }
  };

  // ===== INITIALIZATION =====
  function initialize() {
    if (initialized) return;
    console.log('[Confirm] Component initialized');
  }

  // ===== SHOW CONFIRM =====
  function show(config) {
    const {
      type = 'custom',
      title = 'Xác nhận',
      message = 'Bạn có chắc chắn?',
      confirmText = 'Xác nhận',
      cancelText = 'Hủy',
      variant = 'danger', // 'danger' | 'warning' | 'info'
      onConfirm = null,
      onCancel = null,
      showWarning = false,
      warningText = '',
      inputField = null // { placeholder, type, required }
    } = config;

    // Get preset config if type is preset
    const preset = CONFIRM_TYPES[type] || {};
    
    const finalConfig = {
      title: title || preset.title || 'Xác nhận',
      icon: preset.icon || '⚠️',
      message: message,
      confirmText: confirmText || preset.confirmText || 'Xác nhận',
      cancelText: cancelText || 'Hủy',
      variant: variant || preset.variant || 'danger',
      onConfirm: onConfirm,
      onCancel: onCancel,
      showWarning: showWarning || !!preset.warning,
      warningText: warningText || preset.warning || '',
      inputField: inputField
    };

    return new Promise((resolve) => {
      MODAL.open('deleteConfirm', {
        type: 'custom',
        ...finalConfig,
        onConfirm: () => {
          if (finalConfig.onConfirm) finalConfig.onConfirm();
          resolve(true);
        },
        cancelText: finalConfig.cancelText,
        variant: finalConfig.variant
      });
    });
  }

  // ===== CONVENIENCE METHODS =====
  function confirmDeleteMember(memberId, memberName, payerExpenses = []) {
    if (payerExpenses.length > 0) {
      // Blocking case
      const expenseList = payerExpenses.map(e => 
        `• ${e.name} (${UTILS.formatVND(e.amount)})`
      ).join('\n');
      
      return show({
        type: 'deleteMember',
        title: 'Không thể xóa',
        message: `${memberName} là người thanh toán của ${payerExpenses.length} khoản chi:\n${expenseList}\n\nVui lòng xóa hoặc chuyển nhượng các khoản chi này trước.`,
        confirmText: 'Đã hiểu',
        variant: 'warning',
        onConfirm: () => {} // Just close
      });
    }

    return show({
      type: 'deleteMember',
      title: 'Xóa thành viên',
      message: `Bạn có chắc muốn xóa "${memberName}"?`,
      confirmText: 'Xóa',
      variant: 'danger',
      onConfirm: () => MEMBERS.deleteMember(memberId)
    });
  }

  function confirmDeleteExpense(expenseId, expenseName) {
    return show({
      type: 'deleteExpense',
      title: 'Xóa khoản chi',
      message: `Bạn có chắc muốn xóa "${expenseName}"? Hành động này không thể hoàn tác.`,
      confirmText: 'Xóa',
      variant: 'danger',
      onConfirm: () => EXPENSES.confirmDeleteExpense(expenseId)
    });
  }

  function confirmClearAllData() {
    return show({
      type: 'clearAllData',
      message: 'Bạn có CHẮC CHẮN muốn xóa TOÀN BỘ dữ liệu?\n\n• Tất cả thành viên\n• Tất cả khoản chi\n• Lịch sử thanh toán\n• Cài đặt nhóm\n\n⚠️ HÀNH ĐỘNG NÀY KHÔNG THỂ HOÀN TÁC!',
      confirmText: 'Xóa tất cả',
      cancelText: 'Hủy',
      variant: 'danger',
      showWarning: true,
      warningText: 'Dữ liệu sẽ bị xóa vĩnh viễn. Hãy xuất backup trước nếu cần.',
      onConfirm: () => {
        STORAGE.clearData();
        STATE.reset();
        STATE.showToast('Đã xóa toàn bộ dữ liệu', 'success');
      }
    });
  }

  function confirmRestoreMember(memberId, memberName) {
    return show({
      type: 'restoreMember',
      message: `Khôi phục "${memberName}" về trạng thái hoạt động?`,
      confirmText: 'Khôi phục',
      variant: 'warning',
      onConfirm: () => MEMBERS.restoreMember(memberId)
    });
  }

  function confirmLeaveGroup() {
    return show({
      type: 'leaveGroup',
      message: 'Bạn có chắc muốn rời khỏi nhóm? Dữ liệu của bạn sẽ bị ẩn nhưng không bị xóa.',
      confirmText: 'Rời nhóm',
      variant: 'warning',
      onConfirm: () => {
        // Logic to leave group
        STATE.showToast('Tính năng đang phát triển', 'info');
      }
    });
  }

  function confirmSyncOverwrite() {
    return show({
      type: 'syncOverwrite',
      message: 'Dữ liệu trên Google Sheets sẽ GHI ĐÈ lên dữ liệu hiện tại trên thiết bị này.\n\nCác thay đổi chưa đồng bộ sẽ bị mất.',
      confirmText: 'Tiếp tục',
      cancelText: 'Hủy',
      variant: 'warning',
      showWarning: true,
      warningText: 'Hãy chắc chắn rằng dữ liệu trên Sheets là mới nhất.',
      onConfirm: () => SYNC.pushToSheets()
    });
  }

  function confirmDeleteAllExpenses() {
    return show({
      type: 'deleteAllExpenses',
      message: 'Sẽ xóa TẤT CẢ khoản chi và reset số dư về 0.\nThành viên sẽ được giữ lại.',
      confirmText: 'Xóa tất cả',
      variant: 'danger',
      showWarning: true,
      warningText: 'Hành động không thể hoàn tác. Hãy xuất backup trước.',
      onConfirm: () => {
        STATE.data.expenses.forEach(e => STATE.deleteExpense(e.id));
        STATE.showToast('Đã xóa tất cả khoản chi', 'success');
      }
    });
  }

  function confirmResetSettlements() {
    return show({
      type: 'resetSettlements',
      message: 'Sẽ đánh dấu tất cả giao dịch thanh toán về trạng thái "chờ thanh toán".',
      confirmText: 'Reset',
      variant: 'warning',
      showWarning: true,
      warningText: 'Lịch sử xác nhận thanh toán sẽ bị mất.',
      onConfirm: () => SETTLEMENT.markAllPending()
    });
  }

  // ===== CUSTOM INPUT CONFIRM =====
  function confirmWithInput(config) {
    const {
      title = 'Nhập thông tin',
      message = '',
      placeholder = 'Nhập...',
      type = 'text',
      required = true,
      confirmText = 'Xác nhận',
      onConfirm = null
    } = config;

    return new Promise((resolve) => {
      const inputId = `confirm-input-${UTILS.generateId('input')}`;
      
      const customHTML = `
        <div class="confirm-input-wrapper">
          <p class="confirm-message">${escapeHtml(message)}</p>
          <input 
            type="${type}" 
            id="confirm-input-field" 
            class="form-input" 
            placeholder="${escapeHtml(placeholder)}"
            ${required ? 'required' : ''}
            autocomplete="off"
          >
        </div>
      `;

      MODAL.open('deleteConfirm', {
        type: 'custom',
        title,
        message: customHTML,
        confirmText,
        cancelText: 'Hủy',
        variant: 'info',
        onConfirm: () => {
          const input = document.getElementById('confirm-input-field');
          const value = input?.value || '';
          
          if (required && !value.trim()) {
            input.focus();
            input.reportValidity();
            return false; // Prevent close
          }
          
          if (onConfirm) onConfirm(value);
          resolve(value);
        }
      });

      // Focus input after modal opens
      setTimeout(() => {
        const input = document.getElementById('confirm-input-field');
        if (input) input.focus();
      }, 100);
    });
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
    // Convenience
    confirmDeleteMember,
    confirmDeleteExpense,
    confirmClearAllData,
    confirmRestoreMember,
    confirmLeaveGroup,
    confirmSyncOverwrite,
    confirmDeleteAllExpenses,
    confirmResetSettlements,
    confirmWithInput
  };
})();

// Global access
window.CONFIRM = CONFIRM;

if (typeof module !== 'undefined' && module.exports) {
  module.exports = CONFIRM;
}