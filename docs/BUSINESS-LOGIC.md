# BUSINESS-LOGIC.md - Logic nghiệp vụ & Thuật toán Expense Splitter

## 1. Tổng quan luồng dữ liệu

```
User Action → Validation → State Update → Calculations → Render → Auto-save
                    ↓
            Storage (LocalStorage)
```

---

## 2. Thuật toán chia tiền (Core Algorithm)

### 2.1 Chia đều (Equal Split) - Default

**Input**: `amount` (integer VND), `participantIds[]` (array of member IDs)

**Output**: `Map<memberId, shareAmount>` - số tiền mỗi người phải chịu

```javascript
function calculateEqualSplit(amount, participantIds) {
  const n = participantIds.length;
  if (n === 0) return new Map();
  
  // Chia nguyên
  const baseShare = Math.floor(amount / n);
  const remainder = amount % n;  // Phần dư (0 đến n-1)
  
  const shares = new Map();
  
  participantIds.forEach((memberId, index) => {
    // Phân bổ phần dư cho người đầu tiên (hoặc có thể random/fair rotation)
    shares.set(memberId, baseShare + (index < remainder ? 1 : 0));
  });
  
  // Verify: tổng shares = amount
  const total = Array.from(shares.values()).reduce((a, b) => a + b, 0);
  console.assert(total === amount, `Split error: ${total} !== ${amount}`);
  
  return shares;
}
```

**Ví dụ**:
- Amount: 100,000 VND, 3 người
- baseShare = 33,333, remainder = 1
- Người 1: 33,334, Người 2: 33,333, Người 3: 33,333
- Tổng: 100,000 ✓

### 2.2 Tính "Đã trả" (Paid Amount)

```javascript
function calculatePaid(expenses, memberId) {
  return expenses
    .filter(e => e.payerId === memberId)
    .reduce((sum, e) => sum + e.amount, 0);
}
```

### 2.3 Tính "Phải chịu" (Owed Amount)

```javascript
function calculateOwed(expenses, members, memberId) {
  let total = 0;
  
  expenses.forEach(expense => {
    if (expense.participantIds.includes(memberId)) {
      const shares = calculateEqualSplit(expense.amount, expense.participantIds);
      total += shares.get(memberId) || 0;
    }
  });
  
  return total;
}
```

### 2.4 Tính "Số dư" (Balance)

```javascript
function calculateBalance(paid, owed) {
  return paid - owed;
  // > 0: Được nhận (Creditor)
  // < 0: Phải trả (Debtor)
  // = 0: Cân bằng
}
```

---

## 3. Thuật toán thanh toán tối ưu (Settlement Optimization)

### 3.1 Mục tiêu
- Giảm thiểu số lượng giao dịch
- Đảm bảo mọi người về balance = 0
- Không tạo ra nợ mới

### 3.2 Greedy Algorithm (Optimal cho minimize transactions)

```javascript
function calculateOptimalSettlements(memberSummaries) {
  // memberSummaries: [{ memberId, name, balance }, ...]
  
  // Tách creditors (balance > 0) và debtors (balance < 0)
  const creditors = memberSummaries
    .filter(m => m.balance > 0)
    .map(m => ({ ...m, remaining: m.balance }))
    .sort((a, b) => b.remaining - a.remaining);  // Giảm dần
  
  const debtors = memberSummaries
    .filter(m => m.balance < 0)
    .map(m => ({ ...m, remaining: Math.abs(m.balance) }))
    .sort((a, b) => b.remaining - a.remaining);  // Giảm dần (theo giá trị tuyệt đối)
  
  const settlements = [];
  
  let i = 0, j = 0;
  while (i < creditors.length && j < debtors.length) {
    const creditor = creditors[i];
    const debtor = debtors[j];
    
    const amount = Math.min(creditor.remaining, debtor.remaining);
    
    settlements.push({
      fromMemberId: debtor.memberId,
      fromName: debtor.name,
      toMemberId: creditor.memberId,
      toName: creditor.name,
      amount: amount
    });
    
    creditor.remaining -= amount;
    debtor.remaining -= amount;
    
    if (creditor.remaining === 0) i++;
    if (debtor.remaining === 0) j++;
  }
  
  return settlements;
}
```

### 3.3 Chứng minh tối ưu

