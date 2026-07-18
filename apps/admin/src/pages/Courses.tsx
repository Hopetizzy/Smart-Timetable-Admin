import { useState, useEffect } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import type { Id } from "../../../../convex/_generated/dataModel";

interface CoursesProps {
  token: string;
}

export function Courses({ token }: CoursesProps) {
  // Queries
  const courses = useQuery(api.courses.list, { token });
  const departments = useQuery(api.departments.list, { token });
  const levels = useQuery(api.levels.list, { token });
  const lecturers = useQuery(api.lecturers.list, { token });

  // Mutations
  const createCourse = useMutation(api.courses.create);
  const updateCourse = useMutation(api.courses.update);
  const removeCourse = useMutation(api.courses.remove);

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState("");
  const [deptFilter, setDeptFilter] = useState("all");
  const [levelFilter, setLevelFilter] = useState("all");

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit">("create");
  const [selectedId, setSelectedId] = useState<Id<"courses"> | null>(null);

  // Form Inputs
  const [code, setCode] = useState("");
  const [title, setTitle] = useState("");
  const [creditUnit, setCreditUnit] = useState<number>(3);
  const [semester, setSemester] = useState<"First" | "Second">("First");
  
  // Cascading Relations State
  const [departmentId, setDepartmentId] = useState<string>("");
  const [levelId, setLevelId] = useState<string>("");
  const [lecturerId, setLecturerId] = useState<string>("");

  const [errorMsg, setErrorMsg] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Filter levels for form cascading based on selected department in form
  const formFilteredLevels = (levels || []).filter(
    (lvl) => lvl.departmentId === departmentId
  );
  
  // Filter lecturers for form cascading based on selected department in form
  const formFilteredLecturers = (lecturers || []).filter(
    (lec) => lec.departmentId === departmentId
  );

  // Trigger cascading defaults when form department selection changes
  useEffect(() => {
    if (!departmentId) return;

    // Auto set first level of department
    const deptLvls = (levels || []).filter((lvl) => lvl.departmentId === departmentId);
    if (deptLvls.length > 0) {
      // Keep existing selection if it still matches, otherwise select first
      const matches = deptLvls.some((lvl) => lvl._id === levelId);
      if (!matches) {
        setLevelId(deptLvls[0]._id);
      }
    } else {
      setLevelId("");
    }

    // Auto set first lecturer of department
    const deptLecs = (lecturers || []).filter((lec) => lec.departmentId === departmentId);
    if (deptLecs.length > 0) {
      const matches = deptLecs.some((lec) => lec._id === lecturerId);
      if (!matches) {
        setLecturerId(deptLecs[0]._id);
      }
    } else {
      setLecturerId("");
    }
  }, [departmentId, levels, lecturers]);

  // Filtered courses
  const filteredCourses = (courses || []).filter((c) => {
    const matchesSearch =
      c.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.title.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesDept = deptFilter === "all" || c.departmentId === deptFilter;
    const matchesLevel = levelFilter === "all" || c.levelId === levelFilter;

    return matchesSearch && matchesDept && matchesLevel;
  });

  const openCreateModal = () => {
    setModalMode("create");
    setSelectedId(null);
    setCode("");
    setTitle("");
    setCreditUnit(3);
    setSemester("First");

    const defaultDept = departments && departments.length > 0 ? departments[0]._id : "";
    setDepartmentId(defaultDept);
    
    // Cascading hook will trigger other sets, but let's initialize cleanly
    if (defaultDept) {
      const deptLvls = (levels || []).filter((lvl) => lvl.departmentId === defaultDept);
      setLevelId(deptLvls.length > 0 ? deptLvls[0]._id : "");
      
      const deptLecs = (lecturers || []).filter((lec) => lec.departmentId === defaultDept);
      setLecturerId(deptLecs.length > 0 ? deptLecs[0]._id : "");
    } else {
      setLevelId("");
      setLecturerId("");
    }

    setErrorMsg("");
    setIsModalOpen(true);
  };

  const openEditModal = (course: {
    _id: Id<"courses">;
    code: string;
    title: string;
    creditUnit: number;
    semester: "First" | "Second";
    departmentId: Id<"departments">;
    levelId: Id<"levels">;
    lecturerId: Id<"lecturers">;
  }) => {
    setModalMode("edit");
    setSelectedId(course._id);
    setCode(course.code);
    setTitle(course.title);
    setCreditUnit(course.creditUnit);
    setSemester(course.semester);
    
    // Set relations
    setDepartmentId(course.departmentId);
    setLevelId(course.levelId);
    setLecturerId(course.lecturerId);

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

    if (!departmentId) {
      setErrorMsg("Please select a department");
      return;
    }
    if (!levelId) {
      setErrorMsg("Please select an academic level");
      return;
    }
    if (!lecturerId) {
      setErrorMsg("Please allocate a lecturer");
      return;
    }

    const parsedCredit = Number(creditUnit);
    if (isNaN(parsedCredit) || parsedCredit < 1 || parsedCredit > 6) {
      setErrorMsg("Credit unit must be between 1 and 6");
      return;
    }

    setIsSubmitting(true);

    try {
      if (modalMode === "create") {
        await createCourse({
          token,
          code,
          title,
          creditUnit: parsedCredit,
          semester,
          departmentId: departmentId as Id<"departments">,
          levelId: levelId as Id<"levels">,
          lecturerId: lecturerId as Id<"lecturers">,
        });
      } else if (modalMode === "edit" && selectedId) {
        await updateCourse({
          token,
          id: selectedId,
          code,
          title,
          creditUnit: parsedCredit,
          semester,
          departmentId: departmentId as Id<"departments">,
          levelId: levelId as Id<"levels">,
          lecturerId: lecturerId as Id<"lecturers">,
        });
      }
      setIsModalOpen(false);
    } catch (err: any) {
      setErrorMsg(err.message || "An unexpected error occurred");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: Id<"courses">, code: string) => {
    if (window.confirm(`Are you sure you want to delete course allocation ${code}?`)) {
      try {
        await removeCourse({ token, id });
      } catch (err: any) {
        alert(err.message || "Failed to delete course allocation");
      }
    }
  };

  return (
    <div className="page-layout">
      {/* Page Header Breadcrumbs */}
      <div className="breadcrumb-section">
        <span className="breadcrumb-parent">Academic Setup</span>
        <span className="breadcrumb-separator">/</span>
        <span className="breadcrumb-current">Courses</span>
      </div>

      <div className="page-header-row">
        <h3 className="section-title">Course Allocations</h3>
        <button
          onClick={openCreateModal}
          className="action-add-btn"
          disabled={!departments || departments.length === 0}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          <span>Add Course</span>
        </button>
      </div>

      {/* Table Box Card */}
      <div className="table-card">
        <div className="table-header-controls">
          <div className="search-input-wrapper">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="search-icon">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              type="text"
              placeholder="Search course code or title..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="search-control"
            />
          </div>

          <div style={{ display: "flex", gap: "10px" }}>
            <div className="filter-dropdown-wrapper">
              <label className="filter-label">Dept:</label>
              <select
                value={deptFilter}
                onChange={(e) => setDeptFilter(e.target.value)}
                className="filter-select-control"
              >
                <option value="all">All Departments</option>
                {(departments || []).map((d) => (
                  <option key={d._id} value={d._id}>
                    {d.code}
                  </option>
                ))}
              </select>
            </div>

            <div className="filter-dropdown-wrapper">
              <label className="filter-label">Level:</label>
              <select
                value={levelFilter}
                onChange={(e) => setLevelFilter(e.target.value)}
                className="filter-select-control"
              >
                <option value="all">All Levels</option>
                {(levels || []).map((l) => (
                  <option key={l._id} value={l._id}>
                    {l.levelName}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {courses === undefined || departments === undefined || levels === undefined || lecturers === undefined ? (
          <div className="loading-spinner-wrapper">
            <div className="loading-spinner"></div>
            <p>Loading course database...</p>
          </div>
        ) : filteredCourses.length === 0 ? (
          <div className="empty-state-wrapper">
            <p className="empty-state-text">No courses allocated to levels or lecturers.</p>
          </div>
        ) : (
          <div className="responsive-table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th style={{ width: "80px" }}>#</th>
                  <th>Course Code</th>
                  <th>Course Title</th>
                  <th>Department</th>
                  <th>Level</th>
                  <th>Semester</th>
                  <th>Credit</th>
                  <th>Lecturer</th>
                  <th style={{ width: "120px", textAlign: "right" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredCourses.map((course, index) => (
                  <tr key={course._id}>
                    <td>{index + 1}</td>
                    <td>
                      <span className="code-badge">{course.code}</span>
                    </td>
                    <td className="font-semibold text-slate-800">{course.title}</td>
                    <td className="font-medium text-slate-700">{course.departmentName}</td>
                    <td>
                      <span className="level-badge">{course.levelName}</span>
                    </td>
                    <td className="font-medium text-slate-700">{course.semester}</td>
                    <td className="font-medium text-slate-700">{course.creditUnit} U</td>
                    <td className="font-semibold text-blue-700">{course.lecturerName}</td>
                    <td className="actions-cell">
                      <button
                        onClick={() => openEditModal(course as any)}
                        className="btn-icon-edit"
                        title="Edit Course Allocation"
                      >
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                          <path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                        </svg>
                      </button>
                      <button
                        onClick={() => handleDelete(course._id, course.code)}
                        className="btn-icon-delete"
                        title="Delete Course Allocation"
                      >
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <polyline points="3 6 5 6 21 6" />
                          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                          <line x1="10" y1="11" x2="10" y2="17" />
                          <line x1="14" y1="11" x2="14" y2="17" />
                        </svg>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Course Modal Overlay */}
      {isModalOpen && (
        <div className="modal-backdrop">
          <div className="modal-content-card">
            <div className="modal-header">
              <h4>{modalMode === "create" ? "Add Course Allocation" : "Edit Course Details"}</h4>
              <button onClick={handleCloseModal} className="modal-close-btn">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            <form onSubmit={handleSubmit} className="modal-form">
              {errorMsg && (
                <div className="form-error-alert">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="10" />
                    <line x1="12" y1="8" x2="12" y2="12" />
                    <line x1="12" y1="16" x2="12.01" y2="16" />
                  </svg>
                  <span>{errorMsg}</span>
                </div>
              )}

              <div className="form-group">
                <label className="form-label">Course Code</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. CSC 206"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  className="form-control-input"
                  disabled={isSubmitting}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Course Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Data Structures & Algorithms"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="form-control-input"
                  disabled={isSubmitting}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Credit Unit</label>
                <select
                  value={creditUnit}
                  onChange={(e) => setCreditUnit(Number(e.target.value))}
                  className="form-control-select"
                  disabled={isSubmitting}
                >
                  <option value={1}>1 Unit</option>
                  <option value={2}>2 Units</option>
                  <option value={3}>3 Units</option>
                  <option value={4}>4 Units</option>
                  <option value={5}>5 Units</option>
                  <option value={6}>6 Units</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Semester</label>
                <select
                  value={semester}
                  onChange={(e) => setSemester(e.target.value as "First" | "Second")}
                  className="form-control-select"
                  disabled={isSubmitting}
                >
                  <option value="First">First Semester</option>
                  <option value="Second">Second Semester</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Department (Owner)</label>
                <select
                  value={departmentId}
                  onChange={(e) => setDepartmentId(e.target.value)}
                  className="form-control-select"
                  disabled={isSubmitting}
                >
                  <option value="" disabled>-- Select Department --</option>
                  {(departments || []).map((d) => (
                    <option key={d._id} value={d._id}>
                      {d.name} ({d.code})
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Academic Level</label>
                <select
                  value={levelId}
                  onChange={(e) => setLevelId(e.target.value)}
                  className="form-control-select"
                  disabled={isSubmitting || !departmentId}
                >
                  <option value="" disabled>-- Select Level --</option>
                  {formFilteredLevels.map((l) => (
                    <option key={l._id} value={l._id}>
                      {l.levelName}
                    </option>
                  ))}
                </select>
                {!departmentId && (
                  <span style={{ fontSize: "11px", color: "#64748b", marginTop: "2px" }}>
                    Select a department first to populate levels.
                  </span>
                )}
              </div>

              <div className="form-group">
                <label className="form-label">Assigned Lecturer</label>
                <select
                  value={lecturerId}
                  onChange={(e) => setLecturerId(e.target.value)}
                  className="form-control-select"
                  disabled={isSubmitting || !departmentId}
                >
                  <option value="" disabled>-- Select Lecturer --</option>
                  {formFilteredLecturers.map((lec) => (
                    <option key={lec._id} value={lec._id}>
                      {lec.name}
                    </option>
                  ))}
                </select>
                {!departmentId && (
                  <span style={{ fontSize: "11px", color: "#64748b", marginTop: "2px" }}>
                    Select a department first to populate lecturers.
                  </span>
                )}
              </div>

              <div className="modal-footer-row">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="form-cancel-btn"
                  disabled={isSubmitting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="form-submit-btn"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <div className="form-loading-dots">
                      <span>.</span><span>.</span><span>.</span>
                    </div>
                  ) : modalMode === "create" ? (
                    "Allocate Course"
                  ) : (
                    "Save Changes"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
