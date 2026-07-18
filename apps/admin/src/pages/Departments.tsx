import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import type { Id } from "../../../../convex/_generated/dataModel";

interface DepartmentsProps {
  token: string;
}

export function Departments({ token }: DepartmentsProps) {
  // Query
  const departments = useQuery(api.departments.list, { token });

  // Mutations
  const createDept = useMutation(api.departments.create);
  const updateDept = useMutation(api.departments.update);
  const removeDept = useMutation(api.departments.remove);

  // Local UI state
  const [searchQuery, setSearchQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit">("create");
  const [selectedId, setSelectedId] = useState<Id<"departments"> | null>(null);
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [hod, setHod] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Search filter
  const filteredDepts = (departments || []).filter((dept) => {
    const query = searchQuery.toLowerCase();
    return (
      dept.name.toLowerCase().includes(query) ||
      dept.code.toLowerCase().includes(query) ||
      (dept.hod || "").toLowerCase().includes(query)
    );
  });

  const openCreateModal = () => {
    setModalMode("create");
    setSelectedId(null);
    setName("");
    setCode("");
    setHod("");
    setErrorMsg("");
    setIsModalOpen(true);
  };

  const openEditModal = (dept: {
    _id: Id<"departments">;
    name: string;
    code: string;
    hod?: string;
  }) => {
    setModalMode("edit");
    setSelectedId(dept._id);
    setName(dept.name);
    setCode(dept.code);
    setHod(dept.hod || "");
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
    setIsSubmitting(true);

    try {
      if (modalMode === "create") {
        await createDept({
          token,
          name,
          code,
          hod: hod || undefined,
        });
      } else if (modalMode === "edit" && selectedId) {
        await updateDept({
          token,
          id: selectedId,
          name,
          code,
          hod: hod || undefined,
        });
      }
      setIsModalOpen(false);
    } catch (err: any) {
      setErrorMsg(err.message || "An unexpected error occurred");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: Id<"departments">, deptName: string) => {
    if (
      window.confirm(
        `Are you sure you want to delete the ${deptName} department? This will delete all its configured levels.`
      )
    ) {
      try {
        await removeDept({ token, id });
      } catch (err: any) {
        alert(err.message || "Failed to delete department");
      }
    }
  };

  return (
    <div className="page-layout">
      {/* Page Header Breadcrumbs */}
      <div className="breadcrumb-section">
        <span className="breadcrumb-parent">Academic Setup</span>
        <span className="breadcrumb-separator">/</span>
        <span className="breadcrumb-current">Departments</span>
      </div>

      <div className="page-header-row">
        <h3 className="section-title">Departments</h3>
        <button onClick={openCreateModal} className="action-add-btn">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          <span>Add Department</span>
        </button>
      </div>

      {/* Search and Table Box Card */}
      <div className="table-card">
        <div className="table-header-controls">
          <div className="search-input-wrapper">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="search-icon">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              type="text"
              placeholder="Search departments..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="search-control"
            />
          </div>
        </div>

        {departments === undefined ? (
          <div className="loading-spinner-wrapper">
            <div className="loading-spinner"></div>
            <p>Loading departments...</p>
          </div>
        ) : filteredDepts.length === 0 ? (
          <div className="empty-state-wrapper">
            <p className="empty-state-text">No departments found.</p>
          </div>
        ) : (
          <div className="responsive-table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th style={{ width: "80px" }}>#</th>
                  <th>Department Name</th>
                  <th>Code</th>
                  <th>HOD</th>
                  <th style={{ width: "120px", textAlign: "right" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredDepts.map((dept, index) => (
                  <tr key={dept._id}>
                    <td>{index + 1}</td>
                    <td className="font-semibold text-slate-800">{dept.name}</td>
                    <td>
                      <span className="code-badge">{dept.code}</span>
                    </td>
                    <td>{dept.hod || "Not Assigned"}</td>
                    <td className="actions-cell">
                      <button
                        onClick={() => openEditModal(dept)}
                        className="btn-icon-edit"
                        title="Edit Department"
                      >
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                          <path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                        </svg>
                      </button>
                      <button
                        onClick={() => handleDelete(dept._id, dept.name)}
                        className="btn-icon-delete"
                        title="Delete Department"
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

      {/* Creation / Editing Modal */}
      {isModalOpen && (
        <div className="modal-backdrop">
          <div className="modal-content-card">
            <div className="modal-header">
              <h4>{modalMode === "create" ? "Add Department" : "Edit Department"}</h4>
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
                <label className="form-label">Department Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Computer Science"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="form-control-input"
                  disabled={isSubmitting}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Code</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. CS"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  className="form-control-input"
                  disabled={isSubmitting}
                  style={{ textTransform: "uppercase" }}
                />
              </div>

              <div className="form-group">
                <label className="form-label">HOD (Head of Department)</label>
                <input
                  type="text"
                  placeholder="e.g. Dr. John Doe (optional)"
                  value={hod}
                  onChange={(e) => setHod(e.target.value)}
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
                    "Add Department"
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
