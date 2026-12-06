# Expense Splitter – Chia Tiền Nhóm

> Ứng dụng web đơn giản, nhẹ, chạy trực tiếp trên trình duyệt để chia tiền ăn uống, đi chơi, sinh hoạt nhóm một cách công bằng và minh bạch. **Gen Z Pop Style** 🎨

---

## 🎯 Mục đích

Giúp nhóm bạn/bè, đồng nghiệp, gia đình tính toán chi tiêu chung nhanh chóng:
- Ai đã trả bao nhiêu
- Ai phải chịu bao nhiêu
- Ai cần chuyển tiền cho ai, bao nhiêu

**Không cần đăng ký tài khoản, không cần cài đặt.** Dữ liệu lưu trên trình duyệt (LocalStorage) + đồng bộ Google Sheets.

---

## ✨ Tính năng nổi bật

| Feature | Mô tả |
|---|---|
| 🎨 **Gen Z Pop UI** | Dark mode default, vibrant gradients, glassmorphism, spring animations |
| 📊 **Google Sheets Sync** | Đọc/ghi dữ liệu từ 2 sheets: MEMBER & DATA (CSV + Apps Script) |
| 👥 **Quản lý thành viên** | Auto color assignment (10 gradients), horizontal scroll, avatar gradient borders |
| 💰 **Quản lý chi tiêu** | 6 categories + emoji (🍔🚌🎮🛍️📄📦), multi-select participants |
| 🧮 **Chia tiền chính xác** | Integer VND, remainder handling, greedy settlement optimization |
| 📱 **Responsive 3 Layouts** | Mobile (bottom nav/sheets), Tablet (2-col), Desktop (3-panel) |
| 💾 **Offline-First** | Hoạt động đầy đủ offline, sync khi online |
| 📤 **Export** | CSV (UTF-8 BOM), JSON backup, Print |

---

## 🛠 Công nghệ

| Thành phần | Chi tiết |
|---|---|
| **Frontend** | HTML5, CSS3, Vanilla JavaScript (ES6+) |
| **Kiến trúc** | Module hóa (State, Logic, UI, Storage, Sync tách biệt) |
| **Lưu trữ** | LocalStorage + Google Sheets (bidirectional) |
| **Fonts** | Variable fonts WOFF2: Space Grotesk, Inter, JetBrains Mono, Nunito |
| **Sync Read** | Google Sheets CSV Export (public, no auth) |
| **Sync Write** | Google Apps Script Web App (POST JSON) |
| **Responsive** | 5 breakpoints: 320, 480, 640, 768, 1024, 1440px |
| **Browser** | Chrome, Edge, Safari, Firefox (modern) |
| **PWA** | Manifest + Service Worker (cache-first) |

---

## 📁 Cấu trúc thư mục

```
expense-splitter/
├── index.html              # Trang chính
├── README.md               # File này
├── AGENTS.md               # Quy tắc cho AI Code
├── CHANGELOG.md            # Lịch sử thay đổi
├── .gitignore
├── manifest.json           # PWA manifest
├── assets/
│   ├── images/             # Empty state illustrations (SVG)
│   ├── icons/              # Favicon, PWA icons
│   └── fonts/              # Variable fonts (WOFF2)
├── css/
│   ├── reset.css           # Modern reset
│   ├── variables.css       # ALL design tokens (Gen Z Pop)
│   ├── global.css          # Base styles, typography, scrollbar
│   ├── layout.css          # Grid, flex, 3 responsive layouts
│   ├── components.css      # Button, Input, Card, Modal, Toast, Dropdown, Chip
│   ├── members.css         # Member list, avatar, chip, horizontal scroll
│   ├── expenses.css        # Expense form, list, card, category
│   ├── summary.css         # Gradient summary cards, balance table
│   ├── settlement.css      # Animated settlement flow
│   ├── animations.css      # Keyframes, spring curves, stagger
│   └── responsive.css      # All breakpoints + print
├── js/
│   ├── main.js             # Entry point, init, routing
│   ├── config.js           # App config, sheet URLs, constants
│   ├── state.js            # Central state management
│   ├── storage.js          # LocalStorage wrapper
│   ├── sync.js             # Google Sheets CSV fetch, parse, merge, push
│   ├── utils.js            # Helpers: formatVND, generateId, date, color
│   ├── calculations.js     # Core: equal split, paid, owed, balance
│   ├── validation.js       # Validate member, expense, cross-field
│   ├── render.js           # Main render orchestration
│   ├── modules/
│   │   ├── members.js      # CRUD members, color assignment
│   │   ├── expenses.js     # CRUD expenses, category, shares
│   │   ├── summary.js      # Compute summaries, totals
│   │   ├── settlement.js   # Greedy settlement optimization
│   │   └── export.js       # CSV, JSON, Print
│   └── components/
│       ├── modal.js        # Center modal + bottom sheet
│       ├── toast.js        # Toast notifications (stack, auto-dismiss)
│       ├── dropdown.js     # Glassmorphism, multi-select checkbox
│       └── confirm.js      # Confirm dialogs (delete, destructive)
└── docs/
    ├── PROJECT.md          # Tổng quan dự án
    ├── FEATURES.md         # Chi tiết tính năng
    ├── UI-UX.md            # Hướng dẫn thiết kế Gen Z Pop
    ├── DATA-STRUCTURE.md   # Cấu trúc dữ liệu + Sheet schema
    ├── BUSINESS-LOGIC.md   # Logic nghiệp vụ + Sync algorithm
    └── TESTING.md          # Kịch bản test
```