**Định lý**: Greedy algorithm cho ra số giao dịch tối thiểu = `max(creditors.length, debtors.length) - 1` (trường hợp worst case) hoặc ít hơn.

**Ví dụ**:
```
Balances: A: +500, B: +300, C: -400, D: -400
Creditors: A(500), B(300)
Debtors: C(400), D(400)

Step 1: C→A: 400 (A còn 100, C xong)
Step 2: D→A: 100 (A xong, D còn 300)
Step 3: D→B: 300 (B xong, D xong)

Kết quả: 3 giao dịch (tối thiểu cho 4 người)
```

### 3.4 Alternative: Circular Settlement (nếu muốn phân bổ đều hơn)

```javascript
// Không tối ưu số giao dịch nhưng "công bằng" hơn về mặt tâm lý
function calculateCircularSettlements(memberSummaries) {
  // Sắp xếp theo balance
  const sorted = [...memberSummaries].sort((a, b) => a.balance - b.balance);
  // Negatives first, positives last
  // Pair: first negative với last positive, etc.
  // Không implement mặc định, chỉ để tham khảo
}
```

---

## 4. Validation Rules (validation.js)

### 4.1 Member Validation

```javascript
const memberValidation = {
  name: {
    required: true,
    minLength: 1,
    maxLength: 50,
    pattern: /^[\p{L}\p{N}\s\-_.]+$/u,  // Unicode letters, numbers, space, - _ .
    custom: (name, existingMembers, currentId) => {
      const duplicate = existingMembers.find(m => 
        m.id !== currentId && 
        m.status === 'active' && 
        m.name.toLowerCase() === name.trim().toLowerCase()
      );
      return duplicate ? 'Tên thành viên đã tồn tại' : null;
    }
  }
};
```

### 4.2 Expense Validation

```javascript
const expenseValidation = {
  name: {
    required: true,
    minLength: 1,
    maxLength: 100
  },
  amount: {
    required: true,
    type: 'integer',
    min: 1,
    max: 999999999,
    custom: (value) => Number.isInteger(value) ? null : 'Số tiền phải là số nguyên'
  },
  payerId: {
    required: true,
    custom: (payerId, members) => {
      const member = members.find(m => m.id === payerId && m.status === 'active');
      return member ? null : 'Người thanh toán không hợp lệ';
    }
  },
  participantIds: {
    required: true,
    minItems: 1,
    custom: (ids, members) => {
      const invalid = ids.filter(id => 
        !members.find(m => m.id === id && m.status === 'active')
      );
      return invalid.length > 0 ? 'Có thành viên không hợp lệ trong danh sách chia' : null;
    }
  },
  date: {
    required: true,
    type: 'date',
    max: new Date().toISOString().split('T')[0],  // Today
    custom: (date) => {
      const d = new Date(date);
      return isNaN(d.getTime()) ? 'Ngày không hợp lệ' : null;
    }
  },
  note: {
    maxLength: 500
  },
  // Cross-field validation
  crossField: (data, members) => {
    const errors = [];
    if (!data.participantIds.includes(data.payerId)) {
      errors.push('Người thanh toán phải nằm trong danh sách người chia');
    }
    return errors.length > 0 ? errors : null;
  }
};
```

---

## 5. State Transitions

### 5.1 Member Lifecycle

```
[Thêm mới] → ACTIVE
    ↓
[Sửa tên] → ACTIVE (cập nhật name, updatedAt)
    ↓
[Vô hiệu hóa] → INACTIVE (ẩn khỏi form, giữ lịch sử)
    ↓
[Xóa] → DELETED (soft delete)
    ↓
[Khôi phục] → ACTIVE (nếu soft delete)
```

### 5.2 Expense Lifecycle

```
[Thêm mới] → CREATED (tính toán shares, update summaries)
    ↓
[Sửa] → UPDATED (tính toán lại toàn bộ)
    ↓
[Xóa] → DELETED (tính toán lại toàn bộ)
```

### 5.3 Group Lifecycle

```
[Khởi tạo] → DEFAULT_GROUP (group_001)
    ↓
[Đổi tên] → UPDATED
    ↓
[Reset dữ liệu] → CLEARED (giữ group, xóa members/expenses)
```

---

## 6. Event Flow & Side Effects

### 6.1 Khi thêm Member
```
1. validateMember(input)
2. createMemberObject(input)
3. state.members.push(newMember)
4. saveToStorage()
5. renderMembers()
6. updateExpenseFormParticipants()  // Cập nhật dropdown multi-select
7. showToast('Đã thêm thành viên')
```

