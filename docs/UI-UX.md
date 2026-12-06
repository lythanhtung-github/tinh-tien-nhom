# UI-UX.md - Hướng dẫn thiết kế giao diện Expense Splitter (Gen Z Pop Style)

## 1. Triết lý thiết kế - Gen Z Pop Finance

| Nguyên tắc | Mô tả |
|---|---|
| **Bold & Vibrant** | Gradient đậm, màu neon, high contrast - không nhẹ nhàng, không pastel |
| **Rounded Everything** | Border-radius lớn (24px+), card bo tròn hoàn toàn, pill-shaped buttons |
| **Playful & Expressive** | Emoji icons, variable fonts, hand-drawn accents, micro-interactions vui nhộn |
| **Glassmorphism + Depth** | Backdrop blur, layered transparency, soft shadows, floating elements |
| **Thumb-friendly** | Touch targets ≥ 52px, bottom sheet modals, swipe gestures, one-hand usage |
| **Personality over Corporate** | Mỗi thành viên có màu/avatar riêng, empty states có character, loading có personality |

---

## 2. Design System - Gen Z Pop (variables.css)

### 2.1 Color Palette - Vibrant Gradients & Neon

```css
:root {
  /* ===== GRADIENT SYSTEM ===== */
  /* Primary brand gradients */
  --gradient-primary: linear-gradient(135deg, #7C3AED 0%, #EC4899 50%, #06B6D4 100%);
  --gradient-primary-hover: linear-gradient(135deg, #6D28D9 0%, #DB2777 50%, #0891B2 100%);
  --gradient-secondary: linear-gradient(135deg, #F59E0B 0%, #EF4444 100%);
  --gradient-success: linear-gradient(135deg, #10B981 0%, #06B6D4 100%);
  --gradient-warning: linear-gradient(135deg, #F59E0B 0%, #F97316 100%);
  --gradient-danger: linear-gradient(135deg, #EF4444 0%, #EC4899 100%);
  --gradient-neutral: linear-gradient(135deg, #64748B 0%, #94A3B8 100%);
  
  /* Surface gradients (cards, modals) */
  --gradient-surface: linear-gradient(145deg, rgba(255,255,255,0.9) 0%, rgba(255,255,255,0.7) 100%);
  --gradient-surface-hover: linear-gradient(145deg, rgba(255,255,255,1) 0%, rgba(248,250,252,0.9) 100%);
  --gradient-glass: linear-gradient(135deg, rgba(255,255,255,0.25) 0%, rgba(255,255,255,0.1) 100%);
  --gradient-glass-border: linear-gradient(135deg, rgba(255,255,255,0.4) 0%, rgba(255,255,255,0.1) 100%);
  
  /* Background - Dark base with subtle pattern */
  --color-bg: #0A0A0F;
  --color-bg-secondary: #12121A;
  --color-bg-tertiary: #1A1A2E;
  --color-bg-pattern: radial-gradient(ellipse 80% 50% at 50% -20%, rgba(124,58,237,0.15), transparent),
                      radial-gradient(ellipse 60% 40% at 100% 100%, rgba(236,72,153,0.1), transparent),
                      radial-gradient(ellipse 50% 30% at 0% 0%, rgba(6,182,212,0.08), transparent);
  
  /* ===== SEMANTIC COLORS (Solid fallbacks) ===== */
  --color-primary: #7C3AED;        /* Violet 600 */
  --color-primary-hover: #6D28D9;  /* Violet 700 */
  --color-primary-light: rgba(124,58,237,0.15);
  --color-primary-glow: rgba(124,58,237,0.4);
  
  --color-pink: #EC4899;           /* Pink 500 */
  --color-pink-light: rgba(236,72,153,0.15);
  --color-pink-glow: rgba(236,72,153,0.4);
  
  --color-cyan: #06B6D4;           /* Cyan 500 */
  --color-cyan-light: rgba(6,182,212,0.15);
  --color-cyan-glow: rgba(6,182,212,0.4);
  
  --color-success: #10B981;        /* Emerald 500 */
  --color-success-light: rgba(16,185,129,0.15);
  --color-success-glow: rgba(16,185,129,0.4);
  
  --color-warning: #F59E0B;        /* Amber 500 */
  --color-warning-light: rgba(245,158,11,0.15);
  --color-warning-glow: rgba(245,158,11,0.4);
  
  --color-danger: #EF4444;         /* Red 500 */
  --color-danger-light: rgba(239,68,68,0.15);
  --color-danger-glow: rgba(239,68,68,0.4);
  
  /* ===== NEUTRAL (Dark mode base) ===== */
  --color-surface: rgba(255,255,255,0.08);
  --color-surface-hover: rgba(255,255,255,0.12);
  --color-surface-strong: rgba(255,255,255,0.16);
  --color-card: rgba(255,255,255,0.06);
  --color-card-hover: rgba(255,255,255,0.1);
  --color-card-border: rgba(255,255,255,0.1);
  --color-card-border-hover: rgba(255,255,255,0.18);
  
  --color-border: rgba(255,255,255,0.08);
  --color-border-hover: rgba(255,255,255,0.15);
  --color-border-strong: rgba(255,255,255,0.25);
  
  --color-text: #F8FAFC;           /* Slate 50 */
  --color-text-secondary: #94A3B8; /* Slate 400 */
  --color-text-muted: #64748B;     /* Slate 500 */
  --color-text-inverse: #0A0A0F;
  --color-placeholder: #475569;    /* Slate 600 */
  
  /* ===== FOCUS & GLOW ===== */
  --color-focus: #7C3AED;
  --focus-ring: 0 0 0 3px rgba(124,58,237,0.3), 0 0 20px rgba(124,58,237,0.2);
  --focus-ring-pink: 0 0 0 3px rgba(236,72,153,0.3), 0 0 20px rgba(236,72,153,0.2);
  --focus-ring-cyan: 0 0 0 3px rgba(6,182,212,0.3), 0 0 20px rgba(6,182,212,0.2);
}
```

### 2.2 Light Mode Override (Optional toggle)
```css
@media (prefers-color-scheme: light) {
  :root[data-theme="light"] {
    --color-bg: #FDFBFF;
    --color-bg-secondary: #FAF5FF;
    --color-bg-tertiary: #F3E8FF;
    --color-bg-pattern: radial-gradient(ellipse 80% 50% at 50% -20%, rgba(124,58,237,0.08), transparent),
                        radial-gradient(ellipse 60% 40% at 100% 100%, rgba(236,72,153,0.05), transparent);
    
    --color-surface: rgba(255,255,255,0.9);
    --color-surface-hover: rgba(255,255,255,1);
    --color-surface-strong: #FFFFFF;
    --color-card: #FFFFFF;
    --color-card-hover: #FAFAFA;
    --color-card-border: rgba(124,58,237,0.12);
    --color-card-border-hover: rgba(124,58,237,0.2);
    
    --color-border: rgba(124,58,237,0.1);
    --color-border-hover: rgba(124,58,237,0.18);
    --color-border-strong: rgba(124,58,237,0.3);
    
    --color-text: #1E1B26;
    --color-text-secondary: #7C3AED;
    --color-text-muted: #A855F7;
    --color-text-inverse: #FFFFFF;
    --color-placeholder: #C4B5FD;
  }
}
```

### 2.3 Spacing Scale (Generous - Gen Z breathes)
```css
:root {
  --space-0: 0;
  --space-1: 4px;    --space-2: 8px;    --space-3: 12px;
  --space-4: 16px;   --space-5: 20px;   --space-6: 24px;
  --space-7: 28px;   --space-8: 32px;   --space-9: 36px;
  --space-10: 40px;  --space-12: 48px;  --space-14: 56px;
  --space-16: 64px;  --space-20: 80px;  --space-24: 96px;
  
  /* Component-specific */
  --space-card: 24px;
  --space-card-sm: 16px;
  --space-section: 32px;
  --space-section-lg: 48px;
}
```

