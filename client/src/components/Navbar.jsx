import React from "react";
import { Library, Search, X, Bell, RefreshCw, LogOut } from "lucide-react";
import RolePill from "./common/RolePill.jsx";

export default function Navbar({ session, query, onSearch, onClearSearch, overdueCount, onBellClick, onRefresh, loadingData, onLogout }) {
  return (
    <header className="rr-navbar">
      <div className="rr-brand">
        <div className="rr-mark">
          <Library size={20} strokeWidth={1.9} />
        </div>
        <div>
          <h1>Campus Library Hub</h1>
          <p>Catalog &amp; circulation desk</p>
        </div>
      </div>

      <div className="nav-search">
        <Search size={15} strokeWidth={2} />
        <input placeholder="Search the whole catalog…" value={query} onChange={(e) => onSearch(e.target.value)} />
        {query && (
          <button className="nav-search-clear" onClick={onClearSearch} aria-label="Clear search">
            <X size={13} />
          </button>
        )}
      </div>

      <div className="rr-nav-right">
        {session.role === "admin" && (
          <button className="icon-btn nav-bell" onClick={onBellClick} title="Overdue loans">
            <Bell size={17} />
            {overdueCount > 0 && <span className="nav-bell-badge">{overdueCount}</span>}
          </button>
        )}
        <button className="icon-btn nav-bell" onClick={onRefresh} title="Refresh">
          <RefreshCw size={15} className={loadingData ? "spin" : ""} />
        </button>
        <div className="rr-user">
          <div className="avatar avatar-nav">{session.name.charAt(0).toUpperCase()}</div>
          <div className="rr-user-text">
            <span className="rr-user-name">{session.name}</span>
            <RolePill role={session.role} />
          </div>
        </div>
        <button className="btn btn-ghost btn-logout" onClick={onLogout}>
          <LogOut size={15} /> Log out
        </button>
      </div>
    </header>
  );
}
