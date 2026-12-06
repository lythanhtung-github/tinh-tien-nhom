# PROJECT.md - Tổng quan dự án Expense Splitter

## 1. Thông tin chung

| Thuộc tính | Giá trị |
|---|---|
| **Tên dự án** | Expense Splitter – Chia Tiền Nhóm |
| **Phiên bản** | 1.0.0 |
| **Mô tả** | Web app chia tiền ăn uống, đi chơi, sinh hoạt nhóm - Gen Z Pop Style |
| **Công nghệ** | HTML5, CSS3, Vanilla JavaScript (ES6+) |
| **Nền tảng** | Web (PC, Tablet, Mobile) - PWA Ready |
| **Lưu trữ** | LocalStorage + Google Sheets Sync |
| **UI Style** | Gen Z Pop: Dark mode, vibrant gradients, glassmorphism, spring animations |
| **License** | MIT |

## 2. Mục tiêu cốt lõi

1. **Đơn giản**: Mở trang web → nhập liệu → xem kết quả ngay
2. **Minh bạch**: Ai trả bao nhiêu, ai nợ ai, ai được nhận bao nhiêu
3. **Công bằng**: Chia đều mặc định, xử lý chính xác phần dư lẻ
4. **Bền vững**: Dữ liệu lưu LocalStorage + sync Google Sheets, không mất khi reload
5. **Nhẹ**: Không build, không framework, chạy trực tiếp file HTML
6. **Vui & Sáng tạo**: Gen Z Pop UI - dark mode, gradients, glassmorphism, playful micro-interactions

## 3. Phạm vi phiên bản 1.x

### Trong phạm vi (In Scope)
- [x] Quản lý nhóm đơn (một nhóm)
- [x] CRUD thành viên (với auto color assignment)
- [x] CRUD khoản chi tiêu (với category: food, transport, entertainment, shopping, bills, other)
- [x] Chia đều cho người được chọn (xử lý phần dư VND chính xác)
- [x] Tính toán: đã trả, phải chịu, số dư
- [x] Thanh toán tối ưu (giảm số giao dịch - Greedy algorithm)
- [x] LocalStorage persistence + cross-tab sync
- [x] **Google Sheets Sync (MEMBER & DATA sheets)**
- [x] Xuất Excel/CSV, JSON, Print
- [x] Responsive: Mobile (bottom nav/sheets), Tablet (2-col), Desktop (3-panel)
- [x] Validation đầy đủ
- [x] **Gen Z Pop UI: Dark mode default, gradients, glassmorphism, spring animations, emoji icons**

### Ngoài phạm vi (Out of Scope - v2+)
- ❌ Nhiều nhóm độc lập
- ❌ Chia theo tỷ lệ tùy chỉnh (%)
- ❌ Chia theo món ăn (itemized)
- ❌ Đa thiết bị realtime (chỉ sync qua Google Sheets)
- ❌ Lịch sử nhiều phiên/buổi
- ❌ Đăng nhập/Account
- ❌ Nhắc nhở thanh toán (push notification)
- ❌ Đa ngôn ngữ / Đa tiền tệ
- ❌ Charts/Analytics dashboard

## 4. Đối tượng người dùng

| Nhóm | Use case |
|---|---|
| **Nhóm bạn bè Gen Z** | Ăn uống, café, đi chơi cuối tuần - thích UI đẹp, dark mode, emoji |
| **Đồng nghiệp trẻ** | Ăn trưa, team building, order đồ ăn - cần nhanh, chính xác, sync sheet |
| **Gia đình** | Chi tiêu sinh hoạt, mua sắm chung - đơn giản, dễ dùng |
| **Nhóm roommate** | Tiền nhà, điện nước, internet, đồ dùng chung - chia tiền minh bạch |

## 5. User Journey chính

### Core Flow
```
1. Mở app → 2. Đặt tên nhóm → 3. Thêm thành viên (auto color)
                                         ↓
8. Xuất báo cáo ← 7. Xem thanh toán (animated) ← 6. Xem tổng hợp (gradient cards)
                                         ↑
                              4. Nhập khoản chi (category + emoji)
                                         ↓
                              5. Thêm/Sửa/Xóa khoản chi (lặp lại)
```

### Sync Flow
```
App Load → Auto-sync Sheets → Merge (Sheet authority + Local preservation)
                ↓
Manual Sync Button → Pull CSV → Merge → Push pending (optional Apps Script)
                ↓
Offline Support → LocalStorage only → Sync when online
```

## 6. KPI / Điểm chuẩn chất lượng

| Tiêu chí | Mục tiêu |
|---|---|
| **Thời gian load** | < 2s (local file), < 3s (with sync) |
| **Thời gian nhập 1 khoản** | < 30s |
| **Độ chính xác tính toán** | 100% (tổng phân bổ = tổng gốc) |
| **Responsive** | 5 breakpoints: 320, 480, 640, 768, 1024, 1440px |
| **Cross-browser** | Chrome, Edge, Safari, Firefox (2 phiên bản gần nhất) |
| **Accessibility** | Semantic HTML, focus visible (neon), color contrast AA, reduced motion |
| **LocalStorage** | Không mất dữ liệu khi reload/close tab |
| **Animation Performance** | 60fps, GPU accelerated (transform/opacity only) |
| **Sync Reliability** | Graceful offline, conflict resolution (sheet wins) |

