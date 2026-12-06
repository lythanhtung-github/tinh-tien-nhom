# DATA-STRUCTURE.md - Cấu trúc dữ liệu Expense Splitter

## 1. Tổng quan

Dữ liệu được lưu trong **LocalStorage** với key: `expense_splitter_data`
Format: JSON, versioning để hỗ trợ migration sau này.

---

## 2. Schema hoàn chỉnh (v1.0.0)

```typescript
interface AppData {
  version: string;           // "1.0.0"
  group: Group;
  members: Member[];
  expenses: Expense[];
  settings: Settings;
}

interface Group {
  id: string;                // "group_001" - fixed, không đổi
  name: string;              // Tên nhóm do user đặt
  createdAt: string;         // ISO 8601: "2026-12-06T10:30:00.000Z"
  updatedAt: string;         // ISO 8601
}

interface Member {
  id: string;                // "member_1701856800000_abc123" - unique
  name: string;              // Tên hiển thị, max 50 chars
  joinedDate: string;        // ISO 8601 date only: "2026-12-01"
  status: MemberStatus;      // "active" | "inactive" | "deleted"
  createdAt: string;         // ISO 8601
  updatedAt: string;         // ISO 8601
}

type MemberStatus = 'active' | 'inactive' | 'deleted';

interface Expense {
  id: string;                // "expense_1701856800000_xyz789" - unique
  name: string;              // Tên khoản chi, max 100 chars
  amount: number;            // Số nguyên VND (cents), > 0
  payerId: string;           // Ref Member.id
  participantIds: string[];  // Array of Member.id, length >= 1
  date: string;              // ISO 8601 date only: "2026-12-06"
  note: string;              // Ghi chú, max 500 chars, optional
  createdAt: string;         // ISO 8601
  updatedAt: string;         // ISO 8601
}

interface Settings {
  currency: 'VND';           // Fixed VND cho v1
  dateFormat: 'DD/MM/YYYY';  // Format hiển thị
  language: 'vi';            // Fixed vi cho v1
}
```

---

## 3. Ví dụ dữ liệu thực tế

```json
{
  "version": "1.0.0",
  "group": {
    "id": "group_001",
    "name": "Nhóm đi ăn Sài Gòn",
    "createdAt": "2026-12-01T08:00:00.000Z",
    "updatedAt": "2026-12-06T10:30:00.000Z"
  },
  "members": [
    {
      "id": "member_1701427200000_a1b2",
      "name": "Tùng",
      "joinedDate": "2026-12-01",
      "status": "active",
      "createdAt": "2026-12-01T08:00:00.000Z",
      "updatedAt": "2026-12-01T08:00:00.000Z"
    },
    {
      "id": "member_1701427200000_c3d4",
      "name": "An",
      "joinedDate": "2026-12-01",
      "status": "active",
      "createdAt": "2026-12-01T08:05:00.000Z",
      "updatedAt": "2026-12-01T08:05:00.000Z"
    },
    {
      "id": "member_1701427200000_e5f6",
      "name": "Bình",
      "joinedDate": "2026-12-02",
      "status": "active",
      "createdAt": "2026-12-02T09:00:00.000Z",
      "updatedAt": "2026-12-02T09:00:00.000Z"
    }
  ],
  "expenses": [
    {
      "id": "expense_1701856800000_x1y2",
      "name": "Ăn trưa",
      "amount": 300000,
      "payerId": "member_1701427200000_a1b2",
      "participantIds": [
        "member_1701427200000_a1b2",
        "member_1701427200000_c3d4",
        "member_1701427200000_e5f6"
      ],
      "date": "2026-12-06",
      "note": "Cơm văn phòng",
      "createdAt": "2026-12-06T10:00:00.000Z",
      "updatedAt": "2026-12-06T10:00:00.000Z"
    },
    {
      "id": "expense_1701856800000_z3w4",
      "name": "Cà phê chiều",
      "amount": 150000,
      "payerId": "member_1701427200000_c3d4",
      "participantIds": [
        "member_1701427200000_a1b2",
        "member_1701427200000_c3d4"
      ],
      "date": "2026-12-06",
      "note": "",
      "createdAt": "2026-12-06T15:30:00.000Z",
      "updatedAt": "2026-12-06T15:30:00.000Z"
    }
  ],
  "settings": {
    "currency": "VND",
    "dateFormat": "DD/MM/YYYY",
    "language": "vi"
  }
}
```

