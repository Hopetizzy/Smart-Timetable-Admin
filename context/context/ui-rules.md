# UI Rules

These rules dictate visual design decisions across both the Web Admin Portal (Tailwind CSS v4) and the Mobile Applications (NativeWind). They are based on the delivered mockup screens (`Admin Portal.png`, `Lecturer App.png`, `Student App.png`).

---

## Typography & Fonts

* **Font Family**: **Poppins** is the primary font family across all platforms (Admin Web, Lecturer App, Student App).
  * Web: Configure Poppins in Tailwind `@theme` and load via standard web font links.
  * Mobile: Load Google Font: Poppins within the root layout using `expo-font` before displaying screens.
* **Weights**: Use Poppins Regular (400), Medium (500), SemiBold (600), and Bold (700). Avoid other weights.

---

## Page Layouts

### 1. Web Admin Portal
* **Layout Structure**: Sticky left navigation sidebar (64px header, 240px wide sidebar) with main content taking up the remaining viewport.
* **Max-Width**: Content area is responsive, capped at 1440px wide.
* **Sidebar**: Links grouped into clear sections:
  * Dashboard
  * Academic Setup (sub-items: Departments, Levels, Courses, Lecturers, Rooms, Time Slots)
  * Scheduling (sub-items: Validation, Drafts, Generate, Published)
  * Reports & Settings
* **Navbar**: White background, displaying page title on the left and User Profile dropdown + Academic Session selector on the right.

### 2. Mobile Applications (Lecturer & Student)
* **Bottom Navigation**: Sticky tabs (Home, Timetable, Notices/Classes, Profile).
* **Grid Alignment**: Standard 16px lateral padding on all phone page views.
* **Responsive Scrolling**: Use flatlists and horizontal scrollviews to maintain 60 FPS transitions.

---

## Component Visual Rules

### 1. Card Layouts
All content sections must reside in white cards with subtle shadow borders:
```css
background: #FFFFFF
border: 1px solid var(--color-border)
border-radius: 12px (rounded-xl) or 16px (rounded-2xl)
box-shadow: 0px 1px 3px rgba(0,0,0,0.05), 0px 1px 2px rgba(0,0,0,0.05)
```
* **Card Backing**: Card surfaces must remain white. Colors must only be applied inside card widgets (labels, chart bars, status pills, or interactive borders).

### 2. Dynamic Timetable Grid Card Colors
Timetable grids (both Web review and Mobile day views) use specific card background fills to denote the type of class:
* **Lectures (Tutorials)**: Light blue border/fill.
* **Laboratories (Practicals)**: Light green border/fill.
* **Tutorials (Others)**: Light purple border/fill.

### 3. Data Tables
* **Aesthetics**: No alternating background row colors. White rows separated by single borders (`1px solid #E7EAF3`).
* **Headers**: Uppercase text, font-size 12px, font-weight 500, color `#6A7282`.
* **Hover Row State**: Apply background color `#F9FAFB` on hover.

### 4. Status Badges (Pills)
* **Role/Status Badges**: Pill-shaped (`border-radius: 9999px`), padding `2px 8px`, font-size 12px, weight 500.
* **Active Status**: Light green background, dark green text.
* **Maintenance/Inactive Status**: Light red background, dark red text.

---

## Form Control Styling

* **Input Boxes**: White background, light gray borders, `border-radius: 8px`. On active focus, apply border-color and focus ring using the primary brand color (e.g. `--color-accent` / `--color-primary-blue`).
* **Availability Toggles**: Grid cells showing available slot matrices must toggle checkmarks dynamically. Selected cells turn solid brand green/blue; empty cells remain light gray.

---

## Visual Do-Nots

* **No Raw Colors**: Never write hex codes or arbitrary Tailwind color names (e.g. `bg-blue-500`, `text-indigo-600`) inside components. Rely strictly on token variables.
* **No Card Gradients**: Keep container cards flat and clean. Only headers, action buttons, and active tabs can utilize subtle gradients.
* **No Circular Loading Spinners in Main Areas**: Use skeleton screens (`LoadingSkeleton`) to mimic incoming content fields when resolving server actions or mutations.
