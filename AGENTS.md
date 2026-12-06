# AGENTS.md - Quy tắc làm việc cho AI Code

## Công nghệ bắt buộc
- **HTML5**, **CSS3**, **JavaScript thuần** (Vanilla JS, ES6+)
- Không sử dụng React, Vue, Angular, Svelte hoặc bất kỳ framework nào
- Không sử dụng TypeScript trừ khi có yêu cầu rõ ràng
- Không sử dụng build tools (Vite, Webpack, Rollup, etc.)
- **Variable Fonts** (WOFF2): Space Grotesk, Inter, JetBrains Mono, Nunito
- **Google Sheets CSV Export** cho sync (read-only, no API key needed)

## Nguyên tắc kiến trúc
1. **Module hóa**: Mỗi file/module chỉ làm một việc duy nhất
2. **Tách biệt logic**: Logic nghiệp vụ (calculations.js, validation.js, sync.js) tách hoàn toàn khỏi giao diện (render.js, components)
3. **Quản lý state tập trung**: State duy nhất trong `state.js`, không duplicate state
4. **Lưu trữ cục bộ**: Sử dụng LocalStorage thông qua `storage.js` + `sync.js` cho Google Sheets
5. **Không dữ liệu giả**: Luôn dùng dữ liệu thực từ ứng dụng, không hardcode sample data
6. **Offline-first**: App hoạt động đầy đủ offline, sync khi online
7. **Gen Z Pop UI**: Dark mode default, gradients, glassmorphism, spring animations

## Quy tắc code
- **Định dạng tiền**: Sử dụng số nguyên (VND) để tránh lỗi số thực, định dạng hiển thị qua `utils.js`
- **ID duy nhất**: Sử dụng hàm `generateId()` trong `utils.js`, không trùng lặp (format: `prefix_timestamp_random`)
- **Khóa dữ liệu**: Luôn dùng ID, không dùng tên làm khóa
- **Kiểm tra trước khi đọc**: Validate dữ liệu từ LocalStorage/Sheets trước khi sử dụng
- **Responsive bắt buộc**: 5 breakpoints (320, 480, 640, 768, 1024, 1440px)
- **Kiểm tra lỗi JS**: Chạy console kiểm tra trước khi hoàn thành task
- **Animation Performance**: Chỉ animate transform/opacity (GPU accelerated), 60fps
- **Accessibility**: Semantic HTML, focus-visible (neon glow), WCAG AA contrast, reduced motion

## Cấu trúc file bắt buộc (mở rộng từ pharse1.md)
```
expense-splitter/
├── index.html
├── README.md
├── AGENTS.md
├── CHANGELOG.md
├── .gitignore
├── assets/
│   ├── images/          # Empty state illustrations (SVG)
│   ├── icons/           # Favicon, PWA icons
│   └── fonts/           # Variable fonts (WOFF2)
├── css/
│   ├── reset.css        # Modern reset
│   ├── variables.css    # ALL design tokens (Gen Z Pop system)
│   ├── global.css       # Base styles, typography, scrollbar
│   ├── layout.css       # Grid, flex, container, 3 layouts
│   ├── components.css   # Button, Input, Card, Modal, Toast, Dropdown, Chip
│   ├── members.css      # Member list, avatar, chip, horizontal scroll
│   ├── expenses.css     # Expense form, list, card, actions, category
│   ├── summary.css      # Summary gradient cards, balance table
│   ├── settlement.css   # Settlement list, animated arrows
│   ├── animations.css   # Keyframes, utilities, stagger
│   └── responsive.css   # All breakpoints + print
├── js/
│   ├── main.js          # Entry point, init, routing
│   ├── config.js        # App config, sheet URLs, constants
│   ├── state.js         # Central state management
│   ├── storage.js       # LocalStorage wrapper
│   ├── sync.js          # Google Sheets CSV fetch, parse, merge, push
│   ├── utils.js         # Helpers: formatVND, generateId, date, color
│   ├── calculations.js  # Core: equal split, paid, owed, balance
│   ├── validation.js    # Validate member, expense, cross-field
│   ├── render.js        # Main render orchestration
│   ├── modules/
│   │   ├── members.js   # CRUD members, color assignment
│   │   ├── expenses.js  # CRUD expenses, category, shares
│   │   ├── summary.js   # Compute summaries, totals
│   │   ├── settlement.js # Greedy settlement optimization
│   │   └── export.js    # CSV, JSON, Print
│   └── components/
│       ├── modal.js     # Center modal + bottom sheet
│       ├── toast.js     # Toast notifications (stack, auto-dismiss)
│       ├── dropdown.js  # Glassmorphism, multi-select checkbox
│       └── confirm.js   # Confirm dialogs (delete, destructive)
└── docs/
    ├── PROJECT.md
    ├── FEATURES.md
    ├── UI-UX.md
    ├── DATA-STRUCTURE.md
    ├── BUSINESS-LOGIC.md
    └── TESTING.md
```

