import { z } from "zod";

export const LoginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const StudentLoginSchema = z.object({
  matricNumber: z.string().min(5, "Matriculation number is required"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const DepartmentSchema = z.object({
  name: z.string().min(3, "Name must be at least 3 characters"),
  code: z.string().min(2, "Code must be at least 2 characters").max(10, "Code cannot exceed 10 characters"),
  hod: z.string().optional(),
});

export const LecturerSchema = z.object({
  name: z.string().min(3, "Name must be at least 3 characters"),
  email: z.string().email("Invalid email address"),
  phone: z.string().optional(),
  departmentId: z.string({ required_error: "Department is required" }),
  status: z.enum(["Active", "Inactive"]).default("Active"),
});

export const RoomSchema = z.object({
  roomName: z.string().min(2, "Room name must be at least 2 characters"),
  roomType: z.enum(["Lecture Hall", "Laboratory"], { required_error: "Room type is required" }),
  capacity: z.number().int().positive("Capacity must be positive"),
  features: z.array(z.string()).default([]),
  status: z.enum(["Available", "Maintenance"]).default("Available"),
});

export const CourseSchema = z.object({
  code: z.string().min(3, "Course code must be at least 3 characters"),
  title: z.string().min(3, "Course title must be at least 3 characters"),
  creditUnit: z.number().int().min(1, "Credit Unit must be at least 1").max(6, "Credit Unit cannot exceed 6"),
  semester: z.enum(["First", "Second"], { required_error: "Semester is required" }),
  levelId: z.string({ required_error: "Level is required" }),
  departmentId: z.string({ required_error: "Department is required" }),
  lecturerId: z.string({ required_error: "Lecturer is required" }),
});

export const TimeSlotSchema = z.object({
  day: z.enum(["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], { required_error: "Day is required" }),
  startTime: z.string().regex(/^(0?[1-9]|1[0-2]):[0-5][0-9]\s(AM|PM)$/, "Must be in format HH:MM AM/PM"),
  endTime: z.string().regex(/^(0?[1-9]|1[0-2]):[0-5][0-9]\s(AM|PM)$/, "Must be in format HH:MM AM/PM"),
  slotCode: z.string().min(1, "Slot code is required"),
});

export const LevelSchema = z.object({
  departmentId: z.string({ required_error: "Department is required" }),
  levelName: z.enum(["ND I", "ND II", "HND I", "HND II"], { required_error: "Level Name is required" }),
});