---

## 🚀 Chạy dự án

### Cách 1: Mở trực tiếp (khuyên dùng)
```bash
# Clone repo
git clone <repo-url>
cd expense-splitter

# Mở index.html bằng trình duyệt
# Hoặc dùng Live Server (VS Code extension)
```

### Cách 2: Local server (nếu cần)
```bash
# Python 3
python -m http.server 8000

# Node.js (http-server)
npx http-server

# PHP
php -S localhost:8000
```
Truy cập: `http://localhost:8000`

> **Lưu ý**: LocalStorage hoạt động tốt nhất trên `http://localhost` hoặc `https://`. Trên `file://` có thể bị hạn chế tùy trình duyệt.

---

## ⚙️ Cấu hình Google Sheets Sync

### 1. Chuẩn bị Google Sheet
- Sheet ID: `1UHklK3mX1MoygDbSa2J6jftrVxD7qATIa90gEXh82u4`
- Tạo 2 tabs: **MEMBER** (gid=0) và **DATA** (gid=TBD)

### 2. Apps Script (cho ghi dữ liệu)
1. Mở Sheet → Extensions → Apps Script
2. Dán code từ `docs/DATA-STRUCTURE.md` §11.4
3. Run `initializeSheets()` một lần
4. Deploy → Web App → Execute as: **Me**, Access: **Anyone**
5. Copy URL → Thêm vào `js/config.js`: `APPS_SCRIPT_URL`

### 3. Cấu hình js/config.js
```javascript
const CONFIG = {
  sheetId: '1UHklK3mX1MoygDbSa2J6jftrVxD7qATIa90gEXh82u4',
  memberGid: '0',
  dataGid: 'YOUR_DATA_GID',  // Lấy từ URL sheet DATA
  appsScriptUrl: 'https://script.google.com/macros/s/YOUR_ID/exec',
  autoSyncOnLoad: true,
  // ...
};
```

### 4. Cột Sheets (tự động tạo qua initializeSheets)

**MEMBER Sheet:**
| A | B | C | D | E | F | G | H | I |
|---|---|---|---|---|---|---|---|---|
| id | name | joinedDate | status | avatarUrl | color | createdAt | updatedAt | syncedAt |

**DATA Sheet:**
| A | B | C | D | E | F | G | H | I | J | K |
|---|---|---|---|---|---|---|---|---|---|---|
| id | name | amount | payerId | participantIds | date | note | category | createdAt | updatedAt | syncedAt |

---

## 🧮 Nguyên tắc chia tiền

**Mặc định: Chia đều cho người được chọn**

```
Ví dụ: 3 người - Tùng, An, Bình
Khoản: Ăn trưa 300.000đ
Người trả: Tùng
Người chia: Tùng, An, Bình

Kết quả:
- Mỗi người chịu: 100.000đ (300.000 / 3)
- Tùng đã trả 300.000đ → Số dư +200.000đ
- An chịu 100.000đ → Số dư -100.000đ
- Bình chịu 100.000đ → Số dư -100.000đ

Thanh toán (tối ưu):
- An chuyển Tùng 100.000đ
- Bình chuyển Tùng 100.000đ
```

**Xử lý số dư lẻ**: Dùng số nguyên VND, phần dư (+1) phân bổ cho người đầu tiên → tổng luôn chính xác.

---

## 🎨 Gen Z Pop Design System

| Element | Style |
|---|---|
| **Background** | Dark #0A0A0F + radial gradient pattern |
| **Member Colors** | 10 gradients: Violet, Pink, Cyan, Amber, Emerald, Red, Purple, Orange, Yellow, Teal |
| **Cards/Modals** | Glassmorphism: backdrop-blur(20px), semi-transparent borders |
| **Buttons** | Pill-shaped (9999px), gradient primary, neon glow, spring press |
| **Inputs** | Floating labels, glassmorphism, neon focus ring |
| **Animations** | Spring physics: Gentle, Bouncy, Snappy, Elastic + 50ms stagger |
| **Typography** | Space Grotesk (display), Inter (UI), JetBrains Mono (numbers), Nunito (playful) |

---

## 📱 Responsive Layouts

| Breakpoint | Layout | Navigation |
|---|---|---|
| **< 480px** | Mobile | Bottom nav pill, FAB, bottom sheets, horizontal member scroll |
| **480-639px** | Large Mobile | 2-col summary grid |
| **640-1023px** | Tablet | 2-col (sidebar + main), sticky sidebar, inline expense form |
| **1024-1439px** | Desktop | 3-panel (left: members, center: expenses, right: summary/settlement) |
| **≥ 1440px** | Large Desktop | Max-width container, generous spacing |