---

## 4. Quy tắc ID Generation

```javascript
// Format: {prefix}_{timestamp}_{random6}
// timestamp: Date.now() - milliseconds since epoch
// random6: 6 ký tự base36 (0-9, a-z) -> 36^6 ≈ 2.1B combinations

function generateId(prefix: 'member' | 'expense' | 'group'): string {
  const timestamp = Date.now().toString();
  const random = Math.random().toString(36).substring(2, 8);
  return `${prefix}_${timestamp}_${random}`;
}

// Examples:
// member_1701856800000_abc123
// expense_1701856800000_xyz789
// group_001 (fixed)
```

**Tại sao không dùng UUID?**
- UUID v4 dài (36 chars), khó debug
- Timestamp + random đủ unique cho local app
- Có thứ tự thời gian implicit (sortable)

---

## 5. Ràng buộc & Validation

### 5.1 Member
| Rule | Mô tả |
|---|---|
| `id` unique | Không trùng trong members[] |
| `name` required | 1-50 chars, trim |
| `name` unique (active) | Không trùng tên trong members active (case-insensitive) |
| `joinedDate` ≤ today | Không được ngày tương lai |
| `status` enum | Chỉ 'active' \| 'inactive' \| 'deleted' |

### 5.2 Expense
| Rule | Mô tả |
|---|---|
| `id` unique | Không trùng trong expenses[] |
| `name` required | 1-100 chars, trim |
| `amount` > 0 | Integer VND, max 999,999,999 |
| `payerId` exists | Phải là member.id có status='active' |
| `participantIds` ≥ 1 | Tất cả phải là member.id status='active' |
| `payerId` ∈ `participantIds` | Người trả phải nằm trong người chia (business rule) |
| `date` ≤ today | Không được ngày tương lai |
| `note` ≤ 500 chars | Optional |

### 5.3 Cross-entity
| Rule | Mô tả |
|---|---|
| Member deleted → expenses | Không cho xóa member nếu là payer của expense nào (hard block) |
| Member deleted → participants | Cho xóa, tự động remove khỏi participantIds của các expense |
| Expense participant change | Khi sửa participantIds, tính toán lại summary |

---

## 6. Computed Fields (Không lưu, tính real-time)

### 6.1 Member Summary
```typescript
interface MemberSummary {
  memberId: string;
  name: string;
  paid: number;        // Σ expenses.amount where payerId = memberId
  owed: number;        // Σ (amount / participantIds.length) where memberId ∈ participantIds
  balance: number;     // paid - owed
}
```

### 6.2 Group Totals
```typescript
interface GroupTotals {
  totalExpenses: number;      // Σ expenses.amount
  totalPaid: number;          // Σ memberSummary.paid (must = totalExpenses)
  totalOwed: number;          // Σ memberSummary.owed (must = totalExpenses)
  totalBalance: number;       // Σ memberSummary.balance (must = 0)
  expenseCount: number;       // expenses.length
  memberCount: number;        // members.filter(m => m.status === 'active').length
}
```

### 6.3 Settlement Transactions
```typescript
interface SettlementTransaction {
  fromMemberId: string;   // Debtor (balance < 0)
  toMemberId: string;     // Creditor (balance > 0)
  amount: number;         // Positive integer
}
```

---

## 7. State Management (In-Memory)

```typescript
interface AppState {
  // Raw data (synced with LocalStorage)
  data: AppData | null;
  
  // Computed (derived)
  members: Member[];              // Filtered active members
  expenses: Expense[];            // Sorted: newest first
  memberSummaries: MemberSummary[];
  groupTotals: GroupTotals;
  settlements: SettlementTransaction[];
  
  // UI State
  ui: {
    selectedMemberIds: string[];  // For multi-select in expense form
    editingExpenseId: string | null;
    editingMemberId: string | null;
    modalOpen: string | null;     // 'addMember' | 'editMember' | 'addExpense' | 'editExpense' | 'deleteConfirm' | 'expenseDetail'
    filter: {
      payerId: string | null;
      dateFrom: string | null;
      dateTo: string | null;
    };
    toast: ToastMessage | null;
  };
  
  // Meta
  isLoading: boolean;
  isSaving: boolean;
  lastSaved: number;              // timestamp
  hasUnsavedChanges: boolean;
}
```

---

## 8. Migration Strategy (Future Versions)

