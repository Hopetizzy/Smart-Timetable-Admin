import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import type { Id } from "../../../../convex/_generated/dataModel";

interface LevelsProps {
  token: string;
}

type LevelNameType = "ND I" | "ND II" | "HND I" | "HND II";

export function Levels({ token }: LevelsProps) {
  // Queries
  const levels = useQuery(api.levels.list, { token });
  const departments = useQuery(api.departments.list, { token });

  // Mutations
  const createLevel = useMutation(api.levels.create);
  const updateLevel = useMutation(api.levels.update);
  const removeLevel = useMutation(api.levels.remove);

  // Local UI state
  const [searchQuery, setSearchQuery] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("all");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit">("create");
  const [selectedId, setSelectedId] = useState<Id<"levels"> | null>(null);
  const [levelName, setLevelName] = useState<LevelNameType>("ND I");
  const [departmentId, setDepartmentId] = useState<string>("");
  const [errorMsg, setErrorMsg] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Filter levels
  const filteredLevels = (levels || []).filter((lvl) => {
    const matchesSearch =
      lvl.levelName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      lvl.departmentName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesDept =
      departmentFilter === "all" || lvl.departmentId === departmentFilter;
    return matchesSearch && matchesDept;
  });

  const openCreateModal = () => {
    setModalMode("create");
    setSelectedId(null);
    setLevelName("ND I");
    // Default to first department in list if available
    setDepartmentId(departments && departments.length > 0 ? departments[0]._id : "");
    setErrorMsg("");
    setIsModalOpen(true);
  };

  const openEditModal = (lvl: {
    _id: Id<"levels">;
    departmentId: Id<"departments">;
    levelName: "ND I" | "ND II" | "HND I" | "HND II";
  }) => {
    setModalMode("edit");
    setSelectedId(lvl._id);
    setLevelName(lvl.levelName);
    setDepartmentId(lvl.departmentId);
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
        await createLevel({
          token,
          departmentId: departmentId as Id<"departments">,
          levelName,
        });
      } else if (modalMode === "edit" && selectedId) {
        await updateLevel({
          token,
          id: selectedId,
          departmentId: departmentId as Id<"departments">,
          levelName,
        });
      }
      setIsModalOpen(false);
    } catch (err: any) {
      setErrorMsg(err.message || "An unexpected error occurred");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: Id<"levels">, name: string, dept: string) => {
    if (window.confirm(`Are you sure you want to delete level ${name} for department ${dept}?`)) {
      try {
        await removeLevel({ token, id });
      } catch (err: any) {
        alert(err.message || "Failed to delete level");
      }
    }
  };

  return (
    <div className="page-layout">
      {/* Page Header Breadcrumbs */}
      <div className="breadcrumb-section">
        <span className="breadcrumb-parent">Academic Setup</span>
        <span className="breadcrumb-separator">/</span>
        <span className="breadcrumb-current">Levels</span>
      </div>

      <div className="page-header-row">
        <h3 className="section-title">Levels Configuration</h3>
        <button
          onClick={openCreateModal}
          className="action-add-btn"
          disabled={!departments || departments.length === 0}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          <span>Add Level</span>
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
              placeholder="Search levels..."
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

        {levels === undefined || departments === undefined ? (
          <div className="loading-spinner-wrapper">
            <div className="loading-spinner"></div>
            <p>Loading levels data...</p>
          </div>
        ) : filteredLevels.length === 0 ? (
          <div className="empty-state-wrapper">
            <p className="empty-state-text">No levels configured.</p>
          </div>
        ) : (
          <div className="responsive-table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th style={{ width: "80px" }}>#</th>
                  <th>Level Name</th>
                  <th>Associated Department</th>
                  <th style={{ width: "120px", textAlign: "right" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredLevels.map((lvl, index) => (
                  <tr key={lvl._id}>
                    <td>{index + 1}</td>
                    <td>
                      <span className="level-badge">{lvl.levelName}</span>
                    </td>
                    <td className="font-medium text-slate-700">
                      {lvl.departmentName} ({lvl.departmentCode})
                    </td>
                    <td className="actions-cell">
                      <button
                        onClick={() => openEditModal(lvl)}
                        className="btn-icon-edit"
                        title="Edit Level"
                      >
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                          <path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                        </svg>
                      </button>
                      <button
                        onClick={() => handleDelete(lvl._id, lvl.levelName, lvl.departmentName)}
                        className="btn-icon-delete"
                        title="Delete Level"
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

      {/* Level Modal Overlay */}
      {isModalOpen && (
        <div className="modal-backdrop">
          <div className="modal-content-card">
            <div className="modal-header">
              <h4>{modalMode === "create" ? "Add Academic Level" : "Edit Academic Level"}</h4>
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
                <label className="form-label">Level Name</label>
                <select
                  value={levelName}
                  onChange={(e) => setLevelName(e.target.value as LevelNameType)}
                  className="form-control-select"
                  disabled={isSubmitting}
                >
                  <option value="ND I">ND I</option>
                  <option value="ND II">ND II</option>
                  <option value="HND I">HND I</option>
                  <option value="HND II">HND II</option>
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
                    "Add Level"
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
