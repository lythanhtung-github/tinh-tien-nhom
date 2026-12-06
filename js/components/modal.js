/**
 * ============================================
   EXPENSE SPLITTER - MODAL COMPONENT
   Center modal + Bottom sheet (mobile)
   ============================================
 */

const MODAL = (function() {
  'use strict';

  // ===== PRIVATE STATE =====
  let initialized = false;
  let activeModal = null;
  let focusTrapElements = [];
  let lastFocusedElement = null;

  // ===== MODAL TEMPLATES =====
  const MODAL_TYPES = {
    // Member modals
    addMember: {
      title: '➕ Thêm thành viên',
      icon: '👤',
      fields: [
        { name: 'name', type: 'text', label: 'Tên thành viên', placeholder: 'Nhập tên', required: true, maxLength: 50 }
      ],
      submitText: 'Thêm',
      onSubmit: (data) => MEMBERS.addMember(data.name)
    },
    
    editMember: {
      title: '✏️ Sửa thành viên',
      icon: '👤',
      fields: [
        { name: 'name', type: 'text', label: 'Tên thành viên', required: true, maxLength: 50 }
      ],
      submitText: 'Lưu',
      onSubmit: (data, modalData) => MEMBERS.updateMember(modalData.memberId, { name: data.name })
    },

    // Expense modals
    addExpense: {
      title: '💸 Thêm khoản chi',
      icon: '💸',
      fields: [
        { name: 'name', type: 'text', label: 'Tên khoản chi', placeholder: 'Ví dụ: Ăn trưa, Cà phê...', required: true, maxLength: 100 },
        { name: 'amount', type: 'number', label: 'Số tiền (đ)', placeholder: '0', required: true, min: 1, max: 999999999, step: 1000 },
        { name: 'payerId', type: 'select', label: 'Người thanh toán', required: true, options: () => getMemberOptions() },
        { name: 'participantIds', type: 'multiselect', label: 'Người cùng chia', required: true, options: () => getMemberOptions(), minItems: 1 },
        { name: 'date', type: 'date', label: 'Ngày chi', required: true },
        { name: 'category', type: 'select', label: 'Danh mục', options: () => getCategoryOptions() },
        { name: 'note', type: 'textarea', label: 'Ghi chú', placeholder: 'Ghi chú thêm...', maxLength: 500 }
      ],
      submitText: 'Thêm khoản chi',
      onSubmit: (data) => EXPENSES.addExpense(data)
    },

    editExpense: {
      title: '✏️ Sửa khoản chi',
      icon: '💸',
      fields: [
        { name: 'name', type: 'text', label: 'Tên khoản chi', required: true, maxLength: 100 },
        { name: 'amount', type: 'number', label: 'Số tiền (đ)', required: true, min: 1, max: 999999999, step: 1000 },
        { name: 'payerId', type: 'select', label: 'Người thanh toán', required: true, options: () => getMemberOptions() },
        { name: 'participantIds', type: 'multiselect', label: 'Người cùng chia', required: true, options: () => getMemberOptions(), minItems: 1 },
        { name: 'date', type: 'date', label: 'Ngày chi', required: true },
        { name: 'category', type: 'select', label: 'Danh mục', options: () => getCategoryOptions() },
        { name: 'note', type: 'textarea', label: 'Ghi chú', maxLength: 500 }
      ],
      submitText: 'Cập nhật',
      onSubmit: (data, modalData) => EXPENSES.updateExpense(modalData.expenseId, data)
    },

    // Detail modals (read-only)
    expenseDetail: {
      title: '📋 Chi tiết khoản chi',
      icon: '📋',
      isDetail: true,
      renderDetail: (modalData) => renderExpenseDetail(modalData.detail)
    },

    // Confirm modals
    deleteConfirm: {
      title: '⚠️ Xác nhận xóa',
      icon: '🗑️',
      isConfirm: true,
      renderConfirm: (modalData) => modalData.message,
      getConfirmText: (modalData) => modalData?.confirmText || 'Xóa',
      getVariant: (modalData) => modalData?.variant || 'danger',
      getOnConfirm: (modalData) => modalData?.onConfirm
    },

    // Settings modal
    settings: {
      title: '⚙️ Cài đặt',
      icon: '⚙️',
      fields: [
        { name: 'groupName', type: 'text', label: 'Tên nhóm', required: true, maxLength: 100 },
        { name: 'autoSyncOnLoad', type: 'checkbox', label: 'Tự động đồng bộ khi mở app' },
        { name: 'syncIntervalMinutes', type: 'number', label: 'Đồng bộ định kỳ (phút, 0=tắt)', min: 0, max: 1440, step: 5 },
        { name: 'theme', type: 'select', label: 'Giao diện', options: [
          { value: 'dark', label: '🌙 Tối (Mặc định)' },
          { value: 'light', label: '☀️ Sáng' },
          { value: 'system', label: '💻 Theo hệ thống' }
        ]}
      ],
      submitText: 'Lưu cài đặt',
      onSubmit: (data) => {
        if (data.groupName) STATE.updateGroupName(data.groupName);
        Object.entries(data).forEach(([key, value]) => {
          if (key !== 'groupName') {
            STATE.updateState(`data.settings.${key}`, value);
          }
        });
        STATE.forceSave(STATE.getData());
        STATE.showToast('Đã lưu cài đặt', 'success');
      }
    },

    // Sync modal
    sync: {
      title: '🔄 Đồng bộ Google Sheets',
      icon: '☁️',
      isSync: true,
      renderSync: () => renderSyncStatus()
    }
  };

  // ===== INITIALIZATION =====
  function initialize() {
    if (initialized) return;
    
    // Create modal container
    createModalContainer();
    
    // Keyboard handler
    document.addEventListener('keydown', handleKeydown);
    
    initialized = true;
    console.log('[Modal] Component initialized');
  }

  function createModalContainer() {
    if (document.getElementById('modal-root')) return;
    
    const container = document.createElement('div');
    container.id = 'modal-root';
    container.innerHTML = `
      <div id="modal-backdrop" class="modal-backdrop" role="presentation"></div>
      <div id="modal-container" class="modal-container" role="dialog" aria-modal="true" aria-labelledby="modal-title"></div>
    `;
    document.body.appendChild(container);
  }

  // ===== OPEN / CLOSE =====
  function open(type, data = {}) {
    if (!initialized) initialize();
    
    const config = MODAL_TYPES[type];
    if (!config) {
      console.error('[Modal] Unknown type:', type);
      return;
    }

    activeModal = { type, config, data };
    lastFocusedElement = document.activeElement;

    // Trap focus
    trapFocus();

    // Render modal
    renderModal(config, data);

    // Show with animation
    requestAnimationFrame(() => {
      const backdrop = document.getElementById('modal-backdrop');
      const container = document.getElementById('modal-container');
      backdrop.classList.add('show');
      container.classList.add('show');
      
      // Focus first focusable element
      const focusable = container.querySelector('input, select, textarea, button:not([disabled])');
      if (focusable) focusable.focus();
    });

    // Prevent body scroll
    document.body.style.overflow = 'hidden';
  }

  function close() {
    if (!activeModal) return;

    const backdrop = document.getElementById('modal-backdrop');
    const container = document.getElementById('modal-container');
    
    backdrop.classList.remove('show');
    container.classList.remove('show');

    // Restore focus
    setTimeout(() => {
      if (lastFocusedElement) {
        lastFocusedElement.focus();
      }
      document.body.style.overflow = '';
      activeModal = null;
    }, 250);
  }

  // ===== RENDER =====
  function renderModal(config, data) {
    const container = document.getElementById('modal-container');
    const isMobile = window.innerWidth < 640;
    const isBottomSheet = isMobile && !config.isDetail && !config.isConfirm && !config.isSync;
    
    let content = '';
    
    if (config.isDetail) {
      content = config.renderDetail(data);
    } else if (config.isConfirm) {
      content = renderConfirm(config, data);
    } else if (config.isSync) {
      content = config.renderSync();
    } else {
      content = renderForm(config, data);
    }

    const containerEl = document.getElementById('modal-container');
    containerEl.className = `modal-container ${isBottomSheet ? 'bottom-sheet' : ''} ${config.variant || ''}`;
    containerEl.innerHTML = `
      <div class="modal-inner">
        ${!isBottomSheet ? `
          <div class="modal-header">
            <div class="modal-title-row">
              <span class="modal-icon">${config.icon}</span>
              <h2 id="modal-title" class="modal-title">${config.title}</h2>
            </div>
            <button class="modal-close" aria-label="Đóng modal" onclick="MODAL.close()">✕</button>
          </div>
        ` : `
          <div class="sheet-handle" aria-hidden="true"></div>
          <div class="modal-header sheet-header">
            <div class="modal-title-row">
              <span class="modal-icon">${config.icon}</span>
              <h2 id="modal-title" class="modal-title">${config.title}</h2>
            </div>
          </div>
        `}
        <div class="modal-body">
          ${content}
        </div>
        ${!config.isDetail && !config.isSync ? `
          <div class="modal-footer">
            <button class="btn btn-secondary" onclick="MODAL.close()">${config.cancelText || 'Hủy'}</button>
            <button class="btn btn-primary ${config.getVariant ? config.getVariant(data) : (config.variant || '')}" onclick="MODAL.handleSubmit()">${config.submitText || 'Lưu'}</button>
          </div>
        ` : ''}
      </div>
    `;
  }

  function renderForm(config, data) {
    const fields = config.fields || [];
    let html = '<form id="modal-form" novalidate>';
    
    fields.forEach(field => {
      html += renderField(field, data);
    });
    
    html += '</form>';
    return html;
  }

  function renderField(field, data) {
    const value = data[field.name] || '';
    const required = field.required ? 'required' : '';
    const disabled = field.disabled ? 'disabled' : '';
    const maxLength = field.maxLength ? `maxlength="${field.maxLength}"` : '';
    const min = field.min !== undefined ? `min="${field.min}"` : '';
    const max = field.max !== undefined ? `max="${field.max}"` : '';
    const step = field.step ? `step="${field.step}"` : '';
    const placeholder = field.placeholder ? `placeholder="${field.placeholder}"` : '';
    
    const options = typeof field.options === 'function' ? field.options() : (field.options || []);
    const optionHtml = options.map(opt => 
      `<option value="${opt.value}" ${value === opt.value ? 'selected' : ''}>${opt.label}</option>`
    ).join('');

    let inputHtml = '';
    const fieldId = `modal-${field.name}`;

    switch (field.type) {
      case 'text':
        inputHtml = `<input type="text" id="${fieldId}" name="${field.name}" class="form-input" value="${escapeHtml(value)}" ${required} ${maxLength} ${placeholder} ${disabled} />`;
        break;
      case 'number':
        inputHtml = `<input type="number" id="${fieldId}" name="${field.name}" class="form-input" value="${value}" ${required} ${min} ${max} ${step} ${placeholder} ${disabled} />`;
        break;
      case 'date':
        inputHtml = `<input type="date" id="${fieldId}" name="${field.name}" class="form-input" value="${value}" ${required} ${disabled} />`;
        break;
      case 'textarea':
        inputHtml = `<textarea id="${fieldId}" name="${field.name}" class="form-input" rows="3" ${required} ${maxLength} ${placeholder} ${disabled}>${escapeHtml(value)}</textarea>`;
        break;
      case 'select':
        inputHtml = `<select id="${fieldId}" name="${field.name}" class="form-select" ${required} ${disabled}>${optionHtml}</select>`;
        break;
      case 'multiselect':
        // Handled by custom component
        inputHtml = renderMultiSelect(field, value, data);
        break;
      case 'checkbox':
        inputHtml = `<label class="checkbox-label"><input type="checkbox" id="${fieldId}" name="${field.name}" class="form-checkbox" ${value ? 'checked' : ''} ${disabled} /> <span>${field.label}</span></label>`;
        break;
    }

    if (field.type !== 'checkbox' && field.type !== 'multiselect') {
      return `
        <div class="form-field">
          <label for="${fieldId}" class="form-label">${field.label}${field.required ? ' *' : ''}</label>
          ${inputHtml}
        </div>
      `;
    }
    return inputHtml;
  }

  function renderMultiSelect(field, value, data) {
    const options = typeof field.options === 'function' ? field.options() : (field.options || []);
    const selectedIds = Array.isArray(value) ? value : (value ? String(value).split(',') : []);
    const fieldId = `modal-${field.name}`;
    
    return `
      <div class="form-field">
        <label class="form-label">${field.label}${field.required ? ' *' : ''}</label>
        <div class="multi-select" data-field="${field.name}" data-min-items="${field.minItems || 1}">
          <button type="button" class="multi-select-trigger" onclick="MODAL.toggleMultiSelect(this)">
            <span class="multi-select-text">${selectedIds.length > 0 ? 
              selectedIds.map(id => options.find(o => o.value === id)?.label || id).join(', ') : 
              'Chọn...'}</span>
            <svg class="multi-select-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="m6 9 6 6 6-6"/>
            </svg>
          </button>
          <div class="multi-select-dropdown" hidden>
            <div class="multi-select-search">
              <input type="text" class="form-input form-input-sm" placeholder="Tìm kiếm..." oninput="MODAL.filterMultiSelect(this)">
            </div>
            <div class="multi-select-options" role="listbox">
              ${options.map(opt => `
                <label class="multi-select-option ${selectedIds.includes(opt.value) ? 'selected' : ''}">
                  <input type="checkbox" name="${field.name}" value="${opt.value}" ${selectedIds.includes(opt.value) ? 'checked' : ''} onchange="MODAL.handleMultiSelectChange(this)">
                  <span>${opt.label}</span>
                </label>
              `).join('')}
            </div>
            <div class="multi-select-actions">
              <button type="button" class="btn btn-secondary btn-sm" onclick="MODAL.clearMultiSelect(this)">Bỏ chọn tất cả</button>
              <button type="button" class="btn btn-primary btn-sm" onclick="MODAL.closeMultiSelect(this)">Xong</button>
            </div>
          </div>
        </div>
      `;
  }

function renderConfirm(config, data) {
      const variant = config.getVariant ? config.getVariant(data) : (config.variant || '');
      return `
        <div class="confirm-content ${variant}">
          <p class="confirm-message">${escapeHtml(data.message || 'Bạn có chắc chắn?')}</p>
        </div>
      `;
    }

  function renderSyncStatus() {
    const status = STATE.ui.syncStatus;
    const progress = STATE.ui.syncProgress;
    const lastSync = STATE.ui.lastSyncAt;
    
    const statusIcons = {
      never: '⚫',
      pending: '🟡',
      synced: '🟢',
      error: '🔴',
      offline: '⚪'
    };
    
    const statusLabels = {
      never: 'Chưa đồng bộ',
      pending: 'Đang đồng bộ...',
      synced: 'Đã đồng bộ',
      error: 'Lỗi đồng bộ',
      offline: 'Ngo tuyến'
    };

    return `
      <div class="sync-status">
        <div class="sync-status-icon">${statusIcons[status] || '⚫'}</div>
        <div class="sync-status-text">${statusLabels[status] || status}</div>
        ${progress > 0 && progress < 100 ? `
          <div class="sync-progress">
            <div class="sync-progress-bar" style="width: ${progress}%"></div>
          </div>
        ` : ''}
        ${lastSync ? `
          <div class="sync-last-sync">Lần cuối: ${UTILS.formatDateTime(lastSync)}</div>
        ` : ''}
        <div class="sync-actions">
          <button class="btn btn-primary" onclick="SYNC.pullFromSheets()" ${STATE.ui.syncStatus === 'pending' ? 'disabled' : ''}>
            📥 Tải dữ liệu
          </button>
          <button class="btn btn-secondary" onclick="SYNC.pushToSheets()" ${STATE.ui.syncStatus === 'pending' ? 'disabled' : ''}>
            📤 Gửi dữ liệu
          </button>
          <button class="btn btn-primary" onclick="SYNC.fullSync()" ${STATE.ui.syncStatus === 'pending' ? 'disabled' : ''}>
            🔄 Đồng bộ toàn bộ
          </button>
          <button class="btn btn-ghost" onclick="EXPORT.exportAllCSV()">
            📥 Xuất CSV backup
          </button>
        </div>
      </div>
    `;
  }

  function renderExpenseDetail(detail) {
    if (!detail) return '<p>Không tìm thấy dữ liệu</p>';
    
    return `
      <div class="expense-detail">
        <div class="detail-header">
          <div class="detail-icon" style="background: ${detail.payerColor || 'var(--color-primary)'}">${detail.shares[0]?.isPayer ? '💸' : '📋'}</div>
          <div>
            <h3 class="detail-name">${escapeHtml(detail.name)}</h3>
            <span class="detail-amount">${UTILS.formatVND(detail.amount)}</span>
          </div>
        </div>
        <div class="detail-meta">
          <div class="meta-item"><span class="meta-label">Người trả</span><span class="meta-value">${escapeHtml(detail.payerName)}</span></div>
          <div class="meta-item"><span class="meta-label">Ngày</span><span class="meta-value">${UTILS.formatDate(detail.date)}</span></div>
          <div class="meta-item"><span class="meta-label">Danh mục</span><span class="meta-value">${CONFIG.getCategory(detail.category).label}</span></div>
          ${detail.note ? `<div class="meta-item"><span class="meta-label">Ghi chú</span><span class="meta-value">${escapeHtml(detail.note)}</span></div>` : ''}
        </div>
        <div class="detail-shares">
          <h4>Phân bổ chi phí</h4>
          <table class="shares-table">
            <thead><tr><th>Thành viên</th><th class="text-right">Số tiền</th></tr></thead>
            <tbody>
              ${detail.shares.map(s => `
                <tr class="${s.isPayer ? 'payer' : ''}">
                  <td><span class="member-dot" style="background: ${s.color}"></span>${escapeHtml(s.name)}${s.isPayer ? ' (Người trả)' : ''}</td>
                  <td class="text-right">${UTILS.formatVND(s.share)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  // ===== EVENT HANDLERS =====
  function handleSubmit() {
    if (!activeModal) return;
    
    const { config, data } = activeModal;
    const form = document.getElementById('modal-form');
    
    if (!config.isDetail && !config.isConfirm && !config.isSync && form) {
      // Validate form
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }
      
      // Collect form data
      const formData = new FormData(form);
      const submitData = {};
      
      formData.forEach((value, key) => {
        if (submitData[key]) {
          if (!Array.isArray(submitData[key])) submitData[key] = [submitData[key]];
          submitData[key].push(value);
        } else {
          submitData[key] = value;
        }
      });
      
      // Handle multi-select
      document.querySelectorAll('[data-field]').forEach(el => {
        const fieldName = el.dataset.field;
        const checkboxes = el.querySelectorAll('input[type="checkbox"]:checked');
        submitData[fieldName] = Array.from(checkboxes).map(cb => cb.value);
      });
      
      // Call submit handler
      if (config.onSubmit) {
        const result = config.onSubmit(submitData, data);
        if (result !== false) {
          close();
        }
      }
    } else if (config.isConfirm && config.getOnConfirm) {
      const onConfirm = config.getOnConfirm(data);
      if (onConfirm) onConfirm();
      close();
    }
  }

  function handleKeydown(e) {
    if (!activeModal) return;
    
    if (e.key === 'Escape') {
      close();
    } else if (e.key === 'Tab') {
      trapFocus(e);
    } else if (e.key === 'Enter' && (e.target.tagName !== 'TEXTAREA' || e.ctrlKey)) {
      // Submit on Enter (except in textarea)
      if (e.target.closest('#modal-form')) {
        e.preventDefault();
        handleSubmit();
      }
    }
  }

  // ===== FOCUS TRAP =====
  function trapFocus(e) {
    const container = document.getElementById('modal-container');
    const focusable = container.querySelectorAll(
      'input, select, textarea, button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])'
    );
    
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    
    if (e.key === 'Tab') {
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  }

  // ===== MULTI-SELECT HANDLERS =====
  function toggleMultiSelect(trigger) {
    const dropdown = trigger.nextElementSibling;
    const isOpen = !dropdown.hidden;
    
    // Close all other dropdowns
    document.querySelectorAll('.multi-select-dropdown').forEach(d => d.hidden = true);
    
    dropdown.hidden = !isOpen;
    if (!isOpen) {
      trigger.setAttribute('aria-expanded', 'true');
      // Focus search input
      const searchInput = dropdown.querySelector('.multi-select-search input');
      if (searchInput) searchInput.focus();
    } else {
      trigger.setAttribute('aria-expanded', 'false');
    }
  }

  function closeMultiSelect(trigger) {
    const dropdown = trigger.closest('.multi-select-dropdown');
    dropdown.hidden = true;
    dropdown.previousElementSibling.setAttribute('aria-expanded', 'false');
  }

  function clearMultiSelect(trigger) {
    const dropdown = trigger.closest('.multi-select-dropdown');
    dropdown.querySelectorAll('input[type="checkbox"]').forEach(cb => cb.checked = false);
    dropdown.querySelectorAll('.multi-select-option').forEach(o => o.classList.remove('selected'));
    updateMultiSelectText(dropdown);
  }

  function handleMultiSelectChange(checkbox) {
    const option = checkbox.closest('.multi-select-option');
    option.classList.toggle('selected', checkbox.checked);
    updateMultiSelectText(checkbox.closest('.multi-select-dropdown'));
  }

  function updateMultiSelectText(dropdown) {
    const fieldName = dropdown.dataset.field;
    const checkboxes = dropdown.querySelectorAll('input[type="checkbox"]:checked');
    const labels = Array.from(checkboxes).map(cb => {
      const option = cb.closest('.multi-select-option');
      return option.querySelector('span').textContent;
    });
    
    const trigger = dropdown.previousElementSibling;
    const textEl = trigger.querySelector('.multi-select-text');
    textEl.textContent = labels.length > 0 ? labels.join(', ') : 'Chọn...';
  }

  function filterMultiSelect(input) {
    const search = input.value.toLowerCase();
    const options = input.closest('.multi-select-dropdown').querySelectorAll('.multi-select-option');
    
    options.forEach(option => {
      const text = option.textContent.toLowerCase();
      option.style.display = text.includes(search) ? 'flex' : 'none';
    });
  }

  // ===== UTILITIES =====
  function getMemberOptions() {
    return STATE.members.map(m => ({
      value: m.id,
      label: `${m.name}`
    }));
  }

  function getCategoryOptions() {
    return CONFIG.getCategoriesArray().map(c => ({
      value: c.key,
      label: c.label
    }));
  }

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
    open,
    close,
    handleSubmit,
    handleKeydown,
    toggleMultiSelect,
    closeMultiSelect,
    clearMultiSelect,
    handleMultiSelectChange,
    filterMultiSelect,
    
    // Convenience methods
    openAddMember: (data) => open('addMember', data),
    openEditMember: (memberId, data) => open('editMember', { memberId, ...data }),
    openAddExpense: () => open('addExpense'),
    openEditExpense: (expenseId) => open('editExpense', { expenseId }),
    openExpenseDetail: (detail) => open('expenseDetail', { detail }),
    openDeleteConfirm: (data) => open('deleteConfirm', data),
    openSettings: () => open('settings'),
    openSync: () => open('sync')
  };
})();

// Global access
window.MODAL = MODAL;

if (typeof module !== 'undefined' && module.exports) {
  module.exports = MODAL;
}