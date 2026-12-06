/**
 * ============================================
   EXPENSE SPLITTER - DROPDOWN COMPONENT
   Glassmorphism dropdown with multi-select checkbox support
   ============================================
 */

const DROPDOWN = (function() {
  'use strict';

  // ===== PRIVATE STATE =====
  let initialized = false;
  let openDropdown = null;

  // ===== INITIALIZATION =====
  function initialize() {
    if (initialized) return;
    
    // Close on outside click
    document.addEventListener('click', handleOutsideClick);
    document.addEventListener('keydown', handleKeydown);
    
    initialized = true;
    console.log('[Dropdown] Component initialized');
  }

  // ===== RENDER DROPDOWN =====
  function render(config) {
    const {
      id,
      name,
      label,
      placeholder = 'Chọn...',
      value = '',
      options = [],
      multiple = false,
      searchable = false,
      required = false,
      disabled = false,
      onChange = null,
      renderOption = null
    } = config;

    const dropdownId = id || `dropdown-${UTILS.generateId('dd')}`;
    const isOpen = false;
    const selectedValues = Array.isArray(value) ? value : (value ? [value] : []);
    
    // Get display text
    const displayText = selectedValues.length > 0 
      ? selectedValues.map(v => {
          const opt = options.find(o => o.value === v);
          return opt ? opt.label : v;
        }).join(', ')
      : placeholder;

    let html = `
      <div class="dropdown ${multiple ? 'multi' : ''}" id="${dropdownId}" data-name="${name || ''}" data-multiple="${multiple}">
        <button 
          type="button" 
          class="dropdown-trigger ${selectedValues.length > 0 ? 'has-value' : ''} ${disabled ? 'disabled' : ''}"
          ${disabled ? 'disabled' : ''}
          aria-haspopup="listbox"
          aria-expanded="false"
          aria-label="${label}"
          onclick="DROPDOWN.toggle('${dropdownId}')"
        >
          <span class="dropdown-label">${escapeHtml(label)}</span>
          <span class="dropdown-value ${selectedValues.length === 0 ? 'placeholder' : ''}">${escapeHtml(displayText)}</span>
          <svg class="dropdown-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="m6 9 6 6 6-6"/>
          </svg>
          ${required ? '<span class="dropdown-required" aria-hidden="true">*</span>' : ''}
        </button>
        <div class="dropdown-menu" hidden role="listbox" aria-label="${label}">
    `;

    if (searchable) {
      html += `
        <div class="dropdown-search">
          <input type="text" class="form-input form-input-sm" placeholder="Tìm kiếm..." oninput="DROPDOWN.filter(this)">
        </div>
      `;
    }

    html += `<div class="dropdown-options" role="listbox">`;

    options.forEach(opt => {
      const isSelected = selectedValues.includes(opt.value);
      const optionLabel = renderOption ? renderOption(opt) : opt.label;
      
      html += `
        <label class="dropdown-option ${isSelected ? 'selected' : ''}" role="option" aria-selected="${isSelected}">
          <input 
            type="${multiple ? 'checkbox' : 'radio'}" 
            name="${dropdownId}-option" 
            value="${escapeHtml(opt.value)}" 
            ${isSelected ? 'checked' : ''}
            onchange="DROPDOWN.handleChange('${dropdownId}', this)"
          >
          <span class="option-label">${escapeHtml(optionLabel)}</span>
          ${opt.description ? `<span class="option-description">${escapeHtml(opt.description)}</span>` : ''}
        </label>
      `;
    });

    html += `
        </div>
        ${multiple ? `
          <div class="dropdown-actions">
            <button type="button" class="btn btn-secondary btn-sm" onclick="DROPDOWN.clear('${dropdownId}')">Bỏ chọn tất cả</button>
            <button type="button" class="btn btn-primary btn-sm" onclick="DROPDOWN.closeMenu('${dropdownId}')">Xong</button>
          </div>
        ` : ''}
        </div>
      </div>
    `;

    return html;
  }

  // ===== TOGGLE =====
  function toggle(dropdownId) {
    const dropdown = document.getElementById(dropdownId);
    if (!dropdown || dropdown.classList.contains('disabled')) return;

    const trigger = dropdown.querySelector('.dropdown-trigger');
    const menu = dropdown.querySelector('.dropdown-menu');
    const isOpen = !menu.hidden;

    // Close all other dropdowns
    closeAll();

    if (!isOpen) {
      menu.hidden = false;
      trigger.setAttribute('aria-expanded', 'true');
      trigger.classList.add('open');
      
      // Focus search input if exists
      const searchInput = menu.querySelector('.dropdown-search input');
      if (searchInput) {
        setTimeout(() => searchInput.focus(), 0);
      }
      
      openDropdown = dropdownId;
    } else {
      closeMenu(dropdownId);
    }
  }

  // ===== CLOSE =====
  function closeMenu(dropdownId) {
    const dropdown = document.getElementById(dropdownId);
    if (!dropdown) return;

    const menu = dropdown.querySelector('.dropdown-menu');
    const trigger = dropdown.querySelector('.dropdown-trigger');
    
    menu.hidden = true;
    trigger.setAttribute('aria-expanded', 'false');
    trigger.classList.remove('open');
    
    if (openDropdown === dropdownId) {
      openDropdown = null;
    }
  }

  function closeAll() {
    document.querySelectorAll('.dropdown-menu:not([hidden])').forEach(menu => {
      const dropdownId = menu.closest('.dropdown').id;
      closeMenu(dropdownId);
    });
    openDropdown = null;
  }

  // ===== HANDLE CHANGE =====
  function handleChange(dropdownId, input) {
    const dropdown = document.getElementById(dropdownId);
    const multiple = dropdown.dataset.multiple === 'true';
    const name = dropdown.dataset.name;
    
    if (multiple) {
      // Multi-select: checkbox
      const checkboxes = dropdown.querySelectorAll('.dropdown-options input[type="checkbox"]:checked');
      const values = Array.from(checkboxes).map(cb => cb.value);
      const labels = Array.from(checkboxes).map(cb => {
        const option = cb.closest('.dropdown-option');
        return option.querySelector('.option-label').textContent;
      });
      
      updateTriggerText(dropdownId, labels);
      updateHiddenInputs(dropdownId, name, values);
    } else {
      // Single select: radio
      const value = input.value;
      const option = input.closest('.dropdown-option');
      const label = option.querySelector('.option-label').textContent;
      
      // Update radio selection
      dropdown.querySelectorAll('.dropdown-option').forEach(opt => {
        opt.classList.toggle('selected', opt === option);
        opt.querySelector('input[type="radio"]').checked = opt === option;
      });
      
      updateTriggerText(dropdownId, [label]);
      updateHiddenInputs(dropdownId, name, [value]);
      closeMenu(dropdown.id);
    }

    // Trigger onChange callback
    const dropdownEl = document.getElementById(dropdown.id);
    const config = dropdownEl.dropdownConfig;
    if (config && config.onChange) {
      const values = multiple 
        ? Array.from(dropdown.querySelectorAll('.dropdown-options input:checked')).map(cb => cb.value)
        : [input.value];
      config.onChange(values, dropdownEl);
    }
  }

  function updateTriggerText(dropdownId, labels) {
    const dropdown = document.getElementById(dropdownId);
    const trigger = dropdown.querySelector('.dropdown-trigger');
    const valueEl = trigger.querySelector('.dropdown-value');
    
    if (labels.length > 0) {
      valueEl.textContent = labels.join(', ');
      valueEl.classList.remove('placeholder');
      trigger.classList.add('has-value');
    } else {
      const placeholder = dropdown.dataset.placeholder || 'Chọn...';
      valueEl.textContent = placeholder;
      valueEl.classList.add('placeholder');
      trigger.classList.remove('has-value');
    }
  }

  function updateHiddenInputs(dropdownId, name, values) {
    const dropdown = document.getElementById(dropdownId);
    
    // Remove old hidden inputs
    dropdown.querySelectorAll('input[type="hidden"]').forEach(el => el.remove());
    
    // Add new hidden inputs
    values.forEach((value, index) => {
      const hidden = document.createElement('input');
      hidden.type = 'hidden';
      hidden.name = name + (values.length > 1 ? '[]' : '');
      hidden.value = value;
      dropdown.appendChild(hidden);
    });
  }

  // ===== CLEAR / SELECT ALL =====
  function clear(dropdownId) {
    const dropdown = document.getElementById(dropdownId);
    const inputs = dropdown.querySelectorAll('.dropdown-options input[type="checkbox"], .dropdown-options input[type="radio"]');
    
    inputs.forEach(input => {
      input.checked = false;
      input.closest('.dropdown-option').classList.remove('selected');
    });
    
    updateTriggerText(dropdownId, []);
    updateHiddenInputs(dropdownId, dropdown.dataset.name, []);
  }

  function selectAll(dropdownId) {
    const dropdown = document.getElementById(dropdownId);
    const inputs = dropdown.querySelectorAll('.dropdown-options input[type="checkbox"]');
    
    inputs.forEach(input => {
      input.checked = true;
      input.closest('.dropdown-option').classList.add('selected');
    });
    
    const labels = Array.from(inputs).map(input => {
      return input.closest('.dropdown-option').querySelector('.option-label').textContent;
    });
    updateTriggerText(dropdownId, labels);
    updateHiddenInputs(dropdownId, dropdown.dataset.name, labels.map((_, i) => inputs[i].value));
  }

  // ===== FILTER / SEARCH =====
  function filter(input) {
    const search = input.value.toLowerCase();
    const options = input.closest('.dropdown-menu').querySelectorAll('.dropdown-option');
    
    let visibleCount = 0;
    options.forEach(option => {
      const text = option.textContent.toLowerCase();
      const matches = text.includes(search);
      option.style.display = matches ? 'flex' : 'none';
      if (matches) visibleCount++;
    });
    
    // Show/hide no results message
    let noResults = input.closest('.dropdown-menu').querySelector('.dropdown-no-results');
    if (visibleCount === 0) {
      if (!noResults) {
        noResults = document.createElement('div');
        noResults.className = 'dropdown-no-results';
        noResults.textContent = 'Không tìm thấy kết quả';
        input.closest('.dropdown-menu').querySelector('.dropdown-options').appendChild(noResults);
      }
    } else if (noResults) {
      noResults.remove();
    }
  }

  // ===== OUTSIDE CLICK =====
  function handleOutsideClick(e) {
    if (openDropdown && !e.target.closest('.dropdown')) {
      closeAll();
    }
  }

  // ===== KEYBOARD NAVIGATION =====
  function handleKeydown(e) {
    if (!openDropdown) return;
    
    const dropdown = document.getElementById(openDropdown);
    const menu = dropdown.querySelector('.dropdown-menu');
    const options = menu.querySelectorAll('.dropdown-option:not([style*="display: none"])');
    const focusable = Array.from(options).filter(opt => opt.style.display !== 'none');
    const currentIndex = focusable.findIndex(opt => opt === document.activeElement || opt.contains(document.activeElement));
    
    switch (e.key) {
      case 'Escape':
        closeAll();
        break;
      case 'ArrowDown':
        e.preventDefault();
        const nextIndex = Math.min(currentIndex + 1, focusable.length - 1);
        if (focusable[nextIndex]) focusable[nextIndex].focus();
        break;
      case 'ArrowUp':
        e.preventDefault();
        const prevIndex = Math.max(currentIndex - 1, 0);
        if (focusable[prevIndex]) focusable[prevIndex].focus();
        break;
      case 'Enter':
      case ' ':
        if (e.target.closest('.dropdown-option')) {
          e.preventDefault();
          const input = e.target.closest('.dropdown-option').querySelector('input');
          if (input) input.click();
        }
        break;
      case 'Tab':
        // Let browser handle tab naturally
        break;
    }
  }

  // ===== SET VALUE PROGRAMMATICALLY =====
  function setValue(dropdownId, value) {
    const dropdown = document.getElementById(dropdownId);
    if (!dropdown) return;
    
    const multiple = dropdown.dataset.multiple === 'true';
    const values = Array.isArray(value) ? value : (value ? [value] : []);
    
    const inputs = dropdown.querySelectorAll('.dropdown-options input');
    inputs.forEach(input => {
      const isSelected = values.includes(input.value);
      input.checked = isSelected;
      input.closest('.dropdown-option').classList.toggle('selected', isSelected);
    });
    
    const labels = values.map(v => {
      const option = dropdown.querySelector(`.dropdown-option input[value="${v}"]`);
      return option ? option.closest('.dropdown-option').querySelector('.option-label').textContent : v;
    });
    
    updateTriggerText(dropdownId, labels);
    updateHiddenInputs(dropdownId, dropdown.dataset.name, values);
  }

  function getValue(dropdownId) {
    const dropdown = document.getElementById(dropdownId);
    if (!dropdown) return null;
    
    const multiple = dropdown.dataset.multiple === 'true';
    const checked = dropdown.querySelectorAll('.dropdown-options input:checked');
    const values = Array.from(checked).map(cb => cb.value);
    
    return multiple ? values : (values[0] || null);
  }

  // ===== CLOSE ALL =====
  function closeAll() {
    if (openDropdown) {
      closeMenu(openDropdown);
    }
    openDropdown = null;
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

  // ===== EXPORT =====
  return {
    initialize,
    render,
    toggle,
    open: toggle,
    close: closeMenu,
    closeAll,
    handleChange,
    clear,
    selectAll,
    filter,
    setValue,
    getValue,
    handleKeydown
  };
})();

// Global access
window.DROPDOWN = DROPDOWN;

if (typeof module !== 'undefined' && module.exports) {
  module.exports = DROPDOWN;
}