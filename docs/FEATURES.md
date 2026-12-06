# FEATURES.md - Chi tiết tính năng Expense Splitter

## 1. Quản lý nhóm (Group Management)

### 1.1 Tạo/Chỉnh sửa tên nhóm
- **Mô tả**: Cho phép đặt tên nhóm chi tiêu
- **Input**: Text input, max 100 ký tự
- **Validation**: Không để trống, trim whitespace
- **Lưu**: Tự động lưu vào LocalStorage khi blur/enter
- **UI**: Header hiển thị tên nhóm, icon edit

### 1.2 Thông tin nhóm
- Hiển thị: Tên nhóm, số thành viên, số khoản chi, tổng chi tiêu
- Cập nhật real-time khi dữ liệu thay đổi

---

## 2. Quản lý thành viên (Member Management)

### 2.1 Thêm thành viên
- **Input**: Tên thành viên (bắt buộc, max 50 ký tự)
- **Tự động**: ID (`member_{timestamp}_{random}`), ngày tham gia (hôm nay), trạng thái `active`
- **Validation**: 
  - Không để trống
  - Không trùng tên (case-insensitive)
  - Không quá 50 ký tự
- **Feedback**: Toast success/error

### 2.2 Sửa tên thành viên
- **Điều kiện**: Thành viên đang `active`
- **Hành động**: Click tên → inline edit hoặc modal edit
- **Ràng buộc**: Giữ nguyên ID và lịch sử giao dịch
- **Validation**: Giống thêm mới

### 2.3 Xóa thành viên
- **Điều kiện**: Confirm modal
- **Kiểm tra ràng buộc**:
  - Nếu thành viên là `payer` của khoản chi nào → **Chặn xóa**, hiển thị danh sách khoản chi liên quan
  - Nếu thành viên trong `participantIds` → **Cho xóa**, tự động loại khỏi các khoản chi (cập nhật lại chia tiền)
- **Hành động**: Soft delete (trạng thái `deleted`) hoặc hard delete tùy thiết kế

### 2.4 Hiển thị danh sách
- **Columns**: Avatar/Icon, Tên, Ngày tham gia, Trạng thái, Actions (Edit, Delete)
- **Sắp xếp**: Theo ngày tham gia (mới nhất lên đầu) hoặc A-Z
- **Bulk actions**: Chọn tất cả / Bỏ chọn tất cả (dùng cho form nhập chi tiêu)

### 2.5 Trạng thái thành viên
- `active`: Bình thường, hiển thị trong mọi nơi
- `inactive`: Ẩn khỏi form nhập chi, giữ lịch sử
- `deleted`: Chỉ dùng internal, không hiển thị UI

---

## 3. Quản lý khoản chi (Expense Management)

### 3.1 Thêm khoản chi
- **Form fields**:
  | Field | Type | Required | Validation |
  |---|---|---|---|
  | Tên khoản chi | Text | ✅ | 1-100 ký tự |
  | Số tiền | Number | ✅ | > 0, integer VND, max 999,999,999 |
  | Người trả | Select (single) | ✅ | Phải là thành viên `active` |
  | Người chia | Multi-select | ✅ | Ít nhất 1, chỉ thành viên `active` |
  | Ngày chi | Date | ✅ | Mặc định hôm nay, không lớn hơn hôm nay |
  | Ghi chú | Textarea | ❌ | Max 500 ký tự |

- **UX**: 
  - Người trả mặc định = thành viên đầu tiên trong danh sách
  - Người chia mặc định = tất cả thành viên active
  - Quick-add: Enter để submit, Escape để hủy

### 3.2 Sửa khoản chi
- Click khoản chi → mở modal chi tiết → edit
- **Validation**: Giống thêm mới
- **Tác động**: Tính toán lại toàn bộ tổng hợp

### 3.3 Xóa khoản chi
- Confirm modal: "Xóa khoản chi này? Hành động không thể hoàn tác."
- Xóa khỏi state & storage → render lại