---

## ⌨️ Phát triển

### Quy tắc bắt buộc
Xem chi tiết tại [AGENTS.md](./AGENTS.md)

Tóm tắt:
- ✅ Vanilla JS, HTML semantic, CSS variables (no hardcode)
- ✅ Tách biệt logic / UI / state / storage / sync
- ✅ Offline-first, graceful degradation
- ✅ GPU-only animations (transform/opacity), 60fps
- ✅ Accessibility: WCAG AA, reduced motion, keyboard nav
- ❌ Không framework, không build tool, không TypeScript
- ❌ Không animate layout properties
- ❌ Không block UI on sync errors

### Lộ trình (10 Phases - xem CHANGELOG.md)
1. **Foundation** - CSS variables, fonts, reset, config
2. **Layout & Components** - 3 layouts, Button, Input, Card, Modal, Toast, Dropdown
3. **State & Storage** - State, LocalStorage, Validation
4. **Members Module** - CRUD, color assignment, horizontal scroll
5. **Expenses Module** - CRUD, 6 categories, multi-select participants
6. **Calculations** - Equal split VND, paid/owed/balance, greedy settlement
7. **Render & UI** - All views, spring animations
8. **Google Sheets Sync** - CSV fetch, parse, merge, push, offline
9. **Export & Polish** - CSV/JSON/Print, PWA, empty states
10. **Testing & Release** - Visual regression, sync testing, cross-browser

---

## 📄 License

MIT License - Tự do sử dụng, chỉnh sửa, phân phối.

---

## 🤝 Đóng góp

1. Fork repository
2. Tạo branch tính năng (`git checkout -b feature/ten-tinh-nang`)
3. Commit thay đổi (`git commit -m 'Add: ten tinh nang'`)
4. Push branch (`git push origin feature/ten-tinh-nang`)
5. Tạo Pull Request

Vui lòng tuân thủ [AGENTS.md](./AGENTS.md) và cập nhật [CHANGELOG.md](./CHANGELOG.md).

---

## 🌐 Deploy GitHub Pages (Auto CI/CD)

### Cấu hình Repository Settings

1. **Settings → Pages**
   - Source: **GitHub Actions**
   - Branch: `main` (hoặc branch deploy)

2. **Settings → Actions → General**
   - Workflow permissions: **Read and write permissions**
   - Allow GitHub Actions to create and approve pull requests: ✅

### Auto Deploy Workflow

File: `.github/workflows/pages.yml`

Tự động chạy khi:
- Push vào branch `main`
- Hand-run từ tab **Actions**

**Quy trình:**
1. Checkout code
2. Validate files (HTML, CSS, JS, manifest, sw.js)
3. Upload artifact → Deploy to GitHub Pages
4. URL: `https://lythanhtung-github.github.io/tinh-tien-nhom/`

### Local Preview Before Deploy

```bash
# Kiểm tra files cần thiết
ls index.html manifest.json sw.js robots.txt sitemap.xml .nojekyll

# Chạy local server test
python -m http.server 8000
# Test: http://localhost:8000
```

### Performance Optimizations (Built-in)

| Optimization | Implementation |
|---|---|
| **Cache Strategy** | Service Worker: Cache-First (static), Stale-While-Revalidate (Sheets CSV) |
| **No Build Step** | Vanilla JS/CSS served directly - no bundler overhead |
| **Variable Fonts** | 4 font files (WOFF2) cover all weights - ~40KB total |
| **CSS Variables** | Single source of truth, no duplication |
| **Selective Caching** | Fonts cached separately, Google Sheets CSV cached with revalidation |
| **Offline Support** | Full app works offline, syncs when online |

### Custom Domain (Optional)

1. Settings → Pages → Custom domain
2. Add CNAME record: `chia-tien.example.com` → `lythanhtung-github.github.io`
3. Enable **Enforce HTTPS**

---

## 📚 Tài liệu tham khảo

- [PROJECT.md](./docs/PROJECT.md) - Tổng quan dự án
- [FEATURES.md](./docs/FEATURES.md) - Chi tiết tính năng
- [UI-UX.md](./docs/UI-UX.md) - **Full Gen Z Pop Design System** (61KB)
- [DATA-STRUCTURE.md](./docs/DATA-STRUCTURE.md) - Cấu trúc dữ liệu + Apps Script code
- [BUSINESS-LOGIC.md](./docs/BUSINESS-LOGIC.md) - Logic nghiệp vụ + Sync algorithm
- [TESTING.md](./docs/TESTING.md) - Kịch bản test (sync, UI, category, color)
- [APPS_SCRIPT_GUIDE.md](./docs/APPS_SCRIPT_GUIDE.md) - **Hướng dẫn deploy Apps Script chi tiết** ⭐

---

*Được xây dựng với ❤️ bởi Claude Code, ZCode, VS Code • Gen Z Pop Finance Style*