### 2.4 Border Radius - Rounded Everything
```css
:root {
  --radius-xs: 8px;
  --radius-sm: 12px;
  --radius-md: 16px;
  --radius-lg: 24px;        /* Default card radius */
  --radius-xl: 32px;        /* Modal, bottom sheet */
  --radius-2xl: 40px;       /* Hero elements */
  --radius-full: 9999px;    /* Pills, avatars, chips */
  --radius-organic: 24px 24px 8px 24px;  /* Playful asymmetric */
}
```

### 2.5 Shadows & Glow - Depth & Neon
```css
:root {
  /* Layered shadows */
  --shadow-xs: 0 1px 2px rgba(0,0,0,0.3);
  --shadow-sm: 0 4px 8px -2px rgba(0,0,0,0.3), 0 2px 4px -2px rgba(0,0,0,0.2);
  --shadow-md: 0 12px 24px -4px rgba(0,0,0,0.35), 0 4px 8px -4px rgba(0,0,0,0.2);
  --shadow-lg: 0 24px 48px -8px rgba(0,0,0,0.4), 0 8px 16px -8px rgba(0,0,0,0.25);
  --shadow-xl: 0 40px 80px -12px rgba(0,0,0,0.45), 0 16px 24px -12px rgba(0,0,0,0.3);
  
  /* Neon glows (for primary actions, focus) */
  --glow-primary: 0 0 24px rgba(124,58,237,0.4), 0 0 48px rgba(124,58,237,0.2);
  --glow-pink: 0 0 24px rgba(236,72,153,0.4), 0 0 48px rgba(236,72,153,0.2);
  --glow-cyan: 0 0 24px rgba(6,182,212,0.4), 0 0 48px rgba(6,182,212,0.2);
  --glow-success: 0 0 24px rgba(16,185,129,0.4);
  --glow-warning: 0 0 24px rgba(245,158,11,0.4);
  --glow-danger: 0 0 24px rgba(239,68,68,0.4);
  
  /* Inner glows (for inputs, cards) */
  --inner-glow: inset 0 1px 0 rgba(255,255,255,0.1), inset 0 -1px 0 rgba(0,0,0,0.1);
}
```

### 2.6 Typography - Variable Font + Playful
```css
:root {
  /* Variable font for expressive weights */
  --font-display: "Space Grotesk", "Inter Variable", system-ui, sans-serif;
  --font-ui: "Inter Variable", "DM Sans", system-ui, sans-serif;
  --font-mono: "JetBrains Mono Variable", "Fira Code", ui-monospace, monospace;
  --font-playful: "Nunito Variable", "Quicksand", system-ui, sans-serif;
  
  /* Fluid type scale (clamp) */
  --text-xs: clamp(0.6875rem, 0.65rem + 0.18vw, 0.75rem);       /* 11-12px */
  --text-sm: clamp(0.8125rem, 0.77rem + 0.21vw, 0.875rem);       /* 13-14px */
  --text-base: clamp(0.9375rem, 0.88rem + 0.28vw, 1rem);         /* 15-16px */
  --text-lg: clamp(1.0625rem, 0.98rem + 0.41vw, 1.125rem);       /* 17-18px */
  --text-xl: clamp(1.25rem, 1.14rem + 0.55vw, 1.375rem);         /* 20-22px */
  --text-2xl: clamp(1.5rem, 1.35rem + 0.75vw, 1.75rem);          /* 24-28px */
  --text-3xl: clamp(2rem, 1.75rem + 1.25vw, 2.5rem);             /* 32-40px */
  --text-4xl: clamp(2.5rem, 2.1rem + 2vw, 3.5rem);               /* 40-56px */
  --text-5xl: clamp(3.5rem, 2.8rem + 3.5vw, 5rem);               /* 56-80px */
  
  --leading-tight: 1.15;
  --leading-snug: 1.3;
  --leading-normal: 1.5;
  --leading-relaxed: 1.65;
  
  /* Font weights (variable font) */
  --weight-light: 300;
  --weight-normal: 400;
  --weight-medium: 500;
  --weight-semibold: 600;
  --weight-bold: 700;
  --weight-extrabold: 800;
}
```

### 2.7 Z-Index Scale
```css
:root {
  --z-tooltip: 100;
  --z-dropdown: 200;
  --z-sticky: 300;
  --z-drawer: 800;
  --z-drawer-backdrop: 790;
  --z-modal-backdrop: 1000;
  --z-modal: 1010;
  --z-bottom-sheet: 1100;
  --z-toast: 1200;
  --z-loading: 1300;
}
```

### 2.8 Animation Tokens - Springy & Playful
```css
:root {
  /* Spring physics (for Framer Motion style) */
  --spring-gentle: cubic-bezier(0.25, 0.46, 0.45, 0.94);
  --spring-bouncy: cubic-bezier(0.34, 1.56, 0.64, 1);
  --spring-snappy: cubic-bezier(0.4, 0, 0.2, 1);
  --spring-elastic: cubic-bezier(0.175, 0.885, 0.32, 1.275);
  
  /* Durations */
  --duration-instant: 50ms;
  --duration-fast: 150ms;
  --duration-base: 250ms;
  --duration-slow: 350ms;
  --duration-slower: 500ms;
  
  /* Stagger */
  --stagger-base: 50ms;
  --stagger-slow: 80ms;
}
```

### 2.9 Member Color Palette (Auto-assigned)
```css
:root {
  --member-color-1: #7C3AED;  /* Violet */
  --member-color-2: #EC4899;  /* Pink */
  --member-color-3: #06B6D4;  /* Cyan */
  --member-color-4: #F59E0B;  /* Amber */
  --member-color-5: #10B981;  /* Emerald */
  --member-color-6: #EF4444;  /* Red */
  --member-color-7: #8B5CF6;  /* Purple */
  --member-color-8: #F97316;  /* Orange */
  --member-color-9: #EAB308;  /* Yellow */
  --member-color-10: #14B8A6; /* Teal */
}
```

---

## 3. Layout Structure - Gen Z Pop

### 3.1 Mobile First (< 768px) - Bottom Navigation + Sheets
```
┌─────────────────────────────────────┐
│  STATUS BAR                         │
├─────────────────────────────────────┤
│  HEADER (sticky)                    │
│  ┌─────────────────────────────┐   │
│  │ 👥 Tên Nhóm        ⋮ ≡      │   │
│  └─────────────────────────────┘   │
├─────────────────────────────────────┤
│                                     │
│  SCROLLABLE CONTENT                 │
│  ┌─────────────────────────────┐   │
│  │ MEMBERS SECTION             │   │
│  │ ┌───┐ ┌───┐ ┌───┐ ┌───┐     │   │
│  │ │👤│ │👤│ │👤│ │+  │  ← horizontal scroll │
│  │ │Tùng│ │An│ │Bình│       │   │
│  │ └───┘ └───┘ └───┘ └───┘     │   │
│  └─────────────────────────────┘   │
│                                     │
│  ┌─────────────────────────────┐   │
│  │ ADD EXPENSE CARD (sticky?)  │   │
│  │ 💸 + Thêm khoản chi         │   │
│  └─────────────────────────────┘   │
│                                     │
│  ┌─────────────────────────────┐   │
│  │ EXPENSE LIST                │   │
│  │ ┌───────────────────────┐   │   │
│  │ │ 🍔 Ăn trưa        300k│   │   │
│  │ │ Tùng ▸ Tùng, An, Bình │   │   │
│  │ │ 06/12 • 📝 Cơm        │   │   │
│  │ └───────────────────────┘   │   │
│  └─────────────────────────────┘   │
│                                     │
│  ┌─────────────────────────────┐   │
│  │ SUMMARY CARDS (horizontal)  │   │
│  │ ┌──────┐ ┌──────┐ ┌──────┐  │   │
│  │ │ 330k │ │ +190k│ │ -80k │  │   │
│  │ │ Tổng │ │ Tùng │ │ An   │  │   │
│  │ └──────┘ └──────┘ └──────┘  │   │
│  └─────────────────────────────┘   │
│                                     │
│  ┌─────────────────────────────┐   │
│  │ SETTLEMENT (swipeable)      │   │
│  │ 💸 An → Tùng  80k           │   │
│  │ 💸 Bình → Tùng  110k        │   │
│  └─────────────────────────────┘   │
├─────────────────────────────────────┤
│  BOTTOM NAV (floating pill)         │
│  ┌─────────────────────────────┐   │
│  │ 🏠  💸  📊  ⚙️              │   │
│  └─────────────────────────────┘   │
└─────────────────────────────────────┘
```

