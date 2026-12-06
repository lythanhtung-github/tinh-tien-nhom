# HƯỚNG DẪN GOOGLE APPS SCRIPT - EXPENSE SPLITTER

Tài liệu này hướng dẫn chi tiết cách tạo, deploy và kết nối Google Apps Script với Google Sheet để hỗ trợ **ghi dữ liệu 2 chiều** (App → Sheet).

---

## 1. TỔNG QUAN KIẾN TRÚC

```
┌─────────────────┐         GET CSV          ┌─────────────────┐
│  Google Sheet   │ ──────────────────────▶  │  Expense        │
│  (Data Source)  │   Public, Read-only      │  Splitter App   │
└────────┬────────┘                          └────────┬────────┘
         │                                            │
         │         POST JSON (Apps Script)            │
         │                                            │
         ▼                                            ▼
┌─────────────────────────────────────────────────────────────┐
│                    GOOGLE APPS SCRIPT                       │
│  - Nhận POST từ App                                         │
│  - Upsert (Update/Append) rows vào Sheet                    │
│  - Trả về kết quả: success, updated counts                  │
└─────────────────────────────────────────────────────────────┘
```

**2 cách truy cập Sheet:**
| Cách | Method | Dùng cho | Auth |
|------|--------|----------|------|
| **CSV Export** | GET | Đọc dữ liệu (Read) | Không cần (public) |
| **Apps Script** | POST | Ghi dữ liệu (Write) | Apps Script (Execute as Me) |

---

## 2. CHUẨN BỊ GOOGLE SHEET

### 2.1 Mở Google Sheet hiện tại
- Sheet ID: `1UHklK3mX1MoygDbSa2J6jftrVxD7qATIa90gEXh82u4`
- URL: `https://docs.google.com/spreadsheets/d/1UHklK3mX1MoygDbSa2J6jftrVxD7qATIa90gEXh82u4/edit`

### 2.2 Tạo 2 tabs (sheets) nếu chưa có

| Tab Name | GID (lấy từ URL) | Mục đích |
|----------|------------------|----------|
| `MEMBER` | `0` (mặc định tab đầu) | Danh sách thành viên |
| `DATA` | Xem bên dưới | Danh sách khoản chi |

**Cách lấy GID của tab DATA:**
1. Mở sheet → Click vào tab **DATA**
2. Nhìn URL: `.../edit#gid=123456789` → Số sau `gid=` là GID
3. Ghi nhớ số này → Cập nhật vào `js/config.js`

### 2.3 Cấu trúc cột (Sẽ tự tạo bởi script `initializeSheets`)

**Tab MEMBER (9 cột):**
| A | B | C | D | E | F | G | H | I |
|---|---|---|---|---|---|---|---|---|
| id | name | joinedDate | status | avatarUrl | color | createdAt | updatedAt | syncedAt |

**Tab DATA (11 cột):**
| A | B | C | D | E | F | G | H | I | J | K |
|---|---|---|---|---|---|---|---|---|---|---|
| id | name | amount | payerId | participantIds | date | note | category | createdAt | updatedAt | syncedAt |

---

## 3. TẠO GOOGLE APPS SCRIPT

### 3.1 Mở Apps Script Editor

**Cách 1: Từ Google Sheet (Khuyên dùng)**
1. Mở Google Sheet
2. Menu: **Extensions** → **Apps Script**
3. Sẽ mở tab mới: `script.google.com`

**Cách 2: Truy cập trực tiếp**
- URL: `https://script.google.com/home/projects/create`
- Sau khi tạo → File → Project properties → Gán Sheet ID

### 3.2 Đặt tên Project
- Click vào "Untitled project" (góc trên bên trái)
- Đổi tên: `Expense Splitter Sync`

### 3.3 Dán Code (File `Code.gs`)

Xóa code mặc định → Copy **TOÀN BỘ** code dưới đây:

```javascript
// ============================================
// GOOGLE APPS SCRIPT - Expense Splitter Sync
// ============================================
// Project: Expense Splitter Sync
// Sheet ID: 1UHklK3mX1MoygDbSa2J6jftrVxD7qATIa90gEXh82u4
// Tabs: MEMBER, DATA
// ============================================

const SHEET_ID = '1UHklK3mX1MoygDbSa2J6jftrVxD7qATIa90gEXh82u4';
const MEMBER_SHEET_NAME = 'MEMBER';
const DATA_SHEET_NAME = 'DATA';

/**
 * ============================================
 * MAIN ENTRY POINT - doPost
 * ============================================
 * Nhận POST request từ Expense Splitter App
 * Payload expected:
 * {
 *   "action": "sync" | "getMeta",
 *   "members": [{id, name, joinedDate, status, avatarUrl, color, createdAt, updatedAt}],
 *   "expenses": [{id, name, amount, payerId, participantIds, date, note, category, createdAt, updatedAt}]
 * }
 */
function doPost(e) {
  try {
    // Parse JSON payload
    const payload = JSON.parse(e.postData.contents);
    const result = { success: true, updated: { members: 0, expenses: 0 }, errors: [] };
    
    if (payload.action === 'sync') {
      // --- SYNC MEMBERS ---
      if (payload.members && payload.members.length > 0) {
        result.updated.members = syncMembers(payload.members);
      }
      
      // --- SYNC EXPENSES ---
      if (payload.expenses && payload.expenses.length > 0) {
        result.updated.expenses = syncExpenses(payload.expenses);
      }
      
    } else if (payload.action === 'getMeta') {
      // Trả về metadata sheet (dùng cho debug)
      return ContentService
        .createTextOutput(JSON.stringify(getSheetMeta()))
        .setMimeType(ContentService.MimeType.JSON);
    }
    
    // Trả về kết quả
    return ContentService
      .createTextOutput(JSON.stringify(result))
      .setMimeType(ContentService.MimeType.JSON);
      
  } catch (error) {
    console.error('doPost error:', error);
    return ContentService
      .createTextOutput(JSON.stringify({ success: false, error: error.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

/**
 * ============================================
 * SYNC MEMBERS - Upsert by ID
 * ============================================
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
 * ============================================
 * SYNC EXPENSES - Upsert by ID
 * ============================================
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
    // Convert participantIds array → semicolon string
    const participantStr = Array.isArray(e.participantIds) 
      ? e.participantIds.join(';') 
      : (e.participantIds || '');
    
    const rowData = [
      e.id,
      e.name,
      e.amount,
      e.payerId,
      participantStr,
      e.date,
      e.note || '',
      e.category || 'other',
      e.createdAt || now,
      e.updatedAt || now,
      now // syncedAt
    ];
    
    if (idToRow[e.id]) {
      // UPDATE existing row
      sheet.getRange(idToRow[e.id], 1, 1, rowData.length).setValues([rowData]);
    } else {
      // APPEND new row
      sheet.appendRow(rowData);
    }
    updated++;
  });
  
  return updated;
}

/**
 * ============================================
 * GET SHEET METADATA - For debugging
 * ============================================
 */
function getSheetMeta() {
  const ss = SpreadsheetApp.openById(SHEET_ID);
  const memberSheet = ss.getSheetByName(MEMBER_SHEET_NAME);
  const dataSheet = ss.getSheetByName(DATA_SHEET_NAME);
  
  return {
    sheetId: SHEET_ID,
    memberSheet: {
      name: MEMBER_SHEET_NAME,
      rows: memberSheet ? memberSheet.getLastRow() : 0,
      cols: memberSheet ? memberSheet.getLastColumn() : 0
    },
    dataSheet: {
      name: DATA_SHEET_NAME,
      rows: dataSheet ? dataSheet.getLastRow() : 0,
      cols: dataSheet ? dataSheet.getLastColumn() : 0
    },
    lastModified: ss.getLastUpdated(),
    url: ss.getUrl()
  };
}

/**
 * ============================================
 * INITIALIZE SHEETS - CHẠY 1 LẦN DUY NHẤT
 * ============================================
 * Tạo 2 tabs MEMBER & DATA với headers chuẩn
 * Chạy function này 1 lần sau khi dán code xong
 */
function initializeSheets() {
  const ss = SpreadsheetApp.openById(SHEET_ID);
  
  // --- TAB MEMBER ---
  let memberSheet = ss.getSheetByName(MEMBER_SHEET_NAME);
  if (!memberSheet) {
    memberSheet = ss.insertSheet(MEMBER_SHEET_NAME);
  }
  
  // Set headers nếu sheet trống
  if (memberSheet.getLastRow() === 0) {
    const headers = [
      'id', 'name', 'joinedDate', 'status', 'avatarUrl', 'color', 
      'createdAt', 'updatedAt', 'syncedAt'
    ];
    memberSheet.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight('bold');
    memberSheet.setFrozenRows(1); // Freeze header row
  }
  
  // --- TAB DATA ---
  let dataSheet = ss.getSheetByName(DATA_SHEET_NAME);
  if (!dataSheet) {
    dataSheet = ss.insertSheet(DATA_SHEET_NAME);
  }
  
  if (dataSheet.getLastRow() === 0) {
    const headers = [
      'id', 'name', 'amount', 'payerId', 'participantIds', 
      'date', 'note', 'category', 'createdAt', 'updatedAt', 'syncedAt'
    ];
    dataSheet.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight('bold');
    dataSheet.setFrozenRows(1);
  }
  
  // Auto-resize columns
  memberSheet.autoResizeColumns(1, 9);
  dataSheet.autoResizeColumns(1, 11);
  
  return '✅ Sheets initialized successfully! Check tabs: MEMBER, DATA';
}

/**
 * ============================================
 * TEST FUNCTIONS - Chạy thủ công để test
 * ============================================
 */

// Test: Gửi dữ liệu mẫu lên sheet
function testSyncMembers() {
  const testMembers = [
    {
      id: 'member_test_001',
      name: 'Tùng Test',
      joinedDate: '2026-12-01',
      status: 'active',
      avatarUrl: '',
      color: '#7C3AED',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      id: 'member_test_002',
      name: 'An Test',
      joinedDate: '2026-12-01',
      status: 'active',
      avatarUrl: '',
      color: '#EC4899',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
  ];
  
  const result = syncMembers(testMembers);
  console.log('Test sync members:', result);
  return result;
}

function testSyncExpenses() {
  const testExpenses = [
    {
      id: 'expense_test_001',
      name: 'Ăn trưa test',
      amount: 300000,
      payerId: 'member_test_001',
      participantIds: ['member_test_001', 'member_test_002'],
      date: '2026-12-06',
      note: 'Test từ Apps Script',
      category: 'food',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
  ];
  
  const result = syncExpenses(testExpenses);
  console.log('Test sync expenses:', result);
  return result;
}

function testGetMeta() {
  const meta = getSheetMeta();
  console.log('Sheet Meta:', JSON.stringify(meta, null, 2));
  return meta;
}

/**
 * ============================================
 * UTILITY: XÓA DỮ LIỆU TEST (Cẩn thận!)
 * ============================================
 */
function clearTestData() {
  const ss = SpreadsheetApp.openById(SHEET_ID);
  
  const memberSheet = ss.getSheetByName(MEMBER_SHEET_NAME);
  const dataSheet = ss.getSheetByName(DATA_SHEET_NAME);
  
  if (memberSheet && memberSheet.getLastRow() > 1) {
    memberSheet.getRange(2, 1, memberSheet.getLastRow() - 1, 9).clearContent();
  }
  if (dataSheet && dataSheet.getLastRow() > 1) {
    dataSheet.getRange(2, 1, dataSheet.getLastRow() - 1, 11).clearContent();
  }
  
  return 'Cleared test data (kept headers)';
}
```