```typescript
// storage.js - migrate function
function migrate(oldData: any, fromVersion: string): AppData {
  switch (fromVersion) {
    case '0.9.0':
      // Add createdAt/updatedAt to all entities
      // Add status to members
      return migrateTo100(oldData);
    case '1.0.0':
      return oldData; // Already current
    default:
      // Unknown version -> reset to default
      return getDefaultData();
  }
}

// Version checking on load
function loadData(): AppData {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return getDefaultData();
  
  try {
    const parsed = JSON.parse(raw);
    if (!parsed.version) parsed.version = '0.9.0'; // Legacy
    if (parsed.version !== CURRENT_VERSION) {
      return migrate(parsed, parsed.version);
    }
    return validateAndSanitize(parsed);
  } catch (e) {
    console.error('Data corrupt, resetting:', e);
    return getDefaultData();
  }
}
```

---

## 9. Export/Import Formats

### 9.1 JSON Backup (Full)
```json
{
  "exportVersion": "1.0.0",
  "exportedAt": "2026-12-06T10:30:00.000Z",
  "data": { ... AppData ... }
}
```

### 9.2 CSV - Expenses
```csv
ID,Tên,Số tiền,Người trả,Người chia,Ngày,Ghi chú
expense_001,Ăn trưa,300000,Tùng,"Tùng;An;Bình",2026-12-06,Cơm văn phòng
expense_002,Cà phê chiều,150000,An,"Tùng;An",2026-12-06,
```

### 9.3 CSV - Member Summary
```csv
Tên,Đã trả,Phải chịu,Số dư
Tùng,300000,150000,150000
An,150000,150000,0
Bình,0,100000,-100000
```

### 9.4 CSV - Settlements
```csv
Từ,Đến,Số tiền
Bình,Tùng,100000
```

---

## 10. Data Integrity Checks

```typescript
function validateDataIntegrity(data: AppData): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  
  // 1. Referential integrity
  const memberIds = new Set(data.members.filter(m => m.status === 'active').map(m => m.id));
  
  data.expenses.forEach(exp => {
    if (!memberIds.has(exp.payerId)) {
      errors.push(`Expense ${exp.id}: payerId ${exp.payerId} not found or inactive`);
    }
    exp.participantIds.forEach(pid => {
      if (!memberIds.has(pid)) {
        warnings.push(`Expense ${exp.id}: participant ${pid} not found or inactive`);
      }
    });
    if (!exp.participantIds.includes(exp.payerId)) {
      warnings.push(`Expense ${exp.id}: payer not in participants`);
    }
  });
  
  // 2. Financial integrity
  const totalExpenses = data.expenses.reduce((sum, e) => sum + e.amount, 0);
  const computedPaid = computePaid(data);
  const computedOwed = computeOwed(data);
  
  if (computedPaid !== totalExpenses) {
    errors.push(`Financial mismatch: paid (${computedPaid}) !== expenses (${totalExpenses})`);
  }
  if (computedOwed !== totalExpenses) {
    errors.push(`Financial mismatch: owed (${computedOwed}) !== expenses (${totalExpenses})`);
  }
  const totalBalance = computedPaid - computedOwed;
  if (totalBalance !== 0) {
    errors.push(`Balance not zero: ${totalBalance}`);
  }
  
  // 3. Duplicate IDs
  const allIds = [...data.members.map(m => m.id), ...data.expenses.map(e => e.id)];
  const dupIds = allIds.filter((id, i) => allIds.indexOf(id) !== i);
  if (dupIds.length > 0) {
    errors.push(`Duplicate IDs: ${dupIds.join(', ')}`);
  }
  
  return { valid: errors.length === 0, errors, warnings };
}
```

---

---

## 11. Google Sheet Integration (DATA & MEMBER sheets)

### 11.1 Sheet: MEMBER (Danh sách thành viên)
Dùng để sync danh sách thành viên từ Google Sheet → App. App có thể thêm thành viên mới nếu chưa có trong sheet.

| Column (A-Z) | Field | Type | Required | Description |
|---|---|---|---|---|
| A | `id` | string | ✅ | Unique ID: `member_{timestamp}_{random}` |
| B | `name` | string | ✅ | Tên hiển thị (max 50 chars) |
| C | `joinedDate` | date | ✅ | Ngày tham gia (YYYY-MM-DD) |
| D | `status` | enum | ✅ | `active` \| `inactive` \| `deleted` |
| E | `avatarUrl` | string | ❌ | Link ảnh đại diện (optional) |
| F | `color` | string | ❌ | Màu theme cá nhân (hex, cho UI Gen Z) |
| G | `createdAt` | datetime | ✅ | ISO 8601 |
| H | `updatedAt` | datetime | ✅ | ISO 8601 |
| I | `syncedAt` | datetime | ✅ | Lần cuối sync từ sheet |

