import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import type { Id } from "../../../../convex/_generated/dataModel";

interface TimeSlotsProps {
  token: string;
}

type DayType = "Monday" | "Tuesday" | "Wednesday" | "Thursday" | "Friday";

export function TimeSlots({ token }: TimeSlotsProps) {
  // Queries
  const timeSlots = useQuery(api.timeSlots.list, { token });

  // Mutations
  const createSlot = useMutation(api.timeSlots.create);
  const updateSlot = useMutation(api.timeSlots.update);
  const removeSlot = useMutation(api.timeSlots.remove);

  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit">("create");
  const [selectedId, setSelectedId] = useState<Id<"timeSlots"> | null>(null);

  // Batch load state
  const [isBatchOpen, setIsBatchOpen] = useState(false);
  const [batchDay, setBatchDay] = useState<DayType>("Monday");
  const [isBatchSubmitting, setIsBatchSubmitting] = useState(false);

  // Form Inputs
  const [day, setDay] = useState<DayType>("Monday");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [slotCode, setSlotCode] = useState("");

  const [errorMsg, setErrorMsg] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const openCreateModal = () => {
    setModalMode("create");
    setSelectedId(null);
    setDay("Monday");
    setStartTime("08:00 AM");
    setEndTime("09:30 AM");
    setSlotCode("");
    setErrorMsg("");
    setIsModalOpen(true);
  };

  const openEditModal = (slot: {
    _id: Id<"timeSlots">;
    day: DayType;
    startTime: string;
    endTime: string;
    slotCode: string;
  }) => {
    setModalMode("edit");
    setSelectedId(slot._id);
    setDay(slot.day);
    setStartTime(slot.startTime);
    setEndTime(slot.endTime);
    setSlotCode(slot.slotCode);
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

    // Simple time format check: must match HH:MM AM/PM
    const timeRegex = /^(0?[1-9]|1[0-2]):[0-5][0-9]\s(AM|PM)$/;
    if (!timeRegex.test(startTime.trim())) {
      setErrorMsg("Start time must be in HH:MM AM/PM format (e.g. 08:00 AM)");
      return;
    }
    if (!timeRegex.test(endTime.trim())) {
      setErrorMsg("End time must be in HH:MM AM/PM format (e.g. 09:30 AM)");
      return;
    }

    setIsSubmitting(true);

    try {
      if (modalMode === "create") {
        await createSlot({
          token,
          day,
          startTime: startTime.trim(),
          endTime: endTime.trim(),
          slotCode: slotCode.trim(),
        });
      } else if (modalMode === "edit" && selectedId) {
        await updateSlot({
          token,
          id: selectedId,
          day,
          startTime: startTime.trim(),
          endTime: endTime.trim(),
          slotCode: slotCode.trim(),
        });
      }
      setIsModalOpen(false);
    } catch (err: any) {
      setErrorMsg(err.message || "An unexpected error occurred");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Add standard batch (M1 to M5) to save typing time
  const handleBatchCreate = async () => {
    setIsBatchSubmitting(true);
    const standardSlots = [
      { start: "08:00 AM", end: "09:30 AM", suffix: "1" },
      { start: "09:30 AM", end: "11:00 AM", suffix: "2" },
      { start: "11:00 AM", end: "12:30 PM", suffix: "3" },
      { start: "01:30 PM", end: "03:00 PM", suffix: "4" },
      { start: "03:00 PM", end: "04:30 PM", suffix: "5" },
    ];

    const prefixMap: Record<DayType, string> = {
      Monday: "M",
      Tuesday: "T",
      Wednesday: "W",
      Thursday: "R",
      Friday: "F",
    };

    const prefix = prefixMap[batchDay];

    try {
      let count = 0;
      for (const slot of standardSlots) {
        try {
          await createSlot({
            token,
            day: batchDay,
            startTime: slot.start,
            endTime: slot.end,
            slotCode: `${prefix}${slot.suffix}`,
          });
          count++;
        } catch (e) {
          // Ignore duplicate errors during batch insert
        }
      }
      alert(`Successfully added ${count} standard time slots for ${batchDay}!`);
      setIsBatchOpen(false);
    } catch (err: any) {
      alert(err.message || "An error occurred adding slots");
    } finally {
      setIsBatchSubmitting(false);
    }
  };

  const handleDelete = async (id: Id<"timeSlots">, code: string, day: string) => {
    if (window.confirm(`Are you sure you want to delete time slot ${code} (${day})?`)) {
      try {
        await removeSlot({ token, id });
      } catch (err: any) {
        alert(err.message || "Failed to delete time slot");
      }
    }
  };

  // Sort slots by Day order and Start Time order
  const dayOrder: Record<DayType, number> = {
    Monday: 1,
    Tuesday: 2,
    Wednesday: 3,
    Thursday: 4,
    Friday: 5,
  };

  const sortedSlots = [...(timeSlots || [])].sort((a, b) => {
    const dayDiff = dayOrder[a.day as DayType] - dayOrder[b.day as DayType];
    if (dayDiff !== 0) return dayDiff;
    return a.startTime.localeCompare(b.startTime);
  });

  return (
    <div className="page-layout">
      {/* Page Header Breadcrumbs */}
      <div className="breadcrumb-section">
        <span className="breadcrumb-parent">Academic Setup</span>
        <span className="breadcrumb-separator">/</span>
        <span className="breadcrumb-current">Time Slots</span>
      </div>

      <div className="page-header-row">
        <h3 className="section-title">Academic Time Slots</h3>
        <div style={{ display: "flex", gap: "10px" }}>
          <button
            onClick={() => setIsBatchOpen(true)}
            className="form-cancel-btn"
            style={{ display: "flex", alignItems: "center", gap: "6px", padding: "10px 16px", borderRadius: "10px" }}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: "16px", height: "16px" }}>
              <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
            </svg>
            <span>Batch Add Day</span>
          </button>

          <button onClick={openCreateModal} className="action-add-btn">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            <span>Add Time Slot</span>
          </button>
        </div>
      </div>

      {/* Table Box Card */}
      <div className="table-card">
        {timeSlots === undefined ? (
          <div className="loading-spinner-wrapper">
            <div className="loading-spinner"></div>
            <p>Loading time slots database...</p>
          </div>
        ) : sortedSlots.length === 0 ? (
          <div className="empty-state-wrapper">
            <p className="empty-state-text">No time slots configured. Use "Batch Add Day" to populate standard slots quickly.</p>
          </div>
        ) : (
          <div className="responsive-table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th style={{ width: "80px" }}>#</th>
                  <th>Day of Week</th>
                  <th>Start Time</th>
                  <th>End Time</th>
                  <th>Slot Code</th>
                  <th style={{ width: "120px", textAlign: "right" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {sortedSlots.map((slot, index) => (
                  <tr key={slot._id}>
                    <td>{index + 1}</td>
                    <td className="font-semibold text-slate-800">{slot.day}</td>
                    <td className="font-medium text-slate-700">{slot.startTime}</td>
                    <td className="font-medium text-slate-700">{slot.endTime}</td>
                    <td>
                      <span className="code-badge">{slot.slotCode}</span>
                    </td>
                    <td className="actions-cell">
                      <button
                        onClick={() => openEditModal(slot as any)}
                        className="btn-icon-edit"
                        title="Edit Time Slot"
                      >
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                          <path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                        </svg>
                      </button>
                      <button
                        onClick={() => handleDelete(slot._id, slot.slotCode, slot.day)}
                        className="btn-icon-delete"
                        title="Delete Time Slot"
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

      {/* Batch Load Modal Overlay */}
      {isBatchOpen && (
        <div className="modal-backdrop">
          <div className="modal-content-card">
            <div className="modal-header">
              <h4>Batch Add Day Slots</h4>
              <button onClick={() => setIsBatchOpen(false)} className="modal-close-btn">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            <div className="modal-form">
              <p style={{ fontSize: "13px", color: "#475569", lineHeight: "1.6" }}>
                Select a day to automatically load 5 standard slots:
                <br />
                - 1: 08:00 AM - 09:30 AM
                <br />
                - 2: 09:30 AM - 11:00 AM
                <br />
                - 3: 11:00 AM - 12:30 PM
                <br />
                - 4: 01:30 PM - 03:00 PM
                <br />
                - 5: 03:00 PM - 04:30 PM
              </p>

              <div className="form-group">
                <label className="form-label">Day of Week</label>
                <select
                  value={batchDay}
                  onChange={(e) => setBatchDay(e.target.value as DayType)}
                  className="form-control-select"
                  disabled={isBatchSubmitting}
                >
                  <option value="Monday">Monday</option>
                  <option value="Tuesday">Tuesday</option>
                  <option value="Wednesday">Wednesday</option>
                  <option value="Thursday">Thursday</option>
                  <option value="Friday">Friday</option>
                </select>
              </div>

              <div className="modal-footer-row">
                <button
                  type="button"
                  onClick={() => setIsBatchOpen(false)}
                  className="form-cancel-btn"
                  disabled={isBatchSubmitting}
                >
                  Cancel
                </button>
                <button
                  onClick={handleBatchCreate}
                  className="form-submit-btn"
                  disabled={isBatchSubmitting}
                >
                  {isBatchSubmitting ? "Adding..." : "Generate Slots"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Time Slot Modal Overlay */}
      {isModalOpen && (
        <div className="modal-backdrop">
          <div className="modal-content-card">
            <div className="modal-header">
              <h4>{modalMode === "create" ? "Add Time Slot" : "Edit Time Slot"}</h4>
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
                <label className="form-label">Day of Week</label>
                <select
                  value={day}
                  onChange={(e) => setDay(e.target.value as DayType)}
                  className="form-control-select"
                  disabled={isSubmitting}
                >
                  <option value="Monday">Monday</option>
                  <option value="Tuesday">Tuesday</option>
                  <option value="Wednesday">Wednesday</option>
                  <option value="Thursday">Thursday</option>
                  <option value="Friday">Friday</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Start Time</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 08:00 AM"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="form-control-input"
                  disabled={isSubmitting}
                />
              </div>

              <div className="form-group">
                <label className="form-label">End Time</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 09:30 AM"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="form-control-input"
                  disabled={isSubmitting}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Slot Code (uniquely identifies this day-hour slot)</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. M1, T2"
                  value={slotCode}
                  onChange={(e) => setSlotCode(e.target.value)}
                  className="form-control-input"
                  disabled={isSubmitting}
                />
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
                    "Add Slot"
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
