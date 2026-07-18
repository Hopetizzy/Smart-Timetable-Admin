import type { TimetableEntry, Availability } from "@smart-timetable/types";

// Check if a lecturer is already scheduled at the same time slot
export function isLecturerClashing(
  lecturerId: string,
  timeSlotId: string,
  existingEntries: Omit<TimetableEntry, "_id">[]
): boolean {
  return existingEntries.some(
    (entry) => entry.lecturerId === lecturerId && entry.timeSlotId === timeSlotId
  );
}

// Check if a classroom is already booked at the same time slot
export function isRoomClashing(
  roomId: string,
  timeSlotId: string,
  existingEntries: Omit<TimetableEntry, "_id">[]
): boolean {
  return existingEntries.some(
    (entry) => entry.roomId === roomId && entry.timeSlotId === timeSlotId
  );
}

// Check if a specific class level has overlapping schedules
export function isLevelClashing(
  levelId: string,
  timeSlotId: string,
  existingEntries: Omit<TimetableEntry, "_id">[]
): boolean {
  return existingEntries.some(
    (entry) => entry.levelId === levelId && entry.timeSlotId === timeSlotId
  );
}

// Check if a lecturer is available for the given time slot based on overrides
export function isLecturerAvailable(
  lecturerId: string,
  timeSlotId: string,
  availabilities: Availability[]
): boolean {
  const match = availabilities.find(
    (a) => a.lecturerId === lecturerId && a.timeSlotId === timeSlotId
  );
  // Lecturer is available by default unless an override says available is false
  return match ? match.available : true;
}
