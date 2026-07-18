import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import type { Id } from "../../../../convex/_generated/dataModel";

interface ExamsProps {
  token: string;
}

function cleanErrorMessage(err: any): string {
  if (!err) return "An unexpected error occurred";
  const msg = err.message || String(err);
  
  if (msg.includes("Uncaught Error:")) {
    const parts = msg.split("Uncaught Error:");
    return parts[1].split("at handler")[0].trim();
  }
  
  return msg;
}

export function Exams({ token }: ExamsProps) {
  // Queries
  const exams = useQuery(api.exams.list, { token });
  const courses = useQuery(api.courses.list, { token });
  const levels = useQuery(api.levels.list, { token });

  // Mutations
  const createExam = useMutation(api.exams.create);
  const updateExam = useMutation(api.exams.update);
  const removeExam = useMutation(api.exams.remove);

  // UI state
  const [searchQuery, setSearchQuery] = useState("");
  const [sessionFilter, setSessionFilter] = useState("all");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit">("create");
  
  // Form fields
  const [selectedId, setSelectedId] = useState<Id<"exams"> | null>(null);
  const [courseId, setCourseId] = useState<string>("");
  const [levelId, setLevelId] = useState<string>("");
  const [session, setSession] = useState("2025/2026 First Semester");
  const [dateText, setDateText] = useState("");
  const [timeText, setTimeText] = useState("");
  const [venue, setVenue] = useState("");
  
  const [errorMsg, setErrorMsg] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Filter exams based on search and session dropdown
  const filteredExams = (exams || []).filter((exam) => {
    const matchesSearch =
      exam.courseCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
      exam.courseTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
      exam.venue.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesSession =
      sessionFilter === "all" || exam.session === sessionFilter;
    return matchesSearch && matchesSession;
  });

  const openCreateModal = () => {
    setModalMode("create");
    setSelectedId(null);
    setCourseId(courses && courses.length > 0 ? courses[0]._id : "");
    setLevelId(levels && levels.length > 0 ? levels[0]._id : "");
    setSession("2025/2026 First Semester");
    setDateText("");
    setTimeText("");
    setVenue("");
    setErrorMsg("");
    setIsModalOpen(true);
  };

  const openEditModal = (exam: any) => {
    setModalMode("edit");
    setSelectedId(exam._id);
    setCourseId(exam.courseId);
    setLevelId(exam.levelId);
    setSession(exam.session);
    setDateText(exam.dateText);
    setTimeText(exam.timeText);
    setVenue(exam.venue);
    setErrorMsg("");
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setErrorMsg("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (!courseId) {
      setErrorMsg("Please select a course");
      return;
    }
    if (!levelId) {
      setErrorMsg("Please select a student level");
      return;
    }
    if (!dateText.trim()) {
      setErrorMsg("Please provide an exam date");
      return;
    }
    if (!timeText.trim()) {
      setErrorMsg("Please provide an exam time slot");
      return;
    }
    if (!venue.trim()) {
      setErrorMsg("Please provide an exam venue hall");
      return;
    }

    setIsSubmitting(true);

    try {
      if (modalMode === "create") {
        await createExam({
          token,
          courseId: courseId as Id<"courses">,
          levelId: levelId as Id<"levels">,
          session,
          dateText: dateText.trim(),
          timeText: timeText.trim(),
          venue: venue.trim(),
        });
      } else if (modalMode === "edit" && selectedId) {
        await updateExam({
          token,
          id: selectedId,
          courseId: courseId as Id<"courses">,
          levelId: levelId as Id<"levels">,
          session,
          dateText: dateText.trim(),
          timeText: timeText.trim(),
          venue: venue.trim(),
        });
      }
      setIsModalOpen(false);
    } catch (err: any) {
      setErrorMsg(cleanErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: Id<"exams">) => {
    if (confirm("Are you sure you want to delete this exam schedule? This action cannot be undone.")) {
      try {
        await removeExam({ token, id });
      } catch (err: any) {
        alert(cleanErrorMessage(err));
      }
    }
  };

  return (
    <div className="page-layout">
      {/* Breadcrumb section */}
      <div className="breadcrumb-section">
        <span className="breadcrumb-parent">Scheduling</span>
        <span className="breadcrumb-separator">&gt;</span>
        <span className="breadcrumb-current">Exams Setup</span>
      </div>

      {/* Page header row */}
      <div className="page-header-row">
        <h3 className="section-title">Examination Timetable</h3>
        <button className="action-add-btn" onClick={openCreateModal}>
          <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
          </svg>
          <span>Add Exam Slot</span>
        </button>
      </div>

      {/* Table grid card */}
      <div className="table-card">
        <div className="table-header-controls">
          <div className="search-input-wrapper">
            <svg className="search-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              placeholder="Search exam code, title or venue..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="search-control"
            />
          </div>

          <div className="filter-dropdown-wrapper">
            <span className="filter-label">Session Filter:</span>
            <select
              value={sessionFilter}
              onChange={(e) => setSessionFilter(e.target.value)}
              className="filter-select-control"
            >
              <option value="all">All Sessions</option>
              <option value="2025/2026 First Semester">2025/2026 First Semester</option>
              <option value="2026/2027 First Semester">2026/2027 First Semester</option>
            </select>
          </div>
        </div>

        {/* Loading and empty states */}
        {exams === undefined ? (
          <div className="loading-spinner-wrapper">
            <div className="loading-spinner"></div>
            <span>Loading exam timetable...</span>
          </div>
        ) : filteredExams.length === 0 ? (
          <div className="empty-state-wrapper">
            <p className="empty-state-text">No exams schedules registered yet for this session filter.</p>
          </div>
        ) : (
          <div className="responsive-table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Course Code</th>
                  <th>Course Title</th>
                  <th>Student Level</th>
                  <th>Session</th>
                  <th>Exam Date</th>
                  <th>Exam Time</th>
                  <th>Venue Hall</th>
                  <th style={{ textAlign: "right" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredExams.map((exam) => (
                  <tr key={exam._id}>
                    <td>
                      <span className="code-badge">{exam.courseCode}</span>
                    </td>
                    <td style={{ fontWeight: 600 }}>{exam.courseTitle}</td>
                    <td>
                      <span className="level-badge">{exam.levelName}</span>
                    </td>
                    <td>{exam.session}</td>
                    <td>{exam.dateText}</td>
                    <td>{exam.timeText}</td>
                    <td style={{ fontWeight: 500 }}>{exam.venue}</td>
                    <td>
                      <div className="actions-cell">
                        <button
                          onClick={() => openEditModal(exam)}
                          className="btn-icon-edit"
                          title="Edit Exam"
                        >
                          <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                        </button>
                        <button
                          onClick={() => handleDelete(exam._id)}
                          className="btn-icon-delete"
                          title="Delete Exam"
                        >
                          <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create / Edit Modal overlay form */}
      {isModalOpen && (
        <div className="modal-backdrop">
          <div className="modal-content-card">
            <div className="modal-header">
              <h4>{modalMode === "create" ? "Add New Exam Slot" : "Edit Exam Schedule"}</h4>
              <button className="modal-close-btn" onClick={handleCloseModal}>
                <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <form onSubmit={handleSubmit} className="modal-form">
              {errorMsg && (
                <div className="form-error-alert">
                  <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                  <span>{errorMsg}</span>
                </div>
              )}

              <div className="form-group">
                <label className="form-label">Course Allocation</label>
                <select
                  value={courseId}
                  onChange={(e) => setCourseId(e.target.value)}
                  className="form-control-select"
                  required
                >
                  <option value="">Select course allocation...</option>
                  {courses?.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.code} - {c.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Target Level</label>
                <select
                  value={levelId}
                  onChange={(e) => setLevelId(e.target.value)}
                  className="form-control-select"
                  required
                >
                  <option value="">Select level category...</option>
                  {levels?.map((l) => (
                    <option key={l._id} value={l._id}>
                      {l.levelName} ({l.departmentName})
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Academic Session</label>
                <select
                  value={session}
                  onChange={(e) => setSession(e.target.value)}
                  className="form-control-select"
                  required
                >
                  <option value="2025/2026 First Semester">2025/2026 First Semester</option>
                  <option value="2026/2027 First Semester">2026/2027 First Semester</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Exam Date text description</label>
                <input
                  type="text"
                  value={dateText}
                  onChange={(e) => setDateText(e.target.value)}
                  placeholder="e.g. Monday, 15 June"
                  className="form-control-input"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Exam Time slot</label>
                <input
                  type="text"
                  value={timeText}
                  onChange={(e) => setTimeText(e.target.value)}
                  placeholder="e.g. 09:00 AM - 12:00 PM"
                  className="form-control-input"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Exam Venue hall</label>
                <input
                  type="text"
                  value={venue}
                  onChange={(e) => setVenue(e.target.value)}
                  placeholder="e.g. Lecture Theatre 1"
                  className="form-control-input"
                  required
                />
              </div>

              <div className="modal-footer-row">
                <button type="button" className="form-cancel-btn" onClick={handleCloseModal}>
                  Cancel
                </button>
                <button type="submit" className="form-submit-btn" disabled={isSubmitting}>
                  {isSubmitting ? "Saving..." : "Save Record"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