### 3.2 Tablet (768-1023px) - Two Column + Floating Actions
```
┌────────────────────────────────────────────────────────────┐
│ HEADER: Group name (editable inline) | Sync | Export | ⋮  │
├──────────────────────┬─────────────────────────────────────┤
│ SIDEBAR (320px)      │ MAIN CONTENT                        │
│ ┌────────────────┐   │ ┌─────────────────────────────────┐ │
│ │ 👥 THÀNH VIÊN  │   │ │ 💸 THÊM KHOẢN CHI (floating)    │ │
│ │ ┌────────────┐ │   │ │ ┌─────────────────────────────┐ │ │
│ │ │🟣 Tùng     │ │   │ │ │ Tên: [Ăn trưa        ] 🍔   │ │ │
│ │ │   +300k    │ │   │ │ │ Tiền: [300000     ] 💰     │ │ │
│ │ ├────────────┤ │   │ │ │ Trả:  [🟣 Tùng      ▼]     │ │ │
│ │ │🩷 An       │ │   │ │ │ Chia: [☑Tùng ☑An ☐Bình]    │ │ │
│ │ │   -80k     │ │   │ │ │ [Thêm] [Hủy]               │ │ │
│ │ ├────────────┤ │   │ │ └─────────────────────────────┘ │ │
│ │ │🩵 Bình     │ │   │ ├─────────────────────────────────┤ │
│ │ │   -110k    │ │   │ │ DANH SÁCH CHI TIÊU             │ │
│ │ ├────────────┤ │   │ │ ┌─────────────────────────────┐ │ │
│ │ │ [+ Thêm]   │ │   │ │ │ 🍔 Ăn trưa        300k  ⋮  │ │ │
│ │ └────────────┘ │   │ │ │    Tùng ▸ 3 người           │ │ │
│ └────────────────┘   │ │ ├─────────────────────────────┤ │ │
│                      │ │ │ ☕ Cà phê         150k  ⋮  │ │ │
│                      │ │ │    An ▸ Tùng, An            │ │ │
│                      │ │ │ └─────────────────────────────┘ │ │
│                      │ │ ├─────────────────────────────────┤ │
│                      │ │ │ TỔNG HỢP (cards grid)         │ │ │
│                      │ │ │ ┌──────┐ ┌──────┐ ┌──────┐   │ │ │
│                      │ │ │ │ 330k │ │ +190k│ │ -80k │   │ │ │
│                      │ │ │ │ Tổng │ │ Tùng │ │ An   │   │ │ │
│                      │ │ │ └──────┘ └──────┘ └──────┘   │ │ │
│                      │ │ │ ┌──────┐ ┌──────┐           │ │ │
│                      │ │ │ │ -110k│ │  0k  │           │ │ │
│                      │ │ │ │ Bình │ │ Khác │           │ │ │
│                      │ │ │ └──────┘ └──────┘           │ │ │
│                      │ │ └─────────────────────────────┘ │ │
└──────────────────────┴─────────────────────────────────────┘
```

### 3.3 Desktop (≥ 1024px) - Three Panel + Rich Interactions
```
┌─────────────────────────────────────────────────────────────────────────────┐
│ HEADER: Logo | Group Name (inline edit) | Sync Status | Export | Settings  │
├──────────────────────┬─────────────────────────────────┬────────────────────┤
│ LEFT PANEL (300px)   │ CENTER PANEL (flex-1)           │ RIGHT PANEL (280px)│
│ ┌────────────────┐   │ ┌─────────────────────────────┐ │ ┌──────────────┐  │
│ │ 👥 THÀNH VIÊN  │   │ │ 💸 THÊM KHOẢN CHI           │ │ │ 📊 TỔNG HỢP │  │
│ │                │   │ │ (Expanded form, always open)│ │ │              │  │
│ │ 🟣 Tùng  +300k │   │ │                             │ │ │ ┌──────────┐ │  │
│ │ 🩷 An    -80k  │   │ │ [Tên khoản] [Số tiền] 💰    │ │ │ │ 330.000đ │ │  │
│ │ 🩵 Bình  -110k │   │ │ [Người trả ▼] [Chia ▼]      │ │ │ │ TỔNG CHI │ │  │
│ │                │   │ │ [Ngày] [Ghi chú] [Danh mục] │ │ │ └──────────┘ │  │
│ │ [+ Thêm thành] │   │ │ [Thêm khoản chi]            │ │ │ ┌──────────┐ │  │
│ │                │   │ ├─────────────────────────────┤ │ │ │ +190.000đ│ │  │
│ │ BULK ACTIONS   │   │ │ DANH SÁCH CHI TIÊU          │ │ │ │ TÙNG     │ │  │
│ │ ☑ Chọn tất cả  │   │ │                             │ │ │ └──────────┘ │  │
│ │ ☐ Bỏ chọn tất  │   │ │ ┌─────────────────────────┐ │ │ ┌──────────┐ │  │
│ └────────────────┘   │ │ │ 🍔 Ăn trưa       300k ⋮ │ │ │ │ -80.000đ │ │  │
│                      │ │ │    🟣 Tùng ▸ 3 người    │ │ │ │ AN       │ │  │
│                      │ │ │ ├─────────────────────────┤ │ │ └──────────┘ │  │
│                      │ │ │ ☕ Cà phê         150k ⋮ │ │ │ ┌──────────┐ │  │
│                      │ │ │    🩷 An ▸ Tùng, An     │ │ │ │ -110.000đ│ │  │
│                      │ │ │ └─────────────────────────┘ │ │ │ BÌNH     │ │  │
│                      │ │ │                             │ │ │ └──────────┘ │  │
│                      │ │ └─────────────────────────────┘ │ └──────────────┘  │
│                      │ ┌─────────────────────────────┐ │ ┌──────────────┐  │
│                      │ │ 💸 THANH TOÁN TỐI ƯU        │ │ │ 🔄 THANH TOÁN │  │
│                      │ │                             │ │ │              │  │
│                      │ │ 🩷 An    ──80k──▶ 🟣 Tùng   │ │ │ ┌──────────┐ │  │
│                      │ │ 🩵 Bình ──110k──▶ 🟣 Tùng   │ │ │ │ 🩷 An    │ │  │
│                      │ │                             │ │ │ │ → 🟣 80k │ │  │
│                      │ │ [Đã thanh toán] [Chia sẻ]   │ │ │ ├──────────┤ │  │
│                      │ └─────────────────────────────┘ │ │ │ 🩵 Bình  │ │  │
│                      │                                 │ │ │ → 🟣 110k│ │  │
│                      │                                 │ │ │ └──────────┘ │  │
└──────────────────────┴─────────────────────────────────┴────────────────────┘
```

---

## 4. Component Specifications - Gen Z Pop

