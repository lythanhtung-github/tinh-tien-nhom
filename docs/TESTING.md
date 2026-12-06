# TESTING.md - Kịch bản kiểm thử Expense Splitter

## 1. Chiến lược kiểm thử

| Loại | Phạm vi | Công cụ | Trách nhiệm |
|---|---|---|---|
| **Unit Test** | Functions thuần (calculations, validation, utils) | Manual/Console | Dev |
| **Integration Test** | Module interaction (state ↔ storage ↔ render) | Manual/Console | Dev |
| **E2E Test** | User flows hoàn chỉnh | Manual/Playwright (tương lai) | QA |
| **Visual Test** | Responsive, cross-browser | Manual + Screenshots | QA |
| **Regression** | Sau mỗi thay đổi | Manual checklist | Dev |

---

## 2. Unit Test Cases

### 2.1 calculations.js

| ID | Test Case | Input | Expected Output |
|---|---|---|---|
| CALC-01 | Chia đều 3 người | amount=300000, participants=[A,B,C] | {A:100000, B:100000, C:100000} |
| CALC-02 | Chia có dư 3 người | amount=100000, participants=[A,B,C] | {A:33334, B:33333, C:33333} |
| CALC-03 | Chia 2 người | amount=50000, participants=[A,B] | {A:25000, B:25000} |
| CALC-04 | Chia 1 người | amount=100000, participants=[A] | {A:100000} |
| CALC-05 | Chia dư 1 | amount=100, participants=[A,B,C] | {A:34, B:33, C:33} |
| CALC-06 | Tính paid | expenses=[{payer:A,amt:100},{payer:A,amt:200},{payer:B,amt:50}], member=A | 300 |
| CALC-07 | Tính owed | expenses=[{amt:300,participants:[A,B,C]}], member=A | 100 |
| CALC-08 | Tính balance | paid=300, owed=100 | 200 |
| CALC-09 | Settlement 2 creditors, 2 debtors | balances: A:+500,B:+300,C:-400,D:-400 | 3 transactions |
| CALC-10 | Settlement all balanced | balances: A:0,B:0,C:0 | [] |

### 2.2 validation.js

| ID | Test Case | Input | Expected |
|---|---|---|---|
| VAL-01 | Member name valid | "Tùng" | pass |
| VAL-02 | Member name empty | "" | fail: required |
| VAL-03 | Member name too long | "a".repeat(51) | fail: maxLength |
| VAL-04 | Member duplicate name | Existing: "Tùng", New: "tùng" | fail: duplicate (case-insensitive) |
| VAL-05 | Expense name valid | "Ăn trưa" | pass |
| VAL-06 | Expense amount valid | 100000 | pass |
| VAL-07 | Expense amount zero | 0 | fail: min |
| VAL-08 | Expense amount negative | -100 | fail: min |
| VAL-09 | Expense amount float | 100.5 | fail: integer |
| VAL-10 | Expense amount too large | 1000000000 | fail: max |
| VAL-11 | Payer not active | payerId=deleted_member | fail |
| VAL-12 | Participant empty | [] | fail: minItems |
| VAL-13 | Participant invalid | [deleted_member] | fail |
| VAL-14 | Payer not in participants | payer=A, participants=[B,C] | fail: cross-field |
| VAL-15 | Date future | "2099-12-31" | fail: max today |
| VAL-16 | Date invalid | "invalid" | fail: type |

### 2.3 utils.js

| ID | Test Case | Input | Expected |
|---|---|---|---|
| UTIL-01 | formatVND | 100000 | "100.000đ" |
| UTIL-02 | formatVND zero | 0 | "0đ" |
| UTIL-03 | formatVND large | 123456789 | "123.456.789đ" |
| UTIL-04 | generateId unique | 1000 calls | all unique |
| UTIL-05 | formatDate | "2026-12-06" | "06/12/2026" |
| UTIL-06 | parseVND | "100.000đ" | 100000 |

### 2.4 storage.js

| ID | Test Case | Action | Expected |
|---|---|---|---|
| STOR-01 | Save/Load | save(data), load() | data === loaded |
| STOR-02 | Load empty | load() khi chưa có data | default data |
| STOR-03 | Load corrupt | localStorage = "invalid json" | default data + console.error |
| STOR-04 | Load old version | version="0.9.0" | migrated to 1.0.0 |
| STOR-05 | Auto-save debounce | 5 changes in 100ms | 1 write to storage |

