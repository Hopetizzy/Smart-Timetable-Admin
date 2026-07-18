# Verify: Mobile Onboarding and Auth Redesign · spec 0001 · updated 2026-07-11
_Steps derived from spec 0001 acceptance criteria. `/check verify` runs these; `/test` locks the durable ones._

## UI / manual
- [ ] Launch app fresh (clear localStorage) → deep blue splash shows with Ionicons graduation cap icon, "SMART TIMETABLE" title, "Your Schedule, Organized." subtitle, and pagination dots; fades out cleanly → AC-1
- [ ] Role chooser displays two premium cards: Student (blue border) and Lecturer (indigo border) with Ionicons vector icons, no emojis → AC-2, AC-7
- [ ] Select "Student" and tap Continue → onboarding shows Student onboarding.png image, title "Welcome to Smart Timetable", description "Access your class schedule, anytime, anywhere with ease." → AC-3, AC-4
- [ ] Tap "Get Started" on student onboarding → login shows "STUDENT LOGIN" badge, Matric Number input, no tab toggle → AC-5
- [ ] Tap back arrow on login screen → returns to role chooser → AC-6
- [ ] Select "Lecturer" and tap Continue → onboarding shows Lecturer onboarding.png, description "Access your teaching schedule, manage classes and stay updated every day." → AC-3, AC-4
- [ ] Tap "Get Started" on lecturer onboarding → login shows "LECTURER LOGIN" badge, Email or Staff ID input → AC-5
- [ ] Verify all text sizes: headings 28 to 32px, descriptions 15 to 18px, labels 14px+ (15 to 20 percent larger than baseline) → AC-8
- [ ] Verify zero emojis across all screens, all icons are Ionicons vector icons → AC-7

## Commands
- [ ] `npx tsc --noEmit` in apps/mobile → zero errors → AC-1 through AC-8 (code compiles)

## Acceptance criteria coverage
- AC-1 … covered by step 1 (splash screen)
- AC-2 … covered by step 2 (role chooser cards)
- AC-3 … covered by steps 3, 6 (onboarding images)
- AC-4 … covered by steps 3, 6 (onboarding text)
- AC-5 … covered by steps 4, 7 (adaptive login inputs)
- AC-6 … covered by step 5 (back button)
- AC-7 … covered by steps 2, 9 (vector icons)
- AC-8 … covered by step 8 (typography scale)

## Storage and dynamic dashboard verification (updated 2026-07-14)
* [ ] Clear app storage, complete onboarding, and log in to home screen
* [ ] Restart/reload the app, check that you remain logged in and bypass login/onboarding screens
* [ ] Log in as a student in level ND II, check that only ND II classes show on the dashboard
* [ ] Log in as a lecturer with a specific email, check that only that lecturer's classes show on the dashboard
* [ ] Change the system date, check that the dashboard displays classes scheduled for the current weekday instead of Monday
* [ ] Run `npx tsc --noEmit` and check that the typescript compilation succeeds without errors

## Calendar and lecturer schedule verification (updated 2026-07-18)
* [ ] Switch to the Timetable tab, verify that the chevron buttons let you navigate days in Day View and weeks in Week View
* [ ] Verify that Day View only displays classes scheduled for the selected calendar day (and not all classes for the week)
* [ ] Verify that Week View column headers display the correct dynamic calendar dates of the selected week (and not hardcoded dates)
* [ ] Log in as a lecturer, navigate to "My Classes", verify that classes display the real department code and dynamic sessions count for the week instead of hardcoded placeholders

