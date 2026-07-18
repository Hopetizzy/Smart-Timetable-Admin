import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import type { Id } from "../../../../convex/_generated/dataModel";

interface LecturersProps {
  token: string;
}

export function Lecturers({ token }: LecturersProps) {
  // Queries
  const lecturers = useQuery(api.lecturers.list, { token });
  const departments = useQuery(api.departments.list, { token });

  // Mutations
  const createLecturer = useMutation(api.lecturers.create);
  const updateLecturer = useMutation(api.lecturers.update);
  const removeLecturer = useMutation(api.lecturers.remove);

  // Local UI state
  const [searchQuery, setSearchQuery] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("all");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit">("create");
  const [selectedId, setSelectedId] = useState<Id<"lecturers"> | null>(null);
  
  // Form inputs
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [departmentId, setDepartmentId] = useState<string>("");
  const [status, setStatus] = useState<"Active" | "Inactive">("Active");
  
  const [errorMsg, setErrorMsg] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Filter lecturers
  const filteredLecturers = (lecturers || []).filter((lec) => {
    const matchesSearch =
      lec.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      lec.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (lec.phone || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
      lec.departmentName.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesDept =
      departmentFilter === "all" || lec.departmentId === departmentFilter;
    
    return matchesSearch && matchesDept;
  });

  const openCreateModal = () => {
    setModalMode("create");
    setSelectedId(null);
    setName("");
    setEmail("");
    setPhone("");
    setDepartmentId(departments && departments.length > 0 ? departments[0]._id : "");
    setStatus("Active");
    setErrorMsg("");
    setIsModalOpen(true);
  };

  const openEditModal = (lec: {
    _id: Id<"lecturers">;
    name: string;
    email: string;
    phone?: string;
    departmentId: Id<"departments">;
    status: "Active" | "Inactive";
  }) => {
    setModalMode("edit");
    setSelectedId(lec._id);
    setName(lec.name);
    setEmail(lec.email);
    setPhone(lec.phone || "");
    setDepartmentId(lec.departmentId);
    setStatus(lec.status);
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

    setIsSubmitting(true);

    try {
      if (modalMode === "create") {
        await createLecturer({
          token,
          name,
          email,
          phone: phone || undefined,
          departmentId: departmentId as Id<"departments">,
          status,
        });
      } else if (modalMode === "edit" && selectedId) {
        await updateLecturer({
          token,
          id: selectedId,
          name,
          email,
          phone: phone || undefined,
          departmentId: departmentId as Id<"departments">,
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

  const handleDelete = async (id: Id<"lecturers">, name: string) => {
    if (window.confirm(`Are you sure you want to delete lecturer ${name}?`)) {
      try {
        await removeLecturer({ token, id });
      } catch (err: any) {
        alert(err.message || "Failed to delete lecturer");
      }
    }
  };

  return (
    <div className="page-layout">
      {/* Page Header Breadcrumbs */}
      <div className="breadcrumb-section">
        <span className="breadcrumb-parent">Academic Setup</span>
        <span className="breadcrumb-separator">/</span>
        <span className="breadcrumb-current">Lecturers</span>
      </div>

      <div className="page-header-row">
        <h3 className="section-title">Lecturers Directory</h3>
        <button
          onClick={openCreateModal}
          className="action-add-btn"
          disabled={!departments || departments.length === 0}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          <span>Add Lecturer</span>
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
              placeholder="Search lecturers..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="search-control"
            />
          </div>

          <div className="filter-dropdown-wrapper">
            <label className="filter-label">Filter by Dept:</label>
            <select
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
              className="filter-select-control"
            >
              <option value="all">All Departments</option>
              {(departments || []).map((dept) => (
                <option key={dept._id} value={dept._id}>
                  {dept.code} - {dept.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {lecturers === undefined || departments === undefined ? (
          <div className="loading-spinner-wrapper">
            <div className="loading-spinner"></div>
            <p>Loading lecturers data...</p>
          </div>
        ) : filteredLecturers.length === 0 ? (
          <div className="empty-state-wrapper">
            <p className="empty-state-text">No lecturers found.</p>
          </div>
        ) : (
          <div className="responsive-table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th style={{ width: "80px" }}>#</th>
                  <th>Lecturer Name</th>
                  <th>Department</th>
                  <th>Email</th>
                  <th>Status</th>
                  <th style={{ width: "120px", textAlign: "right" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredLecturers.map((lec, index) => (
                  <tr key={lec._id}>
                    <td>{index + 1}</td>
                    <td className="font-semibold text-slate-800">{lec.name}</td>
                    <td className="font-medium text-slate-600">
                      {lec.departmentName} ({lec.departmentCode})
                    </td>
                    <td>{lec.email}</td>
                    <td>
                      <span
                        className={`status-pill ${
                          lec.status === "Active" ? "status-active" : "status-inactive"
                        }`}
                      >
                        {lec.status}
                      </span>
                    </td>
                    <td className="actions-cell">
                      <button
                        onClick={() => openEditModal(lec)}
                        className="btn-icon-edit"
                        title="Edit Lecturer"
                      >
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                          <path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                        </svg>
                      </button>
                      <button
                        onClick={() => handleDelete(lec._id, lec.name)}
                        className="btn-icon-delete"
                        title="Delete Lecturer"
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

      {/* Lecturer Modal Overlay */}
      {isModalOpen && (
        <div className="modal-backdrop">
          <div className="modal-content-card">
            <div className="modal-header">
              <h4>{modalMode === "create" ? "Add Lecturer" : "Edit Lecturer"}</h4>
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
                <label className="form-label">Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Dr. John Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="form-control-input"
                  disabled={isSubmitting}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input
                  type="email"
                  required
                  placeholder="e.g. john.doe@uni.edu.ng"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="form-control-input"
                  disabled={isSubmitting}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Phone Number</label>
                <input
                  type="tel"
                  placeholder="e.g. +2348012345678 (optional)"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="form-control-input"
                  disabled={isSubmitting}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Department</label>
                <select
                  value={departmentId}
                  onChange={(e) => setDepartmentId(e.target.value)}
                  className="form-control-select"
                  disabled={isSubmitting}
                >
                  <option value="" disabled>-- Select Department --</option>
                  {(departments || []).map((dept) => (
                    <option key={dept._id} value={dept._id}>
                      {dept.name} ({dept.code})
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Status</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as "Active" | "Inactive")}
                  className="form-control-select"
                  disabled={isSubmitting}
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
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
                    "Add Lecturer"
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
