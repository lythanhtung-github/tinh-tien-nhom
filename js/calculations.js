/**
 * ============================================
   EXPENSE SPLITTER - CALCULATIONS ENGINE
   Core algorithms for expense splitting, balances, and settlements
   ============================================
 */

const CALCULATIONS = (function() {
  'use strict';

  // ===== EQUAL SPLIT ALGORITHM =====
  /**
   * Chia đều số tiền cho danh sách người tham gia
   * Xử lý phần dư bằng cách phân bổ +1 cho người đầu tiên
   * 
   * @param {number} amount - Số tiền nguyên (VND)
   * @param {string[]} participantIds - Mảng ID người tham gia
   * @returns {Map<string, number>} Map<memberId, shareAmount>
   */
  function calculateEqualSplit(amount, participantIds) {
    if (!participantIds || participantIds.length === 0) {
      return new Map();
    }

    const n = participantIds.length;
    const baseShare = Math.floor(amount / n);
    const remainder = amount % n; // Phần dư (0 đến n-1)

    const shares = new Map();
    
    participantIds.forEach((memberId, index) => {
      // Phân bổ phần dư cho những người đầu tiên (index < remainder)
      shares.set(memberId, baseShare + (index < remainder ? 1 : 0));
    });

    // Verify: tổng shares = amount
    const total = Array.from(shares.values()).reduce((sum, val) => sum + val, 0);
    
    if (CONFIG.dev.debug) {
      console.assert(total === amount, 
        `Split error: total=${total} !== amount=${amount}, participants=${participantIds.length}, baseShare=${Math.floor(amount/participantIds.length)}, remainder=${amount%participantIds.length}`);
    }

    return shares;
  }

  // ===== PAID CALCULATION =====
  /**
   * Tính tổng tiền một thành viên đã trả
   * 
   * @param {Object[]} expenses - Danh sách khoản chi
   * @param {string} memberId - ID thành viên
   * @returns {number} Tổng tiền đã trả
   */
  function calculatePaid(expenses, memberId) {
    if (!expenses || !memberId) return 0;
    
    return expenses
      .filter(e => e.payerId === memberId)
      .reduce((sum, e) => sum + (e.amount || 0), 0);
  }

  // ===== OWED CALCULATION =====
  /**
   * Tính tổng tiền một thành viên phải chịu (theo các khoản chi họ tham gia)
   * 
   * @param {Object[]} expenses - Danh sách khoản chi
   * @param {string} memberId - ID thành viên
   * @returns {number} Tổng tiền phải chịu
   */
  function calculateOwed(expenses, memberId) {
    if (!expenses || !memberId) return 0;
    
    let total = 0;
    
    expenses.forEach(expense => {
      if (expense.participantIds?.includes(memberId)) {
        const shares = calculateEqualSplit(expense.amount, expense.participantIds);
        total += shares.get(memberId) || 0;
      }
    });
    
    return total;
  }

  // ===== BALANCE CALCULATION =====
  /**
   * Tính số dư của thành viên
   * 
   * @param {number} paid - Tiền đã trả
   * @param {number} owed - Tiền phải chịu
   * @returns {number} Số dư (paid - owed)
   *   > 0: Được nhận lại (Creditor)
   *   < 0: Phải trả thêm (Debtor)
   *   = 0: Đã cân bằng
   */
  function calculateBalance(paid, owed) {
    return paid - owed;
  }

  // ===== MEMBER SUMMARY =====
  /**
   * Tính summary đầy đủ cho một thành viên
   * 
   * @param {Object[]} expenses - Danh sách khoản chi
   * @param {string} memberId - ID thành viên
   * @returns {Object} { paid, owed, balance }
   */
  function calculateMemberSummary(expenses, memberId) {
    const paid = calculatePaid(expenses, memberId);
    const owed = calculateOwed(expenses, memberId);
    const balance = calculateBalance(paid, owed);
    
    return {
      memberId,
      paid,
      owed,
      balance,
      isCreditor: balance > 0,
      isDebtor: balance < 0,
      isBalanced: balance === 0
    };
  }

  // ===== ALL MEMBERS SUMMARY =====
  /**
   * Tính summary cho tất cả thành viên
   * 
   * @param {Object[]} expenses - Danh sách khoản chi
   * @param {Object[]} members - Danh sách thành viên (chỉ active)
   * @returns {Object[]} Mảng summary theo thứ tự members
   */
  function calculateAllSummaries(expenses, members) {
    return members
      .filter(m => m.status === 'active')
      .map(member => ({
        ...calculateMemberSummary(expenses, member.id),
        name: member.name,
        color: member.color,
        avatarUrl: member.avatarUrl
      }));
  }

  // ===== GROUP TOTALS =====
  /**
   * Tính tổng quan nhóm
   * 
   * @param {Object[]} expenses - Danh sách khoản chi
   * @param {Object[]} members - Danh sách thành viên
   * @returns {Object} { totalExpenses, totalPaid, totalOwed, totalBalance, expenseCount, memberCount }
   */
  function calculateGroupTotals(expenses, members) {
    const activeMembers = members.filter(m => m.status === 'active');
    const summaries = calculateAllSummaries(expenses, activeMembers);
    
    const totalExpenses = expenses.reduce((sum, e) => sum + (e.amount || 0), 0);
    const totalPaid = summaries.reduce((sum, s) => sum + s.paid, 0);
    const totalOwed = summaries.reduce((sum, s) => sum + s.owed, 0);
    const totalBalance = summaries.reduce((sum, s) => sum + s.balance, 0);
    
    return {
      totalExpenses,
      totalPaid,
      totalOwed,
      totalBalance,
      expenseCount: expenses.length,
      memberCount: activeMembers.length,
      summaries
    };
  }

  // ===== SETTLEMENT OPTIMIZATION (GREEDY ALGORITHM) =====
  /**
   * Tối ưu thanh toán - Greedy Algorithm
   * Mục tiêu: Giảm thiểu số giao dịch, đảm bảo mọi người về balance = 0
   * 
   * @param {Object[]} summaries - Mảng { memberId, name, balance, color, avatarUrl }
   * @returns {Object[]} Mảng giao dịch { fromMemberId, fromName, toMemberId, toName, amount, fromColor, toColor }
   */
  function calculateOptimalSettlements(summaries) {
    // Lọc những người có balance != 0
    const creditors = summaries
      .filter(s => s.balance > 0)
      .map(s => ({ ...s, remaining: s.balance }))
      .sort((a, b) => b.remaining - a.remaining); // Giảm dần (người được nhận nhiều nhất trước)

    const debtors = summaries
      .filter(s => s.balance < 0)
      .map(s => ({ ...s, remaining: Math.abs(s.balance) }))
      .sort((a, b) => b.remaining - a.remaining); // Giảm dần (người nợ nhiều nhất trước)

    const settlements = [];
    let i = 0, j = 0;

    while (i < creditors.length && j < debtors.length) {
      const creditor = creditors[i];
      const debtor = debtors[j];

      const amount = Math.min(creditor.remaining, debtor.remaining);

      settlements.push({
        fromMemberId: debtor.memberId,
        fromName: debtor.name,
        fromColor: debtor.color,
        fromAvatarUrl: debtor.avatarUrl,
        toMemberId: creditor.memberId,
        toName: creditor.name,
        toColor: creditor.color,
        toAvatarUrl: creditor.avatarUrl,
        amount: amount,
        status: 'pending' // 'pending' | 'completed'
      });

      creditor.remaining -= amount;
      debtor.remaining -= amount;

      if (creditor.remaining === 0) i++;
      if (debtor.remaining === 0) j++;
    }

    return settlements;
  }

  // ===== ALTERNATIVE SETTLEMENT (CIRCULAR) =====
  /**
   * Phương án thanh toán vòng tròn (không tối ưu số giao dịch nhưng "công bằng" tâm lý)
   * Không dùng mặc định, chỉ để tham khảo
   */
  function calculateCircularSettlements(summaries) {
    const sorted = [...summaries].sort((a, b) => a.balance - b.balance);
    const settlements = [];
    
    let left = 0;
    let right = sorted.length - 1;
    
    while (left < right) {
      const debtor = sorted[left];
      const creditor = sorted[right];
      
      if (debtor.balance >= 0 || creditor.balance <= 0) break;
      
      const amount = Math.min(Math.abs(debtor.balance), creditor.balance);
      
      settlements.push({
        fromMemberId: debtor.memberId,
        fromName: debtor.name,
        toMemberId: creditor.memberId,
        toName: creditor.name,
        amount: amount
      });
      
      debtor.balance += amount;
      creditor.balance -= amount;
      
      if (debtor.balance === 0) left++;
      if (creditor.balance === 0) right--;
    }
    
    return settlements;
  }

  // ===== EXPENSE DETAIL SHARES =====
  /**
   * Tính chi tiết shares cho một khoản chi (dùng cho modal chi tiết)
   * 
   * @param {Object} expense - Khoản chi
   * @param {Object[]} members - Danh sách thành viên
   * @returns {Object[]} Mảng { memberId, name, share, isPayer, color, avatarUrl }
   */
  function calculateExpenseShares(expense, members) {
    if (!expense || !expense.participantIds) return [];
    
    const shares = calculateEqualSplit(expense.amount, expense.participantIds);
    const memberMap = new Map(members.map(m => [m.id, m]));
    
    return expense.participantIds.map((memberId, index) => {
      const member = memberMap.get(memberId);
      const share = shares.get(memberId) || 0;
      
      return {
        memberId,
        name: member?.name || 'Unknown',
        share,
        isPayer: expense.payerId === memberId,
        isFirstParticipant: index === 0,
        color: member?.color,
        avatarUrl: member?.avatarUrl,
        // Phần dư được cộng cho người đầu tiên
        gotRemainder: index < (expense.amount % expense.participantIds.length)
      };
    });
  }

  // ===== FINANCIAL INTEGRITY CHECK =====
  /**
   * Kiểm tra toàn vẹn tài chính
   * 
   * @param {Object[]} expenses - Danh sách khoản chi
   * @param {Object[]} members - Danh sách thành viên
   * @returns {Object} { valid, errors, warnings }
   */
  function validateFinancialIntegrity(expenses, members) {
    const errors = [];
    const warnings = [];
    
    const totals = calculateGroupTotals(expenses, members);
    
    // Check 1: Tổng đã trả = Tổng chi tiêu
    if (totals.totalPaid !== totals.totalExpenses) {
      errors.push(`Financial mismatch: totalPaid (${totals.totalPaid}) !== totalExpenses (${totals.totalExpenses})`);
    }
    
    // Check 2: Tổng phải chịu = Tổng chi tiêu
    if (totals.totalOwed !== totals.totalExpenses) {
      errors.push(`Financial mismatch: totalOwed (${totals.totalOwed}) !== totalExpenses (${totals.totalExpenses})`);
    }
    
    // Check 3: Tổng số dư = 0
    if (totals.totalBalance !== 0) {
      errors.push(`Balance not zero: ${totals.totalBalance}`);
    }
    
    // Check 4: Settlements sum = positive balances
    const summaries = totals.summaries || [];
    const settlements = calculateOptimalSettlements(summaries);
    const settlementSum = settlements.reduce((sum, s) => sum + s.amount, 0);
    const positiveSum = summaries.filter(s => s.balance > 0).reduce((sum, s) => sum + s.balance, 0);
    
    if (settlementSum !== positiveSum) {
      errors.push(`Settlement sum (${settlementSum}) !== positive balances (${positiveSum})`);
    }
    
    return {
      valid: errors.length === 0,
      errors,
      warnings,
      totals
    };
  }

  // ===== SPLIT PREVIEW (For UI Preview) =====
  /**
   * Preview chia tiền trước khi lưu (dùng cho UI)
   */
  function previewSplit(amount, participantCount) {
    if (participantCount <= 0) return { baseShare: 0, remainder: 0, distribution: [] };
    
    const baseShare = Math.floor(amount / participantCount);
    const remainder = amount % participantCount;
    
    const distribution = [];
    for (let i = 0; i < participantCount; i++) {
      distribution.push(baseShare + (i < remainder ? 1 : 0));
    }
    
    return {
      baseShare,
      remainder,
      distribution,
      total: baseShare * participantCount + remainder
    };
  }

  // ===== EXPORT =====
  return {
    // Core algorithms
    calculateEqualSplit,
    calculatePaid,
    calculateOwed,
    calculateBalance,
    
    // Summaries
    calculateMemberSummary,
    calculateAllSummaries,
    calculateGroupTotals,
    
    // Settlement
    calculateOptimalSettlements,
    calculateCircularSettlements,
    
    // Expense details
    calculateExpenseShares,
    
    // Validation
    validateFinancialIntegrity,
    
    // Preview
    previewSplit
  };
})();

// Global access
window.CALCULATIONS = CALCULATIONS;

// Export for modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = CALCULATIONS;
}