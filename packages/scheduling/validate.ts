import type { Course, Room, Lecturer, TimeSlot } from "@smart-timetable/types";

export interface PreGenValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
}

export function validateAcademicSetup(data: {
  courses: Course[];
  rooms: Room[];
  lecturers: Lecturer[];
  timeSlots: TimeSlot[];
}): PreGenValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  // Core existence checks
  if (data.courses.length === 0) {
    errors.push("No courses defined for scheduling.");
  }
  if (data.rooms.length === 0) {
    errors.push("No classrooms defined in the inventory.");
  }
  if (data.timeSlots.length === 0) {
    errors.push("No time slots configured in the schedule calendar.");
  }
  if (data.lecturers.length === 0) {
    errors.push("No lecturers registered in the system.");
  }

  // Check 1: Courses missing lecturer allocations (blocking error)
  const unassignedCourses = data.courses.filter((c) => !c.lecturerId);
  if (unassignedCourses.length > 0) {
    errors.push(`${unassignedCourses.length} course(s) are missing lecturer assignments.`);
  }

  // Check 2: Classrooms with 0 seating capacity (blocking error)
  const zeroCapacityRooms = data.rooms.filter((r) => r.capacity <= 0);
  if (zeroCapacityRooms.length > 0) {
    errors.push(`${zeroCapacityRooms.length} classroom(s) have 0 capacity configured.`);
  }

  // Check 3: Lecturers with 0 courses assigned to teach (non blocking warning)
  const idleLecturers = data.lecturers.filter((lec) => {
    const isTeaching = data.courses.some((c) => c.lecturerId === lec._id);
    return !isTeaching;
  });
  if (idleLecturers.length > 0) {
    warnings.push(`${idleLecturers.length} active lecturer(s) have 0 course allocations.`);
  }

  // Check 4: Unused classrooms in inventory (non blocking warning)
  // At pre generation audit, we warn if there are classrooms defined but operational status is maintenance
  const maintenanceRooms = data.rooms.filter((r) => r.status === "Maintenance");
  if (maintenanceRooms.length > 0) {
    warnings.push(`${maintenanceRooms.length} classroom(s) are set to Maintenance status and will be skipped.`);
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
  };
}
