/**
 * ============================================
   EXPENSE SPLITTER - EXPORT MODULE
   CSV, JSON, Print, and PDF export functionality
   ============================================
 */

const EXPORT = (function() {
  'use strict';

  // ===== PRIVATE STATE =====
  let initialized = false;

  // ===== INITIALIZATION =====
  function initialize() {
    if (initialized) return;
    console.log('[Export] Module initialized');
    initialized = true;
  }

  // ===== CSV EXPORT =====
  function exportExpensesCSV() {
    const data = STATE.getData();
    if (!data) return;

    const headers = [
      'ID', 'Tên khoản chi', 'Số tiền', 'Người trả', 'Người chia', 
      'Ngày', 'Ghi chú', 'Danh mục', 'Ngày tạo', 'Ngày cập nhật', 'Đồng bộ lúc'
    ];

    const rows = data.expenses.map(e => [
      e.id,
      escapeCSV(e.name),
      e.amount,
      getMemberName(e.payerId),
      (e.participantIds || []).map(id => getMemberName(id)).join('; '),
      e.date,
      escapeCSV(e.note || ''),
      getCategoryLabel(e.category),
      e.createdAt,
      e.updatedAt,
      e.syncedAt || ''
    ]);

    const csv = [headers.join(','), ...rows.map(r => r.map(escapeCSV).join(','))].join('\n');
    downloadCSV(csv, `expenses-${UTILS.getTodayISO()}.csv`);
    STATE.showToast('Đã xuất file CSV khoản chi', 'success');
  }

  function exportMembersCSV() {
    const data = STATE.getData();
    if (!data) return;

    const headers = [
      'ID', 'Tên', 'Ngày tham gia', 'Trạng thái', 'Avatar', 'Màu', 
      'Ngày tạo', 'Ngày cập nhật', 'Đồng bộ lúc'
    ];

    const rows = data.members
      .filter(m => m.status !== 'deleted')
      .map(m => [
        m.id,
        escapeCSV(m.name),
        m.joinedDate,
        getStatusLabel(m.status),
        m.avatarUrl || '',
        m.color || '',
        m.createdAt,
        m.updatedAt,
        m.syncedAt || ''
      ]);

    const csv = [headers.join(','), ...rows.map(r => r.map(escapeCSV).join(','))].join('\n');
    downloadCSV(csv, `members-${UTILS.getTodayISO()}.csv`);
    STATE.showToast('Đã xuất file CSV thành viên', 'success');
  }

  function exportSummaryCSV() {
    const summaryData = SUMMARY.getExportData();
    if (!summaryData) return;

    const headers = ['Thành viên', 'Đã trả', 'Phải chịu', 'Số dư'];
    const rows = summaryData.balanceTable.map(row => [
      escapeCSV(row.name),
      row.paidFormatted,
      row.owedFormatted,
      row.balanceFormatted
    ]);

    const csv = [headers.join(','), ...rows.map(r => r.map(escapeCSV).join(','))].join('\n');
    downloadCSV(csv, `summary-${UTILS.getTodayISO()}.csv`);
    STATE.showToast('Đã xuất file CSV tổng hợp', 'success');
  }

  function exportSettlementsCSV() {
    const settlementData = SETTLEMENT.getExportData();
    if (!settlementData) return;

    const headers = ['Người trả', 'Người nhận', 'Số tiền', 'Trạng thái'];
    const rows = settlementData.settlements.map(s => [
      escapeCSV(s.fromName),
      escapeCSV(s.toName),
      s.amountFormatted,
      s.status === 'completed' ? 'Đã thanh toán' : 'Chờ thanh toán'
    ]);

    const csv = [headers.join(','), ...rows.map(r => r.map(escapeCSV).join(','))].join('\n');
    downloadCSV(csv, `settlements-${UTILS.getTodayISO()}.csv`);
    STATE.showToast('Đã xuất file CSV thanh toán', 'success');
  }

  function exportAllCSV() {
    exportExpensesCSV();
    setTimeout(() => exportMembersCSV(), 100);
    setTimeout(() => exportSummaryCSV(), 200);
    setTimeout(() => exportSettlementsCSV(), 300);
    STATE.showToast('Đang xuất tất cả file CSV...', 'info');
  }

  // ===== JSON EXPORT =====
  function exportJSON() {
    const data = STATE.exportData();
    if (!data) return;

    const exportData = {
      exportVersion: '1.0.0',
      exportedAt: UTILS.getNowISO(),
      appVersion: CONFIG.app.version,
      data: data
    };

    const json = JSON.stringify(exportData, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `expense-splitter-backup-${UTILS.getTodayISO()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    
    STATE.showToast('Đã xuất file JSON backup', 'success');
  }

  function importJSON(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = async (e) => {
        try {
          const result = await STORAGE.importData(e.target.result);
          STATE.showToast('Đã nhập dữ liệu từ JSON', 'success');
          resolve(result);
        } catch (error) {
          STATE.showToast('Lỗi nhập JSON: ' + error.message, 'error');
          reject(error);
        }
      };
      reader.onerror = () => reject(new Error('Không thể đọc file'));
      reader.readAsText(file);
    });
  }

  // ===== PRINT =====
  function printReport() {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      STATE.showToast('Trình duyệt chặn popup, vui lòng cho phép', 'error');
      return;
    }

    const html = generatePrintHTML();
    printWindow.document.write(html);
    printWindow.document.close();
    
    // Wait for content to load then print
    printWindow.onload = () => {
      setTimeout(() => {
        printWindow.print();
        printWindow.onafterprint = () => printWindow.close();
      }, 200);
    };
    
    STATE.showToast('Đang mở cửa sổ in...', 'info');
  }

  function generatePrintHTML() {
    const data = STATE.getData();
    if (!data) return '';

    const totals = STATE.groupTotals;
    const summaries = STATE.memberSummaries;
    const settlements = STATE.settlements;
    const expenses = data.expenses;
    const groupName = data.group?.name || 'Nhóm chi tiêu';
    const printDate = UTILS.formatDateTime(UTILS.getNowISO());

    return `
<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8">
  <title>Báo cáo chi tiêu - ${groupName}</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { 
      font-family: system-ui, -apple-system, sans-serif; 
      font-size: 12px; 
      line-height: 1.5; 
      color: #111;
      padding: 20px;
    }
    @page { margin: 15mm; }
    .header { 
      text-align: center; 
      margin-bottom: 30px; 
      border-bottom: 2px solid #7C3AED; 
      padding-bottom: 15px; 
    }
    .header h1 { font-size: 24px; color: #7C3AED; margin-bottom: 5px; }
    .header .meta { font-size: 11px; color: #666; }
    .section { margin-bottom: 30px; page-break-inside: avoid; }
    .section-title { 
      font-size: 14px; 
      font-weight: bold; 
      color: #7C3AED; 
      border-bottom: 1px solid #7C3AED; 
      padding-bottom: 5px; 
      margin-bottom: 15px; 
    }
    table { width: 100%; border-collapse: collapse; font-size: 11px; }
    th, td { border: 1px solid #ddd; padding: 6px 8px; text-align: left; }
    th { background: #7C3AED; color: white; font-weight: 600; }
    tr:nth-child(even) { background: #f9f9f9; }
    .text-right { text-align: right; }
    .text-center { text-align: center; }
    .positive { color: #10B981; font-weight: bold; }
    .negative { color: #EF4444; font-weight: bold; }
    .zero { color: #64748B; }
    .totals-row { background: #f0f0f0; font-weight: bold; }
    .settlement-item { 
      display: flex; 
      justify-content: space-between; 
      padding: 8px 0; 
      border-bottom: 1px dashed #ddd; 
    }
    .settlement-item:last-child { border-bottom: none; }
    .footer { 
      margin-top: 40px; 
      text-align: center; 
      font-size: 10px; 
      color: #999; 
      border-top: 1px solid #ddd; 
      padding-top: 10px; 
    }
    @media print {
      .no-print { display: none !important; }
    }
  </style>
</head>
<body>
  <div class="header">
    <h1>${escapeHtml(groupName)}</h1>
    <div class="meta">Báo cáo chi tiêu - In lúc: ${printDate}</div>
  </div>

  <div class="section">
    <div class="section-title">📊 TỔNG QUAN</div>
    <table>
      <tr><th>Chỉ số</th><th class="text-right">Giá trị</th></tr>
      <tr><td>Tổng chi tiêu</td><td class="text-right">${UTILS.formatVND(totals?.totalExpenses || 0)}</td></tr>
      <tr><td>Số khoản chi</td><td class="text-right">${totals?.expenseCount || 0}</td></tr>
      <tr><td>Số thành viên</td><td class="text-right">${totals?.memberCount || 0}</td></tr>
      <tr><td>Tổng đã trả</td><td class="text-right">${UTILS.formatVND(totals?.totalPaid || 0)}</td></tr>
      <tr><td>Tổng phải chịu</td><td class="text-right">${UTILS.formatVND(totals?.totalOwed || 0)}</td></tr>
      <tr class="totals-row"><td>Tổng số dư</td><td class="text-right ${totals?.totalBalance === 0 ? 'zero' : (totals?.totalBalance > 0 ? 'positive' : 'negative')}">${UTILS.formatVNDWithSign(totals?.totalBalance || 0)}</td></tr>
    </table>
  </div>

  <div class="section">
    <div class="section-title">👥 CHI TIẾT THÀNH VIÊN</div>
    <table>
      <tr><th>Thành viên</th><th class="text-right">Đã trả</th><th class="text-right">Phải chịu</th><th class="text-right">Số dư</th></tr>
      ${summaries.map(s => `
        <tr>
          <td>${escapeHtml(s.name)}</td>
          <td class="text-right">${UTILS.formatVND(s.paid)}</td>
          <td class="text-right">${UTILS.formatVND(s.owed)}</td>
          <td class="text-right ${s.balance > 0 ? 'positive' : (s.balance < 0 ? 'negative' : 'zero')}">${UTILS.formatVNDWithSign(s.balance)}</td>
        </tr>
      `).join('')}
      <tr class="totals-row">
        <td>TỔNG</td>
        <td class="text-right">${UTILS.formatVND(totals?.totalPaid || 0)}</td>
        <td class="text-right">${UTILS.formatVND(totals?.totalOwed || 0)}</td>
        <td class="text-right zero">${UTILS.formatVNDWithSign(totals?.totalBalance || 0)}</td>
      </tr>
    </table>
  </div>

  <div class="section">
    <div class="section-title">💸 KẾT QUẢ THANH TOÁN</div>
    ${settlements.length === 0 ? `
      <p style="text-align: center; color: #10B981; font-weight: bold; padding: 20px;">✨ Mọi người đã cân bằng!</p>
    ` : `
      ${settlements.map(s => `
        <div class="settlement-item">
          <span>${escapeHtml(s.fromName)} → ${escapeHtml(s.toName)}</span>
          <span class="${s.status === 'completed' ? 'positive' : ''}">${UTILS.formatVND(s.amount)} ${s.status === 'completed' ? '✓' : ''}</span>
        </div>
      `).join('')}
    `}
  </div>

  <div class="section">
    <div class="section-title">📋 CHI TIẾT KHOẢN CHI</div>
    <table>
      <tr><th>Ngày</th><th>Khoản chi</th><th>Danh mục</th><th class="text-right">Số tiền</th><th>Người trả</th><th>Người chia</th><th>Ghi chú</th></tr>
      ${expenses.slice(0, 50).map(e => `
        <tr>
          <td>${UTILS.formatDate(e.date)}</td>
          <td>${escapeHtml(e.name)}</td>
          <td>${getCategoryLabel(e.category)}</td>
          <td class="text-right">${UTILS.formatVND(e.amount)}</td>
          <td>${getMemberName(e.payerId)}</td>
          <td>${(e.participantIds || []).map(id => getMemberName(id)).join(', ')}</td>
          <td>${escapeHtml(e.note || '')}</td>
        </tr>
      `).join('')}
      ${expenses.length > 50 ? `<tr><td colspan="7" class="text-center">... và ${expenses.length - 50} khoản chi khác</td></tr>` : ''}
    </table>
  </div>

  <div class="footer">
    Expense Splitter - Gen Z Pop Finance | Generated: ${printDate}
  </div>
</body>
</html>`;
  }

  // ===== HELPERS =====
  function escapeCSV(value) {
    const str = String(value ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return '"' + str.replace(/"/g, '""') + '"';
    }
    return str;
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

  function downloadCSV(csv, filename) {
    // Add BOM for Excel UTF-8 support
    const BOM = '\uFEFF';
    const blob = new Blob([BOM + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  function getMemberName(memberId) {
    const member = STATE.members.find(m => m.id === memberId);
    return member?.name || 'Unknown';
  }

  function getMemberColor(memberId) {
    const member = STATE.members.find(m => m.id === memberId);
    return member?.color || '#7C3AED';
  }

  function getCategoryLabel(category) {
    const cat = CONFIG.getCategory(category);
    return cat?.label || category;
  }

  function getStatusLabel(status) {
    const labels = { active: 'Hoạt động', inactive: 'Tạm ẩn', deleted: 'Đã xóa' };
    return labels[status] || status;
  }

  // ===== EXPORT =====
  return {
    initialize,
    // CSV
    exportExpensesCSV,
    exportMembersCSV,
    exportSummaryCSV,
    exportSettlementsCSV,
    exportAllCSV,
    // JSON
    exportJSON,
    importJSON,
    // Print
    printReport,
    generatePrintHTML
  };
})();

// Auto-initialize
if (typeof window !== 'undefined') {
  window.EXPORT = EXPORT;
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = EXPORT;
}