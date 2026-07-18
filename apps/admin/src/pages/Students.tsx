import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import type { Id } from "../../../../convex/_generated/dataModel";

interface StudentsProps {
  token: string;
}

export function Students({ token }: StudentsProps) {
  // Queries
  const students = useQuery(api.students.list, { token });
  const departments = useQuery(api.departments.list, { token });
  const levels = useQuery(api.levels.list, { token });

  // Mutations
  const createStudent = useMutation(api.students.create);
  const updateStudent = useMutation(api.students.update);
  const removeStudent = useMutation(api.students.remove);

  // States
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDeptFilter, setSelectedDeptFilter] = useState("all");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<any | null>(null);

  // Form Fields
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [matricNumber, setMatricNumber] = useState("");
  const [departmentId, setDepartmentId] = useState<string>("");
  const [levelId, setLevelId] = useState<string>("");
  const [phone, setPhone] = useState("");

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  if (students === undefined || departments === undefined || levels === undefined) {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "300px" }}>
        <div style={{ textAlign: "center" }}>
          <div style={{ border: "2px solid #2563eb", borderRadius: "50%", borderTopColor: "transparent", width: "40px", height: "40px", animation: "spin 1s linear infinite", margin: "0 auto" }}></div>
          <p style={{ marginTop: "16px", color: "#64748b", fontWeight: "600" }}>Loading students directory...</p>
        </div>
      </div>
    );
  }

  // Filter and Search logic
  const filteredStudents = students.filter((s) => {
    const matchesSearch =
      s.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.matricNumber?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesDept = selectedDeptFilter === "all" || s.departmentId === selectedDeptFilter;
    return matchesSearch && matchesDept;
  });

  const openAddModal = () => {
    setError("");
    setSuccess("");
    setEditingStudent(null);
    setFullName("");
    setEmail("");
    setMatricNumber("");
    setDepartmentId(departments[0]?._id || "");
    setLevelId(levels[0]?._id || "");
    setPhone("");
    setIsModalOpen(true);
  };

  const openEditModal = (student: any) => {
    setError("");
    setSuccess("");
    setEditingStudent(student);
    setFullName(student.fullName);
    setEmail(student.email);
    setMatricNumber(student.matricNumber || "");
    setDepartmentId(student.departmentId || departments[0]?._id || "");
    setLevelId(student.levelId || levels[0]?._id || "");
    setPhone(student.phone || "");
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setIsLoading(true);

    try {
      if (editingStudent) {
        // Update
        await updateStudent({
          token,
          id: editingStudent._id,
          fullName,
          email,
          matricNumber,
          departmentId: departmentId as Id<"departments">,
          levelId: levelId as Id<"levels">,
          phone: phone || undefined,
        });
        setSuccess("Student profile updated successfully");
      } else {
        // Create
        await createStudent({
          token,
          fullName,
          email,
          matricNumber,
          departmentId: departmentId as Id<"departments">,
          levelId: levelId as Id<"levels">,
          phone: phone || undefined,
        });
        setSuccess("New student account created. Default login password is password123");
      }
      setTimeout(() => setIsModalOpen(false), 800);
    } catch (err: any) {
      setError(err.message || "Failed to save student record");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id: Id<"users">, name: string) => {
    if (!window.confirm(`Are you sure you want to delete the student profile for ${name}?`)) {
      return;
    }
    try {
      await removeStudent({ token, id });
      setSuccess("Student record deleted successfully");
      setTimeout(() => setSuccess(""), 3000);
    } catch (err: any) {
      setError(err.message || "Failed to delete student record");
      setTimeout(() => setError(""), 3000);
    }
  };

  return (
    <div style={{ padding: "30px", maxWidth: "1200px", margin: "0 auto", textAlign: "left" }}>
      {/* Top Header & Actions */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "16px", marginBottom: "16px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "8px", color: "#94a3b8", fontSize: "12px", fontWeight: "600" }}>
          <span>Academic Setup</span>
          <span>&gt;</span>
          <span style={{ color: "#475569" }}>Students Directory</span>
        </div>

        <button
          onClick={openAddModal}
          className="form-submit-btn"
          style={{ padding: "10px 18px", borderRadius: "10px", fontSize: "12px", boxShadow: "none" }}
        >
          + Add Student
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="table-controls-row" style={{ display: "flex", gap: "16px", flexWrap: "wrap", marginBottom: "20px" }}>
        <div className="search-input-wrapper" style={{ flex: 1, minWidth: "260px" }}>
          <input
            type="text"
            placeholder="Search students by name, email or matric number..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="form-control-input"
            style={{ width: "100%", padding: "10px 16px", fontSize: "13px" }}
          />
        </div>
        <div className="filter-select-wrapper" style={{ width: "200px" }}>
          <select
            value={selectedDeptFilter}
            onChange={(e) => setSelectedDeptFilter(e.target.value)}
            className="form-control-select"
            style={{ width: "100%", padding: "10px 12px", fontSize: "13px" }}
          >
            <option value="all">All Departments</option>
            {departments.map((d) => (
              <option key={d._id} value={d._id}>
                {d.code}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && (
        <div style={{ margin: "16px 0", padding: "14px", backgroundColor: "#fef2f2", color: "#b91c1c", fontSize: "13px", borderRadius: "10px", border: "1px solid #fee2e2", fontWeight: "700" }}>
          {error}
        </div>
      )}
      {success && (
        <div style={{ margin: "16px 0", padding: "14px", backgroundColor: "#ecfdf5", color: "#047857", fontSize: "13px", borderRadius: "10px", border: "1px solid #d1fae5", fontWeight: "700" }}>
          {success}
        </div>
      )}

      {/* Students List Table */}
      <div className="validation-checklist-card">
        <div className="responsive-table-container" style={{ margin: 0, border: "none", borderRadius: 0 }}>
          <table className="data-table">
            <thead>
              <tr>
                <th style={{ width: "60px", textAlign: "center", padding: "16px 24px" }}>#</th>
                <th style={{ padding: "16px 24px" }}>Matric Number</th>
                <th style={{ padding: "16px 24px" }}>Full Name</th>
                <th style={{ padding: "16px 24px" }}>Email</th>
                <th style={{ padding: "16px 24px" }}>Department</th>
                <th style={{ padding: "16px 24px" }}>Level</th>
                <th style={{ padding: "16px 24px" }}>Phone</th>
                <th style={{ width: "120px", textAlign: "center", padding: "16px 24px" }}>Actions</th>
              </tr>
            </thead>
            <tbody className="font-semibold text-slate-700" style={{ fontSize: "13px" }}>
              {filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan={8} style={{ padding: "32px", textAlign: "center", color: "#94a3b8", fontStyle: "italic" }}>
                    No students matching search filters.
                  </td>
                </tr>
              ) : (
                filteredStudents.map((student, idx) => (
                  <tr key={student._id}>
                    <td style={{ textAlign: "center", color: "#94a3b8", padding: "16px 24px" }}>{idx + 1}</td>
                    <td style={{ color: "#1e293b", fontWeight: "700", padding: "16px 24px" }}>{student.matricNumber}</td>
                    <td style={{ color: "#1e293b", fontWeight: "700", padding: "16px 24px" }}>{student.fullName}</td>
                    <td style={{ color: "#64748b", fontWeight: "400", padding: "16px 24px" }}>{student.email}</td>
                    <td style={{ padding: "16px 24px" }}>
                      <span style={{ display: "block", color: "#1e293b" }}>{student.departmentName}</span>
                      <span style={{ display: "block", color: "#94a3b8", fontSize: "11px", fontWeight: "400", marginTop: "4px" }}>{student.departmentCode}</span>
                    </td>
                    <td style={{ color: "#1e293b", fontWeight: "700", padding: "16px 24px" }}>{student.levelName || "—"}</td>
                    <td style={{ color: "#64748b", fontWeight: "400", padding: "16px 24px" }}>{student.phone || "—"}</td>
                    <td style={{ padding: "16px 24px" }}>
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "8px" }}>
                        <button
                          onClick={() => openEditModal(student)}
                          className="btn-icon-edit"
                          style={{ border: "none", backgroundColor: "transparent", padding: "6px" }}
                          title="Edit Student"
                        >
                          <svg style={{ height: "16px", width: "16px" }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                            <path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                          </svg>
                        </button>
                        <button
                          onClick={() => handleDelete(student._id, student.fullName)}
                          className="btn-icon-delete"
                          style={{ border: "none", backgroundColor: "transparent", padding: "6px" }}
                          title="Delete Student"
                        >
                          <svg style={{ height: "16px", width: "16px" }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                            <polyline points="3 6 5 6 21 6" />
                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                          </svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {filteredStudents.length > 0 && (
          <div style={{ padding: "16px 24px", borderTop: "1px solid #e7eaf3", backgroundColor: "rgba(248, 250, 252, 0.4)", color: "#94a3b8", fontSize: "11px", fontWeight: "700", letterSpacing: "0.5px", textTransform: "uppercase" }}>
            Showing 1 to {filteredStudents.length} of {filteredStudents.length} entries
          </div>
        )}
      </div>

      {/* Add / Edit Student Modal Overlay */}
      {isModalOpen && (
        <div className="modal-backdrop">
          <div className="modal-content-card" style={{ maxWidth: "480px" }}>
            <div className="modal-header">
              <h3 className="modal-title">{editingStudent ? "Edit Student Profile" : "Create Student Account"}</h3>
              <button onClick={() => setIsModalOpen(false)} style={{ border: "none", backgroundColor: "transparent", color: "#94a3b8", cursor: "pointer", fontSize: "18px", fontWeight: "700" }}>×</button>
            </div>
            
            <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "16px", marginTop: "16px" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                <label style={{ fontSize: "11px", fontWeight: "700", color: "#475569", textTransform: "uppercase" }}>Matriculation Number</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. HTU/CSC/21/0456"
                  value={matricNumber}
                  onChange={(e) => setMatricNumber(e.target.value)}
                  className="form-control-input"
                  style={{ padding: "10px" }}
                />
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                <label style={{ fontSize: "11px", fontWeight: "700", color: "#475569", textTransform: "uppercase" }}>Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Daniel Johnson"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="form-control-input"
                  style={{ padding: "10px" }}
                />
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                <label style={{ fontSize: "11px", fontWeight: "700", color: "#475569", textTransform: "uppercase" }}>Email Address</label>
                <input
                  type="email"
                  required
                  placeholder="e.g. daniel.johnson@hope.edu.ng"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="form-control-input"
                  style={{ padding: "10px" }}
                />
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                <label style={{ fontSize: "11px", fontWeight: "700", color: "#475569", textTransform: "uppercase" }}>Department</label>
                <select
                  value={departmentId}
                  onChange={(e) => setDepartmentId(e.target.value)}
                  className="form-control-select"
                  style={{ padding: "10px" }}
                >
                  {departments.map((d) => (
                    <option key={d._id} value={d._id}>
                      {d.name} ({d.code})
                    </option>
                  ))}
                </select>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                <label style={{ fontSize: "11px", fontWeight: "700", color: "#475569", textTransform: "uppercase" }}>Academic Level</label>
                <select
                  value={levelId}
                  onChange={(e) => setLevelId(e.target.value)}
                  className="form-control-select"
                  style={{ padding: "10px" }}
                >
                  {levels.map((l) => (
                    <option key={l._id} value={l._id}>
                      {l.levelName} ({l.departmentCode})
                    </option>
                  ))}
                </select>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                <label style={{ fontSize: "11px", fontWeight: "700", color: "#475569", textTransform: "uppercase" }}>Phone Number</label>
                <input
                  type="text"
                  placeholder="e.g. 0803 123 4567"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="form-control-input"
                  style={{ padding: "10px" }}
                />
              </div>

              <div style={{ padding: "8px 12px", backgroundColor: "#f8fafc", borderRadius: "8px", fontSize: "11px", fontWeight: "600", color: "#64748b", border: "1px dashed #cbd5e1" }}>
                💡 Note: Default account password is set to <span style={{ color: "#2563eb", fontWeight: "700" }}>password123</span>. Users can change this password on their mobile dashboards.
              </div>

              <div className="modal-footer-row" style={{ marginTop: "8px" }}>
                <button type="button" onClick={() => setIsModalOpen(false)} className="form-cancel-btn">
                  Cancel
                </button>
                <button type="submit" disabled={isLoading} className="form-submit-btn">
                  {isLoading ? "Saving..." : "Save Record"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
