# 0001. Mobile Onboarding and Auth Redesign

**Date**: 2026-07-11
**Status**: In Progress

## Summary

This specification defines the layout and styling updates for the mobile app onboarding, splash, role selection, and login screens. The redesign replaces current designs with static high fidelity splash layouts, customized onboarding graphics, a premium role selection screen, and adaptive login inputs. Emojis are replaced with vector icons, and font sizes are scaled up by 15 to 20 percent for enhanced clarity.

## Context

The current onboarding flow in the mobile application is generic and does not match the premium visual standards of the mockups (Student App.png and Lecturer App.png). The splash screen relies on a custom animated overlay instead of the clean static design of the mockups. Emojis are used across screens as placeholders, which degrades the premium aesthetic. The login screen features a role toggle tab, which introduces unnecessary clicks. A unified flow is needed that guides users from role selection through a single onboarding screen, landing directly on a customized login form with larger fonts and clear layouts.

## Requirements

**User stories**:
- As a Student or Lecturer, I want to see a premium, high contrast splash screen during app initialization so that the branding looks professional.
- As a Student or Lecturer, I want to view a single onboarding screen tailored to my role with a large illustration and clear typography so that I understand the key app benefits.
- As a user, I want to select my role on a clean, modern card selection screen so that the application flow adapts to my specific needs.
- As a user, I want to log in using an input form customized for my role (Matric Number for students, Email or Staff ID for lecturers) so that I do not need to toggle roles on the login screen.
- As a user, I want large text sizes and premium vector icons across the entry flow so that I can easily read and navigate the screen.

**Acceptance criteria**:
- **AC-1**: Splash screen displays a deep blue background, white graduation cap and calendar logo, bold title "SMART TIMETABLE", and subtitle "Your Schedule, Organized." with pagination dots. It transitions with a clean fade out.
- **AC-2**: Role selection screen displays premium card selectors for Student and Lecturer, highlighting them with Blue and Indigo borders respectively.
- **AC-3**: Onboarding screen renders exactly one slide based on the selected role, utilizing the downloaded assets: Student onboarding.png for students and Lecturer onboarding.png for lecturers.
- **AC-4**: Onboarding text uses exact mockup wording: Student title "Welcome to Smart Timetable" / description "Access your class schedule, anytime, anywhere with ease.", Lecturer title "Welcome to Smart Timetable" / description "Access your teaching schedule, manage classes and stay updated every day."
- **AC-5**: Login screen adapts dynamically: students see "Student Login" with a Matric Number input, while lecturers see "Lecturer Login" with an Email or Staff ID input.
- **AC-6**: A back button is available on the login screen to allow users to return to the role selection screen and change roles.
- **AC-7**: Emojis are replaced with premium vector icons from `@expo/vector-icons` (Feather or Ionicons) across all four screens.
- **AC-8**: Typography across splash, onboarding, role selection, and login screens is scaled up by 15 to 20 percent (headings 28 to 32px, descriptions 16 to 18px).

## Options Considered

### Option 1: Adaptive Flow (Chosen)

In this flow, the user selects their role (Student or Lecturer) on the role selection screen. They are then shown a single role specific onboarding page, and navigate directly to a customized, locked login screen matching their chosen role. A back button allows them to change roles. Emojis are replaced with vector icons, and font sizes are scaled up.

**Pros**:
- Streamlined user experience with no redundant toggle controls on the login screen.
- Exact styling alignment with the design mockups.
- Highly readable layout due to larger fonts and premium vector icons.

**Cons**:
- Requires passing role state between routes (role chooser to onboarding to login).

### Option 2: Unified Toggle Flow

Maintain a single onboarding screen for both users and a unified login screen with a tab toggle to switch between Student and Lecturer login types. Emojis are replaced with vector icons, and typography is scaled up.

**Pros**:
- Simpler routing logic since the login screen does not depend on a prior screen.

**Cons**:
- Retains the tab toggle on the login page, which requires extra user clicks and does not match the clean adaptive look.

## Decision

**Chosen option**: Option 1: Adaptive Flow

A customized entry flow where the role chooser determines the onboarding content and locked login inputs.

## Rationale

