import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import "./Notices.css";

interface NoticesProps {
  token: string;
}

export function Notices({ token }: NoticesProps) {
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [category, setCategory] = useState<"General" | "Academic" | "Exams" | "Department">("General");
  const [errorMsg, setErrorMsg] = useState("");

  const notices = useQuery(api.notices.list, { token });
  const createNotice = useMutation(api.notices.create);
  const deleteNotice = useMutation(api.notices.remove);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (!title.trim() || !content.trim()) {
      setErrorMsg("Please fill in both title and content fields.");
      return;
    }

    try {
      await createNotice({
        token,
        title: title.trim(),
        content: content.trim(),
        category,
      });
      setTitle("");
      setContent("");
      setCategory("General");
      setIsModalOpen(false);
    } catch (e: any) {
      setErrorMsg(e.message || "Failed to create announcement.");
    }
  };

  const handleDelete = async (id: any) => {
    if (confirm("Are you sure you want to delete this notice? This action is permanent.")) {
      try {
        await deleteNotice({ token, id });
      } catch (e: any) {
        alert(e.message || "Failed to delete notice.");
      }
    }
  };

  const filteredNotices = (notices || []).filter((notice) => {
    const matchesSearch =
      notice.title.toLowerCase().includes(search.toLowerCase()) ||
      notice.content.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = categoryFilter === "All" || notice.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="notices-page">
      <div className="page-actions-bar">
        <div className="search-filter-group">
          <input
            type="text"
            placeholder="Search announcements..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="search-input"
          />
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="filter-select"
          >
            <option value="All">All Categories</option>
            <option value="General">General</option>
            <option value="Academic">Academic</option>
            <option value="Exams">Exams</option>
            <option value="Department">Department</option>
          </select>
        </div>
        <button className="primary-btn" onClick={() => setIsModalOpen(true)}>
          Create Notice
        </button>
      </div>

      {notices === undefined ? (
        <div className="loading-state">Loading announcements board...</div>
      ) : filteredNotices.length === 0 ? (
        <div className="empty-state">
          <p>No notices found matching the filters.</p>
        </div>
      ) : (
        <div className="notices-grid">
          {filteredNotices.map((notice) => (
            <div key={notice._id} className="notice-card">
              <div className="notice-card-header">
                <span className={`notice-category-badge ${notice.category.toLowerCase()}`}>
                  {notice.category}
                </span>
                <span className="notice-time">
                  {new Date(notice.createdAt).toLocaleString("en-GB", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              </div>
              <h3 className="notice-card-title">{notice.title}</h3>
              <p className="notice-card-content">{notice.content}</p>
              <div className="notice-card-footer">
                <button className="danger-btn text-xs" onClick={() => handleDelete(notice._id)}>
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-box">
            <h3 className="modal-title">Create New Notice</h3>
            <form onSubmit={handleSubmit} className="modal-form">
              {errorMsg && <div className="form-error-msg">{errorMsg}</div>}
              
              <div className="form-group">
                <label className="form-label">Notice Title</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Midterm CA Test Schedule"
                  className="form-input"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as any)}
                  className="form-input"
                >
                  <option value="General">General</option>
                  <option value="Academic">Academic</option>
                  <option value="Exams">Exams</option>
                  <option value="Department">Department</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Notice Content</label>
                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Type notice details here..."
                  rows={5}
                  className="form-textarea"
                />
              </div>

              <div className="modal-buttons-row">
                <button type="button" className="secondary-btn" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="primary-btn">
                  Publish Announcement
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