---

## 3. Integration Test Cases

### 3.1 Member Module (members.js)

| ID | Scenario | Steps | Verify |
|---|---|---|---|
| INT-M-01 | Add member | 1. Fill name "Tùng"<br>2. Click Add | - Member in list<br>- localStorage updated<br>- Toast success<br>- Dropdown participants updated |
| INT-M-02 | Edit member | 1. Click edit "Tùng"<br>2. Change to "Tùng Nguyễn"<br>3. Save | - Name updated<br>- Expense history unchanged (payerId same) |
| INT-M-03 | Delete member (no expenses) | 1. Click delete "Bình"<br>2. Confirm | - Member removed<br>- localStorage updated |
| INT-M-04 | Delete member (is payer) | 1. "Tùng" payer của expense<br>2. Click delete "Tùng" | - Blocked<br>- Modal shows blocking expenses |
| INT-M-05 | Delete member (is participant) | 1. "An" participant của expense<br>2. Click delete "An"<br>3. Confirm | - Removed from participantIds<br>- Expense shares recalculated<br>- Summary updated |
| INT-M-06 | Bulk select | 1. Click "Chọn tất cả"<br>2. Click "Bỏ chọn tất cả" | - All checked/unchecked<br>- Expense form multi-select synced |
| INT-M-07 | Persist reload | 1. Add members<br>2. Reload page (F5) | - Members restored<br>- State intact |

### 3.2 Expense Module (expenses.js)

| ID | Scenario | Steps | Verify |
|---|---|---|---|
| INT-E-01 | Add expense | 1. Fill form valid<br>2. Submit | - Expense in list (newest first)<br>- Summary updated<br>- Settlements updated |
| INT-E-02 | Edit expense | 1. Click edit expense<br>2. Change amount 300k→500k<br>3. Save | - Amount updated<br>- All summaries recalculated |
| INT-E-03 | Delete expense | 1. Click delete<br>2. Confirm | - Expense removed<br>- All summaries recalculated |
| INT-E-04 | Expense detail | 1. Click detail expense | - Modal shows: name, amount, payer, participants with shares, date, note |
| INT-E-05 | Add expense - payer not in participants | 1. Select payer "Tùng"<br>2. Participants only "An, Bình"<br>3. Submit | - Validation error<br>- Form not submitted |
| INT-E-06 | Add expense - single participant | 1. Payer "Tùng", Participant only "Tùng"<br>2. Amount 100k | - Share = 100k<br>- Balance unchanged for Tùng |
| INT-E-07 | Filter expenses | 1. Filter by payer "Tùng" | - Only Tùng's expenses shown |

### 3.3 Summary & Settlement (summary.js, settlement.js)

| ID | Scenario | Steps | Verify |
|---|---|---|---|
| INT-S-01 | Summary accuracy | 1. Add expenses per test data<br>2. Check summary table | - Paid = sum payer amounts<br>- Owed = sum shares<br>- Balance = Paid - Owed<br>- Total paid = Total expenses |
| INT-S-02 | Settlement minimal | 1. Scenario: A:+500, B:+300, C:-400, D:-400<br>2. Check settlements | - 3 transactions<br>- C→A:400, D→A:100, D→B:300<br>- All balances → 0 |
| INT-S-03 | Settlement balanced | 1. All members balance = 0 | - Empty settlement list<br>- Message "Đã cân bằng" |
| INT-S-04 | Real-time update | 1. Add expense<br>2. Observe summary | - Updates immediately without reload |

### 3.4 Storage Integration

| ID | Scenario | Steps | Verify |
|---|---|---|---|
| INT-ST-01 | Auto-save | 1. Add member<br>2. Check localStorage immediately | - Data saved |
| INT-ST-02 | Load on startup | 1. Have data in localStorage<br>2. Open page | - Data loaded<br>- UI rendered correctly |
| INT-ST-03 | Cross-tab sync | 1. Open 2 tabs<br>2. Add expense in tab 1 | - Tab 2 receives storage event<br>- Tab 2 reloads data (or shows sync toast) |
| INT-ST-04 | Export/Import JSON | 1. Export JSON<br>2. Clear data<br>3. Import JSON | - Data restored exactly |

