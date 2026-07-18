# Project Overview

## About the Project

The **Smart Timetable Scheduling and Management System (STSMS)** (Project 001 for Hope Tech) is a full-stack, real-time scheduling application designed to automate the generation and management of academic timetables for educational institutions. The application consists of a React-based Web Admin Portal for database setup and timetable generation, and a React Native mobile app (Expo) with custom views tailored for both Lecturers and Students.

The system replaces manual, error-prone timetable scheduling with an intelligent, priority-based constraints checking algorithm. By validating resource schedules in real time, it guarantees that no lecturer, room, or student level is double-booked.

---

## The Problem It Solves

Academic timetable preparation has traditionally been a tedious manual process. Administrators spend days organizing departments, courses, lecturers, classrooms, and time slots while attempting to avoid scheduling conflicts. Human errors often lead to:
* **Lecturer Clashes**: A lecturer is assigned to teach multiple classes in different locations at the same time.
* **Room Clashes**: Multiple classes are scheduled in the same classroom simultaneously.
* **Student Level Clashes**: Students are assigned to two different mandatory lectures at the same time.
* **Capacity Violations**: Large classes are scheduled in classrooms that cannot accommodate them.
* **Inefficient Updates**: Manually updating schedules due to last-minute changes triggers a chain reaction of new conflicts.

STSMS automates this entire validation and generation workflow. The administrator sets up the inventory of academic resources, and the scheduling engine automatically produces a conflict-free draft, which can be modified, verified, and published to students and lecturers instantly.

---

## Access Roles & Workspaces

### 1. Administrator (Web Portal)
* **Access**: React-based desktop web interface.
* **Core Flows**:
  * **Dashboard**: System health status, validation summary widget (warnings for unassigned courses or missing lecturer availability), timetable stats.
  * **Academic Setup**: Manage Departments, Levels (ND I, ND II, HND I, HND II), Lecturers (including availability grids), Courses, and Room Inventory.
  * **Validation Center**: High-level checklist showing resource completeness before generation.
  * **Generation Workspace**: Stepped draft workflow (Draft Name $\rightarrow$ Validation $\rightarrow$ Generate $\rightarrow$ Review grid $\rightarrow$ Publish).
  * **Published Timetables**: Archive, download, or version control previously published runs.

### 2. Lecturer (Mobile App)
* **Access**: React Native mobile app (authenticated).
* **Core Flows**:
  * **Splash & Onboarding**: Dynamic app intro.
  * **Home Dashboard**: Quick view of "Today's Overview" (number of classes today, total weekly classes, next class details).
  * **Weekly & Day Timetable**: Color-coded calendar grids of teaching slots (Lecture, Lab, Tutorial).
  * **Classes Screen**: Full inventory of assigned courses, class detail card, and a student list exporter showing enrolled student profiles.
  * **Notices**: Read-only department notifications.
  * **Profile & Settings**: Profile data, staff credentials, and light/dark theme toggles.

### 3. Student (Mobile App)
* **Access**: React Native mobile app (authenticated via Matric Number).
* **Core Flows**:
  * **Home Dashboard**: Welcome card ("Hello, Daniel"), Next Class details, Upcoming Today list, and quick links to Timetable, Exams, Notices, and Profile.
  * **Timetable Views**: Toggle between interactive Week View and scrollable Day View showing course, room, and lecturer info.
  * **Class Details**: Descriptive info card for specific courses.
  * **Exams Screen**: Examination timetable schedules showing dates, times, and exam halls.
  * **Notices**: Read-only academic/general notices.
  * **PDF Preview**: Full A4 printable grid layout preview of the student's timetable with a one-click PDF download button.

---

## Features In Scope

* **Role-Based Authentication**: Secure login experience for Admins (Web) and Lecturers/Students (Mobile).
* **Academic Inventory Management (CRUD)**:
  * Departments (e.g., Computer Science, Mathematics).
  * Levels (ND I, ND II, HND I, HND II).
  * Classrooms (Name, type [Lecture Hall, Lab], capacity, features [Projector, AC, Whiteboard, Fan], status [Available, Maintenance]).
  * Time Slots (Day of week, start/end time, unique slot codes).
  * Courses (Code, title, units, semester, level, lecturer).
* **Lecturer Availability Matrix**: Grid-based interface for Admins to declare when lecturers are free to teach.
* **Stepped Generation Workspace**:
  * Step-by-step draft setup, automatic pre-checks, algorithm generation run, grid-based calendar review, and publishing actions.
* **Decoupled Scheduling Engine**:
  * Priority sorting (Practicals $\rightarrow$ Large Classes $\rightarrow$ High Credit Units $\rightarrow$ Rest).
  * Dynamic constraints validation (Lecturer availability, Lecturer clash, Room booking status, Room capacity, Level availability).
  * Conflict resolution module that searches alternative slots/days.
* **PDF Exporter**: A4-styled grid rendering of timetables for students/admins.
* **Local State Management**: Offline-ready data fetching via Convex subscriptions and Zustand mobile store.
* **Universal Design System**: Shared tokens for consistent branding (Admin Blue, Lecturer Indigo, Student Teal).

---

## Features Out of Scope

* **Automatic Student Course Registration**: Students are assigned to levels/courses in batches; individual course selection is managed outside the system.
* **Student Attendance Tracking**: No sign-in/sign-out mechanism.
* **CBT (Computer Based Testing) Portal**: Scheduling is strictly for lectures and traditional paper exams.
* **Hostel Allocation**: Purely focused on academic timetabling.
* **Tuition Fee Payments & Result Portals**: Out of scope for Version 1.
* **Real-time Live Browser Simulator**: Admin previews drafts directly on the web app grid instead of an embedded virtual phone.

---

## Success Criteria

* **Zero Conflicts**: Generated schedules have 100% confirmation against hard constraints (no double-booked lecturers, rooms, or student levels).
* **Fast Generation**: Timetable generation completes in under 10 seconds for standard datasets.
* **Complete Database Integrity**: No orphan records; deleting a department cascade-validates levels, lecturers, and courses.
* **High Usability**: Clear validation indicators (warnings for incomplete setups) so administrators know what to fix *before* running the generator.
* **Print-Ready Exports**: PDF downloads display a clean, well-spaced scheduling matrix matching standard desktop printing dimensions.
* **Fluid Mobile Performance**: 60 FPS target transitions on Expo Router with support for dark/light themes.
