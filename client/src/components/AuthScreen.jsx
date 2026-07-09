import React, { useState } from "react";
import {
  AlertTriangle,
  LogIn,
  UserPlus,
  ShieldCheck,
  GraduationCap,
  KeyRound,
  Library,
  BookMarked,
  ClipboardList,
  LayoutDashboard,
} from "lucide-react";
import { SPINE_PALETTE } from "../lib/constants.js";
import Field from "./common/Field.jsx";

export default function AuthScreen({ onLogin, onSignup }) {
  const [mode, setMode] = useState("login");
  const [role, setRole] = useState("student");
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [adminCode, setAdminCode] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const resetFields = () => {
    setPassword("");
    setConfirmPassword("");
    setAdminCode("");
    setError("");
  };

  const switchMode = (next) => {
    setMode(next);
    resetFields();
  };

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    let result = null;
    if (mode === "login") {
      result = await onLogin({ username, password });
    } else {
      result = await onSignup({ username, password, confirmPassword, name, role, adminCode });
    }
    setBusy(false);
    if (result) setError(result);
  };

  return (
    <div className="auth-wrap">
      <div className="auth-hero">
        <div className="auth-hero-mark">
          <Library size={26} strokeWidth={1.9} />
        </div>
        <h1>Campus Library Hub</h1>
        <p className="auth-hero-tag">
          One shelf for the whole campus — students borrow, admins run the desk.
        </p>
        <div className="auth-spines" aria-hidden="true">
          {SPINE_PALETTE.map((c, i) => (
            <span
              key={i}
              className="auth-spine"
              style={{ background: `linear-gradient(180deg, ${c.from}, ${c.to})` }}
            />
          ))}
        </div>
        <ul className="auth-hero-list">
          <li><BookMarked size={15} /> Search &amp; check out books in a tap</li>
          <li><ClipboardList size={15} /> Track due dates and fines automatically</li>
          <li><LayoutDashboard size={15} /> Admins get a live library dashboard</li>
        </ul>
      </div>

      <div className="auth-panel">
        <div className="auth-toggle">
          <button type="button" className={mode === "login" ? "active" : ""} onClick={() => switchMode("login")}>
            Log in
          </button>
          <button type="button" className={mode === "signup" ? "active" : ""} onClick={() => switchMode("signup")}>
            Sign up
          </button>
        </div>

        <form className="auth-form" onSubmit={submit}>
          {mode === "signup" && (
            <>
              <div className="role-toggle">
                <button
                  type="button"
                  className={`role-card ${role === "student" ? "active" : ""}`}
                  onClick={() => setRole("student")}
                >
                  <GraduationCap size={20} />
                  Student
                </button>
                <button
                  type="button"
                  className={`role-card ${role === "admin" ? "active" : ""}`}
                  onClick={() => setRole("admin")}
                >
                  <ShieldCheck size={20} />
                  Admin
                </button>
              </div>
              <Field label="Full name">
                <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Jordan Lee" required />
              </Field>
            </>
          )}

          <Field label="Username">
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder={mode === "login" ? "admin or student" : "choose a username"}
              autoComplete="username"
              required
            />
          </Field>

          <Field label="Password">
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              required
            />
          </Field>

          {mode === "signup" && (
            <Field label="Confirm password">
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                required
              />
            </Field>
          )}

          {mode === "signup" && role === "admin" && (
            <Field label="Staff code">
              <input value={adminCode} onChange={(e) => setAdminCode(e.target.value)} placeholder="Ask your librarian" />
            </Field>
          )}

          {error && (
            <p className="auth-error">
              <AlertTriangle size={13} /> {error}
            </p>
          )}

          <button className="btn btn-primary btn-block" disabled={busy} type="submit">
            {mode === "login" ? <LogIn size={16} /> : <UserPlus size={16} />}
            {mode === "login" ? "Log in" : "Create account"}
          </button>

          {mode === "login" && (
            <p className="auth-hint">
              <KeyRound size={12} /> Demo logins — admin / admin123 · student / student123
            </p>
          )}
        </form>
      </div>
    </div>
  );
}
