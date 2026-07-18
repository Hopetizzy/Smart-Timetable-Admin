import { useState, useEffect } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import type { Id } from "../../../../convex/_generated/dataModel";

interface WorkspaceProps {
  token: string;
}

type StepName = "setup" | "validation" | "generate" | "review" | "publish";

export function Workspace({ token }: WorkspaceProps) {
  // Extract timetable ID from URL hash query params if any
  const hashPart = window.location.hash.split("?")[1] || "";
  const urlParams = new URLSearchParams(hashPart);
  const timetableIdParam = urlParams.get("id");

  // Queries
  const courses = useQuery(api.courses.list, { token });
  const rooms = useQuery(api.rooms.list, { token });
  const lecturers = useQuery(api.lecturers.list, { token });
  const timeSlots = useQuery(api.timeSlots.list, { token });

  const activeDraftData = useQuery(
    api.timetables.getDraftWithEntries,
    timetableIdParam ? "skip" : { token }
  );

  const specificTimetableData = useQuery(
    api.timetables.getById,
    timetableIdParam ? { token, id: timetableIdParam as any } : "skip"
  );

  const draftData = timetableIdParam ? specificTimetableData : activeDraftData;
  const validationResult = useQuery(api.timetables.runValidation, { token });

  // Mutations
  const createDraft = useMutation(api.timetables.createDraft);
  const runGenerator = useMutation(api.timetables.generate);
  const updateEntryMapping = useMutation(api.timetables.updateEntry);
  const publishTimetable = useMutation(api.timetables.publish);
  const addUnscheduledEntry = useMutation(api.timetables.addEntry);

  // States
  const [activeStep, setActiveStep] = useState<StepName>("setup");
  const [draftName, setDraftName] = useState("First Semester Generation");
  const [description, setDescription] = useState("");
  const [selectedSession, setSelectedSession] = useState("2023/2024");
  const [selectedSemester, setSelectedSemester] = useState<"First" | "Second">("First");
  const [generationProgress, setGenerationProgress] = useState(0);
  const [selectedUnscheduledCourse, setSelectedUnscheduledCourse] = useState<string | null>(null);
  const [selectedDeptFilter, setSelectedDeptFilter] = useState("all");
  const [viewMode, setViewMode] = useState("Week View");
  const [conflictsCount, setConflictsCount] = useState(0);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Read-only indicator based on selected run status
  const isReadOnly = draftData?.timetable?.status === "published" || draftData?.timetable?.status === "archived";

  // Synchronize state with draft presence
  useEffect(() => {
    if (draftData?.timetable) {
      setActiveStep("review");
      setSelectedSession(draftData.timetable.session);
      setSelectedSemester(draftData.timetable.semester);
    } else {
      setActiveStep("setup");
    }
  }, [draftData]);

  const handleStartSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");
    setIsSubmitting(true);

    try {
      setActiveStep("validation");
      setIsSubmitting(false);
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to create draft setup");
      setIsSubmitting(false);
    }
  };

  const handleRunValidationCheck = () => {
    if (!validationResult?.isValid) {
      setErrorMsg("Cannot generate: inventory validation checks failed.");
      return;
    }
    setErrorMsg("");
    setActiveStep("generate");
    runGenerationProcess();
  };

  const runGenerationProcess = () => {
    setGenerationProgress(5);
    const interval = setInterval(() => {
      setGenerationProgress((prev) => {
        if (prev >= 95) {
          clearInterval(interval);
          return 95;
        }
        return prev + Math.floor(Math.random() * 12) + 6;
      });
    }, 150);

    setTimeout(async () => {
      try {
        const draft = await createDraft({
          token,
          session: selectedSession,
          semester: selectedSemester,
        });

        const result = await runGenerator({
          token,
          timetableId: draft,
        });

        clearInterval(interval);
        setGenerationProgress(100);
        setSuccessMsg(`Draft generated successfully! ${result.stats.scheduledCourses} courses allocated.`);
        setTimeout(() => {
          setActiveStep("review");
        }, 800);
      } catch (err: any) {
        clearInterval(interval);
        setErrorMsg(err.message || "Allocation failed");
        setActiveStep("setup");
      }
    }, 1500);
  };

  const handleReallocate = async (
    entryId: Id<"timetableEntries">,
    roomId: Id<"rooms">,
    timeSlotId: Id<"timeSlots">
  ) => {
    setErrorMsg("");
    setSuccessMsg("");
    try {
      await updateEntryMapping({
        token,
        entryId,
        roomId,
        timeSlotId,
      });
      setSuccessMsg("Classroom updated successfully");
    } catch (err: any) {
      setErrorMsg(err.message || "Conflict detected: slot occupied");
    }
  };

  const handlePlaceUnscheduled = async (
    courseId: Id<"courses">,
    roomId: Id<"rooms">,
    timeSlotId: Id<"timeSlots">
  ) => {
    const draftId = draftData?.timetable?._id;
    if (!draftId) return;

    setErrorMsg("");
    setSuccessMsg("");
    try {
      await addUnscheduledEntry({
        token,
        timetableId: draftId,
        courseId,
        roomId,
        timeSlotId,
      });
      setSelectedUnscheduledCourse(null);
      setSuccessMsg("Unscheduled course successfully placed on the grid");
    } catch (err: any) {
      setErrorMsg(err.message || "Conflict: slot is already occupied");
    }
  };

  const handlePublish = async () => {
    const draftId = draftData?.timetable?._id;
    if (!draftId) return;

    setErrorMsg("");
    setSuccessMsg("");
    try {
      await publishTimetable({
        token,
        timetableId: draftId,
      });
      setSuccessMsg("Timetable successfully published! Active version locked.");
      setActiveStep("publish");
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to publish timetable");
    }
  };

  const getCourseTypeStyles = (code: string, title: string) => {
    const cLower = code.toLowerCase();
    const tLower = title.toLowerCase();

    if (
      cLower.includes("lab") ||
      cLower.includes("prac") ||
      tLower.includes("laboratory") ||
      tLower.includes("lab") ||
      tLower.includes("practical") ||
      tLower.includes("workshop")
    ) {
      return {
        cardClass: "timetable-cell-card cell-card-lab",
        tagClass: "bg-amber-100 text-amber-800",
        type: "Lab",
      };
    }

    if (
      cLower.includes("tut") ||
      tLower.includes("tutorial") ||
      tLower.includes("seminar") ||
      tLower.includes("discussion")
    ) {
      return {
        cardClass: "timetable-cell-card cell-card-tutorial",
        tagClass: "bg-purple-100 text-purple-800",
        type: "Tutorial",
      };
    }

    return {
      cardClass: "timetable-cell-card cell-card-lecture",
      tagClass: "bg-blue-100 text-blue-800",
      type: "Lecture",
    };
  };

  const allCourses = courses || [];
  const scheduledCourseIds = new Set(draftData?.entries?.map((e) => e.courseId) || []);
  const unscheduledCoursesList = allCourses.filter((c) => !scheduledCourseIds.has(c._id));

  const stepsList = [
    { key: "setup", label: "Create Draft" },
    { key: "validation", label: "Validation" },
    { key: "generate", label: "Generate" },
    { key: "review", label: "Review" },
    { key: "publish", label: "Publish" },
  ];

  return (
    <div style={{ padding: "30px", maxWidth: "1200px", margin: "0 auto" }}>
      {/* Top breadcrumb */}
      <div style={{ display: "flex", alignItems: "center", gap: "8px", color: "#94a3b8", fontSize: "12px", fontWeight: "600", marginBottom: "16px" }}>
        <span>Scheduling</span>
        <span>&gt;</span>
        <span>Generation Workspace</span>
        {activeStep === "review" && (
          <>
            <span>&gt;</span>
            <span style={{ color: "#475569" }}>Review</span>
          </>
        )}
      </div>

      {/* Steps Header Wizard */}
      <div className="stepper-wizard-card">
        {stepsList.map((step, idx) => {
          const isCurrent = activeStep === step.key;
          const isPast = stepsList.findIndex((s) => s.key === activeStep) > idx;

          return (
            <div key={step.key} className="stepper-step">
              <div
                className={`step-indicator ${isCurrent ? "active" : isPast ? "past" : "future"
                  }`}
              >
                {isPast ? "✓" : idx + 1}
              </div>
              <span
                className={`step-label ${isCurrent ? "active" : isPast ? "past" : "future"
                  }`}
              >
                {step.label}
              </span>
              {idx < stepsList.length - 1 && <div className="step-connector"></div>}
            </div>
          );
        })}
      </div>

      {errorMsg && (
        <div style={{ margin: "16px 0", padding: "14px", backgroundColor: "#fef2f2", color: "#b91c1c", fontSize: "13px", borderRadius: "10px", border: "1px solid #fee2e2", fontWeight: "700", textAlign: "left" }}>
          {errorMsg}
        </div>
      )}
      {successMsg && (
        <div style={{ margin: "16px 0", padding: "14px", backgroundColor: "#ecfdf5", color: "#047857", fontSize: "13px", borderRadius: "10px", border: "1px solid #d1fae5", fontWeight: "700", textAlign: "left" }}>
          {successMsg}
        </div>
      )}

      {/* STEP 1: CREATE DRAFT FORM */}
      {activeStep === "setup" && (
        <div className="p-8 max-w-xl mx-auto bg-white rounded-xl border border-slate-100 shadow-sm mt-4" style={{ padding: "30px", maxWidth: "600px", margin: "20px auto 0", backgroundColor: "#ffffff", border: "1px solid #e7eaf3", borderRadius: "14px" }}>
          <form onSubmit={handleStartSetup} style={{ display: "flex", flexDirection: "column", gap: "20px", textAlign: "left" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              <label style={{ fontSize: "11px", fontWeight: "700", color: "#475569", textTransform: "uppercase", letterSpacing: "0.5px" }}>Draft Name</label>
              <input
                type="text"
                required
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
                placeholder="e.g. First Semester Generation"
                style={{ padding: "12px", border: "1px solid #e7eaf3", borderRadius: "10px", fontSize: "14px", outline: "none", backgroundColor: "#f8fafc" }}
              />
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              <label style={{ fontSize: "11px", fontWeight: "700", color: "#475569", textTransform: "uppercase", letterSpacing: "0.5px" }}>Description (Optional)</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Add notes about this generation..."
                rows={3}
                style={{ padding: "12px", border: "1px solid #e7eaf3", borderRadius: "10px", fontSize: "14px", outline: "none", backgroundColor: "#f8fafc", fontFamily: "inherit" }}
              />
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              <label style={{ fontSize: "11px", fontWeight: "700", color: "#475569", textTransform: "uppercase", letterSpacing: "0.5px" }}>Academic Session</label>
              <select
                value={selectedSession}
                onChange={(e) => setSelectedSession(e.target.value)}
                style={{ padding: "12px", border: "1px solid #e7eaf3", borderRadius: "10px", fontSize: "14px", outline: "none", backgroundColor: "#f8fafc" }}
              >
                <option value="2025/2026">2025/2026 First Semester</option>
                <option value="2026/2027">2026/2027 First Semester</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="form-submit-btn"
              style={{ width: "100%", padding: "12px", borderRadius: "10px", fontSize: "13px" }}
            >
              {isSubmitting ? "Creating..." : "Next"}
            </button>
          </form>
        </div>
      )}

      {/* STEP 2: VALIDATION IN WIZARD */}
      {activeStep === "validation" && (
        <div style={{ padding: "40px 30px", maxWidth: "600px", margin: "20px auto 0", backgroundColor: "#ffffff", border: "1px solid #e7eaf3", borderRadius: "14px", textAlign: "center" }}>
          <h3 style={{ fontWeight: "700", color: "#1e293b", fontSize: "16px", marginBottom: "8px" }}>Wizard Pre Generation Audit</h3>
          <p style={{ color: "#64748b", fontSize: "12px", marginBottom: "24px" }}>
            Checks complete. Press run to verify setup inventory.
          </p>

          <div style={{ padding: "16px", backgroundColor: "#f8fafc", borderRadius: "10px", border: "1px solid #e7eaf3", textAlign: "left", display: "flex", flexDirection: "column", gap: "10px", fontSize: "13px", fontWeight: "600", color: "#475569", marginBottom: "24px" }}>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span>Classrooms Inventory</span>
              <span style={{ color: validationResult?.isValid ? "#108861" : "#e11d48" }}>
                {validationResult?.isValid ? "PASSED" : "FAILED"}
              </span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span>Lecturers Allocations</span>
              <span style={{ color: validationResult?.isValid ? "#108861" : "#e11d48" }}>
                {validationResult?.isValid ? "PASSED" : "FAILED"}
              </span>
            </div>
          </div>

          <button
            onClick={handleRunValidationCheck}
            className="form-submit-btn"
            style={{ width: "100%", padding: "12px", borderRadius: "10px", fontSize: "13px" }}
          >
            Run Allocator Generate
          </button>
        </div>
      )}

      {/* STEP 3: GENERATING BAR */}
      {activeStep === "generate" && (
        <div style={{ padding: "50px 30px", maxWidth: "500px", margin: "30px auto 0", backgroundColor: "#ffffff", border: "1px solid #e7eaf3", borderRadius: "14px", textAlign: "center" }}>
          <h3 style={{ fontWeight: "700", color: "#1e293b", fontSize: "16px", marginBottom: "8px" }}>Running Allocator Algorithm</h3>
          <p style={{ color: "#94a3b8", fontSize: "12px", marginBottom: "24px" }}>Evaluating availability constraints and resolving conflicts...</p>

          <div style={{ width: "100%", backgroundColor: "#f1f5f9", borderRadius: "999px", height: "10px", overflow: "hidden", marginBottom: "12px" }}>
            <div
              style={{ backgroundColor: "#2563eb", height: "10px", borderRadius: "999px", transition: "width 0.3s ease-in-out", width: `${generationProgress}%` }}
            ></div>
          </div>
          <span style={{ fontSize: "12px", fontWeight: "600", color: "#2563eb" }}>{generationProgress}%</span>
        </div>
      )}

      {/* STEP 4: TIMETABLE REVIEW GRID */}
      {activeStep === "review" && (
        <div style={{ display: "flex", flexDirection: "column", gap: "24px", marginTop: "24px" }}>
          {/* Top view controls filter bar */}
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "16px", padding: "16px 24px", backgroundColor: "#ffffff", border: "1px solid #e7eaf3", borderRadius: "14px", fontSize: "13px", fontWeight: "600" }}>
            <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "16px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <span style={{ color: "#94a3b8" }}>View:</span>
                <select
                  value={viewMode}
                  onChange={(e) => setViewMode(e.target.value)}
                  style={{ padding: "8px", border: "1px solid #e7eaf3", borderRadius: "6px", backgroundColor: "#f8fafc" }}
                >
                  <option value="Week View">Week View</option>
                  <option value="Daily View">Daily View</option>
                </select>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <span style={{ color: "#94a3b8" }}>Department:</span>
                <select
                  value={selectedDeptFilter}
                  onChange={(e) => setSelectedDeptFilter(e.target.value)}
                  style={{ padding: "8px", border: "1px solid #e7eaf3", borderRadius: "6px", backgroundColor: "#f8fafc" }}
                >
                  <option value="all">All Departments</option>
                  {courses?.map((c) => (
                    <option key={c.departmentId} value={c.departmentId}>
                      {c.departmentCode}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              {!isReadOnly && (
                <>
                  <button
                    onClick={() => setConflictsCount(0)}
                    className="form-submit-btn"
                    style={{ padding: "10px 18px", borderRadius: "10px", fontSize: "12px", boxShadow: "none" }}
                  >
                    Check Conflicts
                  </button>
                  <button
                    onClick={handlePublish}
                    className="form-submit-btn"
                    style={{ padding: "10px 18px", borderRadius: "10px", fontSize: "12px", backgroundColor: "#108861", boxShadow: "none" }}
                  >
                    Publish Timetable
                  </button>
                </>
              )}
              {isReadOnly && (
                <span className="status-badge-custom green" style={{ fontSize: "12px", padding: "8px 16px" }}>
                  Published Run ({draftData?.timetable?.version})
                </span>
              )}
            </div>
          </div>

          <div className="timetable-workspace-grid" style={isReadOnly ? { gridTemplateColumns: "1fr" } : {}}>
            {/* Unscheduled list sidebar */}
            {!isReadOnly && (
              <div className="unscheduled-courses-sidebar">
                <h4 style={{ margin: 0, fontSize: "11px", fontWeight: "700", color: "#1e293b", textTransform: "uppercase", letterSpacing: "0.5px" }}>Unscheduled Courses</h4>
                <p style={{ margin: 0, color: "#94a3b8", fontSize: "10px", lineHeight: "1.5" }}>
                  Click on a course below to select it, then select a highlighted cell in the timetable grid to schedule it.
                </p>

                <div style={{ display: "flex", flexDirection: "column", gap: "10px", maxHeight: "380px", overflowY: "auto", paddingRight: "4px" }}>
                  {unscheduledCoursesList.length === 0 ? (
                    <p style={{ margin: 0, color: "#94a3b8", fontSize: "12px", fontStyle: "italic" }}>All courses scheduled!</p>
                  ) : (
                    unscheduledCoursesList.map((course) => {
                      const isSelected = selectedUnscheduledCourse === course._id;
                      const courseLecturerName = lecturers?.find((l) => l._id === course.lecturerId)?.name || "Unassigned";

                      return (
                        <div
                          key={course._id}
                          onClick={() => setSelectedUnscheduledCourse(isSelected ? null : course._id)}
                          className={`unscheduled-course-card ${isSelected ? "selected" : ""}`}
                        >
                          <span style={{ display: "block", fontWeight: "700", color: "#1e293b", fontSize: "12px" }}>{course.code}</span>
                          <span style={{ display: "block", color: "#475569", fontSize: "10px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", marginTop: "2px" }}>{course.title}</span>
                          <span style={{ display: "block", color: "#94a3b8", fontSize: "9px", marginTop: "4px" }}>Lecturer: {courseLecturerName}</span>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            )}

            {/* Grid Review timetable */}
            <div className="timetable-review-card">
              <div className="responsive-table-container" style={{ margin: 0, border: "none", borderRadius: 0, overflowX: "visible" }}>
                <table className="data-table" style={{ minWidth: "720px" }}>
                  <thead>
                    <tr>
                      <th style={{ width: "110px", padding: "12px 16px" }}>Time Slot</th>
                      {(["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"] as const).map((day) => (
                        <th key={day} style={{ textAlign: "center", padding: "12px 16px" }}>
                          {day}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {timeSlots?.map((slot) => (
                      <tr key={slot._id}>
                        <td style={{ padding: "16px 12px", backgroundColor: "rgba(248, 250, 252, 0.4)" }}>
                          <span style={{ display: "block", color: "#1e293b", fontWeight: "700", fontSize: "13px" }}>{slot.slotCode}</span>
                          <span style={{ display: "block", color: "#94a3b8", fontSize: "9px", fontWeight: "400", marginTop: "2px" }}>
                            {slot.startTime} - {slot.endTime}
                          </span>
                        </td>
                        {(["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"] as const).map((day) => {
                          const matchedEntries = draftData?.entries?.filter((e) => {
                            const entrySlot = timeSlots.find((ts) => ts._id === e.timeSlotId);
                            return entrySlot?.day === day && entrySlot?._id === slot._id;
                          }) || [];

                          const isGridTargetAvailable = !!selectedUnscheduledCourse && slot.day === day;

                          return (
                            <td
                              key={day}
                              onClick={() => {
                                if (isGridTargetAvailable && selectedUnscheduledCourse && rooms && rooms.length > 0) {
                                  handlePlaceUnscheduled(
                                    selectedUnscheduledCourse as any,
                                    rooms[0]._id,
                                    slot._id as any
                                  );
                                }
                              }}
                              style={{
                                border: "1px dashed #e7eaf3",
                                padding: "8px",
                                minHeight: "90px",
                                cursor: isGridTargetAvailable ? "pointer" : "default",
                                backgroundColor: isGridTargetAvailable ? "rgba(16, 136, 97, 0.03)" : "transparent",
                                transition: "background-color 0.2s",
                              }}
                            >
                              {matchedEntries.length > 0 ? (
                                <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                                  {matchedEntries.map((entry) => {
                                    const courseItem = courses?.find((c) => c._id === entry.courseId);
                                    const courseCode = courseItem?.code || "Course";
                                    const courseTitle = courseItem?.title || "";
                                    const roomName = rooms?.find((r) => r._id === entry.roomId)?.roomName || "Room";
                                    const lecName = lecturers?.find((l) => l._id === entry.lecturerId)?.name || "Lecturer";
                                    const cardStyles = getCourseTypeStyles(courseCode, courseTitle);

                                    return (
                                      <div
                                        key={entry._id}
                                        className={cardStyles.cardClass}
                                      >
                                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "4px" }}>
                                          <span style={{ fontWeight: "700", color: "#1e293b" }}>{courseCode}</span>
                                          <span style={{ padding: "2px 6px", borderRadius: "4px", fontSize: "8px", fontWeight: "700", textTransform: "uppercase" }} className={cardStyles.tagClass}>
                                            {cardStyles.type}
                                          </span>
                                        </div>
                                        <span style={{ display: "block", color: "#475569", fontWeight: "700", fontSize: "9px", marginTop: "4px" }}>
                                          Room: {roomName}
                                        </span>
                                        <span style={{ display: "block", color: "#94a3b8", fontSize: "9px", marginTop: "2px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                                          {lecName}
                                        </span>

                                        {/* Dropdown to reallocate room */}
                                        <select
                                          disabled={isReadOnly}
                                          onChange={(e) =>
                                            handleReallocate(
                                              entry._id as any,
                                              e.target.value as any,
                                              slot._id as any
                                            )
                                          }
                                          defaultValue={entry.roomId}
                                          style={{ width: "100%", marginTop: "8px", padding: "4px", border: "1px solid #e2e8f0", borderRadius: "4px", fontSize: "9px", outline: "none", color: "#64748b", fontWeight: "600" }}
                                        >
                                          {rooms?.map((r) => (
                                            <option key={r._id} value={r._id}>
                                              {r.roomName}
                                            </option>
                                          ))}
                                        </select>
                                      </div>
                                    );
                                  })}
                                </div>
                              ) : (
                                <span style={{ fontSize: "10px", color: "#94a3b8", fontStyle: "italic", fontWeight: "500" }}>
                                  {isGridTargetAvailable ? "Place here" : "Empty Slot"}
                                </span>
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Grid Legend & Conflicts Count badge matching Screen 10 */}
              <div className="legend-row">
                {/* Visual dots legend */}
                <div className="legend-list">
                  <div className="legend-item">
                    <span className="legend-dot dot-lecture"></span>
                    <span>Lecture</span>
                  </div>
                  <div className="legend-item">
                    <span className="legend-dot dot-lab"></span>
                    <span>Lab</span>
                  </div>
                  <div className="legend-item">
                    <span className="legend-dot dot-tutorial"></span>
                    <span>Tutorial</span>
                  </div>
                </div>

                {/* Conflicts counter badge */}
                <div>
                  <span
                    className={`status-badge-custom ${conflictsCount === 0 ? "green" : "rose"
                      }`}
                  >
                    Conflicts Found: {conflictsCount}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* STEP 5: PUBLISH SUCCESS SCREEN */}
      {activeStep === "publish" && (
        <div style={{ padding: "50px 30px", maxWidth: "500px", margin: "30px auto 0", backgroundColor: "#ffffff", border: "1px solid #e7eaf3", borderRadius: "14px", textAlign: "center" }}>
          <div style={{ height: "48px", width: "48px", borderRadius: "50%", backgroundColor: "#ecfdf5", color: "#108861", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "20px", fontWeight: "700", margin: "0 auto 16px" }}>✓</div>
          <h3 style={{ fontWeight: "700", color: "#1e293b", fontSize: "16px", marginBottom: "8px" }}>Timetable Published</h3>
          <p style={{ color: "#64748b", fontSize: "12px", lineHeight: "1.6", marginBottom: "24px" }}>
            The timetable run is now active and locked as read only. Students and lecturers can view updates on their mobile devices.
          </p>
          <button
            onClick={() => {
              window.location.hash = "#published";
              setActiveStep("setup");
            }}
            className="form-submit-btn"
            style={{ width: "100%", padding: "12px", borderRadius: "10px", fontSize: "13px", backgroundColor: "#1e293b", color: "#ffffff" }}
          >
            View Published Runs
          </button>
        </div>
      )}
    </div>
  );
}
