/**
 * ============================================
   EXPENSE SPLITTER - VALIDATION
   Validates member, expense, and cross-field data
   ============================================
 */

const VALIDATION = (function() {
  'use strict';

  // ===== VALIDATION RESULT =====
  function createResult(valid, errors = [], warnings = []) {
    return {
      valid,
      errors: Array.isArray(errors) ? errors : [errors].filter(Boolean),
      warnings: Array.isArray(warnings) ? warnings : [warnings].filter(Boolean),
      hasErrors: () => errors.length > 0,
      hasWarnings: () => warnings.length > 0,
      getAllMessages: () => [...errors, ...warnings]
    };
  }

  // ===== COMMON RULES =====
  const rules = {
    required: (value, fieldName = 'Trường này') => {
      if (value === null || value === undefined || value === '') {
        return `${fieldName} không được để trống`;
      }
      if (typeof value === 'string' && value.trim() === '') {
        return `${fieldName} không được chỉ chứa khoảng trắng`;
      }
      return null;
    },

    minLength: (value, min, fieldName = 'Trường này') => {
      if (!value) return null;
      if (String(value).length < min) {
        return `${fieldName} phải có ít nhất ${min} ký tự`;
      }
      return null;
    },

    maxLength: (value, max, fieldName = 'Trường này') => {
      if (!value) return null;
      if (String(value).length > max) {
        return `${fieldName} không được vượt quá ${max} ký tự`;
      }
      return null;
    },

    pattern: (value, regex, fieldName = 'Trường này', message = 'Định dạng không hợp lệ') => {
      if (!value) return null;
      if (!regex.test(value)) {
        return `${fieldName}: ${message}`;
      }
      return null;
    },

    range: (value, min, max, fieldName = 'Trường này') => {
      if (value === null || value === undefined || value === '') return null;
      const num = Number(value);
      if (isNaN(num)) return `${fieldName} phải là số`;
      if (num < min) return `${fieldName} phải lớn hơn hoặc bằng ${min}`;
      if (num > max) return `${fieldName} phải nhỏ hơn hoặc bằng ${max}`;
      return null;
    },

    integer: (value, fieldName = 'Trường này') => {
      if (!value && value !== 0) return null;
      if (!Number.isInteger(Number(value))) {
        return `${fieldName} phải là số nguyên`;
      }
      return null;
    },

    positive: (value, fieldName = 'Trường này') => {
      if (!value && value !== 0) return null;
      const num = Number(value);
      if (isNaN(num) || num <= 0) {
        return `${fieldName} phải lớn hơn 0`;
      }
      return null;
    },

    enum: (value, allowedValues, fieldName = 'Trường này') => {
      if (!value) return null;
      if (!allowedValues.includes(value)) {
        return `${fieldName} phải là một trong: ${allowedValues.join(', ')}`;
      }
      return null;
    },

    date: (value, fieldName = 'Ngày') => {
      if (!value) return null;
      const date = new Date(value);
      if (isNaN(date.getTime())) {
        return `${fieldName} không hợp lệ`;
      }
      return null;
    },

    dateRange: (value, minDate, maxDate, fieldName = 'Ngày') => {
      if (!value) return null;
      const date = new Date(value);
      if (isNaN(date.getTime())) return `${fieldName} không hợp lệ`;
      
      if (minDate && date < new Date(minDate)) {
        return `${fieldName} không được trước ${UTILS.formatDate(minDate)}`;
      }
      if (maxDate && date > new Date(maxDate)) {
        return `${fieldName} không được sau ${UTILS.formatDate(maxDate)}`;
      }
      return null;
    },

    unique: (value, existingItems, getKey, fieldName = 'Trường này', currentId = null) => {
      if (!value) return null;
      const duplicate = existingItems.find(item => 
        item.id !== currentId && 
        getKey(item).toLowerCase() === String(value).toLowerCase()
      );
      if (duplicate) {
        return `${fieldName} "${value}" đã tồn tại`;
      }
      return null;
    }
  };

  // ===== MEMBER VALIDATION =====
  function validateMember(memberData, existingMembers = [], currentId = null) {
    const errors = [];
    const warnings = [];

    // Name
    const nameError = rules.required(memberData.name, 'Tên thành viên');
    if (nameError) errors.push(nameError);
    else {
      const lenError = rules.maxLength(memberData.name, CONFIG.app.maxMemberNameLength, 'Tên thành viên');
      if (lenError) errors.push(lenError);
      
      const dupError = rules.unique(memberData.name, existingMembers, m => m.name, 'Tên thành viên', currentId);
      if (dupError) errors.push(dupError);
    }

    // Status
    if (memberData.status) {
      const statusError = rules.enum(memberData.status, ['active', 'inactive', 'deleted'], 'Trạng thái');
      if (statusError) errors.push(statusError);
    }

    // Joined date
    if (memberData.joinedDate) {
      const dateError = rules.date(memberData.joinedDate, 'Ngày tham gia');
      if (dateError) errors.push(dateError);
      else {
        const futureError = rules.dateRange(memberData.joinedDate, null, UTILS.getTodayISO(), 'Ngày tham gia');
        if (futureError) warnings.push(futureError);
      }
    }

    // Color
    if (memberData.color) {
      const colorError = rules.pattern(memberData.color, /^#[0-9A-Fa-f]{6}$/, 'Màu', 'Màu phải là mã hex (ví dụ: #7C3AED)');
      if (colorError) errors.push(colorError);
    }

    return createResult(errors.length === 0, errors, warnings);
  }

  // ===== EXPENSE VALIDATION =====
  function validateExpense(expenseData, existingMembers = [], existingExpenses = [], currentId = null) {
    const errors = [];
    const warnings = [];

    // Name
    const nameError = rules.required(expenseData.name, 'Tên khoản chi');
    if (nameError) errors.push(nameError);
    else {
      const lenError = rules.maxLength(expenseData.name, CONFIG.app.maxExpenseNameLength, 'Tên khoản chi');
      if (lenError) errors.push(lenError);
    }

    // Amount
    const amountError = rules.required(expenseData.amount, 'Số tiền');
    if (amountError) errors.push(amountError);
    else {
      const intError = rules.integer(expenseData.amount, 'Số tiền');
      if (intError) errors.push(intError);
      else {
        const posError = rules.positive(expenseData.amount, 'Số tiền');
        if (posError) errors.push(posError);
        else {
          const rangeError = rules.range(expenseData.amount, 1, CONFIG.app.maxExpenseAmount, 'Số tiền');
          if (rangeError) errors.push(rangeError);
        }
      }
    }

    // Payer ID
    const payerError = rules.required(expenseData.payerId, 'Người thanh toán');
    if (payerError) errors.push(payerError);
    else {
      const payerExists = existingMembers.some(m => m.id === expenseData.payerId && m.status === 'active');
      if (!payerExists) {
        errors.push('Người thanh toán không hợp lệ hoặc đã bị xóa');
      }
    }

    // Participant IDs
    if (!expenseData.participantIds || !Array.isArray(expenseData.participantIds)) {
      errors.push('Danh sách người chia không hợp lệ');
    } else if (expenseData.participantIds.length === 0) {
      errors.push('Phải có ít nhất 1 người chia');
    } else {
      // Check all participants exist and are active
      const invalidParticipants = expenseData.participantIds.filter(pid => 
        !existingMembers.some(m => m.id === pid && m.status === 'active')
      );
      if (invalidParticipants.length > 0) {
        errors.push(`Có ${invalidParticipants.length} người chia không hợp lệ`);
      }

      // Payer must be in participants (business rule)
      if (!expenseData.participantIds.includes(expenseData.payerId)) {
        errors.push('Người thanh toán phải nằm trong danh sách người chia');
      }
    }

    // Date
    const dateError = rules.required(expenseData.date, 'Ngày chi');
    if (dateError) errors.push(dateError);
    else {
      const dateValidError = rules.date(expenseData.date, 'Ngày chi');
      if (dateValidError) errors.push(dateValidError);
      else {
        const futureError = rules.dateRange(expenseData.date, null, UTILS.getTodayISO(), 'Ngày chi');
        if (futureError) warnings.push(futureError);
      }
    }

    // Category
    if (expenseData.category) {
      const categoryKeys = Object.keys(CONFIG.app.categories);
      const catError = rules.enum(expenseData.category, categoryKeys, 'Danh mục');
      if (catError) errors.push(catError);
    }

    // Note
    if (expenseData.note) {
      const noteError = rules.maxLength(expenseData.note, CONFIG.app.maxNoteLength, 'Ghi chú');
      if (noteError) errors.push(noteError);
    }

    // Duplicate check (same name, amount, payer, date)
    if (existingExpenses.length > 0) {
      const duplicate = existingExpenses.find(e => 
        e.id !== currentId &&
        e.name === expenseData.name &&
        e.amount === expenseData.amount &&
        e.payerId === expenseData.payerId &&
        e.date === expenseData.date
      );
      if (duplicate) {
        warnings.push('Có khoản chi trùng lặp khả nghi (cùng tên, tiền, người trả, ngày)');
      }
    }

    return createResult(errors.length === 0, errors, warnings);
  }

  // ===== GROUP VALIDATION =====
  function validateGroup(groupData) {
    const errors = [];
    const warnings = [];

    const nameError = rules.required(groupData.name, 'Tên nhóm');
    if (nameError) errors.push(nameError);
    else {
      const lenError = rules.maxLength(groupData.name, 100, 'Tên nhóm');
      if (lenError) errors.push(lenError);
    }

    return createResult(errors.length === 0, errors, warnings);
  }

  // ===== SETTINGS VALIDATION =====
  function validateSettings(settingsData) {
    const errors = [];
    const warnings = [];

    if (settingsData.syncIntervalMinutes !== undefined) {
      const rangeError = rules.range(settingsData.syncIntervalMinutes, 0, 1440, 'Khoảng thời gian sync');
      if (rangeError) errors.push(rangeError);
    }

    if (settingsData.theme) {
      const themeError = rules.enum(settingsData.theme, ['dark', 'light', 'system'], 'Theme');
      if (themeError) errors.push(themeError);
    }

    return createResult(errors.length === 0, errors, warnings);
  }

  // ===== CROSS-FIELD VALIDATION =====
  function validateCrossField(data) {
    const errors = [];
    const warnings = [];

    // Check if all participant IDs exist in members
    if (data.expenses && data.members) {
      const memberIds = new Set(data.members.filter(m => m.status === 'active').map(m => m.id));
      
      data.expenses.forEach((expense, index) => {
        if (expense.participantIds) {
          const missing = expense.participantIds.filter(pid => !memberIds.has(pid));
          if (missing.length > 0) {
            errors.push(`Khoản chi "${expense.name}": ${missing.length} người chia không tồn tại`);
          }
        }
      });
    }

    // Check financial integrity
    if (data.expenses && data.members) {
      const totals = calculateTotals(data);
      if (Math.abs(totals.totalPaid - totals.totalExpenses) > 0) {
        warnings.push(`Tổng đã trả (${UTILS.formatVND(totals.totalPaid)}) khác tổng chi tiêu (${UTILS.formatVND(totals.totalExpenses)})`);
      }
      if (Math.abs(totals.totalOwed - totals.totalExpenses) > 0) {
        warnings.push(`Tổng phải chịu (${UTILS.formatVND(totals.totalOwed)}) khác tổng chi tiêu (${UTILS.formatVND(totals.totalExpenses)})`);
      }
      if (Math.abs(totals.totalBalance) > 0) {
        warnings.push(`Tổng số dư không bằng 0: ${UTILS.formatVNDWithSign(totals.totalBalance)}`);
      }
    }

    return createResult(errors.length === 0, errors, warnings);
  }

  // Helper for cross-field validation
  function calculateTotals(data) {
    let totalExpenses = 0;
    let totalPaid = 0;
    let totalOwed = 0;

    if (data.expenses) {
      totalExpenses = data.expenses.reduce((sum, e) => sum + (e.amount || 0), 0);
    }

    if (data.members && data.expenses) {
      data.members.forEach(member => {
        // Paid
        const memberPaid = data.expenses
          .filter(e => e.payerId === member.id)
          .reduce((sum, e) => sum + (e.amount || 0), 0);
        totalPaid += memberPaid;

        // Owed
        let memberOwed = 0;
        data.expenses.forEach(expense => {
          if (expense.participantIds?.includes(member.id)) {
            const share = Math.floor(expense.amount / expense.participantIds.length);
            const remainder = expense.amount % expense.participantIds.length;
            const participantIndex = expense.participantIds.indexOf(member.id);
            memberOwed += share + (participantIndex < remainder ? 1 : 0);
          }
        });
        totalOwed += memberOwed;
      });
    }

    return {
      totalExpenses,
      totalPaid,
      totalOwed,
      totalBalance: totalPaid - totalOwed
    };
  }

  // ===== FORM VALIDATION HELPERS =====
  function validateField(fieldName, value, context = {}) {
    const rules = {
      memberName: () => validateMember({ name: value }, context.existingMembers || [], context.currentId),
      expenseName: () => rules.required(value, 'Tên khoản chi') || rules.maxLength(value, 100, 'Tên khoản chi'),
      expenseAmount: () => rules.required(value, 'Số tiền') || rules.positive(value, 'Số tiền') || rules.range(value, 1, 999999999, 'Số tiền'),
      expensePayer: () => rules.required(value, 'Người thanh toán'),
      expenseParticipants: () => {
        if (!value || !Array.isArray(value) || value.length === 0) {
          return createResult(false, ['Phải có ít nhất 1 người chia']);
        }
        return createResult(true);
      },
      expenseDate: () => rules.required(value, 'Ngày chi') || rules.date(value, 'Ngày chi'),
      groupName: () => rules.required(value, 'Tên nhóm') || rules.maxLength(value, 100, 'Tên nhóm'),
    };

    const validator = rules[fieldName];
    if (validator) return validator();
    return createResult(true);
  }

  // ===== REAL-TIME VALIDATION =====
  function createFieldValidator(fieldName, getContext) {
    return function(value) {
      const context = getContext ? getContext() : {};
      return validateField(fieldName, value, context);
    };
  }

  // ===== EXPORT =====
  return {
    // Core
    createResult,
    rules,
    
    // Entity validation
    validateMember,
    validateExpense,
    validateGroup,
    validateSettings,
    
    // Cross-field
    validateCrossField,
    calculateTotals,
    
    // Form helpers
    validateField,
    createFieldValidator,
    
    // Constants
    CONFIG: CONFIG.app
  };
})();

// Global access
window.VALIDATION = VALIDATION;

// Export for modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = VALIDATION;
}