---

## 4. DEPLOY APPS SCRIPT (WEB APP)

### 4.1 Deploy New Deployment

1. Trong Apps Script Editor → Click nút **Deploy** (góc trên phải) → **New deployment**
2. Chọn type: **Web App** (biểu tượng 지구본)
3. Cấu hình:
   - **Description**: `Expense Splitter Sync v1.0`
   - **Execute as**: **Me** (tài khoản Google của bạn)
   - **Who has access**: **Anyone** (quan trọng! Cho phép App gọi không cần login)
4. Click **Deploy**

### 4.2 Authorize (Lần đầu tiên)

1. Popup hiện ra → Click **Authorize access**
2. Chọn tài khoản Google của bạn
2. Có thể hiện "This app isn't verified" → Click **Advanced** → **Go to Expense Splitter Sync (unsafe)**
3. Click **Allow**

### 4.3 Lấy Web App URL

Sau khi deploy thành công:
- Copy **Web App URL** (dạng: `https://script.google.com/macros/s/AKfycbx.../exec`)
- **Lưu lại** → Cần đưa vào `js/config.js`

> ⚠️ **Lưu ý**: Mỗi lần sửa code → Phải Deploy → **New deployment** (không phải Manage deployments) để URL mới hoạt động. Hoặc dùng "Manage deployments" → Chọn deployment → Edit → New version.

