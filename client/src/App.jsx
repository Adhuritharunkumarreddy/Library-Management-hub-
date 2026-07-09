import React, { useState, useEffect, useCallback } from "react";
import { BookOpen, ClipboardList, Users, LayoutDashboard, RefreshCw } from "lucide-react";
import { api, getToken, setToken } from "./lib/api.js";
import { todayISO, daysBetween, fmtDate, SPINE_PALETTE } from "./lib/constants.js";

import Navbar from "./components/Navbar.jsx";
import TabNav from "./components/TabNav.jsx";
import AuthScreen from "./components/AuthScreen.jsx";
import CatalogTab from "./components/CatalogTab.jsx";
import CirculationTab from "./components/CirculationTab.jsx";
import MembersTab from "./components/MembersTab.jsx";
import DashboardTab from "./components/DashboardTab.jsx";
import MyLoansTab from "./components/MyLoansTab.jsx";

/* ---------------------------------------------------------------
   CAMPUS LIBRARY HUB — student + admin library manager
   Frontend: React + Vite      Backend: Express + MongoDB (see /server)
   This file only wires state + API calls together; the actual UI
   lives in ./components and shared bits live in ./lib.
----------------------------------------------------------------*/

export default function App() {
  const [booting, setBooting] = useState(true);
  const [session, setSession] = useState(null);

  const [books, setBooks] = useState([]);
  const [members, setMembers] = useState([]); // admin roster
  const [myMember, setMyMember] = useState(null); // student's own record
  const [checkouts, setCheckouts] = useState([]);
  const [loadingData, setLoadingData] = useState(false);

  const [tab, setTab] = useState("catalog");
  const [toast, setToast] = useState(null);
  const [query, setQuery] = useState("");

  const notify = (text, tone = "brand") => {
    setToast({ text, tone });
    window.clearTimeout(notify._t);
    notify._t = window.setTimeout(() => setToast(null), 2800);
  };

  // On first load, validate any stored token against the API.
  useEffect(() => {
    (async () => {
      const token = getToken();
      if (!token) {
        setBooting(false);
        return;
      }
      try {
        const { user } = await api.me();
        setSession(user);
      } catch {
        setToken(null);
      } finally {
        setBooting(false);
      }
    })();
  }, []);

  const loadAll = useCallback(async () => {
    if (!session) return;
    setLoadingData(true);
    try {
      const booksRes = await api.books.list();
      setBooks(booksRes);
      if (session.role === "admin") {
        const [membersRes, checkoutsRes] = await Promise.all([api.members.list(), api.checkouts.list()]);
        setMembers(membersRes);
        setCheckouts(checkoutsRes);
      } else {
        try {
          const mine = await api.members.mine();
          setMyMember(mine);
        } catch {
          setMyMember(null);
        }
        const mineCheckouts = await api.checkouts.mine();
        setCheckouts(mineCheckouts);
      }
    } catch (err) {
      notify(err.message, "warn");
    } finally {
      setLoadingData(false);
    }
  }, [session]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const login = async ({ username, password }) => {
    try {
      const { token, user } = await api.login({ username, password });
      setToken(token);
      setSession(user);
      setTab("catalog");
      notify(`Welcome back, ${user.name}.`);
      return null;
    } catch (err) {
      return err.message;
    }
  };

  const signup = async (payload) => {
    if (payload.password !== payload.confirmPassword) return "Passwords don't match.";
    try {
      const { token, user } = await api.signup(payload);
      setToken(token);
      setSession(user);
      setTab("catalog");
      notify(`Welcome to the library, ${user.name}!`);
      return null;
    } catch (err) {
      return err.message;
    }
  };

  const logout = () => {
    setToken(null);
    setSession(null);
    setBooks([]);
    setMembers([]);
    setMyMember(null);
    setCheckouts([]);
    setTab("catalog");
    setQuery("");
    notify("Signed out. See you back on the shelves.");
  };

  /* ------------------- mutation handlers (talk to the API) ------------------- */

  const saveBook = async (book) => {
    try {
      if (book.id) {
        const updated = await api.books.update(book.id, book);
        setBooks((prev) => prev.map((b) => (b.id === updated.id ? updated : b)));
        notify("Card updated.");
      } else {
        const created = await api.books.create(book);
        setBooks((prev) => [...prev, created].sort((a, b) => a.title.localeCompare(b.title)));
        notify(`Added “${created.title}” to the catalog.`);
      }
      return true;
    } catch (err) {
      notify(err.message, "warn");
      return false;
    }
  };

  const deleteBook = async (book) => {
    try {
      await api.books.remove(book.id);
      setBooks((prev) => prev.filter((b) => b.id !== book.id));
      notify(`Removed “${book.title}” from the catalog.`);
      return true;
    } catch (err) {
      notify(err.message, "warn");
      return false;
    }
  };

  const addMember = async (member) => {
    try {
      const created = await api.members.create(member);
      setMembers((prev) => [...prev, created].sort((a, b) => a.name.localeCompare(b.name)));
      notify(`Welcomed ${created.name} as a new member.`);
      return true;
    } catch (err) {
      notify(err.message, "warn");
      return false;
    }
  };

  const removeMember = async (member) => {
    try {
      await api.members.remove(member.id);
      setMembers((prev) => prev.filter((m) => m.id !== member.id));
      notify(`Removed ${member.name}.`);
      return true;
    } catch (err) {
      notify(err.message, "warn");
      return false;
    }
  };

  const checkoutBook = async ({ bookId, memberId }) => {
    try {
      const created = await api.checkouts.create({ bookId, memberId });
      setCheckouts((prev) => [created, ...prev]);
      notify(`Checked out, due back ${fmtDate(created.dueDate)}.`);
      return true;
    } catch (err) {
      notify(err.message, "warn");
      return false;
    }
  };

  const returnCheckout = async (checkoutId) => {
    try {
      const updated = await api.checkouts.return(checkoutId);
      setCheckouts((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
      notify("Returned — thanks for bringing it back!");
      return true;
    } catch (err) {
      notify(err.message, "warn");
      return false;
    }
  };

  if (booting) {
    return (
      <div className="rr-root">
        <div className="boot">
          <RefreshCw size={18} className="spin" />
          Opening the library…
        </div>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="rr-root rr-root-auth">
        <AuthScreen onLogin={login} onSignup={signup} />
      </div>
    );
  }

  const activeCheckouts = checkouts.filter((c) => !c.returnDate);
  const availableCopies = (bookId) => {
    const book = books.find((b) => b.id === bookId);
    if (!book) return 0;
    const out = activeCheckouts.filter((c) => c.bookId === bookId).length;
    return book.copiesTotal - out;
  };
  const overdueCount = activeCheckouts.filter((c) => daysBetween(c.dueDate, todayISO()) > 0).length;

  const tabs =
    session.role === "admin"
      ? [
          { id: "catalog", label: "Catalog", icon: BookOpen },
          { id: "circulation", label: "Circulation Desk", icon: ClipboardList },
          { id: "members", label: "Members", icon: Users },
          { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
        ]
      : [
          { id: "catalog", label: "Catalog", icon: BookOpen },
          { id: "myloans", label: "My Loans", icon: ClipboardList },
        ];

  const goSearch = (val) => {
    setQuery(val);
    if (tab !== "catalog") setTab("catalog");
  };

  return (
    <div className="rr-root">
      <Navbar
        session={session}
        query={query}
        onSearch={goSearch}
        onClearSearch={() => setQuery("")}
        overdueCount={overdueCount}
        onBellClick={() => setTab("circulation")}
        onRefresh={loadAll}
        loadingData={loadingData}
        onLogout={logout}
      />

      <TabNav tabs={tabs} activeTab={tab} onChange={setTab} />

      <main className="rr-main">
        <div key={tab} className="tab-panel">
          {tab === "catalog" && (
            <CatalogTab
              books={books}
              members={members}
              myMember={myMember}
              availableCopies={availableCopies}
              checkoutBook={checkoutBook}
              saveBook={saveBook}
              deleteBook={deleteBook}
              notify={notify}
              session={session}
              query={query}
              setQuery={setQuery}
            />
          )}
          {tab === "circulation" && session.role === "admin" && (
            <CirculationTab
              books={books}
              members={members}
              activeCheckouts={activeCheckouts}
              availableCopies={availableCopies}
              checkoutBook={checkoutBook}
              returnCheckout={returnCheckout}
            />
          )}
          {tab === "members" && session.role === "admin" && (
            <MembersTab members={members} checkouts={checkouts} addMember={addMember} removeMember={removeMember} />
          )}
          {tab === "dashboard" && session.role === "admin" && (
            <DashboardTab books={books} members={members} activeCheckouts={activeCheckouts} />
          )}
          {tab === "myloans" && session.role === "student" && (
            <MyLoansTab books={books} checkouts={checkouts} returnCheckout={returnCheckout} setTab={setTab} />
          )}
        </div>
      </main>

      {toast && <div className={`toast toast-${toast.tone}`}>{toast.text}</div>}
    </div>
  );
}

// Re-exported for anywhere that only needs the color palette (kept here
// so App.jsx remains the one place that pulls in every top-level piece).
export { SPINE_PALETTE };