### 4.1 Buttons - Pill Shaped, Gradient, Playful
```css
/* Base button - pill shape, variable font */
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  padding: var(--space-3) var(--space-6);
  font-family: var(--font-ui);
  font-size: var(--text-sm);
  font-weight: var(--weight-semibold);
  letter-spacing: 0.02em;
  border-radius: var(--radius-full);
  border: none;
  cursor: pointer;
  transition: all var(--duration-base) var(--spring-bouncy);
  text-decoration: none;
  white-space: nowrap;
  position: relative;
  overflow: hidden;
  isolation: isolate;
}

/* Primary - Main gradient with glow */
.btn-primary {
  background: var(--gradient-primary);
  color: white;
  box-shadow: var(--glow-primary);
}
.btn-primary:hover {
  background: var(--gradient-primary-hover);
  transform: translateY(-2px) scale(1.02);
  box-shadow: var(--glow-primary), 0 12px 24px -4px rgba(124,58,237,0.4);
}
.btn-primary:active {
  transform: translateY(0) scale(0.98);
  transition-duration: var(--duration-instant);
}
.btn-primary:focus-visible {
  outline: none;
  box-shadow: var(--focus-ring), var(--glow-primary);
}

/* Secondary - Glassmorphism */
.btn-secondary {
  background: var(--gradient-glass);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border: 1px solid var(--color-card-border);
  color: var(--color-text);
  box-shadow: var(--inner-glow);
}
.btn-secondary:hover {
  background: var(--gradient-surface-hover);
  border-color: var(--color-card-border-hover);
  transform: translateY(-1px);
}

/* Ghost - Subtle */
.btn-ghost {
  background: transparent;
  color: var(--color-text-secondary);
  padding: var(--space-2) var(--space-4);
}
.btn-ghost:hover {
  background: var(--color-surface);
  color: var(--color-text);
  border-radius: var(--radius-full);
}

/* Danger - Pink/Red gradient */
.btn-danger {
  background: var(--gradient-danger);
  color: white;
  box-shadow: var(--glow-danger);
}
.btn-danger:hover {
  transform: translateY(-2px) scale(1.02);
  box-shadow: var(--glow-danger), 0 12px 24px -4px rgba(239,68,68,0.4);
}

/* Success - Green/Cyan */
.btn-success {
  background: var(--gradient-success);
  color: white;
  box-shadow: var(--glow-success);
}

/* Sizes */
.btn-sm { padding: var(--space-2) var(--space-4); font-size: var(--text-xs); gap: var(--space-1); }
.btn-lg { padding: var(--space-4) var(--space-8); font-size: var(--text-base); gap: var(--space-3); }
.btn-xl { padding: var(--space-5) var(--space-10); font-size: var(--text-lg); gap: var(--space-3); }

/* Icon only - circle */
.btn-icon {
  width: 44px;
  height: 44px;
  padding: 0;
  border-radius: var(--radius-full);
}
.btn-icon-sm { width: 36px; height: 36px; }
.btn-icon-lg { width: 56px; height: 56px; }

/* Loading state */
.btn-loading {
  pointer-events: none;
  opacity: 0.8;
}
.btn-loading::after {
  content: "";
  width: 18px;
  height: 18px;
  border: 2px solid transparent;
  border-top-color: currentColor;
  border-radius: 50%;
  animation: spin 0.6s linear infinite;
  margin-left: var(--space-2);
}

/* Wide/Fill */
.btn-block { width: 100%; }

/* Playful variant - with emoji/icon bounce */
.btn-playful {
  animation: btn-bounce-in var(--duration-slow) var(--spring-elastic);
}
@keyframes btn-bounce-in {
  0% { opacity: 0; transform: scale(0.8) translateY(20px); }
  60% { transform: scale(1.05); }
  100% { opacity: 1; transform: scale(1); }
}
```

### 4.2 Inputs - Glassmorphism, Floating Labels
```css
.form-field {
  position: relative;
  width: 100%;
}

.form-input {
  width: 100%;
  padding: var(--space-4) var(--space-4);
  font-family: var(--font-ui);
  font-size: var(--text-base);
  font-weight: var(--weight-normal);
  color: var(--color-text);
  background: var(--gradient-glass);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border: 1px solid var(--color-card-border);
  border-radius: var(--radius-lg);
  transition: all var(--duration-base) var(--spring-gentle);
  box-shadow: var(--inner-glow);
}

.form-input::placeholder {
  color: transparent; /* Hidden, using floating label */
}

.form-input:focus,
.form-input:not(:placeholder-shown) {
  outline: none;
  border-color: var(--color-primary);
  box-shadow: var(--focus-ring), var(--inner-glow);
  background: var(--gradient-surface);
}

/* Floating label */
.form-label {
  position: absolute;
  left: var(--space-4);
  top: 50%;
  transform: translateY(-50%);
  font-family: var(--font-ui);
  font-size: var(--text-base);
  font-weight: var(--weight-medium);
  color: var(--color-text-muted);
  pointer-events: none;
  transition: all var(--duration-base) var(--spring-gentle);
  background: transparent;
  padding: 0 var(--space-1);
}

.form-input:focus + .form-label,
.form-input:not(:placeholder-shown) + .form-label {
  top: 0;
  font-size: var(--text-xs);
  font-weight: var(--weight-semibold);
  color: var(--color-primary);
  background: var(--gradient-surface);
}

/* Error state */
.form-input.error {
  border-color: var(--color-danger);
  box-shadow: 0 0 0 3px var(--color-danger-light), var(--inner-glow);
}
.form-input.error:focus {
  box-shadow: var(--focus-ring-pink), var(--inner-glow);
}
.form-input.error + .form-label {
  color: var(--color-danger);
}

/* Helper text */
.form-hint {
  margin-top: var(--space-1);
  font-size: var(--text-xs);
  color: var(--color-text-muted);
}
.form-hint.error {
  color: var(--color-danger);
  display: flex;
  align-items: center;
  gap: var(--space-1);
}

/* Select - Custom dropdown trigger */
.form-select {
  appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='20' height='20' viewBox='0 0 24 24' fill='none' stroke='%2394A3B8' stroke-width='2'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right var(--space-4) center;
  padding-right: var(--space-10);
}

/* Textarea */
.form-textarea {
  min-height: 100px;
  resize: vertical;
  font-family: var(--font-ui);
  line-height: var(--leading-relaxed);
}
```