### 3.4 Xem chi tiết khoản chi
- Modal hiển thị: Tên, Số tiền, Người trả, Danh sách người chia (với số tiền mỗi người), Ngày, Ghi chú
- Tính toán hiển thị: `amount / participants.length` (xử lý phần dư)

### 3.5 Danh sách khoản chi
- **Sắp xếp**: Mới nhất lên đầu (theo ngày, sau đó ID)
- **Hiển thị mỗi row**: Tên, Số tiền (format VND), Người trả, Số người chia, Ngày, Actions
- **Filter**: Theo người trả, theo khoảng ngày (nâng cao)

---

## 4. Tổng hợp tài chính (Financial Summary)

### 4.1 Chỉ số từng thành viên
Mỗi thành viên có 3 chỉ số:
| Chỉ số | Công thức | Ý nghĩa |
|---|---|---|
| **Đã trả** | Σ(amount) где payerId = memberId | Tiền thực tế đã chi ra |
| **Phải chịu** | Σ(amount/participants) где memberId ∈ participantIds | Tiền phân bổ theo khoản chi |
| **Số dư** | Đã trả - Phải chịu | >0: Nhận lại, <0: Trả thêm, =0: Cân bằng |

### 4.2 Tổng nhóm
- Tổng chi tiêu: Σ tất cả expenses.amount
- Tổng đã trả: Σ member.đã_trả (phải = Tổng chi tiêu)
- Tổng phải chịu: Σ member.phải_chịu (phải = Tổng chi tiêu)
- Tổng số dư: Σ member.số_dư (phải = 0)

### 4.3 Validation toàn vẹn
- Mỗi lần render: Kiểm tra `Tổng đã trả === Tổng chi tiêu === Tổng phải chịu`
- Nếu sai → Log error, hiển thị cảnh báo

---

## 5. Thanh toán tối ưu (Settlement Optimization)

### 5.1 Thuật toán Greedy (giảm thiểu giao dịch)
```
Input: Danh sách thành viên với số dư (dương/âm)
Output: Danh sách giao dịch {from, to, amount}

Steps:
1. Tách 2 nhóm: Creditors (số dư > 0), Debtors (số dư < 0)
2. Sắp xếp Creditors giảm dần, Debtors tăng dần (theo giá trị tuyệt đối)
3. While Creditors && Debtors:
   - Lấy creditor đầu, debtor đầu
   - amount = min(creditor.balance, abs(debtor.balance))
   - Tạo giao dịch: debtor → creditor, amount
   - Trừ amount từ cả 2
   - Nếu balance = 0 → remove khỏi list
4. Trả về danh sách giao dịch
```

### 5.2 Đặc điểm
- **Số giao dịch tối đa**: n-1 (n = số người có số dư ≠ 0)
- **Tối ưu**: Giảm tối đa số lần chuyển tiền
- **Công bằng**: Mọi người về 0

### 5.3 UI Settlement
- Danh sách giao dịch: "An chuyển Tùng 100.000đ"
- Nút "Đã thanh toán" cho từng giao dịch (optional v1.1+)
- Tóm tắt: "Cần 2 giao dịch để cân bằng"

---

## 6. Lưu trữ (Storage & Persistence)

### 6.1 LocalStorage Schema
```javascript
{
  "version": "1.0.0",
  "group": { "id": "group_001", "name": "Nhóm đi ăn" },
  "members": [
    { "id": "member_001", "name": "Tùng", "joinedDate": "2026-12-01", "status": "active" }
  ],
  "expenses": [
    { 
      "id": "expense_001", 
      "name": "Ăn trưa", 
      "amount": 300000,
      "payerId": "member_001",
      "participantIds": ["member_001", "member_002", "member_003"],
      "date": "2026-12-06",
      "note": ""
    }
  ],
  "settings": {
    "currency": "VND",
    "dateFormat": "DD/MM/YYYY"
  }
}
```