---

## 4. E2E Test Scenarios (User Journeys)

### 4.1 Happy Path: Nhóm ăn trưa cơ bản

```
Given: App mới mở, chưa có data
When: 
  1. Đặt tên nhóm "Ăn trưa thứ 6"
  2. Thêm 3 thành viên: "Tùng", "An", "Bình"
  3. Thêm khoản: "Cơm văn phòng", 300.000đ, Trả: Tùng, Chia: Tất cả
  4. Thêm khoản: "Nước", 30.000đ, Trả: An, Chia: Tất cả
Then:
  - Tùng: Đã trả 300k, Phải chịu 110k, Số dư +190k
  - An: Đã trả 30k, Phải chịu 110k, Số dư -80k
  - Bình: Đã trả 0, Phải chịu 110k, Số dư -110k
  - Thanh toán: An→Tùng 80k, Bình→Tùng 110k (hoặc tối ưu)
  - Tổng chi tiêu: 330.000đ
```

### 4.2 Complex: Người tham gia không đều

```
Given: 4 thành viên: A, B, C, D
When:
  1. Expense 1: 400k, Payer A, Participants A,B,C
  2. Expense 2: 200k, Payer B, Participants B,D
  3. Expense 3: 300k, Payer C, Participants A,C,D
Then:
  - A: Paid 400k, Owed 133k+100k=233k, Balance +167k
  - B: Paid 200k, Owed 133k+100k=233k, Balance -33k
  - C: Paid 300k, Owed 133k+150k=283k, Balance +17k
  - D: Paid 0, Owed 100k+150k=250k, Balance -250k
  - Settlements: D→A 167k, D→C 17k, B→A 33k (3 transactions)
```

### 4.3 Edge: Xóa thành viên có giao dịch

```
Given: 3 members, 2 expenses (Tùng payer cả 2)
When: Xóa "An" (participant cả 2)
Then:
  - An removed from participantIds
  - Expense shares recalculated (chia 2 người)
  - Summary updated correctly
```

### 4.4 Persistence: Reload browser

```
Given: Complete scenario above
When: Close tab, reopen / Reload (F5)
Then:
  - All data restored
  - Group name, members, expenses intact
  - Summary & settlements correct
```

---

## 5. UI/Visual Test Cases

### 5.1 Responsive Breakpoints

| Viewport | Test | Verify |
|---|---|---|
| 1440px (Desktop) | Full layout | 2-column: sidebar + main, all sections visible |
| 1024px (Desktop small) | Layout | Sidebar 280px, content comfortable |
| 768px (Tablet) | Tablet | Sidebar collapsible, hamburger menu works |
| 600px (Mobile) | Mobile | Single column, stacked sections |
| 375px (iPhone SE) | Small mobile | No horizontal scroll, touch targets ≥44px |
| 320px (Very small) | Minimum | Still usable, text readable |

### 5.2 Component States

| Component | States to Test |
|---|---|
| Button | Default, Hover, Focus, Active, Disabled, Loading |
| Input | Empty, Filled, Focus, Error, Disabled, Placeholder |
| Modal | Open, Close (Esc, backdrop, X), Scroll long content |
| Toast | Success, Error, Warning, Info, Auto-dismiss, Stack multiple |
| Dropdown | Open, Close (click outside, Esc), Keyboard nav, Multi-select checkboxes |
| Table | Empty, With data, Hover row, Responsive card view (mobile) |
| Expense Card | Default, Hover, Actions visible, Long name truncation |

### 5.3 Cross-Browser

| Browser | Version | Test |
|---|---|---|
| Chrome | Latest + 1 prev | Full test suite |
| Edge | Latest | Full test suite |
| Firefox | Latest | Layout, JS, LocalStorage |
| Safari | Latest (macOS/iOS) | Touch, LocalStorage, CSS |

---

## 6. Accessibility Test (a11y)

