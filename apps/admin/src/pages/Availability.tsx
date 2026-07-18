import { useState, useEffect } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import type { Id } from "../../../../convex/_generated/dataModel";

interface AvailabilityProps {
  token: string;
}

type DayType = "Monday" | "Tuesday" | "Wednesday" | "Thursday" | "Friday";

export function Availability({ token }: AvailabilityProps) {
  // Queries
  const lecturers = useQuery(api.lecturers.list, { token });
  const timeSlots = useQuery(api.timeSlots.list, { token });

  // Selected Lecturer State
  const [selectedLecturerId, setSelectedLecturerId] = useState<string>("");

  // Automatically select first lecturer when list loads
  useEffect(() => {
    if (lecturers && lecturers.length > 0 && !selectedLecturerId) {
      setSelectedLecturerId(lecturers[0]._id);
    }
  }, [lecturers]);

  // Fetch overrides for chosen lecturer
  const availabilityOverrides = useQuery(
    api.availability.list,
    selectedLecturerId ? { token, lecturerId: selectedLecturerId as Id<"lecturers"> } : "skip"
  );

  // Toggle Mutation
  const toggleAvailability = useMutation(api.availability.toggle);

  const [togglingId, setTogglingId] = useState<string | null>(null);

  const handleCellClick = async (slotId: Id<"timeSlots">, isCurrentlyAvailable: boolean) => {
    if (!selectedLecturerId) return;

    setTogglingId(slotId);
    try {
      // Toggle to the opposite state
      await toggleAvailability({
        token,
        lecturerId: selectedLecturerId as Id<"lecturers">,
        timeSlotId: slotId,
        available: !isCurrentlyAvailable,
      });
    } catch (err: any) {
      alert(err.message || "Failed to update availability");
    } finally {
      setTogglingId(null);
    }
  };

  // Check if a time slot is available for the current overrides list
  const getIsAvailable = (slotId: Id<"timeSlots">) => {
    if (!availabilityOverrides) return true; // available by default
    const override = availabilityOverrides.find((o) => o.timeSlotId === slotId);
    return override ? override.available : true;
  };

  const days: DayType[] = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

  return (
    <div className="page-layout">
      {/* Page Header Breadcrumbs */}
      <div className="breadcrumb-section">
        <span className="breadcrumb-parent">Academic Setup</span>
        <span className="breadcrumb-separator">/</span>
        <span className="breadcrumb-current">Availability Matrix</span>
      </div>

      <div className="page-header-row">
        <h3 className="section-title">Lecturer Availability Matrix</h3>
      </div>

      {/* Selector Card */}
      <div className="table-card" style={{ padding: "20px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "16px", flexWrap: "wrap" }}>
          <label className="form-label" style={{ margin: 0, fontSize: "14px", fontWeight: "700" }}>
            Select Lecturer to Edit:
          </label>
          <select
            value={selectedLecturerId}
            onChange={(e) => setSelectedLecturerId(e.target.value)}
            className="form-control-select"
            style={{ maxWidth: "360px", backgroundColor: "#ffffff" }}
            disabled={!lecturers || lecturers.length === 0}
          >
            <option value="" disabled>-- Select a Lecturer --</option>
            {(lecturers || []).map((lec) => (
              <option key={lec._id} value={lec._id}>
                {lec.name} ({lec.departmentCode})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Grid Matrix Card */}
      <div className="table-card">
        {lecturers === undefined || timeSlots === undefined ? (
          <div className="loading-spinner-wrapper">
            <div className="loading-spinner"></div>
            <p>Loading availability matrix...</p>
          </div>
        ) : lecturers.length === 0 ? (
          <div className="empty-state-wrapper">
            <p className="empty-state-text">No lecturers configured. Set up lecturers first.</p>
          </div>
        ) : timeSlots.length === 0 ? (
          <div className="empty-state-wrapper">
            <p className="empty-state-text">No academic time slots configured. Set up time slots first.</p>
          </div>
        ) : !selectedLecturerId ? (
          <div className="empty-state-wrapper">
            <p className="empty-state-text">Please select a lecturer from the dropdown above.</p>
          </div>
        ) : (
          <div className="matrix-editor-section" style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
            <div style={{ fontSize: "13px", color: "#64748b", display: "flex", alignItems: "center", gap: "20px", marginBottom: "8px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                <span style={{ width: "16px", height: "16px", backgroundColor: "#ecfdf5", border: "1.5px solid #10b981", borderRadius: "4px" }}></span>
                <span>Green cells mean **Available** (Default)</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                <span style={{ width: "16px", height: "16px", backgroundColor: "#f1f5f9", border: "1.5px solid #cbd5e1", borderRadius: "4px" }}></span>
                <span>Gray cells mean **Unavailable**</span>
              </div>
              <div style={{ marginLeft: "auto" }}>
                *Click on any slot card to toggle.*
              </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
              {days.map((day) => {
                const daySlots = timeSlots
                  .filter((s) => s.day === day)
                  .sort((a, b) => a.startTime.localeCompare(b.startTime));

                return (
                  <div
                    key={day}
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "8px",
                      backgroundColor: "#f8fafc",
                      padding: "16px",
                      borderRadius: "12px",
                      border: "1px solid #e2e8f0",
                    }}
                  >
                    <h5
                      style={{
                        margin: 0,
                        fontSize: "14px",
                        fontWeight: "700",
                        color: "#334155",
                        borderBottom: "1px solid #e2e8f0",
                        paddingBottom: "6px",
                        marginBottom: "4px",
                      }}
                    >
                      {day}
                    </h5>

                    {daySlots.length === 0 ? (
                      <p style={{ margin: 0, fontSize: "12px", color: "#94a3b8", fontStyle: "italic" }}>
                        No slots configured for this day.
                      </p>
                    ) : (
                      <div
                        style={{
                          display: "grid",
                          gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))",
                          gap: "10px",
                        }}
                      >
                        {daySlots.map((slot) => {
                          const isAvail = getIsAvailable(slot._id);
                          const isToggling = togglingId === slot._id;

                          return (
                            <button
                              key={slot._id}
                              onClick={() => handleCellClick(slot._id, isAvail)}
                              disabled={isToggling || availabilityOverrides === undefined}
                              style={{
                                cursor: isToggling ? "wait" : "pointer",
                                border: "1.5px solid",
                                borderColor: isAvail ? "#10b981" : "#cbd5e1",
                                backgroundColor: isAvail ? "#ecfdf5" : "#f1f5f9",
                                color: isAvail ? "#065f46" : "#475569",
                                padding: "10px 14px",
                                borderRadius: "8px",
                                textAlign: "left",
                                display: "flex",
                                flexDirection: "column",
                                gap: "4px",
                                transition: "all 0.15s ease",
                                opacity: isToggling ? 0.7 : 1,
                                outline: "none",
                              }}
                              className="matrix-slot-card"
                            >
                              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%" }}>
                                <span style={{ fontWeight: "700", fontSize: "13px" }}>Code: {slot.slotCode}</span>
                                {isAvail ? (
                                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" style={{ width: "12px", height: "12px", color: "#10b981" }}>
                                    <polyline points="20 6 9 17 4 12" />
                                  </svg>
                                ) : (
                                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: "12px", height: "12px", color: "#94a3b8" }}>
                                    <line x1="18" y1="6" x2="6" y2="18" />
                                    <line x1="6" y1="6" x2="18" y2="18" />
                                  </svg>
                                )}
                              </div>
                              <span style={{ fontSize: "11px", fontWeight: "500", opacity: 0.9 }}>
                                {slot.startTime} - {slot.endTime}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