### 6.2 Khi thêm Expense
```
1. validateExpense(input, state.members)
2. calculateShares(input.amount, input.participantIds)
3. createExpenseObject(input, shares)
4. state.expenses.unshift(newExpense)  // Newest first
5. recalculateAllSummaries()
6. saveToStorage()
7. renderExpenses()
8. renderSummary()
9. renderSettlements()
10. showToast('Đã thêm khoản chi')
```

### 6.3 Khi xóa Member (có expense liên quan)
```
1. checkExpensesUsingMember(memberId)
2. if (isPayer) → BLOCK, showModal('Không thể xóa', listExpenses)
3. if (isParticipant) → CONFIRM 'Sẽ loại khỏi các khoản chi'
4. onConfirm:
   - remove memberId từ participantIds của các expense
   - recalculateShares cho các expense bị ảnh hưởng
   - member.status = 'deleted' (hoặc hard delete)
5. recalculateAllSummaries()
6. saveToStorage()
7. renderAll()
```

### 6.4 Khi sửa Expense
```
1. validateExpense(newData)
2. oldExpense = findById(id)
3. updateExpense(oldExpense, newData)
4. recalculateAllSummaries()  // Full recalc để đảm bảo chính xác
5. saveToStorage()
6. renderAll()
```

---

## 7. Recalculation Strategy

### 7.1 Full Recalc (Đơn giản, chính xác)
```javascript
function recalculateAllSummaries() {
  // 1. Tính paid cho từng member
  members.forEach(m => {
    m.paid = calculatePaid(expenses, m.id);
  });
  
  // 2. Tính owed cho từng member
  members.forEach(m => {
    m.owed = calculateOwed(expenses, members, m.id);
  });
  
  // 3. Tính balance
  members.forEach(m => {
    m.balance = m.paid - m.owed;
  });
  
  // 4. Tính settlements
  settlements = calculateOptimalSettlements(
    members.filter(m => m.status === 'active').map(m => ({
      memberId: m.id,
      name: m.name,
      balance: m.balance
    }))
  );
  
  // 5. Verify integrity
  verifyFinancialIntegrity();
}
```

### 7.2 Incremental Recalc (Tối ưu performance - optional)
Chỉ recalc các member liên quan đến expense thay đổi. Phức tạp hơn, dễ bug. **Khuyên dùng Full Recalc cho v1** vì dữ liệu nhỏ (<1000 expenses).

---

## 8. Edge Cases Handling

| Case | Xử lý |
|---|---|
| Chia tiền không hết (remainder) | Phân bổ +1 cho người đầu tiên trong participantIds |
| 1 người tự ăn 1 mình | participantIds = [payerId], share = amount, balance = 0 |
| Người trả không trong participantIds | Validation error (business rule) |
| Xóa payer của expense | Chặn xóa, hiển thị danh sách expense |
| Xóa participant của expense | Auto remove khỏi participantIds, recalc shares |
| Expense amount = 0 | Validation error (> 0) |
| Member trùng tên | Validation error (case-insensitive) |
| LocalStorage corrupt | Reset to default, toast error |
| Tab khác sửa dữ liệu | `storage` event → reload state |

---

## 9. Performance Considerations

| Operation | Complexity | Note |
|---|---|---|
| calculateEqualSplit | O(n) | n = participants |
| calculatePaid | O(e) | e = expenses |
| calculateOwed | O(e × p) | p = avg participants |
| recalculateAll | O(m × e × p) | m = members |
| calculateSettlements | O(c log c + d log d) | c=creditors, d=debtors |

**Với dữ liệu thực tế**: m ≤ 20, e ≤ 500, p ≤ 20 → Full recalc < 5ms → Không cần optimize.

---

## 10. Testing Scenarios (Logic)

### 10.1 Equal Split Accuracy
```
✅ 100000 / 3 = 33334, 33333, 33333 (sum = 100000)
✅ 100000 / 2 = 50000, 50000
✅ 100 / 3 = 34, 33, 33
✅ 1 / 1 = 1
```

### 10.2 Financial Integrity
```
✅ Σ paid = Σ expenses.amount
✅ Σ owed = Σ expenses.amount  
✅ Σ balance = 0
✅ Settlements sum = Σ positive balances = Σ negative balances (abs)
```