### 6.2 Key: `expense_splitter_data`
### 6.3 Tự động lưu: Sau mọi thay đổi state (debounce 300ms)
### 6.4 Validate khi load: Kiểm tra schema, migrate nếu version khác
### 6.5 Backup/Restore: Export/Import JSON file

---

## 7. Xuất báo cáo (Export)

### 7.1 Excel/CSV
- **Sheet 1 - Chi tiết khoản chi**: Tên, Tiền, Người trả, Người chia, Ngày, Ghi chú
- **Sheet 2 - Tổng hợp thành viên**: Tên, Đã trả, Phải chịu, Số dư
- **Sheet 3 - Thanh toán**: Từ, Đến, Số tiền
- Format: UTF-8 BOM (Excel Việt Nam), delimiter `;` cho CSV

### 7.2 JSON Backup
- Full data dump (group, members, expenses, settings)
- Dùng cho: Backup, Chuyển thiết bị, Restore

### 7.3 In ấn (Print)
- Layout A4: Header nhóm, Bảng chi tiết, Bảng tổng hợp, Kết quả thanh toán
- CSS `@media print` tối ưu

---

## 8. Giao diện & UX (UI/UX)

### 8.1 Responsive Breakpoints
| Breakpoint | Range | Layout |
|---|---|---|
| Desktop | ≥ 1024px | 2 cột: Members (left) + Expenses (right), Summary bottom |
| Tablet | 768-1023px | 1 cột, stack sections, sidebar collapsible |
| Mobile | < 768px | 1 cột, full-width, touch-friendly, bottom sheet modal |

### 8.2 Component Library
- **Button**: Primary, Secondary, Danger, Ghost, Icon-only
- **Input**: Text, Number, Date, Textarea
- **Select**: Single, Multi (checkbox dropdown)
- **Modal**: Backdrop, centered, scrollable content, trap focus
- **Toast**: Top-right, auto-dismiss 3s, type: success/error/warning/info
- **Dropdown**: Keyboard navigable, click outside to close
- **Confirm**: Modal với 2 nút (Cancel/Confirm), danger variant
- **Empty State**: Illustration + message + CTA
- **Loading**: Skeleton hoặc spinner

