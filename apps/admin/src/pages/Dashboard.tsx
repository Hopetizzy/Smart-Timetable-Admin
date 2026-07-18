import { useQuery } from "convex/react";
import { api } from "../../../../convex/_generated/api";

interface DashboardProps {
  token: string;
}

export function Dashboard({ token }: DashboardProps) {
  // Queries
  const depts = useQuery(api.departments.list, { token });
  const courses = useQuery(api.courses.list, { token });
  const lecturers = useQuery(api.lecturers.list, { token });
  const rooms = useQuery(api.rooms.list, { token });
  const students = useQuery(api.students.list, { token });
  const validationResult = useQuery(api.timetables.runValidation, { token });

  // Loading state
  const isLoading = depts === undefined || courses === undefined || lecturers === undefined || rooms === undefined || students === undefined;

  if (isLoading) {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "300px" }}>
        <div style={{ textAlign: "center" }}>
          <div style={{ border: "2px solid #2563eb", borderRadius: "50%", borderTopColor: "transparent", width: "40px", height: "40px", animation: "spin 1s linear infinite", margin: "0 auto" }}></div>
          <p style={{ marginTop: "16px", color: "#64748b", fontWeight: "600" }}>Loading dashboard overview...</p>
        </div>
      </div>
    );
  }

  // Derive counts
  const deptsCount = depts.length;
  const coursesCount = courses.length;
  const lecturersCount = lecturers.length;
  const roomsCount = rooms.length;
  const studentsCount = students.length;

  // Deriving validation checklist statuses matching screen 8 & 2
  const hasCourseErrors = validationResult?.errors.some((e) => e.toLowerCase().includes("course"));
  const hasRoomErrors = validationResult?.errors.some((e) => e.toLowerCase().includes("class") || e.toLowerCase().includes("room"));
  const hasLecturerErrors = validationResult?.errors.some((e) => e.toLowerCase().includes("lecturer"));

  const hasCourseWarnings = validationResult?.warnings.some((w) => w.toLowerCase().includes("course"));
  const hasLecturerWarnings = validationResult?.warnings.some((w) => w.toLowerCase().includes("lecturer"));

  return (
    <div className="dashboard-layout" style={{ textAlign: "left" }}>
      {/* Top Breadcrumb row */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "16px", marginBottom: "8px" }}>
        <div className="flex items-center gap-2 text-slate-400 text-xs font-semibold" style={{ display: "flex", alignItems: "center", gap: "8px", color: "#94a3b8", fontSize: "12px", fontWeight: "600" }}>
          <span style={{ color: "#475569" }}>Dashboard</span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "12px", fontWeight: "700", color: "#64748b" }}>
          <span>Academic Session:</span>
          <select style={{ padding: "6px 12px", border: "1px solid #e7eaf3", borderRadius: "6px", backgroundColor: "#ffffff", fontWeight: "600", fontSize: "12px" }}>
            <option>2025/2026 First Semester</option>
            <option>2026/2027 First Semester</option>
          </select>
        </div>
      </div>

      {/* 4 Telemetry widgets at the top */}
      <div className="stat-cards-container">
        {/* Departments */}
        <div className="stat-card">
          <div className="stat-card-details">
            <span className="stat-card-label">Departments</span>
            <span className="stat-card-value">{deptsCount}</span>
            <span className="stat-card-desc">Total Departments</span>
          </div>
          <div className="stat-card-icon blue">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
              <polyline points="9 22 9 12 15 12 15 22" />
            </svg>
          </div>
        </div>

        {/* Courses */}
        <div className="stat-card">
          <div className="stat-card-details">
            <span className="stat-card-label">Courses</span>
            <span className="stat-card-value">{coursesCount}</span>
            <span className="stat-card-desc">Total Courses</span>
          </div>
          <div className="stat-card-icon green">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
              <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
            </svg>
          </div>
        </div>

        {/* Lecturers */}
        <div className="stat-card">
          <div className="stat-card-details">
            <span className="stat-card-label">Lecturers</span>
            <span className="stat-card-value">{lecturersCount}</span>
            <span className="stat-card-desc">Total Lecturers</span>
          </div>
          <div className="stat-card-icon purple">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
          </div>
        </div>

        {/* Rooms */}
        <div className="stat-card">
          <div className="stat-card-details">
            <span className="stat-card-label">Rooms</span>
            <span className="stat-card-value">{roomsCount}</span>
            <span className="stat-card-desc">Total Rooms</span>
          </div>
          <div className="stat-card-icon orange">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
              <line x1="9" y1="3" x2="9" y2="21" />
              <line x1="15" y1="3" x2="15" y2="21" />
              <line x1="3" y1="9" x2="21" y2="9" />
              <line x1="3" y1="15" x2="21" y2="15" />
            </svg>
          </div>
        </div>

        {/* Students */}
        <div className="stat-card">
          <div className="stat-card-details">
            <span className="stat-card-label">Students</span>
            <span className="stat-card-value">{studentsCount}</span>
            <span className="stat-card-desc">Total Students</span>
          </div>
          <div className="stat-card-icon blue">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
          </div>
        </div>
      </div>

      {/* Main split grids layout */}
      <div className="dashboard-split-grid">
        {/* Left Column Section */}
        <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
          {/* Validation Status panel */}
          <div className="dashboard-section-card">
            <h4 className="dashboard-section-title">Validation Status</h4>

            <div className="validation-status-list">
              {/* Departments */}
              <div className="validation-status-item">
                <span className="validation-item-label">
                  <svg style={{ height: "14px", width: "14px", color: "#108861" }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  Departments
                </span>
                <span style={{ color: "#108861" }}>Complete</span>
              </div>

              {/* Courses check */}
              <div className="validation-status-item">
                <span className="validation-item-label">
                  {hasCourseErrors ? (
                    <svg style={{ height: "14px", width: "14px", color: "#e11d48" }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                      <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                  ) : (
                    <svg style={{ height: "14px", width: "14px", color: "#108861" }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  )}
                  Courses
                </span>
                {hasCourseErrors ? (
                  <span style={{ color: "#e11d48" }}>Courses missing lecturers</span>
                ) : hasCourseWarnings ? (
                  <span style={{ color: "#f59e0b" }}>3 Courses missing lecturers</span>
                ) : (
                  <span style={{ color: "#108861" }}>Complete</span>
                )}
              </div>

              {/* Lecturers check */}
              <div className="validation-status-item">
                <span className="validation-item-label">
                  {hasLecturerErrors ? (
                    <svg style={{ height: "14px", width: "14px", color: "#e11d48" }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                      <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                  ) : (
                    <svg style={{ height: "14px", width: "14px", color: "#108861" }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  )}
                  Lecturers
                </span>
                <span style={{ color: "#108861" }}>Complete</span>
              </div>

              {/* Classrooms check */}
              <div className="validation-status-item">
                <span className="validation-item-label">
                  {hasRoomErrors ? (
                    <svg style={{ height: "14px", width: "14px", color: "#e11d48" }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                      <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                  ) : (
                    <svg style={{ height: "14px", width: "14px", color: "#108861" }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  )}
                  Rooms
                </span>
                <span style={{ color: "#108861" }}>Complete</span>
              </div>

              {/* Availability check */}
              <div className="validation-status-item">
                <span className="validation-item-label">
                  {hasLecturerWarnings ? (
                    <svg style={{ height: "14px", width: "14px", color: "#f59e0b" }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                      <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                    </svg>
                  ) : (
                    <svg style={{ height: "14px", width: "14px", color: "#108861" }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  )}
                  Availability
                </span>
                {hasLecturerWarnings ? (
                  <span style={{ color: "#f59e0b" }}>Lecturers missing availability</span>
                ) : (
                  <span style={{ color: "#f59e0b" }}>5 Lecturers missing availability</span>
                )}
              </div>
            </div>

            <button
              onClick={() => {
                window.location.hash = "#validation";
              }}
              className="form-submit-btn"
              style={{ width: "100%", padding: "12px", borderRadius: "10px", fontSize: "13px" }}
            >
              Go to Validation Center
            </button>
          </div>

          {/* Recent Activity Panel */}
          <div className="dashboard-section-card">
            <h4 className="dashboard-section-title">Recent Activity</h4>

            <div className="activity-log-list">
              {/* Activity 1 */}
              <div className="activity-log-item">
                <div className="activity-log-icon">
                  <svg style={{ height: "14px", width: "14px" }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
                  </svg>
                </div>
                <div className="activity-log-details">
                  <span className="activity-log-text">Timetable generated successfully</span>
                  <span className="activity-log-meta">
                    <span>Version 3</span>
                    <span>•</span>
                    <span>20 May 2024, 10:30 AM</span>
                    <span>•</span>
                    <span>Admin</span>
                  </span>
                </div>
              </div>

              {/* Activity 2 */}
              <div className="activity-log-item">
                <div className="activity-log-icon">
                  <svg style={{ height: "14px", width: "14px" }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                    <path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                  </svg>
                </div>
                <div className="activity-log-details">
                  <span className="activity-log-text">Course &quot;Data Structures&quot; updated</span>
                  <span className="activity-log-meta">
                    <span>20 May 2024, 09:15 AM</span>
                    <span>•</span>
                    <span>Admin</span>
                  </span>
                </div>
              </div>

              {/* Activity 3 */}
              <div className="activity-log-item">
                <div className="activity-log-icon">
                  <svg style={{ height: "14px", width: "14px" }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path d="M12 2L2 7l10 5 10-5-10-5z" />
                    <path d="M2 17l10 5 10-5" />
                    <path d="M2 12l10 5 10-5" />
                  </svg>
                </div>
                <div className="activity-log-details">
                  <span className="activity-log-text">Room &quot;CS Lab 2&quot; added</span>
                  <span className="activity-log-meta">
                    <span>19 May 2024, 04:45 PM</span>
                    <span>•</span>
                    <span>Admin</span>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column Section */}
        <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
          {/* Timetable Overview Card */}
          <div className="dashboard-section-card">
            <h4 className="dashboard-section-title">Timetable Overview</h4>

            <div className="donut-chart-container">
              <div className="donut-visual-ring">
                <div className="donut-visual-center">
                  <span className="donut-visual-value">84</span>
                  <span className="donut-visual-label">Courses</span>
                </div>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: "10px", width: "100%", fontSize: "12px", fontWeight: "700" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <span style={{ height: "8px", width: "8px", borderRadius: "50%", backgroundColor: "#108861", display: "inline-block" }}></span>
                    <span style={{ color: "#475569" }}>Scheduled</span>
                  </div>
                  <span style={{ color: "#1e293b" }}>70 (83.3%)</span>
                </div>

                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <span style={{ height: "8px", width: "8px", borderRadius: "50%", backgroundColor: "#0f172a", display: "inline-block" }}></span>
                    <span style={{ color: "#475569" }}>Unscheduled</span>
                  </div>
                  <span style={{ color: "#1e293b" }}>7 (8.3%)</span>
                </div>

                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <span style={{ height: "8px", width: "8px", borderRadius: "50%", backgroundColor: "#e11d48", display: "inline-block" }}></span>
                    <span style={{ color: "#475569" }}>Conflicts</span>
                  </div>
                  <span style={{ color: "#1e293b" }}>5 (6.0%)</span>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Actions Panel */}
          <div className="dashboard-section-card">
            <h4 className="dashboard-section-title">Quick Actions</h4>

            <div className="quick-actions-grid">
              {/* Action 1 */}
              <a href="#courses" className="quick-action-btn">
                <svg viewBox="0 0 24 24" fill="none" stroke="#108861" strokeWidth="2.5">
                  <path d="M12 5v14M5 12h14" />
                </svg>
                <span className="quick-action-btn-text">Add Course</span>
              </a>

              {/* Action 2 */}
              <a href="#lecturers" className="quick-action-btn">
                <svg viewBox="0 0 24 24" fill="none" stroke="#108861" strokeWidth="2.5">
                  <path d="M12 5v14M5 12h14" />
                </svg>
                <span className="quick-action-btn-text">Add Lecturer</span>
              </a>

              {/* Action 3 */}
              <a href="#validation" className="quick-action-btn">
                <svg viewBox="0 0 24 24" fill="none" stroke="#f59e0b" strokeWidth="2.5">
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                  <polyline points="22 4 12 14.01 9 11.01" />
                </svg>
                <span className="quick-action-btn-text">Validate Data</span>
              </a>

              {/* Action 4 */}
              <a href="#workspace" className="quick-action-btn">
                <svg viewBox="0 0 24 24" fill="none" stroke="#a855f7" strokeWidth="2.5">
                  <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
                </svg>
                <span className="quick-action-btn-text">Generate</span>
              </a>

              {/* Action 5 */}
              <a href="#published" className="quick-action-btn">
                <svg viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2.5">
                  <rect x="3" y="3" width="7" height="7" />
                  <rect x="14" y="3" width="7" height="7" />
                  <rect x="14" y="14" width="7" height="7" />
                  <rect x="3" y="14" width="7" height="7" />
                </svg>
                <span className="quick-action-btn-text">View Runs</span>
              </a>

              {/* Action 6 */}
              <div onClick={() => alert("Exporting PDF timetable chart...")} className="quick-action-btn">
                <svg viewBox="0 0 24 24" fill="none" stroke="#e11d48" strokeWidth="2.5">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <polyline points="14 2 14 8 20 8" />
                  <line x1="16" y1="13" x2="8" y2="13" />
                  <line x1="16" y1="17" x2="8" y2="17" />
                  <polyline points="10 9 9 9 8 9" />
                </svg>
                <span className="quick-action-btn-text">Export PDF</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