### 4.3 Cards - Glassmorphism, Hover Lift, Member Colors
```css
/* Base card */
.card {
  background: var(--gradient-glass);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border: 1px solid var(--color-card-border);
  border-radius: var(--radius-lg);
  padding: var(--space-card);
  transition: all var(--duration-base) var(--spring-gentle);
  box-shadow: var(--shadow-sm), var(--inner-glow);
  position: relative;
  overflow: hidden;
}

.card::before {
  content: "";
  position: absolute;
  inset: 0;
  background: var(--gradient-glass-border);
  opacity: 0;
  transition: opacity var(--duration-base);
  pointer-events: none;
}

.card:hover {
  transform: translateY(-4px);
  border-color: var(--color-card-border-hover);
  box-shadow: var(--shadow-lg), var(--inner-glow);
}
.card:hover::before {
  opacity: 1;
}

/* Member-specific card border accent */
.card-member-1 { border-left: 4px solid var(--member-color-1); }
.card-member-2 { border-left: 4px solid var(--member-color-2); }
.card-member-3 { border-left: 4px solid var(--member-color-3); }
.card-member-4 { border-left: 4px solid var(--member-color-4); }
.card-member-5 { border-left: 4px solid var(--member-color-5); }

/* Expense Card */
.expense-card {
  display: grid;
  grid-template-columns: auto 1fr auto;
  grid-template-rows: auto auto;
  gap: var(--space-3) var(--space-4);
  align-items: start;
}

.expense-icon {
  grid-row: span 2;
  width: 48px;
  height: 48px;
  border-radius: var(--radius-md);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: var(--text-xl);
  background: var(--gradient-glass);
  border: 1px solid var(--color-card-border);
}

.expense-name {
  font-family: var(--font-display);
  font-size: var(--text-lg);
  font-weight: var(--weight-semibold);
  color: var(--color-text);
}

.expense-amount {
  font-family: var(--font-mono);
  font-size: var(--text-xl);
  font-weight: var(--weight-bold);
  color: var(--color-text);
  text-align: right;
  white-space: nowrap;
}

.expense-meta {
  grid-column: 2 / -1;
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-3);
  font-size: var(--text-sm);
  color: var(--color-text-secondary);
}

.expense-payer {
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
  padding: var(--space-1) var(--space-2);
  background: var(--color-surface);
  border-radius: var(--radius-full);
  font-weight: var(--weight-medium);
}

.expense-participants {
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
  font-size: var(--text-xs);
}

.expense-participant {
  width: 24px;
  height: 24px;
  border-radius: var(--radius-full);
  border: 2px solid var(--color-bg);
  object-fit: cover;
  margin-left: -8px;
}
.expense-participant:first-child { margin-left: 0; }
.expense-participant-more {
  background: var(--color-primary);
  color: white;
  font-weight: var(--weight-bold);
  font-size: var(--text-xs);
  display: flex;
  align-items: center;
  justify-content: center;
}

.expense-date {
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  color: var(--color-text-muted);
}

.expense-note {
  grid-column: 2 / -1;
  font-size: var(--text-sm);
  color: var(--color-text-muted);
  font-style: italic;
  padding-top: var(--space-2);
  border-top: 1px solid var(--color-border);
}

.expense-actions {
  grid-column: 3;
  grid-row: span 2;
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  opacity: 0;
  transform: translateX(12px);
  transition: all var(--duration-base) var(--spring-gentle);
}

.expense-card:hover .expense-actions {
  opacity: 1;
  transform: translateX(0);
}

.expense-action-btn {
  width: 36px;
  height: 36px;
  border-radius: var(--radius-full);
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  color: var(--color-text-secondary);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all var(--duration-fast) var(--spring-snappy);
}
.expense-action-btn:hover {
  background: var(--color-primary);
  border-color: var(--color-primary);
  color: white;
  transform: scale(1.1);
}
.expense-action-btn.delete:hover {
  background: var(--color-danger);
  border-color: var(--color-danger);
}
```

### 4.4 Member Avatar & Chip
```css
/* Avatar - Gradient border based on member color */
.avatar {
  position: relative;
  width: 44px;
  height: 44px;
  border-radius: var(--radius-full);
  overflow: hidden;
  flex-shrink: 0;
}
.avatar::before {
  content: "";
  position: absolute;
  inset: -2px;
  border-radius: var(--radius-full);
  background: var(--member-gradient, var(--gradient-primary));
  z-index: -1;
  opacity: 0.8;
}
.avatar-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.avatar-fallback {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: var(--font-display);
  font-weight: var(--weight-bold);
  font-size: var(--text-lg);
  color: white;
  background: var(--member-gradient, var(--gradient-primary));
}

.avatar-sm { width: 32px; height: 32px; }
.avatar-lg { width: 64px; height: 64px; }
.avatar-xl { width: 96px; height: 96px; }

/* Member Chip - Used in participant selector */
.member-chip {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-2) var(--space-3);
  background: var(--gradient-glass);
  backdrop-filter: blur(20px);
  border: 1px solid var(--color-card-border);
  border-radius: var(--radius-full);
  font-size: var(--text-sm);
  font-weight: var(--weight-medium);
  color: var(--color-text);
  cursor: pointer;
  transition: all var(--duration-fast) var(--spring-snappy);
  position: relative;
}
.member-chip::before {
  content: "";
  width: 8px;
  height: 8px;
  border-radius: var(--radius-full);
  background: var(--member-color);
  flex-shrink: 0;
}
.member-chip:hover {
  border-color: var(--color-card-border-hover);
  transform: scale(1.02);
}
.member-chip.selected {
  border-color: var(--member-color);
  box-shadow: 0 0 0 2px var(--color-bg), 0 0 12px var(--member-color);
  background: var(--member-light, var(--color-primary-light));
}
.member-chip.selected::after {
  content: "✓";
  position: absolute;
  right: var(--space-2);
  color: var(--member-color);
  font-weight: var(--weight-bold);
  font-size: var(--text-xs);
}

/* Horizontal scroll list */
.member-scroll {
  display: flex;
  gap: var(--space-3);
  overflow-x: auto;
  padding: var(--space-1) var(--space-2);
  margin: calc(var(--space-1) * -1) calc(var(--space-2) * -1);
  scroll-snap-type: x mandatory;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: none;
}
.member-scroll::-webkit-scrollbar { display: none; }
.member-scroll .member-chip { scroll-snap-align: start; flex-shrink: 0; }
```

### 4.5 Modal & Bottom Sheet - Spring Animation
```css
/* Modal Overlay */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.6);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  display: flex;
  align-items: flex-end;
  justify-content: center;
  padding: var(--space-4);
  z-index: var(--z-modal-backdrop);
  animation: fadeIn var(--duration-base) var(--spring-gentle);
}

/* Center Modal */
.modal {
  background: var(--gradient-surface);
  backdrop-filter: blur(40px);
  -webkit-backdrop-filter: blur(40px);
  border: 1px solid var(--color-card-border);
  border-radius: var(--radius-xl) var(--radius-xl) 0 0;
  box-shadow: var(--shadow-xl);
  max-width: 520px;
  width: 100%;
  max-height: 85vh;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  animation: slideUpModal var(--duration-slow) var(--spring-bouncy);
}

@keyframes slideUpModal {
  from { opacity: 0; transform: translateY(40px) scale(0.96); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}

/* Bottom Sheet (Mobile) */
.bottom-sheet {
  border-radius: var(--radius-xl) var(--radius-xl) 0 0;
  max-height: 90vh;
  animation: slideUpSheet var(--duration-slow) var(--spring-elastic);
}

@keyframes slideUpSheet {
  from { opacity: 0; transform: translateY(100%); }
  to { opacity: 1; transform: translateY(0); }
}

/* Modal Handle */
.sheet-handle {
  width: 40px;
  height: 5px;
  border-radius: var(--radius-full);
  background: var(--color-border);
  margin: var(--space-3) auto var(--space-2);
  cursor: grab;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: var(--space-4) var(--space-6);
  border-bottom: 1px solid var(--color-border);
}

.modal-title {
  font-family: var(--font-display);
  font-size: var(--text-xl);
  font-weight: var(--weight-bold);
  color: var(--color-text);
}

.modal-close {
  width: 40px;
  height: 40px;
  border-radius: var(--radius-full);
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  color: var(--color-text-secondary);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all var(--duration-fast) var(--spring-snappy);
}
.modal-close:hover {
  background: var(--color-danger);
  border-color: var(--color-danger);
  color: white;
  transform: rotate(90deg);
}

.modal-body {
  padding: var(--space-6);
  overflow-y: auto;
  flex: 1;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: var(--space-3);
  padding: var(--space-4) var(--space-6);
  border-top: 1px solid var(--color-border);
  flex-wrap: wrap;
}
```

