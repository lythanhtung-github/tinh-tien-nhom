/**
 * ============================================
   EXPENSE SPLITTER - MEMBERS MODULE
   CRUD operations for members with color assignment
   ============================================
 */

const MEMBERS = (function() {
  'use strict';

  // ===== PRIVATE STATE =====
  let initialized = false;

  // ===== INITIALIZATION =====
  function initialize() {
    if (initialized) return;
    
    // Subscribe to state changes
    STATE.subscribe('members', onMembersChange);
    STATE.subscribe('data.members', onDataMembersChange);
    
    initialized = true;
    console.log('[Members] Module initialized');
  }

  function onMembersChange(members) {
    // Trigger re-render of member-related UI
    renderMemberList();
    renderParticipantSelector();
    renderMemberSummary();
  }

  function onDataMembersChange(dataMembers) {
    // Sync UI state with data
  }

  // ===== MEMBER CRUD =====
  function addMember(name, options = {}) {
    // Validate
    const validation = VALIDATION.validateMember({ name }, STATE.members);
    if (!validation.valid) {
      STATE.showToast(validation.errors.join(', '), 'error');
      return null;
    }

    // Generate color
    const colorObj = STATE.getNextMemberColor();
    
    const member = {
      name: name.trim(),
      joinedDate: options.joinedDate || UTILS.getTodayISO(),
      status: 'active',
      avatarUrl: options.avatarUrl || null,
      color: colorObj.hex,
      colorGradient: colorObj.gradient
    };

    const newMember = STATE.addMember(member);
    if (newMember) {
      STATE.showToast(`Đã thêm thành viên: ${newMember.name}`, 'success');
      
      // Update participant selectors
      updateParticipantSelectors();
      
      // Close modal if open
      STATE.closeModal();
      
      return newMember;
    }
    return null;
  }

  function updateMember(memberId, updates) {
    // Validate name if being updated
    if (updates.name) {
      const validation = VALIDATION.validateMember(
        { name: updates.name }, 
        STATE.members, 
        memberId
      );
      if (!validation.valid) {
        STATE.showToast(validation.errors.join(', '), 'error');
        return false;
      }
    }

    const success = STATE.updateMember(memberId, updates);
    if (success) {
      STATE.showToast('Đã cập nhật thành viên', 'success');
      STATE.closeModal();
    }
    return success;
  }

  function deleteMember(memberId) {
    // Check if member is payer of any expense
    const payerExpenses = STATE.expenses.filter(e => e.payerId === memberId);
    if (payerExpenses.length > 0) {
      // Show blocking modal
      showDeleteBlockModal(memberId, payerExpenses);
      return false;
    }

    // Check if member is participant
    const participantExpenses = STATE.expenses.filter(e => 
      e.participantIds?.includes(memberId)
    );

    if (participantExpenses.length > 0) {
      // Confirm deletion with warning
      STATE.openModal('deleteConfirm', {
        type: 'member',
        memberId,
        title: 'Xóa thành viên',
        message: `Thành viên này tham gia ${participantExpenses.length} khoản chi. Nếu xóa, họ sẽ bị loại khỏi các khoản chi đó và số tiền sẽ được tính lại.`,
        confirmText: 'Xóa và loại khỏi khoản chi',
        onConfirm: () => confirmDeleteMember(memberId)
      });
      return false;
    }

    // No expenses, safe to delete
    return confirmDeleteMember(memberId);
  }

  function confirmDeleteMember(memberId) {
    const member = STATE.members.find(m => m.id === memberId);
    const name = member?.name || 'Thành viên';
    
    const success = STATE.deleteMember(memberId, false); // Soft delete
    if (success) {
      STATE.showToast(`Đã xóa: ${name}`, 'success');
      updateParticipantSelectors();
    }
    return success;
  }

  function restoreMember(memberId) {
    const success = STATE.restoreMember(memberId);
    if (success) {
      STATE.showToast('Đã khôi phục thành viên', 'success');
    }
    return success;
  }

  function showDeleteBlockModal(memberId, payerExpenses) {
    const member = STATE.members.find(m => m.id === memberId);
    const name = member?.name || 'Thành viên';
    
    const expenseList = payerExpenses.map(e => 
      `• ${e.name} (${UTILS.formatVND(e.amount)})`
    ).join('\n');
    
    STATE.openModal('deleteConfirm', {
      type: 'member',
      memberId,
      title: 'Không thể xóa',
      message: `${name} là người thanh toán của ${payerExpenses.length} khoản chi:\n${expenseList}\n\nVui lòng xóa hoặc chuyển nhượng các khoản chi này trước.`,
      confirmText: 'Đã hiểu',
      variant: 'warning',
      onConfirm: () => STATE.closeModal()
    });
  }

  // ===== BULK ACTIONS =====
  function selectAllMembers() {
    STATE.selectAllMembers();
  }

  function clearMemberSelection() {
    STATE.clearMemberSelection();
  }

  function deleteSelectedMembers() {
    const selectedIds = Array.from(STATE.ui.selectedMemberIds);
    if (selectedIds.length === 0) {
      STATE.showToast('Chưa chọn thành viên nào', 'warning');
      return;
    }

    let successCount = 0;
    selectedIds.forEach(id => {
      const success = confirmDeleteMember(id);
      if (success) successCount++;
    });
    
    STATE.clearMemberSelection();
    STATE.showToast(`Đã xóa ${successCount}/${selectedIds.length} thành viên`, 'success');
  }

  // ===== COLOR MANAGEMENT =====
  function updateMemberColor(memberId, colorHex) {
    const colorObj = CONFIG.memberColors.find(c => c.hex === colorHex);
    if (!colorObj) return false;
    
    return STATE.updateMember(memberId, {
      color: colorObj.hex,
      colorGradient: colorObj.gradient
    });
  }

  function getAvailableColors() {
    const usedColors = new Set(STATE.members.map(m => m.color).filter(Boolean));
    return CONFIG.memberColors.map(c => ({
      ...c,
      used: usedColors.has(c.hex)
    }));
  }

  // ===== PARTICIPANT SELECTOR SYNC =====
  function updateParticipantSelectors() {
    // This will be called by render system
    STATE.updateState('ui.expenseForm.participantIds', current => {
      // Ensure payer is in participants
      const payerId = STATE.ui.expenseForm.payerId;
      const participantIds = new Set(current || []);
      
      if (participantIds.size === 0) {
        // Auto-select all active members
        STATE.members.forEach(m => participantIds.add(m.id));
      }
      
      if (STATE.ui.expenseForm.payerId) {
        participantIds.add(STATE.ui.expenseForm.payerId);
      }
      
      return Array.from(participantIds);
    });
  }

  function toggleParticipantSelection(memberId) {
    const current = STATE.ui.expenseForm.participantIds || [];
    const newSet = new Set(current);
    
    if (newSet.has(memberId)) {
      newSet.delete(memberId);
    } else {
      newSet.add(memberId);
    }
    
    STATE.updateExpenseForm('participantIds', Array.from(newSet));
  }

  function selectAllParticipants() {
    const allIds = STATE.members.map(m => m.id);
    STATE.updateExpenseForm('participantIds', allIds);
  }

  function clearParticipantSelection() {
    STATE.updateExpenseForm('participantIds', []);
  }

  function setPayer(payerId) {
    STATE.updateExpenseForm('payerId', payerId);
    // Ensure payer is in participants
    const current = STATE.ui.expenseForm.participantIds || [];
    if (!current.includes(payerId)) {
      STATE.updateExpenseForm('participantIds', [...current, payerId]);
    }
  }

  // ===== RENDER HELPERS =====
  function renderMemberList() {
    // Triggered by state subscription
    // Actual rendering done by RENDER module
    if (window.RENDER) {
      RENDER.renderMemberList();
    }
  }

  function renderParticipantSelector() {
    if (window.RENDER) {
      RENDER.renderParticipantSelector();
    }
  }

  function renderMemberSummary() {
    if (window.RENDER) {
      RENDER.renderMemberSummary();
    }
  }

  function renderMemberColorPicker(memberId) {
    if (window.RENDER) {
      RENDER.renderMemberColorPicker(memberId);
    }
  }

  // ===== UTILITY =====
  function getMemberById(id) {
    return STATE.members.find(m => m.id === id);
  }

  function getActiveMembers() {
    return STATE.members.filter(m => m.status === 'active');
  }

  function getMemberCount() {
    return STATE.members.filter(m => m.status === 'active').length;
  }

  function getDeletedMembers() {
    return STATE.data?.members.filter(m => m.status === 'deleted') || [];
  }

  // ===== EXPORT =====
  return {
    initialize,
    addMember,
    updateMember,
    deleteMember,
    confirmDeleteMember,
    restoreMember,
    selectAllMembers,
    clearMemberSelection,
    deleteSelectedMembers,
    updateMemberColor,
    getAvailableColors,
    updateParticipantSelectors,
    toggleParticipantSelection,
    selectAllParticipants,
    clearParticipantSelection,
    setPayer,
    getMemberById,
    getActiveMembers,
    getMemberCount,
    getDeletedMembers
  };
})();

// Auto-initialize when state is ready
if (typeof window !== 'undefined') {
  window.MEMBERS = MEMBERS;
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = MEMBERS;
}