**Ví dụ row:**
```csv
id,name,joinedDate,status,avatarUrl,color,createdAt,updatedAt,syncedAt
member_1701856800000_abc123,Tùng,2026-12-01,active,https://...,#7C3AED,2026-12-01T08:00:00.000Z,2026-12-01T08:00:00.000Z,2026-12-06T10:00:00.000Z
```

### 11.2 Sheet: DATA (Danh sách khoản chi)
Mỗi row = 1 khoản chi (expense). Hỗ trợ multi-participant bằng cách liệt kê ID cách nhau bởi `;`.

| Column (A-Z) | Field | Type | Required | Description |
|---|---|---|---|---|
| A | `id` | string | ✅ | Unique ID: `expense_{timestamp}_{random}` |
| B | `name` | string | ✅ | Tên khoản chi (max 100 chars) |
| C | `amount` | integer | ✅ | Số tiền VND (nguyên, > 0) |
| D | `payerId` | string | ✅ | Ref MEMBER.id (người trả) |
| E | `participantIds` | string | ✅ | Danh sách MEMBER.id cách nhau bởi `;` |
| F | `date` | date | ✅ | Ngày chi (YYYY-MM-DD) |
| G | `note` | string | ❌ | Ghi chú (max 500 chars) |
| H | `category` | string | ❌ | Phân loại: `food` \| `transport` \| `entertainment` \| `other` |
| I | `createdAt` | datetime | ✅ | ISO 8601 |
| J | `updatedAt` | datetime | ✅ | ISO 8601 |
| K | `syncedAt` | datetime | ✅ | Lần cuối sync từ sheet |

**Ví dụ row:**
```csv
id,name,amount,payerId,participantIds,date,note,category,createdAt,updatedAt,syncedAt
expense_1701856800000_x1y2,Ăn trưa,300000,member_1701427200000_a1b2,"member_1701427200000_a1b2;member_1701427200000_c3d4;member_1701427200000_e5f6",2026-12-06,Cơm văn phòng,food,2026-12-06T10:00:00.000Z,2026-12-06T10:00:00.000Z,2026-12-06T10:00:00.000Z
```

### 11.3 Bidirectional Sync Strategy (Read + Write)

**Architecture**: CSV Export (Read) + Google Apps Script Web App (Write)

```
┌─────────────┐     CSV Export      ┌─────────────┐
│  Google     │ ◀─────────────────  │  Expense    │
│  Sheets     │   (Public Read)     │  Splitter   │
│  (Source)   │                     │  (Client)   │
└──────┬──────┘                     └──────┬──────┘
       │                                    │
       │  Apps Script Web App               │
       │  (POST JSON)                       │
       ▼                                    ▼
┌─────────────────────────────────────────────────┐
│         Bidirectional Sync Flow                 │
├─────────────────────────────────────────────────┤
│  READ (GET CSV):                                │
│  1. Fetch MEMBER sheet CSV                      │
│  2. Fetch DATA sheet CSV                        │
│  3. Parse & Merge → LocalStorage                │
│                                                 │
│  WRITE (POST to Apps Script):                   │
│  1. Collect pending changes (syncedAt=null)     │
│  2. POST JSON to Apps Script URL                │
│  3. Apps Script updates Sheets                  │
│  4. On success: update syncedAt timestamp       │
└─────────────────────────────────────────────────┘
```

### 11.4 Google Apps Script Setup (Required for Write)

**File: `Code.gs`** - Deploy as Web App (Execute as: Me, Access: Anyone)

