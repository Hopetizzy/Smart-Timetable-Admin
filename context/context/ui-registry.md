# UI Registry

This document lists all designed UI components to build across the Web Admin Portal and Mobile Applications (Student & Lecturer) as shown in the layout blueprints (`Admin Portal.png`, `Lecturer App.png`, `Student App.png`).

---

## Web Admin Components (`apps/admin`)

* **`AuthCard`**: Form containing Logo, Title ("Welcome Back!"), Email Input, Password Input, "Remember me" checkbox, Forgot password link, and Login Button.
* **`Dashboard`**:
  * `AcademicSessionSelector`: Header dropdown containing the active term (e.g. "2023/2024 First Semester").
  * `StatCard`: Reusable metric card displaying count and indicator labels (Departments, Courses, Lecturers, Rooms).
  * `ValidationStatusWidget`: Dynamic checklists displaying system status (Complete vs Warning counts).
  * `TimetableOverviewChart`: Circular progress chart displaying Scheduled/Unscheduled/Conflict ratios.
  * `QuickActionsCard`: Grid of execution buttons (Add Course, Add Lecturer, Validate Data, Generate Timetable, View Timetables, Export PDF).
  * `RecentActivityList`: Ordered log of administrative actions (timetable generation timestamps, database updates).
* **`Academic Setup`**:
  * `DepartmentsTable`: Data table displaying department Name, Code, and HOD name, with action triggers for Edit and Delete. Includes department search.
  * `CoursesFilterBar`: Search input and select selectors for Department and Level filters.
  * `CoursesTable`: Table displaying Code, Title, Department, Level, Assigned Lecturer, and Actions.
  * `LecturerCardGrid`: Roster table mapping active/inactive statuses, departments, emails, and action triggers.
  * `AvailabilityMatrixGrid`: Mon-Fri timeslot grid enabling quick toggle checkmarks for lecturer availability.
  * `ClassroomCardGrid`: Roster of room listings mapping capacity, type (Lecture Hall, Lab), active status, and features (AC, Projector, etc.).
  * `TimeSlotsGrid`: Layout displaying days of the week, times boundaries, and slots codes (M1, M2...).
* **`Scheduling`**:
  * `ValidationCenterChecklist`: High-level inventory check page displaying full check icons, warnings (e.g. missing lecturer assignments), and metric widgets.
  * `GenerationWizard`: 5-step horizontal wizard tracker (Create Draft $\rightarrow$ Validation $\rightarrow$ Generate $\rightarrow$ Review $\rightarrow$ Publish).
  * `WeeklyTimetableGrid`: Daily calendar grid (Mon-Fri) matching times (08:00 AM - 04:30 PM) showing colored course cards (Lecture, Lab, Tutorial) with clash review statuses.
  * `PublishedTimetablesTable`: History logger showing generated versions, timestamps, sessions, creators, and action shortcuts.

---

## Mobile Components (`apps/mobile`)

* **`Common UI Primitives`**:
  * `OnboardingSlider`: 3-dot step guide containing welcome text, graphical icons, and a Next button.
  * `SplashHeader`: Clean blue layout showing brand name and tagline.
  * `BottomNavigationBar`: Tabs routing to: Home, Timetable, Notices, Profile (with matching icons).
  * `SettingsList`: Interactive row list (Change Password, Toggle Theme, Notification Options, Logout).
* **`Lecturer Portal`**:
  * `HomeOverview`: Greeting panel, active date, metrics (Today's Classes, Weekly Total, Enrolled Students), next scheduled lecture prompt, and "View Full Timetable" CTA.
  * `ClassesRoster`: Stack of assigned courses indicating level, student count, and semester details.
  * `StudentListExporter`: Student names grid containing matriculation numbers and a print/export list action trigger.
  * `NoticesFeed`: Read-only lists sorted by General, Department, and Academic notifications.
* **`Student Portal`**:
  * `HomeOverview`: Welcome card ("Hello, Daniel"), Next Class room prompt, and Upcoming list.
  * `TimetableCalendar`: Scrollable horizontal Week View tabs and vertical Day View schedule rows.
  * `ClassDetailsCard`: Expanded overlay listing code, lecturer, room, schedule, and course descriptions.
  * `ExamsCalendar`: Timeline display showing examination dates, timings, and exam halls.
  * `PdfPreviewGrid`: Preformatted standard grid sheet preview with a "Download PDF" action trigger.