### 10.3 Settlement Optimality
```
✅ 2 people: 1 transaction
✅ 3 people (1 creditor, 2 debtors): 2 transactions
✅ 4 people (2 creditors, 2 debtors): 3 transactions max
✅ All balanced: 0 transactions
```

---

---

## 11. Google Sheet Sync Business Logic

### 11.1 Sync Architecture

```
┌─────────────┐     CSV Export      ┌─────────────┐
│ Google      │ ──────────────────▶ │ Expense     │
│ Sheets      │   (Public CSV URL)  │ Splitter    │
│ (Source)    │                     │ (LocalStorage)│
└─────────────┘                     └─────────────┘
       ▲                                    │
       │         Apps Script Webhook        │
       │         (Optional - Push)          │
       └────────────────────────────────────┘
```

### 11.2 Sheet Structure & Data Mapping

**MEMBER Sheet** (gid=0 or specified):
- Columns: id, name, joinedDate, status, avatarUrl, color, createdAt, updatedAt, syncedAt
- Primary key: `id`
- App generates ID if new member added locally

**DATA Sheet** (gid=DATA_GID):
- Columns: id, name, amount, payerId, participantIds, date, note, category, createdAt, updatedAt, syncedAt
- Primary key: `id`
- `participantIds` stored as semicolon-separated: `id1;id2;id3`

### 11.3 Sync Algorithm (Pull from Sheets)

```javascript
async function syncFromSheets() {
  const sheetId = '1UHklK3mX1MoygDbSa2J6jftrVxD7qATIa90gEXh82u4';
  const memberGid = '0'; // MEMBER sheet gid
  const dataGid = 'DATA_GID'; // Need to get actual gid
  
  const urls = {
    members: `https://docs.google.com/spreadsheets/d/${sheetId}/export?format=csv&gid=${memberGid}`,
    expenses: `https://docs.google.com/spreadsheets/d/${sheetId}/export?format=csv&gid=${dataGid}`
  };
  
  try {
    showToast('Đang đồng bộ từ Google Sheet...', 'info');
    
    // 1. Fetch both sheets in parallel
    const [memberRes, dataRes] = await Promise.all([
      fetch(urls.members),
      fetch(urls.expenses)
    ]);
    
    const [memberCsv, dataCsv] = await Promise.all([
      memberRes.text(),
      dataRes.text()
    ]);
    
    // 2. Parse CSV
    const sheetMembers = parseSheetCSV(memberCsv);
    const sheetExpenses = parseSheetCSV(dataCsv);
    
    // 3. Transform participantIds string → array
    sheetExpenses.forEach(e => {
      if (typeof e.participantIds === 'string') {
        e.participantIds = e.participantIds.split(';').map(id => id.trim()).filter(Boolean);
      }
    });
    
    // 4. Merge with local data
    const localData = loadData();
    const merged = mergeSheetData(localData, sheetMembers, sheetExpenses);
    
    // 5. Save & render
    saveData(merged);
    recalculateAll();
    renderAll();
    
    showToast(`Đồng bộ thành công: ${sheetMembers.length} thành viên, ${sheetExpenses.length} khoản chi`, 'success');
    updateSyncStatus('synced');
    
  } catch (error) {
    console.error('Sync failed:', error);
    showToast('Lỗi đồng bộ: ' + error.message, 'error');
    updateSyncStatus('error');
  }
}

function parseSheetCSV(csvText) {
  const lines = csvText.trim().split('\n');
  if (lines.length < 2) return [];
  
  const headers = parseCSVLine(lines[0]).map(h => h.trim().replace(/^"|"$/g, ''));
  
  return lines.slice(1).map(line => {
    const values = parseCSVLine(line);
    const obj = {};
    headers.forEach((h, i) => obj[h] = (values[i] || '').trim().replace(/^"|"$/g, ''));
    return obj;
  });
}