```javascript
// ============================================
// GOOGLE APPS SCRIPT - Expense Splitter Sync
// ============================================

const SHEET_ID = '1UHklK3mX1MoygDbSa2J6jftrVxD7qATIa90gEXh82u4';
const MEMBER_SHEET_NAME = 'MEMBER';
const DATA_SHEET_NAME = 'DATA';

/**
 * Main entry point - receives POST from client
 * Expected payload:
 * {
 *   "action": "sync",
 *   "members": [{id, name, joinedDate, status, avatarUrl, color, createdAt, updatedAt}],
 *   "expenses": [{id, name, amount, payerId, participantIds, date, note, category, createdAt, updatedAt}]
 * }
 */
function doPost(e) {
  try {
    const payload = JSON.parse(e.postData.contents);
    const result = { success: true, updated: { members: 0, expenses: 0 }, errors: [] };
    
    if (payload.action === 'sync') {
      // Sync Members
      if (payload.members && payload.members.length > 0) {
        result.updated.members = syncMembers(payload.members);
      }
      
      // Sync Expenses
      if (payload.expenses && payload.expenses.length > 0) {
        result.updated.expenses = syncExpenses(payload.expenses);
      }
    } else if (payload.action === 'getMeta') {
      // Return sheet metadata (row counts, last modified)
      return ContentService
        .createTextOutput(JSON.stringify(getSheetMeta()))
        .setMimeType(ContentService.MimeType.JSON);
    }
    
    return ContentService
      .createTextOutput(JSON.stringify(result))
      .setMimeType(ContentService.MimeType.JSON);
      
  } catch (error) {
    return ContentService
      .createTextOutput(JSON.stringify({ success: false, error: error.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

/**
 * Sync Members - Upsert by ID
 */
function syncMembers(members) {
  const ss = SpreadsheetApp.openById(SHEET_ID);
  const sheet = ss.getSheetByName(MEMBER_SHEET_NAME);
  if (!sheet) throw new Error('MEMBER sheet not found');
  
  // Build lookup: ID → Row number
  const idToRow = {};
  const data = sheet.getDataRange().getValues();
  const headers = data[0];
  const idCol = headers.indexOf('id') + 1;
  
  for (let r = 1; r < data.length; r++) {
    const id = data[r][idCol - 1];
    if (id) idToRow[id] = r + 1; // 1-indexed
  }
  
  let updated = 0;
  const now = new Date().toISOString();
  
  members.forEach(m => {
    const rowData = [
      m.id,
      m.name,
      m.joinedDate || '',
      m.status || 'active',
      m.avatarUrl || '',
      m.color || '',
      m.createdAt || now,
      m.updatedAt || now,
      now // syncedAt
    ];
    
    if (idToRow[m.id]) {
      // UPDATE existing row
      sheet.getRange(idToRow[m.id], 1, 1, rowData.length).setValues([rowData]);
    } else {
      // APPEND new row
      sheet.appendRow(rowData);
    }
    updated++;
  });
  
  return updated;
}

/**
 * Sync Expenses - Upsert by ID
 */
function syncExpenses(expenses) {
  const ss = SpreadsheetApp.openById(SHEET_ID);
  const sheet = ss.getSheetByName(DATA_SHEET_NAME);
  if (!sheet) throw new Error('DATA sheet not found');
  
  // Build lookup: ID → Row number
  const idToRow = {};
  const data = sheet.getDataRange().getValues();
  const headers = data[0];
  const idCol = headers.indexOf('id') + 1;
  
  for (let r = 1; r < data.length; r++) {
    const id = data[r][idCol - 1];
    if (id) idToRow[id] = r + 1;
  }
  
  let updated = 0;
  const now = new Date().toISOString();
  
  expenses.forEach(e => {
    const rowData = [
      e.id,
      e.name,
      e.amount,
      e.payerId,
      Array.isArray(e.participantIds) ? e.participantIds.join(';') : (e.participantIds || ''),
      e.date,
      e.note || '',
      e.category || 'other',
      e.createdAt || now,
      e.updatedAt || now,
      now // syncedAt
    ];
    
    if (idToRow[e.id]) {
      sheet.getRange(idToRow[e.id], 1, 1, rowData.length).setValues([rowData]);
    } else {
      sheet.appendRow(rowData);
    }
    updated++;
  });
  
  return updated;
}

/**
 * Get sheet metadata for debugging
 */
function getSheetMeta() {
  const ss = SpreadsheetApp.openById(SHEET_ID);
  return {
    memberSheet: ss.getSheetByName(MEMBER_SHEET_NAME)?.getLastRow() || 0,
    dataSheet: ss.getSheetByName(DATA_SHEET_NAME)?.getLastRow() || 0,
    lastModified: ss.getLastUpdated()
  };
}

/**
 * Helper: Create sheets with headers if not exist
 * Run this once manually to initialize
 */
function initializeSheets() {
  const ss = SpreadsheetApp.openById(SHEET_ID);
  
  // MEMBER sheet
  let memberSheet = ss.getSheetByName(MEMBER_SHEET_NAME);
  if (!memberSheet) {
    memberSheet = ss.insertSheet(MEMBER_SHEET_NAME);
    memberSheet.getRange(1, 1, 1, 9).setValues([[
      'id', 'name', 'joinedDate', 'status', 'avatarUrl', 'color', 'createdAt', 'updatedAt', 'syncedAt'
    ]]).setFontWeight('bold');
  }
  
  // DATA sheet
  let dataSheet = ss.getSheetByName(DATA_SHEET_NAME);
  if (!dataSheet) {
    dataSheet = ss.insertSheet(DATA_SHEET_NAME);
    dataSheet.getRange(1, 1, 1, 11).setValues([[
      'id', 'name', 'amount', 'payerId', 'participantIds', 'date', 'note', 'category', 'createdAt', 'updatedAt', 'syncedAt'
    ]]).setFontWeight('bold');
  }
  
  return 'Sheets initialized';
}
```