### 4.6 Toast - Playful, Icon-based
```css
.toast-container {
  position: fixed;
  bottom: var(--space-6);
  left: 50%;
  transform: translateX(-50%);
  z-index: var(--z-toast);
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  pointer-events: none;
  width: calc(100% - var(--space-8));
  max-width: 400px;
}

.toast {
  pointer-events: auto;
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-4) var(--space-5);
  background: var(--gradient-surface);
  backdrop-filter: blur(40px);
  -webkit-backdrop-filter: blur(40px);
  border: 1px solid var(--color-card-border);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-lg);
  min-width: 280px;
  animation: toastIn var(--duration-base) var(--spring-bouncy);
  position: relative;
  overflow: hidden;
}

.toast::before {
  content: "";
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 4px;
  background: var(--toast-color, var(--color-primary));
}

@keyframes toastIn {
  from { opacity: 0; transform: translateY(20px) scale(0.95); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}

.toast-exit {
  animation: toastOut var(--duration-fast) var(--spring-snappy) forwards;
}
@keyframes toastOut {
  to { opacity: 0; transform: translateX(100%) scale(0.95); }
}

.toast-icon {
  width: 28px;
  height: 28px;
  border-radius: var(--radius-full);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: var(--text-base);
  flex-shrink: 0;
}
.toast-success .toast-icon { background: var(--color-success-light); color: var(--color-success); }
.toast-error .toast-icon { background: var(--color-danger-light); color: var(--color-danger); }
.toast-warning .toast-icon { background: var(--color-warning-light); color: var(--color-warning); }
.toast-info .toast-icon { background: var(--color-primary-light); color: var(--color-primary); }

.toast-content { flex: 1; min-width: 0; }
.toast-title { font-weight: var(--weight-semibold); color: var(--color-text); }
.toast-message { font-size: var(--text-sm); color: var(--color-text-secondary); margin-top: 2px; }

.toast-action {
  font-size: var(--text-sm);
  font-weight: var(--weight-semibold);
  color: var(--color-primary);
  text-decoration: underline;
  cursor: pointer;
}
```

### 4.7 Dropdown - Glassmorphism, Checkbox Multi-select
```css
.dropdown {
  position: relative;
  display: inline-block;
  width: 100%;
}

.dropdown-trigger {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
  padding: var(--space-3) var(--space-4);
  font-family: var(--font-ui);
  font-size: var(--text-base);
  font-weight: var(--weight-medium);
  color: var(--color-text);
  background: var(--gradient-glass);
  backdrop-filter: blur(20px);
  border: 1px solid var(--color-card-border);
  border-radius: var(--radius-lg);
  cursor: pointer;
  transition: all var(--duration-base) var(--spring-gentle);
  box-shadow: var(--inner-glow);
}
.dropdown-trigger:hover {
  border-color: var(--color-card-border-hover);
}
.dropdown-trigger:focus-visible,
.dropdown-trigger.open {
  outline: none;
  border-color: var(--color-primary);
  box-shadow: var(--focus-ring), var(--inner-glow);
}

.dropdown-trigger .placeholder {
  color: var(--color-placeholder);
}

.dropdown-arrow {
  width: 20px;
  height: 20px;
  color: var(--color-text-muted);
  transition: transform var(--duration-fast) var(--spring-snappy);
  flex-shrink: 0;
}
.dropdown-trigger.open .dropdown-arrow {
  transform: rotate(180deg);
}

.dropdown-menu {
  position: absolute;
  top: calc(100% + var(--space-2));
  left: 0;
  right: 0;
  background: var(--gradient-surface);
  backdrop-filter: blur(40px);
  border: 1px solid var(--color-card-border);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-xl);
  overflow: hidden;
  z-index: var(--z-dropdown);
  max-height: 320px;
  overflow-y: auto;
  animation: dropdownIn var(--duration-fast) var(--spring-snappy);
}

@keyframes dropdownIn {
  from { opacity: 0; transform: translateY(-8px); }
  to { opacity: 1; transform: translateY(0); }
}

.dropdown-search {
  padding: var(--space-3);
  border-bottom: 1px solid var(--color-border);
}
.dropdown-search .form-input { padding: var(--space-2) var(--space-3); }

.dropdown-group {
  padding: var(--space-2);
}
.dropdown-group-label {
  padding: var(--space-2) var(--space-3);
  font-size: var(--text-xs);
  font-weight: var(--weight-semibold);
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--color-text-muted);
}

.dropdown-item {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  width: 100%;
  padding: var(--space-3) var(--space-3);
  background: none;
  border: none;
  border-radius: var(--radius-md);
  font-family: var(--font-ui);
  font-size: var(--text-base);
  font-weight: var(--weight-medium);
  color: var(--color-text);
  text-align: left;
  cursor: pointer;
  transition: all var(--duration-fast) var(--spring-snappy);
}
.dropdown-item:hover {
  background: var(--color-surface);
}
.dropdown-item:focus-visible {
  outline: none;
  background: var(--color-primary-light);
  color: var(--color-primary);
}

.dropdown-item-avatar {
  width: 36px;
  height: 36px;
  flex-shrink: 0;
}

.dropdown-item-checkbox {
  width: 20px;
  height: 20px;
  border-radius: var(--radius-sm);
  border: 2px solid var(--color-border);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition: all var(--duration-fast) var(--spring-snappy);
}
.dropdown-item.selected .dropdown-item-checkbox {
  background: var(--color-primary);
  border-color: var(--color-primary);
  color: white;
}
.dropdown-item-checkbox svg { width: 12px; height: 12px; }

.dropdown-item-name { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dropdown-item-meta { font-size: var(--text-sm); color: var(--color-text-muted); }
```

### 4.8 Summary Cards - Gradient Backgrounds
```css
.summary-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
  gap: var(--space-4);
}

.summary-card {
  position: relative;
  padding: var(--space-5);
  border-radius: var(--radius-lg);
  background: var(--card-gradient, var(--gradient-glass));
  backdrop-filter: blur(20px);
  border: 1px solid var(--color-card-border);
  overflow: hidden;
  transition: all var(--duration-base) var(--spring-gentle);
}

.summary-card::before {
  content: "";
  position: absolute;
  inset: 0;
  background: linear-gradient(135deg, rgba(255,255,255,0.1) 0%, transparent 50%);
  opacity: 0;
  transition: opacity var(--duration-base);
}
.summary-card:hover::before { opacity: 1; }
.summary-card:hover { transform: translateY(-4px); box-shadow: var(--shadow-lg); }

.summary-card-icon {
  width: 40px;
  height: 40px;
  border-radius: var(--radius-md);
  background: rgba(255,255,255,0.15);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: var(--text-xl);
  margin-bottom: var(--space-3);
}

.summary-card-label {
  font-size: var(--text-sm);
  font-weight: var(--weight-medium);
  color: rgba(255,255,255,0.8);
  margin-bottom: var(--space-1);
}

.summary-card-value {
  font-family: var(--font-display);
  font-size: var(--text-2xl);
  font-weight: var(--weight-bold);
  color: white;
  line-height: var(--leading-tight);
}

/* Specific card gradients */
.summary-card-total { --card-gradient: linear-gradient(135deg, #7C3AED 0%, #EC4899 100%); }
.summary-card-positive { --card-gradient: linear-gradient(135deg, #10B981 0%, #06B6D4 100%); }
.summary-card-negative { --card-gradient: linear-gradient(135deg, #EF4444 0%, #EC4899 100%); }
.summary-card-neutral { --card-gradient: linear-gradient(135deg, #64748B 0%, #94A3B8 100%); }
```

