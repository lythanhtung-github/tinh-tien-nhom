# CHANGELOG

## [1.0.0] - 2026-12-06
### Added
- Khởi tạo dự án Expense Splitter (Chia tiền nhóm)
- Tạo cấu trúc thư mục chuẩn theo kiến trúc module hóa
- Thiết lập hệ thống CSS: reset, variables, global, layout, components, responsive
- Thiết lập hệ thống JS: main, config, state, storage, utils, calculations, validation, render
- Tạo các module nghiệp vụ: members, expenses, summary, settlement, export
- Tạo các component UI: modal, toast, dropdown, confirm
- Cấu trúc dữ liệu LocalStorage chuẩn (group, members, expenses)
- README.md, AGENTS.md, .gitignore

### Architecture
- Kiến trúc tách biệt: State management, Business logic, UI rendering, Storage
- Module hóa từng chức năng độc lập
- Chuẩn bị cho responsive Desktop/Tablet/Mobile

## [Unreleased] - Gen Z Pop + Google Sheets Sync

### Phase 1: Foundation & Design System
- [ ] **CSS Variables (Gen Z Pop)**: Dark mode default, 10 member gradients, 4 semantic gradients, glassmorphism tokens, spring animation curves, fluid typography
- [ ] **Variable Fonts**: Space Grotesk (display), Inter (UI), JetBrains Mono (mono), Nunito (playful) - WOFF2
- [ ] **Reset & Global**: Modern CSS reset, base typography, custom scrollbar, selection styles
- [ ] **Layout System**: 3 responsive layouts (Mobile bottom-nav, Tablet 2-col, Desktop 3-panel)
- [ ] **Config**: Sheet IDs, URLs, category constants, member color palette

### Phase 2: Core Components (Gen Z Pop Style)
- [ ] **Button**: Pill-shaped, gradient primary, glassmorphism secondary, neon glows, spring press/ripple
- [ ] **Input/Select/Textarea**: Floating labels, glassmorphism, focus neon ring, error states
- [ ] **Card**: Glassmorphism, hover lift, member-color border accent, inner glow
- [ ] **Modal/Bottom Sheet**: Center modal (desktop), bottom sheet (mobile), spring elastic entrance
- [ ] **Toast**: Stackable, slide-up bounce, auto-dismiss, icon + action
- [ ] **Dropdown**: Glassmorphism menu, multi-select checkboxes, search filter, keyboard nav
- [ ] **Member Chip**: Gradient border, color dot, check animation, horizontal scroll snap
- [ ] **Empty States**: Animated character illustrations (lonely, hungry, balanced)

### Phase 3: State & Storage
- [ ] **State.js**: Central store, computed getters, subscriptions
- [ ] **Storage.js**: LocalStorage wrapper, debounced auto-save, schema validation, migration
- [ ] **Validation.js**: Member/Expense validation, cross-field rules, Vietnamese messages

### Phase 4: Members Module
- [ ] **Members.js**: CRUD, auto color assignment (10-color palette), horizontal scroll list
- [ ] **Members.css**: Avatar with gradient border, chip selector, bulk actions, inline edit
- [ ] **Add Member Flow**: Name input → auto ID/date/color → toast → update participant dropdowns

### Phase 5: Expenses Module
- [ ] **Expenses.js**: CRUD, category selector (6 categories + emoji), multi-select participants
- [ ] **Expenses.css**: Expense form (inline desktop, modal mobile), expense cards with actions
- [ ] **Category System**: food(🍔), transport(🚌), entertainment(🎮), shopping(🛍️), bills(📄), other(📦)
- [ ] **Participant Selector**: Dropdown with member chips, select all/none, payer auto-included

### Phase 6: Calculations & Summary
- [ ] **Calculations.js**: Equal split (VND integer, remainder to first), paid/owed/balance
- [ ] **Summary.js**: Member summaries, group totals, financial integrity verification
- [ ] **Summary.css**: Gradient cards (total/positive/negative/neutral), balance table
- [ ] **Real-time updates**: Auto-recalc on any data change