| Check | Method | Pass Criteria |
|---|---|---|
| Semantic HTML | Inspect DOM | header, main, section, article, footer used correctly |
| Heading hierarchy | HeadingsMap extension | h1 → h2 → h3, no skipped levels |
| Labels | Screen reader / inspect | Every input has `<label for>` or `aria-label` |
| Focus visible | Tab through | Clear focus ring on all interactive elements |
| Color contrast | axe DevTools / WAVE | AA (4.5:1 text, 3:1 UI) |
| Keyboard nav | Tab, Shift+Tab, Enter, Esc, Arrows | All functions keyboard accessible |
| ARIA live | Add expense → toast | Toast announced by screen reader |
| Reduced motion | OS setting | Animations disabled/respect |

---

## 7. Performance Test

| Metric | Target | Test Method |
|---|---|---|
| Initial load (local file) | < 2s | DevTools Network |
| Add expense render | < 100ms | Performance.mark |
| Recalc 500 expenses | < 50ms | Console.time |
| LocalStorage write | < 10ms | Console.time |
| Memory (500 expenses) | < 10MB | DevTools Memory |

---

## 8. Test Data Sets

### 8.1 Minimal Set
- 2 members, 1 expense, equal split

### 8.2 Standard Set (Development)
- 4 members: A, B, C, D
- 5 expenses: various payers, various participants
- Covers: uneven participation, multiple payers, remainder splits

### 8.3 Stress Set
- 20 members
- 500 expenses
- Random payers/participants
- Test: performance, scroll, recalc speed

### 8.4 Edge Set
- 1 member, 10 expenses (self-pay)
- 10 members, 1 expense (all participate)
- Max amount: 999,999,999
- Long names/notes (near limits)

---

## 9. Regression Checklist (Per Release)

### Pre-commit
- [ ] No console.error in normal flow
- [ ] No TypeError/ReferenceError
- [ ] All validation messages show correctly
- [ ] Toast appears on actions

### Pre-push (Manual)
- [ ] Happy path E2E (4.1)
- [ ] Complex scenario (4.2)
- [ ] Edge case delete member (4.3)
- [ ] Reload persistence (4.4)
- [ ] Mobile layout (5.1)
- [ ] Keyboard navigation (6)
- [ ] Export/Import JSON

### Release
- [ ] All integration tests pass
- [ ] Cross-browser (Chrome, Edge, Firefox)
- [ ] Performance benchmarks met
- [ ] CHANGELOG.md updated
- [ ] Version bumped

---

## 10. Bug Report Template

```markdown
## Bug: [Short title]

**Environment**: Chrome 131 / Windows 11 / Local file
**Steps to Reproduce**:
1. 
2. 
3. 

**Expected**: 
**Actual**: 

**Screenshots/Video**: 
**Console Errors**: 
**Severity**: Critical / High / Medium / Low
**Related Test Case**: INT-E-01
```

---

## 11. Automation Future (v1.1+)

- [ ] Playwright E2E tests for critical paths
- [ ] Vitest unit tests for calculations/validation
- [ ] Visual regression (Chromatic/Percy)
- [ ] CI/CD: GitHub Actions → run tests on PR
- [ ] Lighthouse CI for performance budgets

---

---

## 12. Google Sheet Sync Test Cases

### 12.1 Unit Tests - Sync Functions

| ID | Test Case | Input | Expected |
|---|---|---|---|
| SYNC-01 | parseSheetCSV valid | CSV with headers + 3 rows | Array of 3 objects with correct keys |
| SYNC-02 | parseSheetCSV quoted fields | `"name, with, commas",value` | Correctly parsed, commas preserved |
| SYNC-03 | parseSheetCSV escaped quotes | `"He said ""hello"""` | `He said "hello"` |
| SYNC-04 | mergeSheetData - sheet authority | Local: A(100), Sheet: A(200) | Merged: A(200) |
| SYNC-05 | mergeSheetData - local preservation | Local: B (not in sheet) | Merged includes B with syncedAt=null |
| SYNC-06 | mergeSheetData - deleted members | Local: C(deleted), Sheet: no C | C excluded from merged |
| SYNC-07 | participantIds transform | "id1;id2;id3" | ["id1", "id2", "id3"] |
| SYNC-08 | assignMemberColor unique | 5 existing colors | Returns 6th unused color |
| SYNC-09 | assignMemberColor cycle | All 10 colors used | Returns color[0] |

### 12.2 Integration Tests - Sync Flow

