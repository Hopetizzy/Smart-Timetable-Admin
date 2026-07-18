import { useState, useEffect } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Login } from "./pages/Login";
import { Departments } from "./pages/Departments";
import { Levels } from "./pages/Levels";
import { Lecturers } from "./pages/Lecturers";
import { Rooms } from "./pages/Rooms";
import { TimeSlots } from "./pages/TimeSlots";
import { Courses } from "./pages/Courses";
import { Availability } from "./pages/Availability";
import { Validation } from "./pages/Validation";
import { Workspace } from "./pages/Workspace";
import { Published } from "./pages/Published";
import { Dashboard } from "./pages/Dashboard";
import { Students } from "./pages/Students";
import { Notices } from "./pages/Notices";
import { Exams } from "./pages/Exams";
import "./App.css";

function App() {
  const [token, setToken] = useState<string | null>(null);
  const [currentHash, setCurrentHash] = useState<string>("#dashboard");

  useEffect(() => {
    const sessionToken = localStorage.getItem("session_token");
    setToken(sessionToken);

    // Set initial hash
    setCurrentHash(window.location.hash || "#dashboard");

    const handleHashChange = () => {
      setCurrentHash(window.location.hash || "#dashboard");
    };

    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  // Fetch the logged-in user profile using Convex query
  const userProfile = useQuery(api.auth.me, token ? { token } : "skip");
  const logoutMutation = useMutation(api.auth.logout);

  useEffect(() => {
    if (token && userProfile === null) {
      localStorage.removeItem("session_token");
      localStorage.removeItem("user_name");
      localStorage.removeItem("user_role");
      setToken(null);
    }
  }, [token, userProfile]);

  const handleLogout = async () => {
    if (token) {
      try {
        await logoutMutation({ token });
      } catch (e) { }
      localStorage.removeItem("session_token");
      localStorage.removeItem("user_name");
      localStorage.removeItem("user_role");
      setToken(null);
      window.location.reload();
    }
  };

  if (!token) {
    return <Login />;
  }

  const getPageTitle = () => {
    const activeHash = currentHash.split("?")[0];
    switch (activeHash) {
      case "#departments":
        return "Departments Setup";
      case "#levels":
        return "Levels Configuration";
      case "#lecturers":
        return "Lecturers Directory";
      case "#students":
        return "Students Directory";
      case "#rooms":
        return "Classrooms & Inventory";
      case "#timeslots":
        return "Time Slots Setup";
      case "#courses":
        return "Course Allocations";
      case "#availability":
        return "Lecturer Availability Matrix";
      case "#validation":
        return "Validation Center";
      case "#workspace":
        return "Generation Workspace";
      case "#published":
        return "Published Runs";
      case "#exams":
        return "Exams Schedule Setup";
      case "#notices":
        return "Announcements Board";
      default:
        return "Dashboard Overview";
    }
  };

  const renderContent = () => {
    const activeHash = currentHash.split("?")[0];
    switch (activeHash) {
      case "#departments":
        return <Departments token={token} />;
      case "#levels":
        return <Levels token={token} />;
      case "#lecturers":
        return <Lecturers token={token} />;
      case "#students":
        return <Students token={token} />;
      case "#rooms":
        return <Rooms token={token} />;
      case "#timeslots":
        return <TimeSlots token={token} />;
      case "#courses":
        return <Courses token={token} />;
      case "#availability":
        return <Availability token={token} />;
      case "#validation":
        return <Validation token={token} />;
      case "#workspace":
        return <Workspace token={token} />;
      case "#published":
        return <Published token={token} />;
      case "#exams":
        return <Exams token={token} />;
      case "#notices":
        return <Notices token={token} />;
      default:
        return <Dashboard token={token} />;
    }
  };

  return (
    <div className="admin-app-layout">
      {/* Sidebar Navigation */}
      <aside className="admin-sidebar">
        <div className="sidebar-header">
          <div className="sidebar-logo">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
              <line x1="16" y1="2" x2="16" y2="6" />
              <line x1="8" y1="2" x2="8" y2="6" />
              <line x1="3" y1="10" x2="21" y2="10" />
              <path d="M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01M16 18h.01" />
            </svg>
          </div>
          <span className="sidebar-brand">Smart Timetable</span>
        </div>

        <nav className="sidebar-nav">
          <a
            href="#dashboard"
            className={`nav-item ${currentHash === "#dashboard" || currentHash === "" ? "active" : ""}`}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="3" width="7" height="7" />
              <rect x="14" y="3" width="7" height="7" />
              <rect x="14" y="14" width="7" height="7" />
              <rect x="3" y="14" width="7" height="7" />
            </svg>
            <span>Dashboard</span>
          </a>

          <div className="nav-group-header">Academic Setup</div>
          <a
            href="#departments"
            className={`nav-item ${currentHash === "#departments" ? "active" : ""}`}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
              <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
            </svg>
            <span>Departments</span>
          </a>
          <a
            href="#levels"
            className={`nav-item ${currentHash === "#levels" ? "active" : ""}`}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
              <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
            </svg>
            <span>Levels</span>
          </a>
          <a
            href="#courses"
            className={`nav-item ${currentHash === "#courses" ? "active" : ""}`}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 2L2 7l10 5 10-5-10-5z" />
              <path d="M2 17l10 5 10-5M2 12l10 5 10-5" />
            </svg>
            <span>Courses</span>
          </a>
          <a
            href="#lecturers"
            className={`nav-item ${currentHash === "#lecturers" ? "active" : ""}`}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
            <span>Lecturers</span>
          </a>
          <a
            href="#students"
            className={`nav-item ${currentHash === "#students" ? "active" : ""}`}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
            <span>Students</span>
          </a>
          <a
            href="#availability"
            className={`nav-item ${currentHash === "#availability" ? "active" : ""}`}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
              <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
            </svg>
            <span>Availability Matrix</span>
          </a>
          <a
            href="#rooms"
            className={`nav-item ${currentHash === "#rooms" ? "active" : ""}`}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="3" width="18" height="18" rx="2" />
              <path d="M9 3v18M15 3v18M3 9h18M3 15h18" />
            </svg>
            <span>Rooms</span>
          </a>
          <a
            href="#timeslots"
            className={`nav-item ${currentHash === "#timeslots" ? "active" : ""}`}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
            <span>Time Slots</span>
          </a>

          <div className="nav-group-header">Scheduling</div>
          <a
            href="#validation"
            className={`nav-item ${currentHash === "#validation" ? "active" : ""}`}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
              <polyline points="22 4 12 14.01 9 11.01" />
            </svg>
            <span>Validation Center</span>
          </a>
          <a
            href="#workspace"
            className={`nav-item ${currentHash.startsWith("#workspace") ? "active" : ""}`}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
            </svg>
            <span>Workspace</span>
          </a>
          <a
            href="#published"
            className={`nav-item ${currentHash === "#published" ? "active" : ""}`}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
              <polyline points="22,6 12,13 2,6" />
            </svg>
            <span>Published Runs</span>
          </a>
          <a
            href="#exams"
            className={`nav-item ${currentHash === "#exams" ? "active" : ""}`}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
              <line x1="16" y1="2" x2="16" y2="6" />
              <line x1="8" y1="2" x2="8" y2="6" />
              <line x1="3" y1="10" x2="21" y2="10" />
            </svg>
            <span>Exams Schedule</span>
          </a>
          <a
            href="#notices"
            className={`nav-item ${currentHash === "#notices" ? "active" : ""}`}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z" />
              <path d="M12 8v4M12 16h.01" />
            </svg>
            <span>Announcements Board</span>
          </a>
        </nav>
      </aside>

      {/* Main Panel Content */}
      <div className="admin-main-wrapper">
        {/* Main Header */}
        <header className="admin-header">
          <div className="header-left">
            <h2 className="page-title">{getPageTitle()}</h2>
          </div>
          <div className="header-right">
            <div className="session-tag">Academic Session: 2025/2026 First Semester</div>

            {userProfile && (
              <div className="user-profile-badge">
                <div className="user-avatar">
                  {userProfile.fullName.charAt(0)}
                </div>
                <div className="user-details">
                  <span className="user-name">{userProfile.fullName}</span>
                  <span className="user-role">{userProfile.role.toUpperCase()}</span>
                </div>
              </div>
            )}

            <button onClick={handleLogout} className="logout-btn" title="Log Out">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />
              </svg>
              <span>Logout</span>
            </button>
          </div>
        </header>

        {/* Content Body Area */}
        <main className="admin-content">
          {renderContent()}
        </main>
      </div>
    </div>
  );
}

export default App;
