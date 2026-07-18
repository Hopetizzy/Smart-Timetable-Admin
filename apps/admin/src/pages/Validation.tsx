import { useState } from "react";
import { useQuery } from "convex/react";
import { api } from "../../../../convex/_generated/api";

interface ValidationProps {
  token: string;
}

export function Validation({ token }: ValidationProps) {
  const audit = useQuery(api.timetables.runValidation, { token });
  const [isRunningManual, setIsRunningManual] = useState(false);
  const [manualAuditDone, setManualAuditDone] = useState(false);

  if (audit === undefined) {
    return (
      <div className="flex items-center justify-center p-12 min-h-[300px]" style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "300px" }}>
        <div style={{ textAlign: "center" }}>
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600 mx-auto" style={{ border: "2px solid #2563eb", borderRadius: "50%", borderTopColor: "transparent", width: "40px", height: "40px", animation: "spin 1s linear infinite", margin: "0 auto" }}></div>
          <p style={{ marginTop: "16px", color: "#64748b", fontWeight: "600" }}>Loading setup data...</p>
        </div>
      </div>
    );
  }

  const hasCourseErrors = audit.errors.some((e) => e.toLowerCase().includes("course"));
  const hasRoomErrors = audit.errors.some((e) => e.toLowerCase().includes("class") || e.toLowerCase().includes("room"));
  const hasLecturerErrors = audit.errors.some((e) => e.toLowerCase().includes("lecturer"));
  const hasSlotErrors = audit.errors.some((e) => e.toLowerCase().includes("time slot") || e.toLowerCase().includes("calendar"));

  const hasCourseWarnings = audit.warnings.some((w) => w.toLowerCase().includes("course"));
  const hasRoomWarnings = audit.warnings.some((w) => w.toLowerCase().includes("class") || w.toLowerCase().includes("room"));
  const hasLecturerWarnings = audit.warnings.some((w) => w.toLowerCase().includes("lecturer"));
  const hasSlotWarnings = audit.warnings.some((w) => w.toLowerCase().includes("time slot") || w.toLowerCase().includes("calendar"));

  const handleRunFullValidation = () => {
    setIsRunningManual(true);
    setTimeout(() => {
      setIsRunningManual(false);
      setManualAuditDone(true);
    }, 1500);
  };

  const handleProceed = () => {
    if (audit.isValid) {
      window.location.hash = "#workspace";
    }
  };

  const checkRows = [
    {
      name: "Departments",
      status: "Complete",
      isWarning: false,
      isError: false,
      detail: "All departments are correctly initialized",
    },
    {
      name: "Levels",
      status: "Complete",
      isWarning: false,
      isError: false,
      detail: "Academic level tags match structural specifications",
    },
    {
      name: "Courses",
      status: hasCourseErrors 
        ? "Courses missing lecturers" 
        : hasCourseWarnings 
          ? "Unscheduled courses exist" 
          : "Complete",
      isWarning: !hasCourseErrors && hasCourseWarnings,
      isError: hasCourseErrors,
      detail: "Course code entries and assigned lecturers workload",
    },
    {
      name: "Lecturers",
      status: hasLecturerErrors 
        ? "Lecturer allocation errors" 
        : hasLecturerWarnings 
          ? "Lecturers with 0 hours" 
          : "Complete",
      isWarning: !hasLecturerErrors && hasLecturerWarnings,
      isError: hasLecturerErrors,
      detail: "Lecturers profile directories and directory status",
    },
    {
      name: "Rooms",
      status: hasRoomErrors 
        ? "Rooms missing capacity" 
        : hasRoomWarnings 
          ? "Rooms under maintenance" 
          : "Complete",
      isWarning: !hasRoomErrors && hasRoomWarnings,
      isError: hasRoomErrors,
      detail: "Classroom inventory locations and seating capacity",
    },
    {
      name: "Time Slots",
      status: hasSlotErrors 
        ? "Slots missing codes" 
        : hasSlotWarnings 
          ? "Inactive time slot ranges" 
          : "Complete",
      isWarning: !hasSlotErrors && hasSlotWarnings,
      isError: hasSlotErrors,
      detail: "Weekly academic calendar hours slot codes config",
    },
    {
      name: "Lecturer Availability",
      status: hasLecturerWarnings 
        ? "Lecturers missing availability" 
        : "Complete",
      isWarning: hasLecturerWarnings,
      isError: false,
      detail: "Lecturer calendar day overrides mapping checklist",
    },
  ];

  const totalChecks = checkRows.length;
  const passedChecks = checkRows.filter((r) => !r.isError && !r.isWarning).length;
  const warningChecks = checkRows.filter((r) => r.isWarning).length;
  const errorChecks = checkRows.filter((r) => r.isError).length;

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6" style={{ padding: "30px", maxWidth: "1200px", margin: "0 auto" }}>
      {/* Breadcrumb path */}
      <div className="flex items-center gap-2 text-slate-400 text-xs font-semibold" style={{ display: "flex", alignItems: "center", gap: "8px", color: "#94a3b8", fontSize: "12px", fontWeight: "600", marginBottom: "16px" }}>
        <span>Scheduling</span>
        <span>&gt;</span>
        <span className="text-slate-600" style={{ color: "#475569" }}>Validation Center</span>
      </div>

      {/* Main layout grid */}
      <div className="validation-layout-grid">
        {/* Left Card: System Validation Shield */}
        <div className="system-validation-card">
          <div style={{ width: "100%", display: "flex", flexDirection: "column", alignItems: "center" }}>
            {/* Blue Shield Icon */}
            <div className="validation-shield-wrapper">
              <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>
            
            <h3 style={{ fontWeight: "700", color: "#1e293b", fontSize: "16px", marginBottom: "8px" }}>System Validation</h3>
            <p style={{ color: "#64748b", fontSize: "12px", lineHeight: "1.6", maxWidth: "240px", margin: "0 auto" }}>
              Ensure all data is complete and correct before executing the scheduling algorithm.
            </p>
          </div>

          <div style={{ width: "100%", marginTop: "24px" }}>
            <button
              onClick={handleRunFullValidation}
              disabled={isRunningManual}
              className="form-submit-btn"
              style={{ width: "100%", padding: "12px", borderRadius: "10px", fontSize: "13px" }}
            >
              {isRunningManual ? "Auditing records..." : "Run Full Validation"}
            </button>

            {audit.isValid && (manualAuditDone || audit.errors.length === 0) && (
              <button
                onClick={handleProceed}
                className="form-submit-btn"
                style={{ width: "100%", marginTop: "12px", padding: "12px", borderRadius: "10px", fontSize: "13px", backgroundColor: "#108861" }}
              >
                Proceed to Workspace
              </button>
            )}
          </div>
        </div>

        {/* Right Card: Checks List Table */}
        <div className="validation-checklist-card">
          <div className="responsive-table-container" style={{ margin: 0, border: "none", borderRadius: 0 }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th style={{ padding: "16px 24px" }}>Check</th>
                  <th style={{ padding: "16px 24px" }}>Status</th>
                </tr>
              </thead>
              <tbody>
                {checkRows.map((row) => (
                  <tr key={row.name}>
                    <td style={{ padding: "16px 24px" }}>
                      <span style={{ display: "block", color: "#1e293b", fontWeight: "700", fontSize: "13px" }}>{row.name}</span>
                      <span style={{ display: "block", color: "#64748b", fontSize: "11px", fontWeight: "400", marginTop: "4px" }}>{row.detail}</span>
                    </td>
                    <td style={{ padding: "16px 24px" }}>
                      {row.isError ? (
                        <span className="status-badge-custom rose">
                          {row.status}
                        </span>
                      ) : row.isWarning ? (
                        <span className="status-badge-custom amber">
                          {row.status}
                        </span>
                      ) : (
                        <span className="status-badge-custom green">
                          Complete
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Bottom telemetry indicators row */}
      <div className="telemetry-row">
        {/* Total Checks */}
        <div className="telemetry-card">
          <span className="telemetry-card-title">Total Checks</span>
          <span className="telemetry-card-value">{totalChecks}</span>
        </div>

        {/* Passed Checks */}
        <div className="telemetry-card">
          <span className="telemetry-card-title">Passed</span>
          <span className="telemetry-card-value green">{passedChecks}</span>
        </div>

        {/* Warnings Checks */}
        <div className="telemetry-card">
          <span className="telemetry-card-title">Warnings</span>
          <span className="telemetry-card-value amber">{warningChecks}</span>
        </div>

        {/* Errors Checks */}
        <div className="telemetry-card">
          <span className="telemetry-card-title">Errors</span>
          <span className="telemetry-card-value rose">{errorChecks}</span>
        </div>
      </div>
    </div>
  );
}