## 7. Rủi ro & Giải pháp

| Rủi ro | Mức độ | Giải pháp |
|---|---|---|
| Mất dữ liệu LocalStorage | Cao | Export/Import JSON backup; Validate khi đọc |
| Sai số thực (float) | Cao | Dùng số nguyên VND (cents), chỉ format khi hiển thị |
| Xóa thành viên có giao dịch | Trung bình | Cảnh báo, chuyển giao dịch hoặc chặn xóa |
| Chia không hết (số dư lẻ) | Trung bình | Phân bổ dư cho người đầu tiên, tổng vẫn bằng gốc |
| Mobile UX kém | Trung bình | Touch-friendly, 1-handed input, no horizontal scroll, bottom sheets |
| Google Sheet private/unreachable | Cao | Offline-first, manual CSV import/export fallback, toast error không block UI |
| Sync conflict | Trung bình | Sheet authority for existing IDs, local preserved for new IDs |
| Animation performance on low-end | Thấp | prefers-reduced-motion disables all animations |

## 8. Google Sheet Integration

### Sheet Structure
| Sheet | GID | Purpose | Key Columns |
|---|---|---|---|
| **MEMBER** | 0 (or config) | Master member list | id, name, joinedDate, status, avatarUrl, color, createdAt, updatedAt, syncedAt |
| **DATA** | TBD | Master expense list | id, name, amount, payerId, participantIds(;), date, note, category, createdAt, updatedAt, syncedAt |

### Sync Strategy
- **Pull**: CSV export via public URL (read-only, no auth needed)
- **Merge**: Sheet wins for existing IDs; Local preserved for new IDs (syncedAt=null)
- **Push**: Optional via Apps Script webhook (POST JSON)
- **Schedule**: On load (configurable), manual button, optional interval

### Data Mapping
- `participantIds` in sheet: semicolon-separated string → JS array
- Member colors: Auto-assigned from 10-color Gen Z palette if not in sheet
- Categories: food/transport/entertainment/shopping/bills/other with emoji icons

## 9. Gen Z Pop Design System

### Visual Identity
- **Dark mode default**: #0A0A0F base with radial gradient pattern
- **10 Member Colors**: Violet, Pink, Cyan, Amber, Emerald, Red, Purple, Orange, Yellow, Teal
- **Gradients**: Primary (violet→pink→cyan), Success (emerald→cyan), Danger (red→pink), Warning (amber→orange)
- **Glassmorphism**: backdrop-blur(20px), semi-transparent borders, inner glows
- **Border Radius**: 24px default (cards), 32px (modals), 9999px (pills)
- **Shadows**: Layered + neon glows for primary actions

### Typography
- **Display**: Space Grotesk Variable (headings, numbers)
- **UI**: Inter Variable (body, buttons, inputs)
- **Mono**: JetBrains Mono Variable (amounts, dates)
- **Playful**: Nunito Variable (empty states, celebratory text)

### Animations (Spring Physics)
- **Gentle**: cubic-bezier(0.25, 0.46, 0.45, 0.94) - modals, cards
- **Bouncy**: cubic-bezier(0.34, 1.56, 0.64, 1) - buttons, toasts, entrances
- **Snappy**: cubic-bezier(0.4, 0, 0.2, 1) - hover, focus
- **Elastic**: cubic-bezier(0.175, 0.885, 0.32, 1.275) - bottom sheets, celebrations
- **Stagger**: 50ms base delay for list items

### Responsive Layouts
| Breakpoint | Layout | Navigation |
|---|---|---|
| < 480px | Mobile | Bottom nav pill, FAB, bottom sheets, horizontal member scroll |
| 480-639px | Large Mobile | 2-col summary grid |
| 640-1023px | Tablet | 2-col (sidebar + main), sticky sidebar, inline form |
| 1024-1439px | Desktop | 3-panel (members, expenses, summary/settlement) |
| ≥ 1440px | Large Desktop | Max-width container, generous spacing |

## 10. Tham chiếu tài liệu liên quan

- [FEATURES.md](./FEATURES.md) - Chi tiết từng tính năng (kể cả Sync & Gen Z UI)
- [UI-UX.md](./UI-UX.md) - Hướng dẫn thiết kế giao diện Gen Z Pop (full design system)
- [DATA-STRUCTURE.md](./DATA-STRUCTURE.md) - Cấu trúc dữ liệu chi tiết (kể cả Sheet schema)
- [BUSINESS-LOGIC.md](./BUSINESS-LOGIC.md) - Logic nghiệp vụ & thuật toán (kể cả sync algorithm)
- [TESTING.md](./TESTING.md) - Kịch bản kiểm thử (kể cả sync, UI animation, category tests)
- [APPS_SCRIPT_GUIDE.md](./APPS_SCRIPT_GUIDE.md) - **Hướng dẫn deploy Apps Script chi tiết** ⭐
- [CHANGELOG.md](../CHANGELOG.md) - Lịch sử phát triển
- [AGENTS.md](../AGENTS.md) - Quy tắc AI Code

---

*Cập nhật: 2026-12-06 | Phiên bản: 1.0.0 | Style: Gen Z Pop Finance*