### Phase 7: Settlement Optimization
- [ ] **Settlement.js**: Greedy algorithm (min transactions), creditor/debtor matching
- [ ] **Settlement.css**: Animated flow items, pulsing arrows, staggered entrance, paid checkmark
- [ ] **Empty State**: Celebration when all balanced

### Phase 8: Google Sheets Sync
- [ ] **Sync.js**: CSV fetch (public export URLs), RFC4180 parse, participantIds (;) transform
- [ ] **Merge Strategy**: Sheet authority (existing IDs), Local preservation (new IDs, syncedAt=null)
- [ ] **Conflict Resolution**: Last-write-wins by updatedAt, sheet wins for conflicts
- [ ] **Push (Optional)**: Apps Script webhook POST for pending items
- [ ] **Sync UI**: Status indicator (🟢/🟡/🔴/⚪), manual sync button, auto-sync on load toggle
- [ ] **Offline Handling**: Graceful degradation, toast errors don't block UI, retry on online

### Phase 9: Export & Polish
- [ ] **Export.js**: CSV (UTF-8 BOM, ; delimiter), JSON backup, Print (@media print)
- [ ] **PWA**: Manifest.json, service worker (cache-first), install prompt
- [ ] **Animations.css**: All keyframes, stagger utilities, reduced motion support
- [ ] **Performance**: GPU-only animations, lazy load fonts, minimal main thread work

### Phase 10: Testing & Release
- [ ] **Visual Regression**: All components at 5 breakpoints, dark mode, animations
- [ ] **Sync Testing**: Empty→sync, local+sheet merge, conflict, offline, push
- [ ] **Accessibility**: WCAG AA, keyboard nav, screen reader, reduced motion, high contrast
- [ ] **Cross-browser**: Chrome, Edge, Firefox, Safari (mobile + desktop)
- [ ] **E2E Scenarios**: Happy path, complex splits, member deletion, persistence, sync
- [ ] **CHANGELOG.md** updated, version bumped to 1.0.0

---

## Design Decisions Log

| Date | Decision | Rationale |
|---|---|---|
| 2026-12-06 | Vanilla JS + CSS Variables | No build step, fast iteration, full control |
| 2026-12-06 | Dark mode default + Gen Z Pop | Target audience (Gen Z), differentiator, modern feel |
| 2026-12-06 | Google Sheets CSV (not API) | No auth complexity, public sheets work, offline-first |
| 2026-12-06 | Sheet authority merge | Single source of truth for shared data |
| 2026-12-06 | 10-member color palette | Distinct visual identity per member, cycles gracefully |
| 2026-12-06 | Spring animations (not CSS transitions) | Playful, natural feel, interruptible |
| 2026-12-06 | Bottom sheets on mobile | Thumb-friendly, native app feel |
| 2026-12-06 | Integer VND for money | Zero floating-point errors |
| 2026-12-06 | Greedy settlement | Mathematically optimal for min transactions |
| 2026-12-06 | Variable fonts (WOFF2) | Single file per family, all weights, performant |

---

## Breaking Changes Tracker

*None yet - v1.0.0 is initial release*

---

## Migration Notes

### From pharse1.md (original spec) → Current
- **Added**: Google Sheets sync (MEMBER + DATA sheets)
- **Added**: Gen Z Pop design system (dark, gradients, glassmorphism, springs)
- **Added**: Category field for expenses (6 types + emoji)
- **Added**: Member color assignment (auto, 10-color palette)
- **Added**: Bottom sheet modals (mobile), 3-panel desktop
- **Added**: PWA support
- **Changed**: CSS structure (added animations.css, split components)
- **Changed**: JS structure (added sync.js, config.js)
- **Removed**: jQuery/dependency assumptions (was never in spec)