---

## 5. CẬP NHẬT CẤU HÌNH APP (js/config.js)

Tạo/cập nhật file `js/config.js`:

```javascript
// js/config.js - Cấu hình Expense Splitter
const CONFIG = {
  // Google Sheet Info
  sheetId: '1UHklK3mX1MoygDbSa2J6jftrVxD7qATIa90gEXh82u4',
  memberGid: '0',                    // GID của tab MEMBER (mặc định 0)
  dataGid: 'YOUR_DATA_GID_HERE',     // GID của tab DATA (lấy từ URL)
  
  // Apps Script Web App URL (lấy sau khi deploy)
  appsScriptUrl: 'https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec',
  
  // CSV Export URLs (Read-only, public)
  csvUrls: {
    members: `https://docs.google.com/spreadsheets/d/1UHklK3mX1MoygDbSa2J6jftrVxD7qATIa90gEXh82u4/export?format=csv&gid=0`,
    expenses: `https://docs.google.com/spreadsheets/d/1UHklK3mX1MoygDbSa2J6jftrVxD7qATIa90gEXh82u4/export?format=csv&gid=YOUR_DATA_GID_HERE`
  },
  
  // Sync Settings
  autoSyncOnLoad: true,        // Tự động sync khi mở app
  syncIntervalMinutes: 5,      // Sync định kỳ (0 = tắt)
  
  // App Settings
  currency: 'VND',
  dateFormat: 'DD/MM/YYYY',
  language: 'vi',
  
  // Categories
  categories: {
    food: { label: '🍔 Ăn uống', color: '#EF4444', icon: '🍔' },
    transport: { label: '🚌 Di chuyển', color: '#06B6D4', icon: '🚌' },
    entertainment: { label: '🎮 Giải trí', color: '#7C3AED', icon: '🎮' },
    shopping: { label: '🛍️ Mua sắm', color: '#EC4899', icon: '🛍️' },
    bills: { label: '📄 Hóa đơn', color: '#F59E0B', icon: '📄' },
    other: { label: '📦 Khác', color: '#64748B', icon: '📦' }
  }
};

