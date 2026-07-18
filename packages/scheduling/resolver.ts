import type { TimetableEntry, TimeSlot, Room, Availability } from "@smart-timetable/types";
import { isLecturerAvailable } from "./constraints";

// Conflict resolution using depth-limited backtracking search
export function findAlternativeSlot(
  entry: Omit<TimetableEntry, "_id">,
  timeSlots: TimeSlot[],
  rooms: Room[],
  availabilities: Availability[],
  existingEntries: Omit<TimetableEntry, "_id">[],
  visitedCourseIds: Set<string> = new Set(),
  depth = 0
): { success: boolean; updatedEntries?: Omit<TimetableEntry, "_id">[] } {
  // Guard against deep search loops to protect execution time
  if (depth >= 5) {
    return { success: false };
  }

  // Register current course to prevent cycles
  visitedCourseIds.add(entry.courseId);

  for (const slot of timeSlots) {
    // 1. Verify lecturer is available by default or explicitly override
    if (!isLecturerAvailable(entry.lecturerId, slot._id, availabilities)) {
      continue;
    }

    for (const room of rooms) {
      // 2. Filter existing entries clashing with this slot/room selection
      const conflicts = existingEntries.filter(
        (item) =>
          item.timeSlotId === slot._id &&
          (item.roomId === room._id ||
            item.lecturerId === entry.lecturerId ||
            item.levelId === entry.levelId)
      );

      // Scenario A: No conflicts at all, slot is completely open
      if (conflicts.length === 0) {
        const allocatedEntry = { ...entry, timeSlotId: slot._id, roomId: room._id };
        return {
          success: true,
          updatedEntries: [...existingEntries, allocatedEntry],
        };
      }

      // Scenario B: Exactly one conflict. Attempt to kick and reallocate
      if (conflicts.length === 1) {
        const conflicted = conflicts[0];

        // Skip if this conflicted course is already in the recursive chain
        if (visitedCourseIds.has(conflicted.courseId)) {
          continue;
        }

        // Temporarily extract the conflicted course allocation
        const remainingEntries = existingEntries.filter(
          (item) => item.courseId !== conflicted.courseId
        );

        // Recursive reallocation call
        const clonedVisited = new Set(visitedCourseIds);
        const subResult = findAlternativeSlot(
          conflicted,
          timeSlots,
          rooms,
          availabilities,
          remainingEntries,
          clonedVisited,
          depth + 1
        );

        if (subResult.success && subResult.updatedEntries) {
          // Successfully reallocated conflicted course, place this course in freed slot
          const allocatedEntry = { ...entry, timeSlotId: slot._id, roomId: room._id };
          return {
            success: true,
            updatedEntries: [...subResult.updatedEntries, allocatedEntry],
          };
        }
      }
    }
  }

  return { success: false };
}
