/**
 * ============================================
   EXPENSE SPLITTER - RENDER ENGINE
   Central render orchestration for all UI components
   ============================================
 */

const RENDER = (function() {
  'use strict';

  // ===== PRIVATE STATE =====
  let initialized = false;

  // ===== INITIALIZATION =====
  function initialize() {
    if (initialized) return;
    
    // Subscribe to state changes
    STATE.subscribe('members', onMembersChange);
    STATE.subscribe('expenses', onExpensesChange);
    STATE.subscribe('memberSummaries', onSummariesChange);
    STATE.subscribe('groupTotals', onTotalsChange);
    STATE.subscribe('settlements', onSettlementsChange);
    STATE.subscribe('ui.expenseForm', onFormChange);
    STATE.subscribe('ui.syncStatus', onSyncStatusChange);
    STATE.subscribe('ui.toasts', onToastsChange);
    STATE.subscribe('ui.modalOpen', onModalChange);
    STATE.subscribe('ui.expenseFilter', onFilterChange);
    STATE.subscribe('ui.selectedMemberIds', onSelectionChange);
    
    initialized = true;
    console.log('[Render] Engine initialized');
  }

  // ===== STATE CHANGE HANDLERS =====
  function onMembersChange() {
    renderMemberList();
    renderParticipantSelector();
    renderPayerSelector();
    renderMemberSummary();
    renderMemberScroll();
  }

  function onExpensesChange() {
    renderExpenseList();
    renderExpenseSummary();
    renderSettlement();
  }

  function onSummariesChange() {
    renderSummaryCards();
    renderBalanceTable();
  }

  function onTotalsChange() {
    renderGroupTotals();
  }

  function onSettlementsChange() {
    renderSettlement();
  }

  function onFormChange() {
    renderExpenseForm();
  }

  function onSyncStatusChange() {
    renderSyncIndicator();
  }

  function onToastsChange() {
    TOAST.show(STATE.ui.toasts[STATE.ui.toasts.length - 1]?.message, 'info');
  }

  function onModalChange() {
    // Modal handled by MODAL component
  }

  function onFilterChange() {
    renderExpenseList();
  }

  function onSelectionChange() {
    renderMemberList(); // Update checkbox states
  }

  // ===== RENDER METHODS =====

  // ----- HEADER / GROUP NAME -----
  function renderHeader() {
    const groupName = STATE.ui.groupName || CONFIG.app.defaultGroupName;
    const el = document.getElementById('group-name');
    if (el) el.textContent = groupName;
  }

  // ----- SYNC INDICATOR -----
  function renderSyncIndicator() {
    const el = document.getElementById('sync-indicator');
    if (!el) return;

    const status = STATE.ui.syncStatus;
    const icons = {
      never: '⚫',
      pending: '🟡',
      synced: '🟢',
      error: '🔴',
      offline: '⚪'
    };
    
    const labels = {
      never: 'Chưa đồng bộ',
      pending: 'Đang đồng bộ...',
      synced: 'Đã đồng bộ',
      error: 'Lỗi đồng bộ',
      offline: 'Ngo tuyến'
    };

    el.innerHTML = `<span class="sync-dot">${icons[status] || '⚫'}</span>`;
    el.title = `Đồng bộ: ${labels[status] || status}`;
    el.className = `sync-indicator ${status}`;
  }

  // ----- MEMBER LIST (Sidebar) -----
  function renderMemberList() {
    const container = document.getElementById('member-list');
    if (!container) return;

    const members = STATE.members;
    const selectedIds = STATE.ui.selectedMemberIds;
    const isSelectionMode = STATE.ui.modalOpen === 'addExpense' || STATE.ui.modalOpen === 'editExpense';

    if (members.length === 0) {
      container.innerHTML = `
        <div class="empty-state" style="padding: var(--space-8); text-align: center;">
          <div class="empty-icon" style="font-size: 48px;">👥</div>
          <h3 class="empty-title">Chưa có thành viên</h3>
          <p class="empty-desc">Nhấn nút "+" để thêm thành viên đầu tiên</p>
        </div>
      `;
      return;
    }

    container.innerHTML = members.map(member => `
      <div class="member-item ${member.id === STATE.ui.editingMemberId ? 'editing' : ''}" data-member-id="${member.id}">
        <div class="member-avatar-wrapper">
          <div class="member-avatar" style="background: ${member.colorGradient || `linear-gradient(135deg, ${member.color}, ${lightenHex(member.color)})`};">
            ${member.avatarUrl ? `<img src="${member.avatarUrl}" alt="" class="avatar-img">` : escapeHtml(member.name.charAt(0).toUpperCase())}
          </div>
          ${isSelectionMode ? `
            <label class="member-checkbox">
              <input type="checkbox" ${STATE.ui.selectedMemberIds.has(member.id) ? 'checked' : ''} onchange="MEMBERS.toggleParticipantSelection('${member.id}')">
              <span class="checkmark"></span>
            </label>
          ` : ''}
        </div>
        <div class="member-info">
          <span class="member-name">${escapeHtml(member.name)}</span>
          <span class="member-balance ${getBalanceClass(member.id)}">${UTILS.formatVNDWithSign(getMemberBalance(member.id))}</span>
        </div>
        ${!isSelectionMode ? `
          <div class="member-actions">
            <button class="btn btn-icon btn-ghost" onclick="MEMBERS.openEditMemberModal('${member.id}')" aria-label="Sửa ${member.name}">✏️</button>
            <button class="btn btn-icon btn-ghost" onclick="MEMBERS.deleteMember('${member.id}')" aria-label="Xóa ${member.name}">🗑️</button>
          </div>
        ` : ''}
      </div>
    `).join('');
  }

  function getMemberBalance(memberId) {
    const summary = STATE.memberSummaries.find(s => s.memberId === memberId);
    return summary?.balance || 0;
  }

  function getBalanceClass(memberId) {
    const balance = getMemberBalance(memberId);
    if (balance > 0) return 'positive';
    if (balance < 0) return 'negative';
    return 'zero';
  }

  // ----- MEMBER SCROLL (Horizontal on mobile) -----
  function renderMemberScroll() {
    const container = document.getElementById('member-scroll');
    if (!container) return;

    const members = STATE.members;
    
    if (members.length === 0) {
      container.innerHTML = `
        <div class="empty-state" style="padding: var(--space-6); text-align: center;">
          <div class="empty-icon">👥</div>
          <p class="empty-desc">Chưa có thành viên</p>
        </div>
      `;
      return;
    }

    container.innerHTML = members.map(member => `
      <div class="member-chip ${STATE.ui.selectedMemberIds.has(member.id) ? 'selected' : ''}" 
           data-member-id="${member.id}"
           onclick="MEMBERS.toggleParticipantSelection('${member.id}')"
           style="--member-color: ${member.color}; --member-light: ${member.colorGradient}">
        <span class="chip-avatar" style="background: ${member.colorGradient}">${escapeHtml(member.name.charAt(0).toUpperCase())}</span>
        <span class="chip-name">${escapeHtml(member.name)}</span>
      </div>
    `).join('');
  }

  // ----- PARTICIPANT SELECTOR (Expense Form) -----
  function renderParticipantSelector() {
    const container = document.getElementById('participant-selector');
    if (!container) return;

    const members = STATE.members;
    const selectedIds = STATE.ui.expenseForm.participantIds || [];

    if (members.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <p class="empty-desc">Thêm thành viên trước để chọn người chia</p>
        </div>
      `;
      return;
    }

    container.innerHTML = `
      <div class="participant-selector">
        <div class="participant-header">
          <span class="participator-label">Người chia tiền</span>
          <div class="participant-actions">
            <button class="btn btn-ghost btn-sm" onclick="MEMBERS.selectAllParticipants()">Chọn tất cả</button>
            <button class="btn btn-ghost btn-sm" onclick="MEMBERS.clearParticipantSelection()">Bỏ chọn</button>
          </div>
        </div>
        <div class="participant-chips">
          ${STATE.members.map(member => `
            <label class="participant-chip ${selectedIds.includes(member.id) ? 'selected' : ''}" 
                   style="--member-color: ${member.color}; --member-light: ${member.colorGradient}"
                   onclick="MEMBERS.toggleParticipantSelection('${member.id}')">
              <span class="chip-avatar" style="background: ${member.colorGradient}">${escapeHtml(member.name.charAt(0).toUpperCase())}</span>
              <span class="chip-name">${escapeHtml(member.name)}</span>
            </label>
          `).join('')}
        </div>
      </div>
    `;
  }

  // ----- PAYER SELECTOR -----
  function renderPayerSelector() {
    const container = document.getElementById('payer-selector');
    if (!container) return;

    const members = STATE.members;
    const currentPayer = STATE.ui.expenseForm.payerId;

    if (members.length === 0) {
      container.innerHTML = `
        <div class="form-field">
          <label class="form-label">Người thanh toán *</label>
          <div class="empty-state" style="padding: var(--space-4);">
            <p class="empty-desc">Thêm thành viên trước</p>
          </div>
        </div>
      `;
      return;
    }

    const options = members.map(m => ({
      value: m.id,
      label: m.name
    }));

    container.innerHTML = `
      <div class="form-field">
        <label for="payer-select" class="form-label">Người thanh toán *</label>
        ${DROPDOWN.render({
          id: 'payer-select',
          name: 'payerId',
          label: 'Người thanh toán',
          value: STATE.ui.expenseForm.payerId || members[0]?.id,
          options: members.map(m => ({ value: m.id, label: m.name })),
          required: true
        })}
      </div>
    `;
  }

  // ----- EXPENSE FORM -----
  function renderExpenseForm() {
    const form = document.getElementById('expense-form');
    if (!form) return;

    const f = STATE.ui.expenseForm;
    const categories = CONFIG.getCategoriesArray();

    form.innerHTML = `
      <div class="form-field">
        <label for="expense-name" class="form-label">Tên khoản chi *</label>
        <input type="text" id="expense-name" name="name" class="form-input" 
               value="${escapeHtml(f.name)}" placeholder="Ví dụ: Ăn trưa, Cà phê..." required maxlength="100">
      </div>

      <div class="form-row">
        <div class="form-field">
          <label for="expense-amount" class="form-label">Số tiền (đ) *</label>
          <input type="number" id="expense-amount" name="amount" class="form-input" 
                 value="${f.amount}" placeholder="0" required min="1" max="999999999" step="1000">
        </div>
        <div class="form-field">
          <label for="expense-date" class="form-label">Ngày *</label>
          <input type="date" id="expense-date" name="date" class="form-input" 
                 value="${f.date || UTILS.getTodayISO()}" required max="${UTILS.getTodayISO()}">
        </div>
      </div>

      <div class="form-field">
        <label for="payer-select" class="form-label">Người thanh toán *</label>
        ${DROPDOWN.render({
          id: 'payer-select-form',
          name: 'payerId',
          label: 'Người thanh toán',
          value: f.payerId,
          options: STATE.members.map(m => ({ value: m.id, label: m.name })),
          required: true
        })}
      </div>

      <div class="form-field">
        <label class="form-label">Người cùng chia *</label>
        <div id="participant-selector-form"></div>
        <div class="form-hint">Nhấn vào avatar để chọn/bỏ chọn. Người thanh toán tự động được chọn.</div>
      </div>

      <div class="form-row">
        <div class="form-field">
          <label for="expense-category" class="form-label">Danh mục</label>
          ${DROPDOWN.render({
            id: 'expense-category',
            name: 'category',
            label: 'Danh mục',
            value: f.category || 'other',
            options: CONFIG.getCategoriesArray().map(c => ({ value: c.key, label: c.label }))
          })}
        </div>
      </div>

      <div class="form-field">
        <label for="expense-note" class="form-label">Ghi chú</label>
        <textarea id="expense-note" name="note" class="form-input" rows="2" 
                  maxlength="500" placeholder="Ghi chú thêm...">${escapeHtml(f.note)}</textarea>
      </div>
    `;

    // Re-render participant selector inside form
    setTimeout(() => {
      const container = document.getElementById('participant-selector-form');
      if (container) {
        renderParticipantSelectorForm();
      }
    }, 0);
  }

  function renderParticipantSelectorForm() {
    const container = document.getElementById('participant-selector-form');
    if (!container) return;

    const members = STATE.members;
    const selectedIds = STATE.ui.expenseForm.participantIds || [];

    if (members.length === 0) {
      container.innerHTML = '<p class="empty-desc">Thêm thành viên trước</p>';
      return;
    }

    container.innerHTML = `
      <div class="participant-selector">
        <div class="participant-header">
          <span class="participant-label">Người chia tiền</span>
          <div class="participant-actions">
            <button class="btn btn-ghost btn-sm" onclick="MEMBERS.selectAllParticipants()">Chọn tất cả</button>
            <button class="btn btn-ghost btn-sm" onclick="MEMBERS.clearParticipantSelection()">Bỏ chọn</button>
          </div>
        </div>
        <div class="participant-chips">
          ${members.map(member => `
            <label class="participant-chip ${f.participantIds.includes(member.id) ? 'selected' : ''}" 
                   style="--member-color: ${member.color}; --member-light: ${member.colorGradient}"
                   onclick="MEMBERS.toggleParticipantSelection('${member.id}')">
              <span class="chip-avatar" style="background: ${member.colorGradient}">${escapeHtml(member.name.charAt(0).toUpperCase())}</span>
              <span class="chip-name">${escapeHtml(member.name)}</span>
            </label>
          `).join('')}
        </div>
      </div>
    `;
  }

  // ----- EXPENSE LIST -----
  function renderExpenseList() {
    const container = document.getElementById('expense-list');
    if (!container) return;

    const expenses = STATE.getFilteredExpenses();

    if (expenses.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon">📋</div>
          <h3 class="empty-title">${STATE.expenses.length === 0 ? 'Chưa có khoản chi nào' : 'Không tìm thấy khoản chi'}</h3>
          <p class="empty-desc">${STATE.expenses.length === 0 ? 'Nhấn "Thêm khoản chi" để bắt đầu' : 'Thử thay đổi bộ lọc'}</p>
          ${STATE.expenses.length === 0 ? '<button class="btn btn-primary" onclick="EXPENSES.openAddExpenseModal()">💸 Thêm khoản chi</button>' : ''}
        </div>
      `;
      return;
    }

    container.innerHTML = expenses.map(expense => `
      <article class="expense-card" data-expense-id="${expense.id}">
        <div class="expense-icon" style="background: ${getCategoryGradient(expense.category)}">
          ${CONFIG.getCategory(expense.category).icon}
        </div>
        <div class="expense-main">
          <div class="expense-header">
            <h3 class="expense-name">${escapeHtml(expense.name)}</h3>
            <span class="expense-amount">${UTILS.formatVND(expense.amount)}</span>
          </div>
          <div class="expense-meta">
            <span class="expense-payer">
              <span class="payer-dot" style="background: ${getMemberColor(expense.payerId)}"></span>
              ${getMemberName(expense.payerId)}
            </span>
            <span class="expense-participants">
              ${getParticipantAvatars(expense.participantIds)}
              <span class="participant-count">${expense.participantIds?.length || 0} người</span>
            </span>
            <span class="expense-date">${UTILS.formatDate(expense.date)}</span>
            <span class="expense-category">${CONFIG.getCategory(expense.category).label}</span>
          </div>
          ${expense.note ? `<div class="expense-note">${escapeHtml(expense.note)}</div>` : ''}
        </div>
        <div class="expense-actions">
          <button class="expense-action-btn" onclick="EXPENSES.openExpenseDetailModal('${expense.id}')" aria-label="Xem chi tiết">👁️</button>
          <button class="expense-action-btn" onclick="EXPENSES.openEditExpenseModal('${expense.id}')" aria-label="Sửa">✏️</button>
          <button class="expense-action-btn delete" onclick="EXPENSES.deleteExpense('${expense.id}')" aria-label="Xóa">🗑️</button>
        </div>
      </article>
    `).join('');
  }

  function getCategoryGradient(category) {
    const cat = CONFIG.getCategory(category);
    return cat.gradient;
  }

  function getMemberName(id) {
    const member = STATE.members.find(m => m.id === id);
    return member?.name || 'Unknown';
  }

  function getMemberColor(id) {
    const member = STATE.members.find(m => m.id === id);
    return member?.color || '#7C3AED';
  }

  function getParticipantAvatars(participantIds) {
    if (!participantIds || participantIds.length === 0) return '';
    return participantIds.slice(0, 3).map(id => 
      `<span class="participant-avatar" style="background: ${getMemberColor(id)}">${getMemberName(id).charAt(0)}</span>`
    ).join('') + (participantIds.length > 3 ? `<span class="participant-more">+${participantIds.length - 3}</span>` : '');
  }

  // ----- SUMMARY CARDS -----
  function renderSummaryCards() {
    const container = document.getElementById('summary-cards');
    if (!container) return;

    const cards = SUMMARY.getSummaryCards();

    container.innerHTML = cards.map(card => `
      <div class="summary-card" style="--card-gradient: ${card.gradient}">
        <div class="summary-card-icon">${card.icon}</div>
        <div class="summary-card-label">${card.label}</div>
        <div class="summary-card-value">${card.formattedValue}</div>
        ${card.count !== undefined ? `<div class="summary-card-count">${card.count} người</div>` : ''}
      </div>
    `).join('');
  }

  // ----- BALANCE TABLE -----
  function renderBalanceTable() {
    const container = document.getElementById('balance-table');
    if (!container) return;

    const rows = SUMMARY.getBalanceTableData();

    if (rows.length === 0) {
      container.innerHTML = '<div class="empty-state"><p class="empty-desc">Chưa có dữ liệu</p></div>';
      return;
    }

    container.innerHTML = `
      <table class="balance-table">
        <thead>
          <tr>
            <th>Thành viên</th>
            <th class="text-right">Đã trả</th>
            <th class="text-right">Phải chịu</th>
            <th class="text-right">Số dư</th>
          </tr>
        </thead>
        <tbody>
          ${rows.map(row => `
            <tr class="${row.balanceClass}">
              <td>
                <div class="member-cell">
                  <span class="member-dot" style="background: ${row.colorGradient}"></span>
                  ${escapeHtml(row.name)}
                </div>
              </td>
              <td class="text-right">${row.paidFormatted}</td>
              <td class="text-right">${row.owedFormatted}</td>
              <td class="text-right ${row.balanceClass}">${row.balanceFormatted}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    `;
  }

  // ----- GROUP TOTALS -----
  function renderGroupTotals() {
    const container = document.getElementById('group-totals');
    if (!container) return;

    const totals = SUMMARY.getTotalsInfo();
    if (!totals) return;

    container.innerHTML = `
      <div class="totals-grid">
        <div class="total-item">
          <span class="total-label">Tổng chi tiêu</span>
          <span class="total-value">${totals.totalExpensesFormatted}</span>
        </div>
        <div class="total-item">
          <span class="total-label">Số khoản chi</span>
          <span class="total-value">${totals.expenseCount}</span>
        </div>
        <div class="total-item">
          <span class="total-label">Số thành viên</span>
          <span class="total-value">${totals.memberCount}</span>
        </div>
        <div class="total-item ${totals.isBalanced ? 'balanced' : ''}">
          <span class="total-label">Trạng thái</span>
          <span class="total-value">${totals.isBalanced ? '✅ Đã cân bằng' : '⚠️ Chưa cân bằng'}</span>
        </div>
      </div>
    `;
  }

  // ----- SETTLEMENT LIST -----
  function renderSettlement() {
    const container = document.getElementById('settlement-list');
    if (!container) return;

    const settlements = SETTLEMENT.getSettlements();
    const summary = SETTLEMENT.getSettlementSummary();

    if (!summary.hasTransactions) {
      container.innerHTML = `
        <div class="empty-state settlement-empty">
          <div class="empty-icon">✨</div>
          <h3 class="empty-title">Mọi người đã cân bằng!</h3>
          <p class="empty-desc">Không ai nợ ai. Nhóm bạn thật sự "fair play" 🤝</p>
        </div>
      `;
      return;
    }

    container.innerHTML = `
      <div class="settlement-header">
        <h3 class="settlement-title">${summary.message}</h3>
        <div class="settlement-actions">
          <button class="btn btn-secondary btn-sm" onclick="SETTLEMENT.markAllPending()">Đánh dấu tất cả chờ</button>
          <button class="btn btn-primary btn-sm" onclick="SETTLEMENT.markAllCompleted()">Đánh dấu tất cả đã xong</button>
        </div>
      </div>
      <div class="settlement-list-items">
        ${STATE.settlements.map((s, index) => `
          <div class="settlement-item ${s.status === 'completed' ? 'paid' : ''}" style="animation-delay: ${index * 50}ms">
            <div class="settlement-from">
              <span class="member-dot" style="background: ${s.fromColor}"></span>
              <span>${escapeHtml(s.fromName)}</span>
            </div>
            <div class="settlement-arrow">→</div>
            <div class="settlement-to">
              <span>${escapeHtml(s.toName)}</span>
              <span class="member-dot" style="background: ${s.toColor}"></span>
            </div>
            <span class="settlement-amount">${UTILS.formatVND(s.amount)}</span>
            <button class="settlement-status ${s.status === 'completed' ? 'checked' : ''}" 
                    onclick="SETTLEMENT.toggleSettlementStatus('${s.id}')"
                    aria-label="${s.status === 'completed' ? 'Đánh dấu chờ' : 'Đánh dấu đã xong'}">
              ${s.status === 'completed' ? '✓' : ''}
            </button>
          </div>
        `).join('')}
      </div>
    `;
  }

  // ----- MEMBER SUMMARY (Right Panel) -----
  function renderMemberSummary() {
    const container = document.getElementById('member-summary');
    if (!container) return;

    const summaries = STATE.memberSummaries;

    container.innerHTML = summaries.map(summary => {
      const member = STATE.members.find(m => m.id === summary.memberId);
      return `
        <div class="member-summary-card ${summary.balance > 0 ? 'positive' : (summary.balance < 0 ? 'negative' : 'zero')}" 
             style="--member-color: ${member?.color || summary.color}; --member-light: ${member?.colorGradient || summary.color}">
          <div class="summary-name">${escapeHtml(summary.name)}</div>
          <div class="summary-balance ${summary.balance > 0 ? 'positive' : (summary.balance < 0 ? 'negative' : 'zero')}">
            ${UTILS.formatVNDWithSign(summary.balance)}
          </div>
          <div class="summary-details">
            <span>Đã trả: ${UTILS.formatVND(summary.paid)}</span>
            <span>Phải chịu: ${UTILS.formatVND(summary.owed)}</span>
          </div>
        </div>
      `;
    }).join('');
  }

  // ----- SYNC INDICATOR (already defined above) -----

  // ----- FULL RENDER (Initial load) -----
  function renderAll() {
    renderHeader();
    renderSyncIndicator();
    renderMemberList();
    renderMemberScroll();
    renderParticipantSelector();
    renderPayerSelector();
    renderExpenseForm();
    renderExpenseList();
    renderSummaryCards();
    renderBalanceTable();
    renderGroupTotals();
    renderSettlement();
    renderMemberSummary();
    renderMemberSummaryRightPanel();
    
    console.log('[Render] Full render complete');
  }

  function renderMemberSummaryRightPanel() {
    const container = document.getElementById('right-member-summary');
    if (!container) return;

    const summaries = STATE.memberSummaries;
    container.innerHTML = summaries.map(summary => `
      <div class="right-summary-item ${summary.balance > 0 ? 'positive' : (summary.balance < 0 ? 'negative' : 'zero')}"
           style="--member-color: ${summary.color}; --member-light: ${summary.color}">
        <div class="right-summary-name">${escapeHtml(summary.name)}</div>
        <div class="right-summary-balance ${summary.balance > 0 ? 'positive' : (summary.balance < 0 ? 'negative' : 'zero')}">
          ${UTILS.formatVNDWithSign(summary.balance)}
        </div>
      </div>
    `).join('');
  }

  // ===== UTILITY FUNCTIONS =====
  function escapeHtml(str) {
    if (!str) return '';
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function lightenHex(hex) {
    return UTILS.lightenHex(hex, 0.3);
  }

  // ===== PUBLIC API =====
  return {
    initialize,
    renderAll,
    renderHeader,
    renderSyncIndicator,
    renderMemberList,
    renderMemberScroll,
    renderParticipantSelector,
    renderPayerSelector,
    renderExpenseForm,
    renderExpenseList,
    renderSummaryCards,
    renderBalanceTable,
    renderGroupTotals,
    renderSettlement,
    renderMemberSummary,
    renderMemberSummaryRightPanel,
    // Specific renders
    renderParticipantSelector,
    renderPayerSelector,
    renderExpenseForm,
    renderExpenseList,
    renderSummaryCards,
    renderBalanceTable,
    renderGroupTotals,
    renderSettlement,
    renderMemberSummary,
    renderMemberSummaryRightPanel
  };
})();

// Global access
window.RENDER = RENDER;

if (typeof module !== 'undefined' && module.exports) {
  module.exports = RENDER;
}