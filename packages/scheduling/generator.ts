import type { Course, Room, Lecturer, TimeSlot, TimetableEntry, Availability } from "@smart-timetable/types";
import { isLecturerAvailable, isLecturerClashing, isRoomClashing, isLevelClashing } from "./constraints";
import { findAlternativeSlot } from "./resolver";

export interface SchedulingInput {
  courses: Course[];
  rooms: Room[];
  lecturers: Lecturer[];
  timeSlots: TimeSlot[];
  availabilities: Availability[];
}

export interface SchedulingOutput {
  success: boolean;
  entries: Omit<TimetableEntry, "_id">[];
  unscheduledCourses: string[];
}

// Check if a course is a practical lab course based on code or title naming conventions
function isPracticalCourse(course: Course): boolean {
  const codeLower = course.code.toLowerCase();
  const titleLower = course.title.toLowerCase();
  return (
    codeLower.includes("lab") ||
    codeLower.includes("prac") ||
    titleLower.includes("laboratory") ||
    titleLower.includes("lab") ||
    titleLower.includes("practical") ||
    titleLower.includes("workshop")
  );
}

export function generateTimetableDraft(input: SchedulingInput): SchedulingOutput {
  let currentEntries: Omit<TimetableEntry, "_id">[] = [];
  const unscheduledCourses: string[] = [];

  // Sort courses by credit units descending first, then practical lab courses first
  const sortedCourses = [...input.courses].sort((a, b) => {
    // 1. Sort by credit unit descending
    if (b.creditUnit !== a.creditUnit) {
      return b.creditUnit - a.creditUnit;
    }
    // 2. Sort by practical course status (practicals first)
    const aIsPrac = isPracticalCourse(a);
    const bIsPrac = isPracticalCourse(b);
    if (aIsPrac !== bIsPrac) {
      return aIsPrac ? -1 : 1;
    }
    return 0;
  });

  // Allocation loop
  for (const course of sortedCourses) {
    let allocated = false;

    // Check if course has a valid assigned lecturer
    if (!course.lecturerId) {
      unscheduledCourses.push(course._id);
      continue;
    }

    // Try greedy slot search first (clash free slots)
    for (const slot of input.timeSlots) {
      // Verify lecturer is available for this slot
      if (!isLecturerAvailable(course.lecturerId, slot._id, input.availabilities)) {
        continue;
      }

      for (const room of input.rooms) {
        // Room must be operational (Available)
        if (room.status !== "Available") {
          continue;
        }

        // Validate conflicts
        const lecturerClash = isLecturerClashing(course.lecturerId, slot._id, currentEntries);
        const roomClash = isRoomClashing(room._id, slot._id, currentEntries);
        const levelClash = isLevelClashing(course.levelId, slot._id, currentEntries);

        if (!lecturerClash && !roomClash && !levelClash) {
          currentEntries.push({
            timetableId: "temp-draft",
            courseId: course._id,
            roomId: room._id,
            lecturerId: course.lecturerId,
            levelId: course.levelId,
            departmentId: course.departmentId,
            timeSlotId: slot._id,
          });
          allocated = true;
          break;
        }
      }

      if (allocated) {
        break;
      }
    }

    // If greedy allocation fails, trigger backtracking resolver to swap conflicts
    if (!allocated) {
      const draftEntry: Omit<TimetableEntry, "_id"> = {
        timetableId: "temp-draft",
        courseId: course._id,
        roomId: input.rooms[0]?._id || "", // placeholder, resolver will reassign
        lecturerId: course.lecturerId,
        levelId: course.levelId,
        departmentId: course.departmentId,
        timeSlotId: input.timeSlots[0]?._id || "", // placeholder
      };

      const resolverResult = findAlternativeSlot(
        draftEntry,
        input.timeSlots,
        input.rooms,
        input.availabilities,
        currentEntries
      );

      if (resolverResult.success && resolverResult.updatedEntries) {
        currentEntries = resolverResult.updatedEntries;
        allocated = true;
      }
    }

    // If backtracking also fails to find a solution, place on unscheduled list
    if (!allocated) {
      unscheduledCourses.push(course._id);
    }
  }

  return {
    success: unscheduledCourses.length === 0,
    entries: currentEntries,
    unscheduledCourses,
  };
}
