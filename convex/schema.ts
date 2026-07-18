import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  users: defineTable({
    fullName: v.string(),
    email: v.string(),
    passwordHash: v.string(),
    role: v.union(v.literal("admin"), v.literal("lecturer"), v.literal("student")),
    matricNumber: v.optional(v.string()),
    staffId: v.optional(v.string()),
    departmentId: v.optional(v.id("departments")),
    levelId: v.optional(v.id("levels")),
    phone: v.optional(v.string()),
    photoUrl: v.optional(v.string()),
    createdAt: v.number(),
  })
    .index("by_email", ["email"])
    .index("by_matric", ["matricNumber"])
    .index("by_staff", ["staffId"]),

  departments: defineTable({
    name: v.string(),
    code: v.string(),
    hod: v.optional(v.string()),
  }).index("by_code", ["code"]),

  levels: defineTable({
    departmentId: v.id("departments"),
    levelName: v.union(v.literal("ND I"), v.literal("ND II"), v.literal("HND I"), v.literal("HND II")),
  }).index("by_department", ["departmentId"]),

  lecturers: defineTable({
    userId: v.optional(v.id("users")),
    name: v.string(),
    email: v.string(),
    phone: v.optional(v.string()),
    departmentId: v.id("departments"),
    status: v.union(v.literal("Active"), v.literal("Inactive")),
  })
    .index("by_email", ["email"])
    .index("by_department", ["departmentId"]),

  courses: defineTable({
    code: v.string(),
    title: v.string(),
    creditUnit: v.number(),
    semester: v.union(v.literal("First"), v.literal("Second")),
    levelId: v.id("levels"),
    departmentId: v.id("departments"),
    lecturerId: v.id("lecturers"),
  })
    .index("by_code", ["code"])
    .index("by_department_level", ["departmentId", "levelId"]),

  rooms: defineTable({
    roomName: v.string(),
    roomType: v.union(v.literal("Lecture Hall"), v.literal("Laboratory")),
    capacity: v.number(),
    features: v.array(v.string()),
    status: v.union(v.literal("Available"), v.literal("Maintenance")),
  }).index("by_name", ["roomName"]),

  timeSlots: defineTable({
    day: v.union(v.literal("Monday"), v.literal("Tuesday"), v.literal("Wednesday"), v.literal("Thursday"), v.literal("Friday")),
    startTime: v.string(),
    endTime: v.string(),
    slotCode: v.string(),
  }).index("by_code", ["slotCode"]),

  availability: defineTable({
    lecturerId: v.id("lecturers"),
    timeSlotId: v.id("timeSlots"),
    available: v.boolean(),
  })
    .index("by_lecturer", ["lecturerId"])
    .index("by_lecturer_slot", ["lecturerId", "timeSlotId"]),

  timetables: defineTable({
    version: v.string(),
    session: v.string(),
    semester: v.union(v.literal("First"), v.literal("Second")),
    generatedBy: v.id("users"),
    generatedAt: v.number(),
    status: v.union(v.literal("draft"), v.literal("published"), v.literal("archived")),
    statistics: v.object({
      totalCourses: v.number(),
      scheduledCourses: v.number(),
      unscheduledCourses: v.number(),
      conflictsResolved: v.number(),
      roomsUsed: v.number(),
    }),
  }).index("by_status", ["status"]),

  timetableEntries: defineTable({
    timetableId: v.id("timetables"),
    courseId: v.id("courses"),
    roomId: v.id("rooms"),
    lecturerId: v.id("lecturers"),
    levelId: v.id("levels"),
    departmentId: v.id("departments"),
    timeSlotId: v.id("timeSlots"),
  })
    .index("by_timetable", ["timetableId"])
    .index("by_lecturer_slot", ["lecturerId", "timeSlotId"])
    .index("by_room_slot", ["roomId", "timeSlotId"])
    .index("by_level_slot", ["levelId", "timeSlotId"]),

  sessions: defineTable({
    userId: v.id("users"),
    token: v.string(),
    expiresAt: v.number(),
  }).index("by_token", ["token"]),

  notices: defineTable({
    title: v.string(),
    content: v.string(),
    category: v.union(v.literal("General"), v.literal("Academic"), v.literal("Exams"), v.literal("Department")),
    createdAt: v.number(),
  }).index("by_created", ["createdAt"]),

  exams: defineTable({
    courseId: v.id("courses"),
    dateText: v.string(),
    timeText: v.string(),
    venue: v.string(),
    levelId: v.id("levels"),
    session: v.string(),
  }).index("by_level", ["levelId"]),

  notifications: defineTable({
    userId: v.id("users"),
    title: v.string(),
    message: v.string(),
    isRead: v.boolean(),
    createdAt: v.number(),
  }).index("by_user", ["userId"]),
});