// Export for modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = CONFIG;
}
```

**Thay thế 2 giá trị:**
1. `YOUR_DATA_GID_HERE` → GID của tab DATA (xem §2.2)
2. `YOUR_DEPLOYMENT_ID` → ID từ Web App URL

---

## 6. TEST TOÀN BỘ LUỒNG

### 6.1 Test Apps Script trực tiếp

Trong Apps Script Editor:
1. Chọn function `initializeSheets` → Click **Run** (▶️)
2. Xem **Execution log** → Nên thấy: `✅ Sheets initialized successfully!`
2. Kiểm tra Google Sheet → Sẽ có 2 tabs: `MEMBER`, `DATA` với headers

### 6.2 Test Sync từ Apps Script

1. Chạy `testSyncMembers()` → Xem log → Kiểm tra tab MEMBER có 2 rows test
2. Chạy `testSyncExpenses()` → Xem log → Kiểm tra tab DATA có 1 row test
3. Chạy `testGetMeta()` → Xem metadata sheet

### 6.3 Test từ App (Browser)

1. Mở `index.html` (qua local server: `python -m http.server 8000`)
2. Mở DevTools → Console
3. Thử thêm thành viên → Xem log: `Đã thêm thành viên`
4. Click nút **🔄 Đồng bộ** → Xem toast: `Đồng bộ thành công: X TV, Y KC`
5. Kiểm tra Google Sheet → Dữ liệu đã cập nhật

---

## 7. TROUBLESHOOTING

### Lỗi thường gặp

| Lỗi | Nguyên nhân | Giải pháp |
|-----|-------------|-----------|
| `Script function not found: doPost` | Sai tên function | Đảm bảo function tên là `doPost` (viết hoa P) |
| `Exception: You do not have permission` | Chưa authorize | Deploy lại → Authorize access |
| `Failed to fetch` / CORS error | Sai URL hoặc chưa deploy | Kiểm tra Web App URL, deploy lại |
| `MEMBER sheet not found` | Sai tên tab | Kiểm tra tên tab chính xác: `MEMBER`, `DATA` |
| `ParticipantIds undefined` | App gửi sai format | Kiểm tra `js/sync.js` convert array ↔ string |
| `403 Forbidden` | Access setting sai | Deploy → Who has access: **Anyone** |
| `Apps Script URL 404` | Sai deployment ID | Copy đúng Web App URL từ deploy dialog |

### Debug Tips

1. **Xem Logs Apps Script**: Apps Script Editor → Executions (biểu tượng nhật ký)
2. **Test POST thủ công**: Dùng Postman/cURL:
   ```bash
   curl -X POST "YOUR_APPS_SCRIPT_URL" \
     -H "Content-Type: application/json" \
     -d '{"action":"getMeta"}'
   ```
3. **Kiểm tra Network tab** trong DevTools khi bấm Sync từ App

---

## 8. CHECKLIST HOÀN THIỆN

- [ ] Google Sheet có 2 tabs: `MEMBER` (gid=0), `DATA` (gid=xxx)
- [ ] Apps Script project đã tạo, dán code `Code.gs`
- [ ] Chạy `initializeSheets()` → 2 tabs có headers
- [ ] Deploy Web App: Execute as **Me**, Access **Anyone**
- [ ] Copy Web App URL → Cập nhật `js/config.js`
- [ ] Cập nhật `dataGid` trong `js/config.js`
- [ ] Test `testSyncMembers()`, `testSyncExpenses()` thành công
- [ ] Mở App → Thêm thành viên/chi tiêu → Bấm 🔄 Đồng bộ → Thành công
- [ ] Kiểm tra Google Sheet → Dữ liệu đã ghi xuống

---

## 9. FILE LIÊN QUAN

| File | Mô tả |
|------|-------|
| `docs/DATA-STRUCTURE.md` | Schema chi tiết, merge strategy, Code.gs đầy đủ |
| `docs/BUSINESS-LOGIC.md` | Sync algorithm, conflict resolution |
| `js/config.js` | Cấu hình App (cần cập nhật URL, GID) |
| `js/sync.js` | Logic sync client-side (pull, push, merge) |
| `docs/APPS_SCRIPT_GUIDE.md` | File này - hướng dẫn deploy |

---

*Cập nhật: 2026-12-06 | Phiên bản: 1.0.0*