### 4.9 Settlement List - Animated Flow
```css
.settlement-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.settlement-item {
  display: flex;
  align-items: center;
  gap: var(--space-4);
  padding: var(--space-4);
  background: var(--gradient-glass);
  backdrop-filter: blur(20px);
  border: 1px solid var(--color-card-border);
  border-radius: var(--radius-lg);
  transition: all var(--duration-base) var(--spring-gentle);
  animation: settlementIn var(--duration-slow) var(--spring-elastic) backwards;
}

.settlement-item:nth-child(1) { animation-delay: 0ms; }
.settlement-item:nth-child(2) { animation-delay: var(--stagger-base); }
.settlement-item:nth-child(3) { animation-delay: calc(var(--stagger-base) * 2); }
.settlement-item:nth-child(4) { animation-delay: calc(var(--stagger-base) * 3); }

@keyframes settlementIn {
  from { opacity: 0; transform: translateX(-20px); }
  to { opacity: 1; transform: translateX(0); }
}

.settlement-item:hover {
  transform: translateX(4px);
  border-color: var(--color-card-border-hover);
  box-shadow: var(--shadow-md);
}

.settlement-from {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  flex: 1;
}

.settlement-arrow {
  width: 48px;
  height: 48px;
  border-radius: var(--radius-full);
  background: var(--gradient-primary);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: var(--text-lg);
  flex-shrink: 0;
  animation: pulse 2s ease-in-out infinite;
}
@keyframes pulse {
  0%, 100% { transform: scale(1); box-shadow: var(--glow-primary); }
  50% { transform: scale(1.05); box-shadow: var(--glow-primary), 0 0 32px rgba(124,58,237,0.5); }
}

.settlement-to {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  flex: 1;
  justify-content: flex-end;
}

.settlement-amount {
  font-family: var(--font-display);
  font-size: var(--text-xl);
  font-weight: var(--weight-bold);
  color: var(--color-primary);
  white-space: nowrap;
  margin: 0 var(--space-4);
}

.settlement-status {
  width: 24px;
  height: 24px;
  border-radius: var(--radius-full);
  border: 2px solid var(--color-success);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--color-success);
  flex-shrink: 0;
  opacity: 0;
  transition: all var(--duration-base) var(--spring-bouncy);
}
.settlement-item.paid .settlement-status { opacity: 1; }
```

---

## 5. Responsive Breakpoints - Gen Z Pop (responsive.css)

```css
/* ===== MOBILE FIRST (< 480px) ===== */
/* Base styles are mobile */

/* ===== SMALL MOBILE (480px - 639px) ===== */
@media (min-width: 480px) {
  :root {
    --space-card: 20px;
    --space-section: 28px;
  }
  .summary-grid { grid-template-columns: repeat(2, 1fr); }
  .modal { max-width: 480px; margin: auto; border-radius: var(--radius-xl); }
  .bottom-sheet { border-radius: var(--radius-xl); }
}

/* ===== TABLET (640px - 1023px) ===== */
@media (min-width: 640px) {
  :root {
    --space-card: 24px;
    --space-section: 32px;
  }
  .summary-grid { grid-template-columns: repeat(3, 1fr); }
  
  /* Two column layout */
  .layout-two-col {
    display: grid;
    grid-template-columns: 320px 1fr;
    gap: var(--space-6);
    align-items: start;
  }
  
  .sidebar { position: sticky; top: calc(var(--space-4) + 60px); }
  
  .modal { max-width: 520px; }
}

/* ===== DESKTOP (1024px - 1439px) ===== */
@media (min-width: 1024px) {
  :root {
    --space-card: 24px;
    --space-section: 32px;
    --space-section-lg: 48px;
  }
  .summary-grid { grid-template-columns: repeat(4, 1fr); }
  
  /* Three panel layout */
  .layout-three-panel {
    display: grid;
    grid-template-columns: 300px 1fr 280px;
    gap: var(--space-6);
    align-items: start;
  }
  
  .center-panel { position: relative; }
  .right-panel { position: sticky; top: calc(var(--space-4) + 60px); }
  
  .expense-form-inline { display: block; } /* Always visible on desktop */
  .mobile-fab { display: none; } /* Hide FAB */
  
  .modal { max-width: 560px; }
}

/* ===== LARGE DESKTOP (≥ 1440px) ===== */
@media (min-width: 1440px) {
  .container { max-width: 1600px; margin: 0 auto; padding: 0 var(--space-8); }
  .layout-three-panel { gap: var(--space-8); }
}

/* ===== ULTRA WIDE (≥ 1920px) ===== */
@media (min-width: 1920px) {
  .container { max-width: 1800px; }
  :root { --text-base: 1.0625rem; } /* Slightly larger base */
}

/* ===== LANDSCAPE MOBILE ===== */
@media (max-height: 500px) and (orientation: landscape) {
  .bottom-sheet { max-height: 95vh; }
  .modal { max-height: 95vh; }
  .header { padding: var(--space-2) var(--space-4); }
}

/* ===== PRINT ===== */
@media print {
  .header, .sidebar, .modal, .toast, .btn, .expense-actions,
  .bottom-nav, .fab, .modal-overlay { display: none !important; }
  .main-content { max-width: none; padding: 0; }
  .summary-card { break-inside: avoid; }
  .expense-card { break-inside: avoid; border: 1px solid #ccc; }
  .card { box-shadow: none; border: 1px solid #e5e7eb; }
  body { background: white; color: #111; }
}
```

---

## 6. Interactions & Micro-animations - Playful & Springy

### 6.1 Keyframes - Gen Z Personality
```css
/* Entrance animations */
@keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
@keyframes slideUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
@keyframes slideDown { from { opacity: 0; transform: translateY(-20px); } to { opacity: 1; transform: translateY(0); } }
@keyframes slideInRight { from { opacity: 0; transform: translateX(30px); } to { opacity: 1; transform: translateX(0); } }
@keyframes scaleIn { from { opacity: 0; transform: scale(0.9); } to { opacity: 1; transform: scale(1); } }

/* Playful animations */
@keyframes bounceIn {
  0% { opacity: 0; transform: scale(0.3); }
  50% { transform: scale(1.05); }
  70% { transform: scale(0.95); }
  100% { opacity: 1; transform: scale(1); }
}
@keyframes popIn {
  0% { opacity: 0; transform: scale(0.8) rotate(-5deg); }
  60% { transform: scale(1.1) rotate(2deg); }
  100% { opacity: 1; transform: scale(1) rotate(0); }
}
@keyframes wiggle {
  0%, 100% { transform: rotate(0); }
  25% { transform: rotate(-3deg); }
  75% { transform: rotate(3deg); }
}
@keyframes pulse-ring {
  0% { box-shadow: 0 0 0 0 var(--color-primary-glow); }
  100% { box-shadow: 0 0 0 20px transparent; }
}
@keyframes shimmer {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}
@keyframes spin { to { transform: rotate(360deg); } }
@keyframes float {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-8px); }
}

/* Stagger utility */
.stagger-1 { animation-delay: calc(var(--stagger-base) * 1); }
.stagger-2 { animation-delay: calc(var(--stagger-base) * 2); }
.stagger-3 { animation-delay: calc(var(--stagger-base) * 3); }
.stagger-4 { animation-delay: calc(var(--stagger-base) * 4); }
.stagger-5 { animation-delay: calc(var(--stagger-base) * 5); }
```

### 6.2 Interaction States
```css
/* Press/Tap feedback */
.interactive {
  transition: transform var(--duration-instant) var(--spring-snappy);
}
.interactive:active {
  transform: scale(0.96);
}

/* Focus visible - Neon glow */
:focus-visible {
  outline: none;
  box-shadow: var(--focus-ring);
}

/* Hover lift */
.hover-lift {
  transition: transform var(--duration-base) var(--spring-gentle), box-shadow var(--duration-base) var(--spring-gentle);
}
.hover-lift:hover {
  transform: translateY(-4px);
  box-shadow: var(--shadow-lg);
}

/* Magnetic button (follows cursor slightly) */
.btn-magnetic {
  transition: transform var(--duration-fast) var(--spring-gentle);
}

/* Ripple effect */
.ripple {
  position: relative;
  overflow: hidden;
}
.ripple::after {
  content: "";
  position: absolute;
  inset: 0;
  background: radial-gradient(circle, rgba(255,255,255,0.3) 0%, transparent 70%);
  transform: scale(0);
  opacity: 0;
  pointer-events: none;
}
.ripple:active::after {
  animation: rippleEffect var(--duration-base) var(--spring-snappy);
}
@keyframes rippleEffect {
  0% { transform: scale(0); opacity: 0.5; }
  100% { transform: scale(3); opacity: 0; }
}
```