### 8.3 Theme & Design Tokens (variables.css)
- **Colors**: Primary (#2563EB), Success (#16A34A), Warning (#F59E0B), Danger (#DC2626), Neutral grays
- **Spacing**: 4px base unit (4, 8, 12, 16, 24, 32, 48)
- **Radius**: 4px (sm), 8px (md), 12px (lg), 9999px (full)
- **Shadow**: 3 levels (sm, md, lg)
- **Typography**: System font stack, scale: xs/sm/base/lg/xl/2xl/3xl
- **Z-index**: Modal(1000), Toast(1100), Dropdown(100)

---

## 9. Accessibility (a11y)

- Semantic HTML5: header, main, section, article, aside, footer
- Labels cho mọi input (explicit `<label for>`)
- Focus visible: `outline: 2px solid var(--color-primary)`
- Color contrast: WCAG AA (4.5:1 text, 3:1 UI)
- ARIA: `aria-label`, `aria-expanded`, `aria-live` cho toast
- Keyboard: Tab order logic, Escape đóng modal/dropdown, Enter submit form
- Screen reader: Text mô tả cho icon-only buttons

---

## 10. Error Handling & Edge Cases

| Case | Xử lý |
|---|---|
| LocalStorage full (5MB) | Toast warning, suggest export/clear old data |
| Data corrupt khi load | Validate schema, reset to default, toast error |
| Chia tiền không hết (VND) | Phân bổ dư cho participant đầu tiên, log debug |
| Xóa payer của expense | Chặn, hiển thị danh sách expense liên quan |
| Offline | Vẫn hoạt động (LocalStorage), toast "Đang offline" |
| Tab khác sửa dữ liệu | `storage` event listener → reload state |

---

---

## 11. Google Sheet Sync Integration

### 11.1 Two-Sheet Architecture
| Sheet | Purpose | Sync Direction |
|---|---|---|
| **MEMBER** | Master member list | Sheet → App (read), App → Sheet (write new members) |
| **DATA** | Master expense list | Sheet → App (read), App → Sheet (write new expenses) |

### 11.2 MEMBER Sheet Columns
| Col | Field | Type | Notes |
|---|---|---|---|
| A | `id` | string | `member_{timestamp}_{random}` |
| B | `name` | string | Max 50 chars |
| C | `joinedDate` | date | YYYY-MM-DD |
| D | `status` | enum | `active` \| `inactive` \| `deleted` |
| E | `avatarUrl` | string | Optional avatar link |
| F | `color` | string | Hex color for Gen Z UI (auto-assigned if empty) |
| G | `createdAt` | datetime | ISO 8601 |
| H | `updatedAt` | datetime | ISO 8601 |
| I | `syncedAt` | datetime | Last sync timestamp |

### 11.3 DATA Sheet Columns
| Col | Field | Type | Notes |
|---|---|---|---|
| A | `id` | string | `expense_{timestamp}_{random}` |
| B | `name` | string | Max 100 chars |
| C | `amount` | integer | VND (> 0) |
| D | `payerId` | string | Ref MEMBER.id |
| E | `participantIds` | string | Semicolon-separated MEMBER.id list |
| F | `date` | date | YYYY-MM-DD |
| G | `note` | string | Optional, max 500 |
| H | `category` | enum | `food` \| `transport` \| `entertainment` \| `other` |
| I | `createdAt` | datetime | ISO 8601 |
| J | `updatedAt` | datetime | ISO 8601 |
| K | `syncedAt` | datetime | Last sync timestamp |

### 11.4 Sync Logic
- **Pull**: On app load + manual "Sync" button → fetch both sheets via CSV export
- **Merge Strategy**: 
  - Existing IDs: Sheet wins (authoritative)
  - New local IDs (not in sheet): Keep local, push to sheet on next sync
  - Deleted (status=deleted): Keep in local for history, don't push
- **Conflict Resolution**: Last-write-wins based on `updatedAt`
- **Offline**: Works fully offline with LocalStorage; syncs when online

### 11.5 Bidirectional Sync Flow (Read + Write)

**Architecture**: CSV Export (Read) + Google Apps Script Web App (Write)

| Operation | Method | Endpoint | Trigger |
|---|---|---|---|
| **Pull (Read)** | GET CSV | `https://docs.google.com/spreadsheets/d/{ID}/export?format=csv&gid={GID}` | App load, Manual sync, Auto interval |
| **Push (Write)** | POST JSON | Apps Script Web App URL | Manual sync, Auto-sync after changes |
| **Full Sync** | Pull → Push → Pull | Both | User clicks "🔄 Đồng bộ" |

**Sync Logic:**
1. **Pull**: Fetch both sheets as CSV → Parse → Merge (Sheet authority for existing IDs, Local preserved for new) → Save to LocalStorage
2. **Push**: Collect items with `syncedAt === null` → POST to Apps Script → Apps Script upserts rows by ID → On success, update `syncedAt` locally
3. **Conflict Resolution**: Sheet wins for existing IDs (last-write-wins by `updatedAt`), Local changes queued for push

### 11.6 Google Apps Script Setup (Required for Write)

**Deploy once:**
1. Open Google Sheet → Extensions → Apps Script
2. Paste `Code.gs` (see DATA-STRUCTURE.md §11.4) → Save
3. Run `initializeSheets()` once → Creates headers in MEMBER & DATA sheets
4. Deploy → New Deployment → Web App → Execute as: **Me**, Access: **Anyone**
5. Copy Web App URL → Add to `config.js` as `APPS_SCRIPT_URL`

**Apps Script handles:**
- Upsert members by ID (update existing row or append new)
- Upsert expenses by ID
- Convert `participantIds` array ↔ semicolon string
- Set `syncedAt` timestamp on each write

### 11.7 Sync State Management

| Status | Icon | Meaning | UI |
|---|---|---|---|
| `never` | ⚫ | Chưa đồng bộ lần nào | Gray dot |
| `pending` | 🟡 | Đang tải/gửi | Spinner |
| `synced` | 🟢 | Thành công | Green dot + timestamp |
| `error` | 🔴 | Lỗi network/server | Red dot + retry button |
| `offline` | ⚪ | Mất mạng | Gray dot + offline badge |

**Auto-sync triggers:**
- App load (configurable: `settings.autoSyncOnLoad`)
- Network online event (after offline)
- Manual "🔄 Đồng bộ" button
- Optional: Interval (e.g., every 5 min)

### 11.8 New Member/Expense Flow (Offline-First)

```
User adds member/expense
         │
         ▼
Generate ID, assign color, save to LocalStorage
         │
         ▼
Set syncedAt = null (pending sync)
         │
         ▼
UI updates immediately (offline-capable)
         │
         ▼
[Background] On next sync:
  - Collect all syncedAt === null
  - POST to Apps Script
  - On success: update syncedAt = now
  - On failure: keep pending, retry next sync
```

### 11.9 Sync UI Components

- **Header Indicator**: 🟢/🟡/🔴/⚪ dot + tooltip with last sync time
- **Sync Button**: "🔄 Đồng bộ" with loading spinner, disabled during sync
- **Toast Notifications**: 
  - "Đang tải dữ liệu..." (pull)
  - "Đang gửi X thành viên, Y khoản chi..." (push)
  - "Đồng bộ thành công: 3 TV, 5 KC" / "Lỗi: ..."
- **Settings Panel**: 
  - Toggle "Tự động đồng bộ khi mở app"
  - Toggle "Đồng bộ định kỳ (5 phút)"
  - Button "Xuất CSV thủ công" (backup)
  - Button "Xem Apps Script URL"

---

## 12. Gen Z Pop UI Features

### 12.1 Visual Identity
- **Dark mode default** with vibrant gradient background pattern
- **Member colors**: 10 preset gradients (violet, pink, cyan, amber, emerald, red, purple, orange, yellow, teal)
- **Glassmorphism cards** with backdrop blur, subtle borders
- **Pill-shaped buttons** with gradient backgrounds and neon glows
- **Floating label inputs** with glassmorphism styling
- **Animated entrance** for all elements (staggered spring animations)

### 12.2 Micro-interactions
- Button press: scale(0.96) + ripple effect
- Card hover: lift + border glow
- Toast: slide up with bounce
- Modal/Bottom sheet: spring elastic entrance
- Settlement arrows: pulse animation
- Member chips: check animation with color glow
- Page transitions: slide + fade

### 12.3 Personality Elements
- Empty states with animated character illustrations
- Playful copy: "Bụng đói, ví rỗng", "Mọi thứ đã cân bằng!"
- Emoji icons throughout (🍔 💸 👥 📊 ✨)
- Member avatars with gradient borders
- Celebration confetti on balance zero (optional)

### 12.4 Responsive Gen Z Layouts
| Breakpoint | Layout | Key Features |
|---|---|---|
| Mobile (< 640px) | Single column, bottom nav, bottom sheets | Thumb-friendly, horizontal member scroll, FAB for add expense |
| Tablet (640-1023px) | Two-column (sidebar + main) | Sticky sidebar, inline expense form |
| Desktop (≥ 1024px) | Three-panel (left: members, center: expenses, right: summary/settlement) | Always-visible forms, rich hover states |

---

## 13. Tài liệu tham khảo

- [APPS_SCRIPT_GUIDE.md](./APPS_SCRIPT_GUIDE.md) - **Hướng dẫn deploy Apps Script chi tiết** ⭐
- [DATA-STRUCTURE.md](./DATA-STRUCTURE.md) - Schema Sheets, Code.gs đầy đủ
- [BUSINESS-LOGIC.md](./BUSINESS-LOGIC.md) - Sync algorithm, merge strategy

---

*Cập nhật: 2026-12-06 | Phiên bản: 1.0.0*