function parseCSVLine(line) {
  const result = [];
  let current = '';
  let inQuotes = false;
  
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++; // Skip escaped quote
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === ',' && !inQuotes) {
      result.push(current);
      current = '';
    } else {
      current += char;
    }
  }
  result.push(current);
  return result;
}
```

### 11.4 Merge Strategy (Sheet Authority + Local Preservation)

```javascript
function mergeSheetData(localData, sheetMembers, sheetExpenses) {
  // 1. Build lookup maps
  const sheetMemberMap = new Map(sheetMembers.map(m => [m.id, m]));
  const sheetExpenseMap = new Map(sheetExpenses.map(e => [e.id, e]));
  const localMemberMap = new Map(localData.members.map(m => [m.id, m]));
  const localExpenseMap = new Map(localData.expenses.map(e => [e.id, e]));
  
  // 2. Merge Members: Sheet wins for existing, Local kept for new
  const mergedMembers = [];
  
  // Sheet members (authoritative)
  sheetMembers.forEach(sm => {
    const local = localMemberMap.get(sm.id);
    mergedMembers.push({
      ...sm,
      // Preserve local-only fields
      avatarUrl: sm.avatarUrl || local?.avatarUrl,
      color: sm.color || local?.color || assignMemberColor(mergedMembers.length),
      // Keep earliest createdAt
      createdAt: local?.createdAt || sm.createdAt,
      // Update syncedAt
      syncedAt: new Date().toISOString()
    });
  });
  
  // Local-only members (not yet synced to sheet)
  localData.members.forEach(lm => {
    if (!sheetMemberMap.has(lm.id) && lm.status !== 'deleted') {
      mergedMembers.push({
        ...lm,
        syncedAt: null // Pending sync
      });
    }
  });
  
  // 3. Merge Expenses: Same strategy
  const mergedExpenses = [];
  
  sheetExpenses.forEach(se => {
    const local = localExpenseMap.get(se.id);
    mergedExpenses.push({
      ...se,
      participantIds: Array.isArray(se.participantIds) ? se.participantIds : [],
      createdAt: local?.createdAt || se.createdAt,
      syncedAt: new Date().toISOString()
    });
  });
  
  localData.expenses.forEach(le => {
    if (!sheetExpenseMap.has(le.id)) {
      mergedExpenses.push({
        ...le,
        syncedAt: null // Pending sync
      });
    }
  });
  
  // 4. Sort expenses newest first
  mergedExpenses.sort((a, b) => new Date(b.date) - new Date(a.date));
  
  return {
    ...localData,
    members: mergedMembers,
    expenses: mergedExpenses,
    group: { ...localData.group, updatedAt: new Date().toISOString() },
    settings: { ...localData.settings, lastSyncAt: new Date().toISOString() }
  };
}

function assignMemberColor(index) {
  const colors = [
    '#7C3AED', '#EC4899', '#06B6D4', '#F59E0B', 
    '#10B981', '#EF4444', '#8B5CF6', '#F97316',
    '#EAB308', '#14B8A6'
  ];
  return colors[index % colors.length];
}
```

### 11.5 Push to Sheets (Optional - via Apps Script)

```javascript
// Google Apps Script Webhook URL (deployed separately)
const APPS_SCRIPT_URL = 'https://script.google.com/macros/s/YOUR_SCRIPT_ID/exec';

