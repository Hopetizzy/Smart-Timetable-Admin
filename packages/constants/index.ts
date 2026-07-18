import { LevelName, WeekDay, Semester, RoomType, RoomStatus, LecturerStatus } from "@smart-timetable/types";

export const LEVELS: LevelName[] = ["ND I", "ND II", "HND I", "HND II"];

export const WEEK_DAYS: WeekDay[] = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

export const SEMESTERS: Semester[] = ["First", "Second"];

export const ROOM_TYPES: RoomType[] = ["Lecture Hall", "Laboratory"];

export const ROOM_STATUSES: RoomStatus[] = ["Available", "Maintenance"];

export const LECTURER_STATUSES: LecturerStatus[] = ["Active", "Inactive"];

export const DEFAULT_TIME_SLOTS = [
  { day: "Monday", startTime: "08:00 AM", endTime: "09:30 AM", slotCode: "M1" },
  { day: "Monday", startTime: "09:30 AM", endTime: "11:00 AM", slotCode: "M2" },
  { day: "Monday", startTime: "11:00 AM", endTime: "12:30 PM", slotCode: "M3" },
  { day: "Monday", startTime: "01:30 PM", endTime: "03:00 PM", slotCode: "M4" },
  { day: "Monday", startTime: "03:00 PM", endTime: "04:30 PM", slotCode: "M5" },
];
