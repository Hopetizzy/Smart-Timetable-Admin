import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import type { Id } from "../../../../convex/_generated/dataModel";

interface RoomsProps {
  token: string;
}

export function Rooms({ token }: RoomsProps) {
  // Queries
  const rooms = useQuery(api.rooms.list, { token });

  // Mutations
  const createRoom = useMutation(api.rooms.create);
  const updateRoom = useMutation(api.rooms.update);
  const removeRoom = useMutation(api.rooms.remove);

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit">("create");
  const [selectedId, setSelectedId] = useState<Id<"rooms"> | null>(null);

  // Form Inputs
  const [roomName, setRoomName] = useState("");
  const [roomType, setRoomType] = useState<"Lecture Hall" | "Laboratory">("Lecture Hall");
  const [capacity, setCapacity] = useState<number>(50);
  const [featuresText, setFeaturesText] = useState("");
  const [status, setStatus] = useState<"Available" | "Maintenance">("Available");

  const [errorMsg, setErrorMsg] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Filtered rooms
  const filteredRooms = (rooms || []).filter((r) => {
    const matchesSearch =
      r.roomName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.features.some((f) => f.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesType = typeFilter === "all" || r.roomType === typeFilter;

    return matchesSearch && matchesType;
  });

  const openCreateModal = () => {
    setModalMode("create");
    setSelectedId(null);
    setRoomName("");
    setRoomType("Lecture Hall");
    setCapacity(50);
    setFeaturesText("");
    setStatus("Available");
    setErrorMsg("");
    setIsModalOpen(true);
  };

  const openEditModal = (room: {
    _id: Id<"rooms">;
    roomName: string;
    roomType: "Lecture Hall" | "Laboratory";
    capacity: number;
    features: string[];
    status: "Available" | "Maintenance";
  }) => {
    setModalMode("edit");
    setSelectedId(room._id);
    setRoomName(room.roomName);
    setRoomType(room.roomType);
    setCapacity(room.capacity);
    setFeaturesText(room.features.join(", "));
    setStatus(room.status);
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

    const parsedCapacity = Number(capacity);
    if (isNaN(parsedCapacity) || parsedCapacity <= 0) {
      setErrorMsg("Capacity must be a positive number");
      return;
    }

    // Split features by comma and trim
    const features = featuresText
      .split(",")
      .map((f) => f.trim())
      .filter(Boolean);

    setIsSubmitting(true);

    try {
      if (modalMode === "create") {
        await createRoom({
          token,
          roomName,
          roomType,
          capacity: parsedCapacity,
          features,
          status,
        });
      } else if (modalMode === "edit" && selectedId) {
        await updateRoom({
          token,
          id: selectedId,
          roomName,
          roomType,
          capacity: parsedCapacity,
          features,
          status,
        });
      }
      setIsModalOpen(false);
    } catch (err: any) {
      setErrorMsg(err.message || "An unexpected error occurred");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: Id<"rooms">, name: string) => {
    if (window.confirm(`Are you sure you want to delete room ${name}?`)) {
      try {
        await removeRoom({ token, id });
      } catch (err: any) {
        alert(err.message || "Failed to delete room");
      }
    }
  };

  return (
    <div className="page-layout">
      {/* Page Header Breadcrumbs */}
      <div className="breadcrumb-section">
        <span className="breadcrumb-parent">Academic Setup</span>
        <span className="breadcrumb-separator">/</span>
        <span className="breadcrumb-current">Rooms</span>
      </div>

      <div className="page-header-row">
        <h3 className="section-title">Classrooms & Laboratories</h3>
        <button onClick={openCreateModal} className="action-add-btn">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          <span>Add Room</span>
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
              placeholder="Search rooms or features..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="search-control"
            />
          </div>

          <div className="filter-dropdown-wrapper">
            <label className="filter-label">Room Type:</label>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="filter-select-control"
            >
              <option value="all">All Types</option>
              <option value="Lecture Hall">Lecture Hall</option>
              <option value="Laboratory">Laboratory</option>
            </select>
          </div>
        </div>

        {rooms === undefined ? (
          <div className="loading-spinner-wrapper">
            <div className="loading-spinner"></div>
            <p>Loading rooms database...</p>
          </div>
        ) : filteredRooms.length === 0 ? (
          <div className="empty-state-wrapper">
            <p className="empty-state-text">No classrooms or laboratories configured.</p>
          </div>
        ) : (
          <div className="responsive-table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th style={{ width: "80px" }}>#</th>
                  <th>Room Name</th>
                  <th>Type</th>
                  <th>Capacity</th>
                  <th>Features</th>
                  <th>Status</th>
                  <th style={{ width: "120px", textAlign: "right" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredRooms.map((room, index) => (
                  <tr key={room._id}>
                    <td>{index + 1}</td>
                    <td className="font-semibold text-slate-800">{room.roomName}</td>
                    <td>
                      <span className="level-badge">{room.roomType}</span>
                    </td>
                    <td className="font-medium text-slate-700">{room.capacity} seats</td>
                    <td>
                      <div className="flex flex-wrap gap-1">
                        {room.features.map((f, i) => (
                          <span key={i} className="code-badge" style={{ marginRight: "4px" }}>
                            {f}
                          </span>
                        ))}
                        {room.features.length === 0 && <span className="text-slate-400">—</span>}
                      </div>
                    </td>
                    <td>
                      <span
                        className={`status-pill ${
                          room.status === "Available" ? "status-active" : "status-inactive"
                        }`}
                      >
                        {room.status}
                      </span>
                    </td>
                    <td className="actions-cell">
                      <button
                        onClick={() => openEditModal(room)}
                        className="btn-icon-edit"
                        title="Edit Room"
                      >
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                          <path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                        </svg>
                      </button>
                      <button
                        onClick={() => handleDelete(room._id, room.roomName)}
                        className="btn-icon-delete"
                        title="Delete Room"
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

      {/* Room Modal Overlay */}
      {isModalOpen && (
        <div className="modal-backdrop">
          <div className="modal-content-card">
            <div className="modal-header">
              <h4>{modalMode === "create" ? "Add Room / Classroom" : "Edit Room Details"}</h4>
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
                <label className="form-label">Room / Hall Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Room 101, CS Lab 1"
                  value={roomName}
                  onChange={(e) => setRoomName(e.target.value)}
                  className="form-control-input"
                  disabled={isSubmitting}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Room Type</label>
                <select
                  value={roomType}
                  onChange={(e) => setRoomType(e.target.value as "Lecture Hall" | "Laboratory")}
                  className="form-control-select"
                  disabled={isSubmitting}
                >
                  <option value="Lecture Hall">Lecture Hall</option>
                  <option value="Laboratory">Laboratory</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Seating Capacity</label>
                <input
                  type="number"
                  required
                  min={1}
                  placeholder="e.g. 50"
                  value={capacity}
                  onChange={(e) => setCapacity(Number(e.target.value))}
                  className="form-control-input"
                  disabled={isSubmitting}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Features / Equipment</label>
                <input
                  type="text"
                  placeholder="e.g. Projector, AC, Whiteboard (comma separated)"
                  value={featuresText}
                  onChange={(e) => setFeaturesText(e.target.value)}
                  className="form-control-input"
                  disabled={isSubmitting}
                />
                <span style={{ fontSize: "11px", color: "#64748b", marginTop: "2px" }}>
                  Separate values with commas.
                </span>
              </div>

              <div className="form-group">
                <label className="form-label">Operational Status</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as "Available" | "Maintenance")}
                  className="form-control-select"
                  disabled={isSubmitting}
                >
                  <option value="Available">Available</option>
                  <option value="Maintenance">Maintenance</option>
                </select>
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
                    "Add Room"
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