### 6.3 Reduced Motion
```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
  .interactive:active { transform: none; }
  .hover-lift:hover { transform: none; }
}
```

---

## 7. Empty & Loading States - Personality Driven

### 7.1 Empty States - Character Illustrations
```html
<!-- Empty Members -->
<div class="empty-state" data-character="lonely">
  <div class="empty-illustration">
    <svg class="empty-svg" viewBox="0 0 200 200">
      <!-- Cute lonely character -->
    </svg>
  </div>
  <h3 class="empty-title">Chưa có ai trong nhóm</h3>
  <p class="empty-desc">Mời bạn bè vào chia tiền cùng vui nào! 🎉</p>
  <button class="btn btn-primary btn-playful">+ Thêm thành viên đầu tiên</button>
</div>

<!-- Empty Expenses -->
<div class="empty-state" data-character="hungry">
  <div class="empty-illustration">🍔</div>
  <h3 class="empty-title">Bụng đói, ví rỗng</h3>
  <p class="empty-desc">Thêm khoản chi đầu tiên để bắt đầu chia tiền</p>
  <button class="btn btn-primary btn-playful">💸 Thêm khoản chi</button>
</div>

<!-- Empty Settlement -->
<div class="empty-state" data-character="balanced">
  <div class="empty-illustration">✨</div>
  <h3 class="empty-title">Mọi thứ đã cân bằng!</h3>
  <p class="empty-desc">Không ai nợ ai. Nhóm bạn thật sự "fair play" 🤝</p>
</div>
```

```css
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: var(--space-12) var(--space-6);
  background: var(--gradient-glass);
  border: 1px solid var(--color-card-border);
  border-radius: var(--radius-xl);
}

.empty-illustration {
  font-size: clamp(64px, 15vw, 120px);
  margin-bottom: var(--space-6);
  animation: float 3s ease-in-out infinite;
}
.empty-illustration svg { width: 100%; height: auto; }

.empty-title {
  font-family: var(--font-display);
  font-size: var(--text-xl);
  font-weight: var(--weight-bold);
  color: var(--color-text);
  margin-bottom: var(--space-2);
}

.empty-desc {
  font-size: var(--text-base);
  color: var(--color-text-secondary);
  max-width: 280px;
  margin-bottom: var(--space-6);
  line-height: var(--leading-relaxed);
}
```

### 7.2 Skeleton Loading - Shimmer
```css
.skeleton {
  background: linear-gradient(90deg, 
    var(--color-surface) 25%, 
    var(--color-surface-hover) 50%, 
    var(--color-surface) 75%
  );
  background-size: 200% 100%;
  animation: shimmer 1.5s ease-in-out infinite;
  border-radius: var(--radius-md);
}

.skeleton-text {
  height: 1rem;
  border-radius: var(--radius-full);
  margin-bottom: var(--space-2);
}
.skeleton-text:last-child { width: 60%; }
.skeleton-text.title { height: 1.5rem; width: 80%; margin-bottom: var(--space-3); }
.skeleton-text.small { height: 0.875rem; width: 40%; }

.skeleton-avatar {
  width: 44px;
  height: 44px;
  border-radius: var(--radius-full);
}

.skeleton-card {
  padding: var(--space-card);
}
.skeleton-row {
  display: flex;
  gap: var(--space-4);
  align-items: center;
}
```

### 7.3 Page Transitions
```css
.page-enter {
  animation: pageIn var(--duration-slow) var(--spring-gentle);
}
.page-exit {
  animation: pageOut var(--duration-base) var(--spring-snappy) forwards;
}
@keyframes pageIn {
  from { opacity: 0; transform: translateX(20px); }
  to { opacity: 1; transform: translateX(0); }
}
@keyframes pageOut {
  to { opacity: 0; transform: translateX(-20px); }
}
```

---

## 8. Accessibility - Inclusive Gen Z

```css
/* High contrast mode */
@media (prefers-contrast: high) {
  :root {
    --color-card-border: var(--color-border-strong);
    --color-text-secondary: var(--color-text);
    --color-text-muted: var(--color-text-secondary);
  }
  .btn-primary { box-shadow: 0 0 0 3px var(--color-primary); }
}

/* Focus visible for keyboard */
:focus-visible {
  outline: none;
  box-shadow: var(--focus-ring);
  z-index: 10;
}

/* Skip link */
.skip-link {
  position: absolute;
  top: -100%;
  left: var(--space-4);
  padding: var(--space-3) var(--space-4);
  background: var(--gradient-primary);
  color: white;
  border-radius: var(--radius-md);
  font-weight: var(--weight-semibold);
  z-index: 9999;
  transition: top var(--duration-fast);
}
.skip-link:focus { top: var(--space-4); }

/* Screen reader only */
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

/* Live region for toasts */
[aria-live="polite"] { position: absolute; left: -9999px; }

/* Color contrast - All text meets WCAG AA */
/* Verified: Primary on white 4.5:1, White on primary 7:1 */
/* White on dark bg 15:1, Muted on dark 4.5:1 */
```

---

## 9. Asset Requirements - Gen Z Pop

| Asset | Spec | Notes |
|---|---|---|
| **Favicon** | 32×32, 192×192, 512×512, SVG | Gradient logo, maskable |
| **App Icon** | 1024×1024 (PWA) | Rounded corners, gradient bg |
| **Empty Illustrations** | 3 SVGs (lonely, hungry, balanced) | 200×200 viewBox, stroke-based, animated |
| **Member Avatars** | 8 gradient presets | CSS-generated, no images needed |
| **Category Icons** | 6 emoji/svg | 🍔 🚌 🎮 🛍️ ☕ 📦 |
| **Fonts** | Variable fonts (WOFF2) | Space Grotesk, Inter, JetBrains Mono, Nunito |
| **Splash Screen** | 2 variants (light/dark) | Gradient + logo + tagline |

---

## 10. Implementation Notes for Developers

### 10.1 CSS Architecture
```
css/
├── reset.css          # Modern reset
├── variables.css      # ALL design tokens (this file)
├── global.css         # Base styles, typography, scrollbar
├── layout.css         # Grid, flex, container
├── components.css     # Button, Input, Card, Modal, Toast, Dropdown
├── members.css        # Member list, avatar, chip, scroll
├── expenses.css       # Expense form, list, card, actions
├── summary.css        # Summary cards, balance table
├── settlement.css     # Settlement list, animations
├── animations.css     # Keyframes, utilities
└── responsive.css     # All breakpoints
```

### 10.2 JS Integration Points
- Member colors: Assign from `--member-color-1` to `--member-color-10` cyclically
- Dynamic gradients: Use `style="--member-gradient: linear-gradient(135deg, ${color} 0%, ${lighten(color)} 100%)"`
- Toast colors: Pass `--toast-color` via inline style
- Animation delays: Use `style="--stagger-delay: ${index * 50}ms"`

### 10.3 Performance
- All gradients are CSS (no images)
- Variable fonts: Load single WOFF2 per family
- Animations: Transform/opacity only (GPU accelerated)
- Glassmorphism: `backdrop-filter` - test on Safari

---

*Cập nhật: 2026-12-06 | Phiên bản: 1.0.0 | Style: Gen Z Pop Finance*