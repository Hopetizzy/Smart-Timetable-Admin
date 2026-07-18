import React, { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import "./Login.css";

export function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const loginMutation = useMutation(api.auth.login);
  const seedMutation = useMutation(api.auth.seedUsers);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      const response = await loginMutation({ email, password });
      
      if (response.success && response.token) {
        if (response.role !== "admin") {
          setError("Access denied. Admin portal access only.");
          setIsLoading(false);
          return;
        }

        // Save session details
        localStorage.setItem("session_token", response.token);
        localStorage.setItem("user_name", response.fullName || "");
        localStorage.setItem("user_role", response.role);

        // Redirect to dashboard (full reload or state transition)
        window.location.reload();
      } else {
        setError(response.error || "Invalid email or password.");
      }
    } catch (err: any) {
      setError("Failed to connect to authentication server.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-container">
      {/* Left panel: Branding and aesthetics */}
      <div className="login-branding">
        <div className="branding-glass">
          <div className="branding-logo">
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
          <h1 className="branding-title">SMART TIMETABLE</h1>
          <p className="branding-subtitle">ADMIN PORTAL</p>
          <div className="tagline-badge">Automate. Schedule. Optimize.</div>
          <p className="branding-desc">
            An intelligent, automated timetable generator designed to optimize academic resources, classrooms, and schedules without conflicts.
          </p>
        </div>
        <div className="glow-bubble bubble-1"></div>
        <div className="glow-bubble bubble-2"></div>
      </div>

      {/* Right panel: Login interactive Form */}
      <div className="login-form-panel">
        <div className="form-wrapper">
          <h2 className="welcome-title">Welcome Back!</h2>
          <p className="welcome-desc">Sign in to your admin account</p>

          {error && (
            <div className="error-alert">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="login-form">
            <div className="form-group">
              <label htmlFor="email">Email Address</label>
              <div className="input-with-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                  <polyline points="22,6 12,13 2,6" />
                </svg>
                <input
                  id="email"
                  type="email"
                  required
                  placeholder="admin@university.edu.ng"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={isLoading}
                />
              </div>
            </div>

            <div className="form-group">
              <div className="label-row">
                <label htmlFor="password">Password</label>
                <a href="#forgot" className="forgot-link">Forgot password?</a>
              </div>
              <div className="input-with-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </svg>
                <input
                  id="password"
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={isLoading}
                />
              </div>
            </div>

            <div className="remember-row">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  disabled={isLoading}
                />
                <span className="checkbox-custom"></span>
                Remember me
              </label>
            </div>

            <button type="submit" className="login-btn" disabled={isLoading}>
              {isLoading ? (
                <div className="spinner"></div>
              ) : (
                "Login"
              )}
            </button>
          </form>

          <div className="dev-seeding-section">
            <button
              type="button"
              className="dev-seed-btn"
              onClick={async () => {
                setIsLoading(true);
                setError("");
                try {
                  const res = await seedMutation();
                  if (res.success) {
                    setError("Mock accounts seeded! Log in using: admin@hope.edu.ng / password123");
                  } else {
                    setError(res.message || "Failed to seed database.");
                  }
                } catch (e: any) {
                  setError("Failed to seed: " + e.message);
                } finally {
                  setIsLoading(false);
                }
              }}
            >
              Seed Mock Database (Dev Mode)
            </button>
          </div>
          <div className="copyright">© 2026 Hope Tech Timetable System</div>
        </div>
      </div>
    </div>
  );
}