This choice aligns the mobile entry screens with the design mockups (Student App.png and Lecturer App.png). By removing the role toggle from the login screen and using role selection as the primary entry point, the flow becomes cleaner. High contrast static splash screens, scaled typography, and vector icons replace current animations and emojis to provide a premium, highly readable aesthetic.

## Feature Design

**UX Layout Sketch**:

1. **Splash Overlay (`components/animated-icon.tsx`)**:
   - Deep blue background (`#208AEF` or `#2563EB`).
   - White logo icon, bold "SMART TIMETABLE" title, and "Your Schedule, Organized." subtitle.
   - Transitions to the Role Chooser page with a fade out effect.
2. **Role Selection Screen (`src/app/role-chooser.tsx`)**:
   - Modern cards for Student and Lecturer with distinct highlight borders.
   - Student card highlights in Primary Blue (`#2563EB`).
   - Lecturer card highlights in Primary Indigo (`#4F46E5`).
   - Emojis replaced with Feather icons (`graduation-cap` for student, `briefcase` for lecturer).
3. **Onboarding Screen (`src/app/onboarding.tsx`)**:
   - Exactly one screen displaying the corresponding onboarding image (`Student onboarding.png` or `Lecturer onboarding.png`).
   - Title: "Welcome to Smart Timetable".
   - Description: Adapted to selected role.
   - Bottom button: "Get Started" (routes to Login).
4. **Adaptive Login Screen (`src/app/login.tsx`)**:
   - Adapts to chosen role: Matric Number input for Student, Email or Staff ID input for Lecturer.
   - Top left "Back" icon allows returning to the role selection screen.
   - Text fields and buttons are enlarged by 15 to 20 percent.

**Critical Test Scenarios**:
- Happy Path (Student): Select Student -> view student onboarding with girl cartoon -> land on Student Login (matric input) -> successfully log in to dashboard. Verifies **AC-1**, **AC-2**, **AC-3**, **AC-4**, **AC-5**.
- Happy Path (Lecturer): Select Lecturer -> view lecturer onboarding with desk cartoon -> land on Lecturer Login (email/staff input) -> successfully log in to dashboard. Verifies **AC-1**, **AC-2**, **AC-3**, **AC-4**, **AC-5**.
- Flow Correction: Select Student -> view Student Login -> click top left Back button -> return to Role Selection. Verifies **AC-6**.
- Accessibility Scaling: Verify that font sizes on all screens are at least 15 percent larger than baseline and headings use Poppins Bold. Verifies **AC-8**.
- Icon Quality: Confirm no emojis are used; all icons load from `@expo/vector-icons`. Verifies **AC-7**.

## Build Plan

1. **Clean static splash design and fade transition**: Modify `apps/mobile/src/components/animated-icon.tsx` to display the static mockup layout (graduation cap logo, title, subtitle, dots) and implement a simple fade out animation when `animate` triggers. Satisfies **AC-1**, **AC-7**, **AC-8**.
2. **Implement modern cards on role selection**: Redesign `apps/mobile/src/app/role-chooser.tsx` with premium cards, Feather icons, and scaled typography. Satisfies **AC-2**, **AC-7**, **AC-8**.
3. **Customize onboarding screen structure**: Modify `apps/mobile/src/app/onboarding.tsx` to show a single slide, use the role specific assets (`Student onboarding.png` and `Lecturer onboarding.png`), and display the exact mockup text. Satisfies **AC-3**, **AC-4**, **AC-8**.
4. **Redesign adaptive login page with back navigation**: Modify `apps/mobile/src/app/login.tsx` to render the correct form based on the selected role, hide the tab toggle, and add a back button to return to the role chooser. Satisfies **AC-5**, **AC-6**, **AC-7**, **AC-8**.

## Consequences

**Positive**:
- Direct alignment with design mockups.
- Better visual clarity due to scaled fonts.
- Professional appearance with vector icons instead of emojis.

**Negative / Tradeoffs**:
- Navigation flow has more pages (must go through role chooser first if local storage has no onboarding completed tag).

## Migration Plan

**Strategy**: no migration needed (UI changes only, relies on existing local storage keys)

_Drafted by /architect from the repo, worth a quick human pass. Edit freely: once a line stops matching this draft, later runs treat it as curated and will flag rather than overwrite it._