**Deployment Steps:**
1. Open Google Sheet → Extensions → Apps Script
2. Paste code above → Save
3. Run `initializeSheets()` once (creates headers)
4. Deploy → New Deployment → Web App
5. Execute as: **Me** | Who has access: **Anyone**
6. Copy **Web App URL** → Put in `config.js` as `APPS_SCRIPT_URL`

---

### 11.5 Client-Side Sync Implementation (sync.js)

```javascript
// js/sync.js - Bidirectional Google Sheets Sync

const SYNC_CONFIG = {
  sheetId: '1UHklK3mX1MoygDbSa2J6jftrVxD7qATIa90gEXh82u4',
  memberGid: '0',                    // GID of MEMBER sheet (check URL)
  dataGid: 'DATA_GID_HERE',          // GID of DATA sheet (check URL)
  appsScriptUrl: 'https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec',
  
  // CSV Export URLs (Read-only, public access)
  csvUrls: {
    members: `https://docs.google.com/spreadsheets/d/1UHklK3mX1MoygDbSa2J6jftrVxD7qATIa90gEXh82u4/export?format=csv&gid=0`,
    expenses: `https://docs.google.com/spreadsheets/d/1UHklK3mX1MoygDbSa2J6jftrVxD7qATIa90gEXh82u4/export?format=csv&gid=DATA_GID_HERE`
  }
};

// ============================================
// READ: Pull from Google Sheets (CSV)
// ============================================
async function pullFromSheets() {
  showToast('Đang tải dữ liệu từ Google Sheets...', 'info');
  updateSyncStatus('pending');
  
  try {
    const [memberRes, expenseRes] = await Promise.all([
      fetch(SYNC_CONFIG.csvUrls.members),
      fetch(SYNC_CONFIG.csvUrls.expenses)
    ]);
    
    if (!memberRes.ok || !expenseRes.ok) {
      throw new Error(`HTTP ${memberRes.status} / ${expenseRes.status}`);
    }
    
    const [memberCsv, expenseCsv] = await Promise.all([
      memberRes.text(),
      expenseRes.text()
    ]);
    
    const sheetMembers = parseSheetCSV(memberCsv);
    const sheetExpenses = parseSheetCSV(expenseCsv);
    
    // Transform participantIds string → array
    sheetExpenses.forEach(e => {
      if (typeof e.participantIds === 'string') {
        e.participantIds = e.participantIds.split(';').map(id => id.trim()).filter(Boolean);
      }
    });
    
    // Merge with local
    const localData = loadData();
    const merged = mergeSheetData(localData, sheetMembers, sheetExpenses);
    
    saveData(merged);
    recalculateAll();
    renderAll();
    
    updateSyncStatus('synced');
    showToast(`Đã tải: ${sheetMembers.length} thành viên, ${sheetExpenses.length} khoản chi`, 'success');
    
  } catch (error) {
    console.error('Pull failed:', error);
    updateSyncStatus('error');
    showToast('Lỗi tải dữ liệu: ' + error.message, 'error');
    // App continues working with local data
  }
}