## Cấm
- ❌ Tự ý chuyển đổi sang framework khác
- ❌ Tự ý thay đổi cấu trúc dữ liệu đã triển khai
- ❌ Xóa chức năng hiện tại khi chưa được yêu cầu
- ❌ Tạo file trùng chức năng (duplicate modules)
- ❌ Viết CSS/JS trực tiếp trong HTML
- ❌ Đặt logic nghiệp vụ trong file giao diện
- ❌ Sử dụng nhiều thư viện không cần thiết
- ❌ Ghi đè dữ liệu khi chưa xác nhận
- ❌ Hardcode colors/spacing (phải dùng CSS variables)
- ❌ Animate layout properties (width, height, top, left)
- ❌ Ignore prefers-reduced-motion
- ❌ Block UI on sync errors (graceful degradation)

## Workflow phát triển
1. Xây dựng từng module độc lập
2. Hoàn thành logic tính toán trước khi thiết kế thống kê
3. Luôn kiểm tra các chức năng cũ sau mỗi lần cập nhật
4. Ghi lại thay đổi trong CHANGELOG.md
5. Chỉ chuyển giai đoạn tiếp theo khi giai đoạn hiện tại ổn định
6. **Test visual regression** sau mỗi thay đổi UI
7. **Verify sync flow** với Google Sheets test data

## Lộ trình triển khai (Phases)

| Phase | Nội dung | Key Files |
|---|---|---|
| **1. Foundation** | Project structure, CSS variables, reset, global, fonts | All CSS base, config.js, utils.js |
| **2. Layout & Components** | Layout system, Button, Input, Card, Modal, Toast, Dropdown | layout.css, components.css, components/*.js |
| **3. State & Storage** | State management, LocalStorage, validation | state.js, storage.js, validation.js |
| **4. Members Module** | CRUD members, color assignment, horizontal scroll | members.js, members.css |
| **5. Expenses Module** | CRUD expenses, category, multi-select participants | expenses.js, expenses.css |
| **6. Calculations** | Equal split, paid/owed/balance, settlements | calculations.js, summary.js, settlement.js |
| **7. Render & UI** | Render orchestration, all views, animations | render.js, animations.css |
| **8. Google Sheets Sync** | CSV fetch, parse, merge, push, offline handling | sync.js, config.js |
| **9. Export & Polish** | CSV/JSON/Print, empty states, PWA manifest | export.js, manifest.json |
| **10. Testing & Release** | All test cases, cross-browser, performance | - |

## Ghi chú
- Tài liệu tham chiếu chính: `docs/pharse1.md` + `docs/UI-UX.md` (Gen Z Pop design system)
- Mọi quyết định kiến trúc phải tuân theo tài liệu này
- **UI Reference**: Gen Z Pop Finance (dark, gradients, glassmorphism, spring animations, emoji icons)
- **Data Source**: Google Sheets (MEMBER + DATA sheets) via CSV export