async function pushToSheets(data) {
  // Only push new/updated items with syncedAt === null
  const pendingMembers = data.members.filter(m => m.syncedAt === null && m.status !== 'deleted');
  const pendingExpenses = data.expenses.filter(e => e.syncedAt === null);
  
  if (pendingMembers.length === 0 && pendingExpenses.length === 0) return;
  
  try {
    const payload = {
      action: 'append',
      members: pendingMembers.map(m => ({
        id: m.id,
        name: m.name,
        joinedDate: m.joinedDate,
        status: m.status,
        avatarUrl: m.avatarUrl || '',
        color: m.color || assignMemberColor(0),
        createdAt: m.createdAt,
        updatedAt: m.updatedAt
      })),
      expenses: pendingExpenses.map(e => ({
        id: e.id,
        name: e.name,
        amount: e.amount,
        payerId: e.payerId,
        participantIds: e.participantIds.join(';'),
        date: e.date,
        note: e.note || '',
        category: e.category || 'other',
        createdAt: e.createdAt,
        updatedAt: e.updatedAt
      }))
    };
    
    const res = await fetch(APPS_SCRIPT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    
    const result = await res.json();
    
    if (result.success) {
      // Update syncedAt for pushed items
      const updatedData = loadData();
      updatedData.members.forEach(m => {
        if (pendingMembers.some(pm => pm.id === m.id)) m.syncedAt = new Date().toISOString();
      });
      updatedData.expenses.forEach(e => {
        if (pendingExpenses.some(pe => pe.id === e.id)) e.syncedAt = new Date().toISOString();
      });
      saveData(updatedData);
      showToast('Đã đẩy dữ liệu lên Google Sheet', 'success');
    }
  } catch (error) {
    console.error('Push failed:', error);
    showToast('Không thể đẩy lên Google Sheet', 'warning');
  }
}
```

### 11.6 Sync State Management

```javascript
// Sync status: 'synced' | 'pending' | 'error' | 'offline' | 'never'
let syncState = 'never';

function updateSyncStatus(status) {
  syncState = status;
  const indicator = document.getElementById('sync-indicator');
  if (indicator) {
    indicator.className = `sync-indicator ${status}`;
    indicator.title = `Đồng bộ: ${getSyncLabel(status)}`;
  }
}

function getSyncLabel(status) {
  const labels = {
    synced: 'Đã đồng bộ',
    pending: 'Đang đồng bộ...',
    error: 'Lỗi đồng bộ',
    offline: 'Ngo tuyến',
    never: 'Chưa đồng bộ'
  };
  return labels[status] || status;
}

// Auto-sync on load (if enabled)
async function initSync() {
  const settings = loadData().settings;
  if (settings.autoSyncOnLoad !== false) {
    await syncFromSheets();
  }
  
  // Listen for storage changes (other tabs)
  window.addEventListener('storage', (e) => {
    if (e.key === STORAGE_KEY) {
      showToast('Dữ liệu đã thay đổi từ tab khác, đang tải lại...', 'info');
      setTimeout(() => location.reload(), 1000);
    }
  });
  
  // Online/offline detection
  window.addEventListener('online', () => updateSyncStatus('pending'));
  window.addEventListener('offline', () => updateSyncStatus('offline'));
}
```

---

## 12. Category System (for Expenses)

### 12.1 Categories & Icons
```javascript
const EXPENSE_CATEGORIES = {
  food: { label: '🍔 Ăn uống', color: '#EF4444', icon: '🍔' },
  transport: { label: '🚌 Di chuyển', color: '#06B6D4', icon: '🚌' },
  entertainment: { label: '🎮 Giải trí', color: '#7C3AED', icon: '🎮' },
  shopping: { label: '🛍️ Mua sắm', color: '#EC4899', icon: '🛍️' },
  bills: { label: '📄 Hóa đơn', color: '#F59E0B', icon: '📄' },
  other: { label: '📦 Khác', color: '#64748B', icon: '📦' }
};
```

### 12.2 Category in Calculations
- Categories don't affect split logic (still equal split)
- Used for: filtering, charts (future), export grouping
- Default: `other` if not specified

---

## 13. Member Color Assignment Logic

```javascript
function assignMemberColor(memberIndex, existingColors = []) {
  const palette = [
    '#7C3AED', // Violet
    '#EC4899', // Pink
    '#06B6D4', // Cyan
    '#F59E0B', // Amber
    '#10B981', // Emerald
    '#EF4444', // Red
    '#8B5CF6', // Purple
    '#F97316', // Orange
    '#EAB308', // Yellow
    '#14B8A6'  // Teal
  ];
  
  // Find first unused color
  for (const color of palette) {
    if (!existingColors.includes(color)) return color;
  }
  
  // All used, cycle
  return palette[memberIndex % palette.length];
}

// On member creation
function createMember(name) {
  const activeMembers = getActiveMembers();
  const color = assignMemberColor(activeMembers.length, activeMembers.map(m => m.color));
  
  return {
    id: generateId('member'),
    name: name.trim(),
    joinedDate: new Date().toISOString().split('T')[0],
    status: 'active',
    color,
    avatarUrl: null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    syncedAt: null
  };
}
```

---

## 14. Validation Updates for New Fields

```javascript
const expenseValidation = {
  // ... existing fields ...
  category: {
    required: false,
    enum: Object.keys(EXPENSE_CATEGORIES),
    default: 'other'
  },
  // Cross-field: payer must be in participants (already exists)
};

const memberValidation = {
  name: {
    // ... existing ...
  },
  color: {
    required: false,
    pattern: /^#[0-9A-Fa-f]{6}$/,
    custom: (color) => color ? null : assignMemberColor(0)
  }
};
```

---

*Cập nhật: 2026-12-06 | Phiên bản: 1.0.0*