// ============================================
// WRITE: Push to Google Sheets (Apps Script)
// ============================================
async function pushToSheets() {
  const data = loadData();
  
  // Only push items that haven't been synced (syncedAt === null)
  // And not deleted
  const pendingMembers = data.members.filter(m => 
    m.syncedAt === null && m.status !== 'deleted'
  );
  const pendingExpenses = data.expenses.filter(e => 
    e.syncedAt === null
  );
  
  if (pendingMembers.length === 0 && pendingExpenses.length === 0) {
    showToast('Không có thay đổi mới để đồng bộ', 'info');
    return;
  }
  
  showToast(`Đang gửi ${pendingMembers.length} thành viên, ${pendingExpenses.length} khoản chi...`, 'info');
  updateSyncStatus('pending');
  
  try {
    const payload = {
      action: 'sync',
      members: pendingMembers.map(m => ({
        id: m.id,
        name: m.name,
        joinedDate: m.joinedDate,
        status: m.status,
        avatarUrl: m.avatarUrl || '',
        color: m.color || assignMemberColor(),
        createdAt: m.createdAt,
        updatedAt: m.updatedAt
      })),
      expenses: pendingExpenses.map(e => ({
        id: e.id,
        name: e.name,
        amount: e.amount,
        payerId: e.payerId,
        participantIds: Array.isArray(e.participantIds) ? e.participantIds.join(';') : e.participantIds,
        date: e.date,
        note: e.note || '',
        category: e.category || 'other',
        createdAt: e.createdAt,
        updatedAt: e.updatedAt
      }))
    };
    
    const response = await fetch(SYNC_CONFIG.appsScriptUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    
    const result = await response.json();
    
    if (result.success) {
      // Update syncedAt for successfully pushed items
      const updatedData = loadData();
      const now = new Date().toISOString();
      
      updatedData.members.forEach(m => {
        if (pendingMembers.some(pm => pm.id === m.id)) m.syncedAt = now;
      });
      updatedData.expenses.forEach(e => {
        if (pendingExpenses.some(pe => pe.id === e.id)) e.syncedAt = now;
      });
      
      saveData(updatedData);
      renderAll();
      
      updateSyncStatus('synced');
      showToast(`Đồng bộ thành công: ${result.updated.members} TV, ${result.updated.expenses} KC`, 'success');
    } else {
      throw new Error(result.error || 'Unknown error from Apps Script');
    }
    
  } catch (error) {
    console.error('Push failed:', error);
    updateSyncStatus('error');
    showToast('Lỗi gửi dữ liệu: ' + error.message, 'error');
  }
}

// ============================================
// FULL SYNC: Pull + Merge + Push
// ============================================
async function fullSync() {
  // 1. Pull latest from sheets
  await pullFromSheets();
  
  // 2. Push local changes
  await pushToSheets();
  
  // 3. Final pull to get server timestamps
  await pullFromSheets();
}

// ============================================
// CSV Parsing (RFC 4180 compliant)
// ============================================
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
        i++;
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

// ============================================
// Merge Strategy: Sheet Authority + Local Preservation
// ============================================
function mergeSheetData(localData, sheetMembers, sheetExpenses) {
  const sheetMemberMap = new Map(sheetMembers.map(m => [m.id, m]));
  const sheetExpenseMap = new Map(sheetExpenses.map(e => [e.id, e]));
  const localMemberMap = new Map(localData.members.map(m => [m.id, m]));
  const localExpenseMap = new Map(localData.expenses.map(e => [e.id, e]));
  
  // Merge Members
  const mergedMembers = [];
  
  // Sheet members win for existing IDs
  sheetMembers.forEach(sm => {
    const local = localMemberMap.get(sm.id);
    mergedMembers.push({
      ...sm,
      avatarUrl: sm.avatarUrl || local?.avatarUrl,
      color: sm.color || local?.color || assignMemberColor(mergedMembers.length),
      createdAt: local?.createdAt || sm.createdAt,
      syncedAt: new Date().toISOString()
    });
  });
  
  // Local-only members (new, not in sheet yet)
  localData.members.forEach(lm => {
    if (!sheetMemberMap.has(lm.id) && lm.status !== 'deleted') {
      mergedMembers.push({ ...lm, syncedAt: null });
    }
  });
  
  // Merge Expenses
  const mergedExpenses = [];
  
  sheetExpenses.forEach(se => {
    const local = localExpenseMap.get(se.id);
    mergedExpenses.push({
      ...se,
      participantIds: Array.isArray(se.participantIds) ? se.participantIds : (se.participantIds ? se.participantIds.split(';') : []),
      createdAt: local?.createdAt || se.createdAt,
      syncedAt: new Date().toISOString()
    });
  });
  
  localData.expenses.forEach(le => {
    if (!sheetExpenseMap.has(le.id)) {
      mergedExpenses.push({ ...le, syncedAt: null });
    }
  });
  
  // Sort expenses newest first
  mergedExpenses.sort((a, b) => new Date(b.date) - new Date(a.date));
  
  return {
    ...localData,
    members: mergedMembers,
    expenses: mergedExpenses,
    group: { ...localData.group, updatedAt: new Date().toISOString() },
    settings: { ...localData.settings, lastSyncAt: new Date().toISOString() }
  };
}

function assignMemberColor(index = 0) {
  const colors = ['#7C3AED', '#EC4899', '#06B6D4', '#F59E0B', '#10B981', '#EF4444', '#8B5CF6', '#F97316', '#EAB308', '#14B8A6'];
  return colors[index % colors.length];
}

// ============================================
// Sync Status UI
// ============================================
let syncStatus = 'never'; // never | pending | synced | error | offline

function updateSyncStatus(status) {
  syncStatus = status;
  const el = document.getElementById('sync-indicator');
  if (el) {
    el.className = `sync-indicator ${status}`;
    el.title = `Đồng bộ: ${getSyncLabel(status)}`;
    el.innerHTML = getSyncIcon(status);
  }
}

function getSyncLabel(status) {
  const labels = { synced: 'Đã đồng bộ', pending: 'Đang đồng bộ...', error: 'Lỗi đồng bộ', offline: 'Ngo tuyến', never: 'Chưa đồng bộ' };
  return labels[status] || status;
}

function getSyncIcon(status) {
  const icons = {
    synced: '🟢',
    pending: '🟡',
    error: '🔴',
    offline: '⚪',
    never: '⚫'
  };
  return icons[status] || '⚫';
}

// Auto-sync on load
async function initSync() {
  const settings = loadData().settings;
  if (settings.autoSyncOnLoad !== false) {
    await pullFromSheets();
  }
  
  // Listen for online/offline
  window.addEventListener('online', () => updateSyncStatus('pending'));
  window.addEventListener('offline', () => updateSyncStatus('offline'));
  
  // Cross-tab sync
  window.addEventListener('storage', (e) => {
    if (e.key === 'expense_splitter_data') {
      showToast('Dữ liệu thay đổi từ tab khác, đang tải lại...', 'info');
      setTimeout(() => location.reload(), 1000);
    }
  });
}
```

---

### 11.6 Sync Flow Summary

| Action | Trigger | Direction | Data |
|---|---|---|---|
| **App Load** | Auto (if enabled) | Sheet → App | Full CSV pull + merge |
| **Manual Sync** | User clicks 🔄 | Both | Pull → Push → Pull |
| **Add Member** | User adds | App → Sheet | Queued (syncedAt=null) → Push on next sync |
| **Add Expense** | User adds | App → Sheet | Queued → Push on next sync |
| **Edit/Delete** | User edits | App → Sheet | Updated locally, syncedAt=null → Push |
| **Offline** | Network lost | Local only | Full functionality, toast warning |
| **Online** | Network restored | Auto | Can trigger full sync |

---

## 12. CSV Import/Export cho Google Sheet Compatibility

### 12.1 Export to CSV (Manual Backup / Migration)
```javascript
function exportToSheetCSV() {
  const data = loadData();
  
  const memberHeaders = ['id','name','joinedDate','status','avatarUrl','color','createdAt','updatedAt','syncedAt'];
  const memberRows = data.members.filter(m => m.status !== 'deleted').map(m => 
    memberHeaders.map(h => escapeCSV(m[h] || '')).join(',')
  );
  const memberCsv = [memberHeaders.join(','), ...memberRows].join('\n');
  
  const dataHeaders = ['id','name','amount','payerId','participantIds','date','note','category','createdAt','updatedAt','syncedAt'];
  const dataRows = data.expenses.map(e => 
    dataHeaders.map(h => {
      let val = e[h];
      if (h === 'participantIds') val = (e.participantIds || []).join(';');
      return escapeCSV(val || '');
    }).join(',')
  );
  const dataCsv = [dataHeaders.join(','), ...dataRows].join('\n');
  
  return { memberCsv, dataCsv };
}

function escapeCSV(value) {
  const str = String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return '"' + str.replace(/"/g, '""') + '"';
  }
  return str;
}
```

---

*Cập nhật: 2026-12-06 | Phiên bản: 1.0.0*