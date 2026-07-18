# Design Tokens

This document lists the official design tokens (colors, typography, spacing, and sizing rules) extracted from the STSMS designs (`Admin Portal.png`, `Lecturer App.png`, `Student App.png`).

---

## Tailwind CSS v4 Theme Configurations (`app/globals.css`)

All color keys, fonts, and dimensions are defined inside the `@theme` directive in the shared web styling sheet. Utility classes are generated automatically.

```css
@import "tailwindcss";

@theme {
  /* Font Family */
  --font-sans: "Poppins", sans-serif;

  /* Sizing and Page Backgrounds */
  --color-background: #f1f5f9;
  --color-surface: #ffffff;
  --color-surface-secondary: #f9fafb;
  --color-surface-muted: #f3f4f6;

  /* Borders */
  --color-border: #e7eaf3;
  --color-border-light: #e5e7eb;
  --color-border-muted: #d1d5db;

  /* Text Colors */
  --color-text-primary: #101828;
  --color-text-secondary: #4a5565;
  --color-text-muted: #99a1af;
  --color-text-dark: #364153;

  /* --- BRAND PALETTES --- */

  /* 1. Admin Web Portal Brand (Primary Blue) */
  --color-admin-primary: #2563eb;
  --color-admin-primary-dark: #1d4ed8;
  --color-admin-primary-light: #dbeafe;
  --color-admin-primary-foreground: #ffffff;

  /* 2. Lecturer Mobile App Brand (Deep Indigo) */
  --color-lecturer-primary: #4f46e5;
  --color-lecturer-primary-dark: #4338ca;
  --color-lecturer-primary-light: #e0e7ff;
  --color-lecturer-secondary: #7c3aed;
  
  /* 3. Student Mobile App Brand (Royal Blue & Teal) */
  --color-student-primary: #2563eb;
  --color-student-accent: #148ba6;
  --color-student-primary-light: #e0f2fe;

  /* --- UTILITY / STATUS COLORS --- */

  /* Success (Green) */
  --color-success: #10b981;
  --color-success-dark: #065f46;
  --color-success-light: #d1fae5;
  --color-success-foreground: #065f46;

  /* Warning (Orange/Yellow) */
  --color-warning: #f59e0b;
  --color-warning-dark: #92400e;
  --color-warning-light: #fef3c7;

  /* Info / Lecture Type Fill (Purple) */
  --color-info: #8b5cf6;
  --color-info-light: #ede9fe;

  /* Error (Red) */
  --color-error: #ef4444;
  --color-error-light: #fee2e2;
  --color-error-foreground: #b91c1c;

  /* --- BORDER RADIUS --- */
  --radius-sm: 4px;
  --radius-md: 8px;
  --radius-lg: 12px;
  --radius-xl: 16px;
  --radius-2xl: 24px;
  --radius-full: 9999px;
}
```

---

## Typography Hierarchy

| Token | CSS Font Size | Font Weight | Line Height | Application |
| :--- | :--- | :--- | :--- | :--- |
| **Stat Number** | 30px | 600 (SemiBold) | 36px | Large counts on Dashboards |
| **Header Title** | 20px | 600 (SemiBold) | 28px | Modal and Wizard section titles |
| **Section Title** | 16px | 600 (SemiBold) | 24px | Card container headings |
| **Body Primary** | 14px | 500 (Medium) | 20px | Main table rows, details labels |
| **Body Secondary** | 14px | 400 (Regular) | 20px | Muted comments, textareas |
| **Subtext / Muted**| 12px | 400 (Regular) | 16px | Timestamps, slot codes, subheadings |
| **Header Table** | 12px | 500 (Medium) | 16px | Table column categories |

---

## Spacing & Layout Tokens

* **Page Paddings**:
  * Web Main Container: `p-6` (24px padding) on all bounds.
  * Mobile Container Layouts: `px-4 py-3` (16px horizontal, 12px vertical spacing).
* **Grid Gaps**:
  * Large Section Splits: `gap-6` (24px layout splits).
  * Card Inventory Gaps: `gap-4` (16px grid intervals).
  * Form Elements Stack: `gap-3` (12px inputs separations).
* **Inner Card Paddings**:
  * Large Overview Cards: `p-6` (24px padded boundaries).
  * Small Setup Indicators: `p-4` (16px padded boundaries).

---

## Component Tokens

### 1. Reusable Container Cards
```
background: var(--color-surface)
border: 1px solid var(--color-border)
border-radius: rounded-2xl (16px) or rounded-xl (12px)
padding: p-6 (24px)
shadow: shadow-sm
```

### 2. Form Inputs & Textareas
```
background: var(--color-surface)
border: 1px solid var(--color-border)
border-radius: rounded-md (8px)
padding: px-3 py-2 (12px / 8px)
placeholder: var(--color-text-muted)
focus: border-admin-primary (or lecturer-primary depending on role) + focus-ring
```

### 3. Action Buttons
* **Primary Brand Action**: Solid color mapping to active platform (`--color-admin-primary` or `--color-lecturer-primary`), white text, rounded corners (8px).
* **Secondary Border Action**: White background, light gray border (`border-border`), dark text (`text-text-primary`).
* **Danger Action**: Red background (`bg-error`), white text, rounded corners (8px).

### 4. Interactive Schedules & Class Cards
* **Lecture Block**: Background `#EFF6FF` (light primary-blue), border-left `#2563EB`, text `#1D4ED8`.
* **Laboratory Block**: Background `#ECFDF5` (light success-green), border-left `#10B981`, text `#065F46`.
* **Tutorial Block**: Background `#F5F3FF` (light info-purple), border-left `#8B5CF6`, text `#5B21B6`.