| ID | Scenario | Steps | Verify |
|---|---|---|---|
| INT-SYNC-01 | Initial sync empty | 1. Fresh app, empty localStorage<br>2. Click Sync<br>3. Sheets have 3 members, 5 expenses | - Members loaded (3)<br>- Expenses loaded (5)<br>- Summary calculated<br>- Toast success |
| INT-SYNC-02 | Sync with local additions | 1. Synced data exists<br>2. Add member locally "New"<br>3. Click Sync | - "New" kept (syncedAt=null)<br>- Sheet data merged<br>- No data loss |
| INT-SYNC-03 | Sync conflict resolution | 1. Local: expense amount=100<br>2. Sheet: same expense amount=200<br>3. Sync | - Sheet wins (200)<br>- Local changes overwritten |
| INT-SYNC-04 | Sync offline handling | 1. Disconnect network<br>2. Click Sync | - Toast error "Lỗi đồng bộ"<br>- Status indicator 🔴 Error<br>- App still works offline |
| INT-SYNC-05 | Auto-sync on load | 1. Settings: autoSyncOnLoad=true<br>2. Reload page | - Sync triggers automatically<br>- Data loads from sheets |
| INT-SYNC-06 | Cross-tab sync + sheet sync | 1. Tab A: adds expense<br>2. Tab B: clicks Sync<br>3. Tab A: receives storage event | - Tab A reloads with synced data<br>- No conflicts |
| INT-SYNC-07 | Member color assignment | 1. Add 12 members sequentially | - First 10 get unique colors<br>- 11th gets color[0]<br>- 12th gets color[1] |
| INT-SYNC-08 | Category in expense | 1. Add expense with category "food"<br>2. Sync to sheet<br>3. Check sheet CSV | - Category column = "food"<br>- Icon shows 🍔 in UI |

### 12.3 E2E Sync Scenarios

```
SYNC-E2E-01: First time user with existing sheet data
Given: Google Sheet has 4 members, 10 expenses
When: User opens app for first time, clicks "Đồng bộ"
Then: 
  - All 4 members appear with assigned colors
  - All 10 expenses listed
  - Summary shows correct balances
  - Settlement shows optimal transactions
  - Sync indicator shows 🟢 "Đã đồng bộ"

SYNC-E2E-02: Ongoing group with local edits
Given: App synced, user adds 2 expenses offline
When: User comes online, clicks Sync
Then:
  - Local expenses pushed (if push enabled) OR kept locally
  - Sheet data merged
  - No duplicate expenses
  - SyncedAt updated for merged items
```

---

## 13. Gen Z Pop UI Test Cases

### 13.1 Visual & Animation Tests

| ID | Component | Test | Verify |
|---|---|---|---|
| UI-01 | Button Primary | Hover, Focus, Active, Loading | Gradient shifts, glow expands, scale(0.96) on press |
| UI-02 | Button Secondary | Hover, Focus | Glassmorphism border brightens, lift -1px |
| UI-03 | Input Field | Empty→Focus→Fill→Blur | Floating label animates up, border glows, background solidifies |
| UI-04 | Card | Hover | TranslateY(-4px), border glow, inner glow appears |
| UI-05 | Modal | Open, Close | Spring elastic entrance, fade out |
| UI-06 | Bottom Sheet | Open, Drag down | Spring elastic, follow finger, snap back/close |
| UI-07 | Toast | Show, Stack 3, Dismiss | Slide up bounce, stack with gap, auto-dismiss 3s |
| UI-08 | Dropdown | Open, Select, Search | Glassmorphism menu, checkbox animation, search filters |
| UI-09 | Member Chip | Select, Deselect | Color glow ring, checkmark pop-in |
| UI-10 | Settlement Item | Load, Hover | Staggered entrance, arrow pulse, slide right on hover |
| UI-11 | Summary Card | Hover | Lift, shimmer overlay |
| UI-12 | Page Transition | Navigate | Slide + fade, no flash |
| UI-13 | Empty State | Load | Character floats, CTA button bounces in |
| UI-14 | Skeleton | Loading | Shimmer animation smooth |

### 13.2 Gen Z Visual Checklist

