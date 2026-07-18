export type UserRole = "admin" | "lecturer" | "student";

export interface User {
  _id: string;
  fullName: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  matricNumber?: string;
  staffId?: string;
  departmentId?: string;
  phone?: string;
  photoUrl?: string;
  createdAt: number;
}

export interface Department {
  _id: string;
  name: string;
  code: string;
  hod?: string;
}

export type LevelName = "ND I" | "ND II" | "HND I" | "HND II";

export interface Level {
  _id: string;
  departmentId: string;
  levelName: LevelName;
}

export type LecturerStatus = "Active" | "Inactive";

export interface Lecturer {
  _id: string;
  userId?: string;
  name: string;
  email: string;
  phone?: string;
  departmentId: string;
  status: LecturerStatus;
}

export type Semester = "First" | "Second";

export interface Course {
  _id: string;
  code: string;
  title: string;
  creditUnit: number;
  semester: Semester;
  levelId: string;
  departmentId: string;
  lecturerId: string;
}

export type RoomType = "Lecture Hall" | "Laboratory";
export type RoomStatus = "Available" | "Maintenance";

export interface Room {
  _id: string;
  roomName: string;
  roomType: RoomType;
  capacity: number;
  features: string[]; // e.g., ["Projector", "AC", "Whiteboard", "Fan"]
  status: RoomStatus;
}

export type WeekDay = "Monday" | "Tuesday" | "Wednesday" | "Thursday" | "Friday";

export interface TimeSlot {
  _id: string;
  day: WeekDay;
  startTime: string; // e.g., "08:00 AM"
  endTime: string; // e.g., "09:30 AM"
  slotCode: string; // e.g., "M1", "M2"
}

export interface Availability {
  _id: string;
  lecturerId: string;
  timeSlotId: string;
  available: boolean;
}

export type TimetableStatus = "draft" | "published" | "archived";

export interface TimetableStatistics {
  totalCourses: number;
  scheduledCourses: number;
  unscheduledCourses: number;
  conflictsResolved: number;
  roomsUsed: number;
}

export interface Timetable {
  _id: string;
  version: string; // e.g., "Version 1"
  session: string; // e.g., "2023/2024"
  semester: Semester;
  generatedBy: string;
  generatedAt: number;
  status: TimetableStatus;
  statistics: TimetableStatistics;
}

export interface TimetableEntry {
  _id: string;
  timetableId: string;
  courseId: string;
  roomId: string;
  lecturerId: string;
  levelId: string;
  departmentId: string;
  timeSlotId: string;
}
