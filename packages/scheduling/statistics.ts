import type { TimetableEntry, TimetableStatistics } from "@smart-timetable/types";

export function computeTimetableStatistics(
  totalCoursesCount: number,
  entries: Omit<TimetableEntry, "_id">[],
  conflictsResolvedCount: number
): TimetableStatistics {
  const scheduledCount = entries.length;
  const unscheduledCount = Math.max(0, totalCoursesCount - scheduledCount);

  // Count unique rooms used
  const roomsUsed = new Set(entries.map((e) => e.roomId)).size;

  return {
    totalCourses: totalCoursesCount,
    scheduledCourses: scheduledCount,
    unscheduledCourses: unscheduledCount,
    conflictsResolved: conflictsResolvedCount,
    roomsUsed,
  };
}