| Check | Criteria |
|---|---|
| Dark mode default | Background #0A0A0F, gradient pattern visible |
| Member colors | 10 distinct gradients used cyclically |
| Glassmorphism | Cards/modals have backdrop-blur, semi-transparent borders |
| Neon glows | Primary buttons have box-shadow glow |
| Pill buttons | All buttons border-radius: 9999px |
| Variable fonts | Space Grotesk (display), Inter (UI), JetBrains Mono (numbers) |
| Emoji icons | 🍔 💸 👥 📊 ✨ 🎉 🤝 used appropriately |
| Staggered entrance | Elements animate in with 50ms stagger |
| Celebration | Balance zero shows confetti (optional) |

### 13.3 Responsive Gen Z Layout Tests

| Viewport | Layout | Key Checks |
|---|---|---|
| 320px | Mobile | Bottom nav visible, FAB bottom-right, member horizontal scroll, bottom sheets |
| 375px | iPhone SE | Touch targets ≥52px, text readable, no horizontal scroll |
| 640px | Large Mobile | Summary grid 2-col, member chips comfortable |
| 768px | Tablet | Two-col layout, sticky sidebar, inline expense form |
| 1024px | Desktop | Three-panel, all forms visible, hover states work |
| 1440px | Large Desktop | Max-width container, generous spacing |
| Landscape Mobile | <500px height | Bottom sheets max-height 95vh, header compact |

### 13.4 Animation & Interaction Tests

| Test | Scenario | Expected |
|---|---|---|
| Reduced motion | OS: prefers-reduced-motion | All animations disabled, instant transitions |
| High contrast | OS: prefers-contrast: high | Borders 2px solid, text full opacity |
| Keyboard nav | Tab through all elements | Focus ring visible (neon), logical order |
| Touch gestures | Swipe bottom sheet down | Follows finger, snaps at thresholds |
| FAB press | Mobile: tap FAB | Ripple + scale(0.96) + bottom sheet opens |
| Member scroll | Horizontal scroll | Snap to chips, smooth momentum |

---

## 14. Category & New Field Tests

### 14.1 Category Tests

| ID | Test Case | Steps | Verify |
|---|---|---|---|
| CAT-01 | Select category | 1. Open expense form<br>2. Choose "🍔 Ăn uống" | Category saved, icon shows in list |
| CAT-02 | Default category | 1. Add expense without selecting category | Defaults to "other" (📦) |
| CAT-03 | Category filter | 1. Add expenses of different categories<br>2. Filter by "food" | Only food expenses shown |
| CAT-04 | Category in export | 1. Export CSV<br>2. Check category column | Category names in Vietnamese |
| CAT-05 | Category color coding | 1. View expense list | Each expense shows category icon/color |

### 14.2 Member Color Tests

| ID | Test Case | Steps | Verify |
|---|---|---|---|
| COLOR-01 | Auto-assign | 1. Add 5 members sequentially | Each gets unique color from palette |
| COLOR-02 | Color persistence | 1. Add member, reload | Same color preserved |
| COLOR-03 | Color in UI | 1. View member list, expense cards, settlements | Color consistent: avatar border, card accent, chip dot, settlement arrow |
| COLOR-04 | Custom color | 1. Edit member, set custom hex color | Custom color used instead of auto |

---

## 15. Updated Regression Checklist

### Pre-commit
- [ ] No console.error in normal flow
- [ ] No TypeError/ReferenceError
- [ ] All validation messages show correctly
- [ ] Toast appears on actions
- [ ] **Gen Z animations smooth (60fps)**
- [ ] **No layout shift on load**

### Pre-push (Manual)
- [ ] Happy path E2E (4.1)
- [ ] Complex scenario (4.2)
- [ ] Edge case delete member (4.3)
- [ ] Reload persistence (4.4)
- [ ] Mobile layout (5.1)
- [ ] Keyboard navigation (6)
- [ ] Export/Import JSON
- [ ] **Sync from Google Sheets (12.2)**
- [ ] **Gen Z UI animations (13.1)**
- [ ] **Responsive layouts (13.3)**
- [ ] **Category selection (14.1)**

### Release
- [ ] All integration tests pass
- [ ] Cross-browser (Chrome, Edge, Firefox, Safari)
- [ ] Performance benchmarks met
- [ ] CHANGELOG.md updated
- [ ] Version bumped
- [ ] **Visual regression: no broken gradients/glassmorphism**
- [ ] **Accessibility: WCAG AA contrast maintained**

---

*Cập nhật: 2026-12-06 | Phiên bản: 1.0.0*