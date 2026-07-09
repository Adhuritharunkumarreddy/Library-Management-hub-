import React from "react";
import { Search, ClipboardList, BookOpen, AlertTriangle, RotateCcw } from "lucide-react";
import { todayISO, daysBetween, fmtDate, FINE_PER_DAY, FINE_CAP } from "../lib/constants.js";
import Stamp from "./common/Stamp.jsx";
import EmptyState from "./common/EmptyState.jsx";

export default function MyLoansTab({ books, checkouts, returnCheckout, setTab }) {
  const mine = checkouts
    .map((c) => ({
      ...c,
      book: books.find((b) => b.id === c.bookId),
      overdueDays: Math.max(0, daysBetween(c.dueDate, todayISO())),
    }))
    .sort((a, b) => (a.returnDate ? 1 : -1) - (b.returnDate ? 1 : -1) || b.overdueDays - a.overdueDays);

  const active = mine.filter((c) => !c.returnDate);
  const history = mine.filter((c) => c.returnDate);

  return (
    <section>
      <div className="toolbar">
        <p className="section-hint">
          {active.length} book{active.length !== 1 && "s"} currently checked out to you
        </p>
        <button className="btn btn-primary" onClick={() => setTab("catalog")}>
          <Search size={16} /> Browse catalog
        </button>
      </div>

      {active.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="Nothing checked out yet"
          hint="Head to the catalog and check out your first book."
          action={
            <button className="btn btn-primary" onClick={() => setTab("catalog")}>
              <BookOpen size={15} /> Go to catalog
            </button>
          }
        />
      ) : (
        <div className="loan-list">
          {active.map((c) => (
            <div key={c.id} className={`loan-row ${c.overdueDays > 0 ? "loan-overdue" : ""}`}>
              <div className="loan-info">
                <p className="loan-title">{c.book?.title || "Unknown book"}</p>
                <p className="loan-sub">Checked out {fmtDate(c.checkoutDate)}</p>
              </div>
              <Stamp label={fmtDate(c.dueDate)} sub={c.overdueDays > 0 ? `${c.overdueDays}d overdue` : "due"} tone={c.overdueDays > 0 ? "warn" : "brand"} />
              {c.overdueDays > 0 && (
                <span className="fine-tag">
                  <AlertTriangle size={13} /> ${Math.min(c.overdueDays * FINE_PER_DAY, FINE_CAP).toFixed(2)} fine
                </span>
              )}
              <button className="btn btn-ghost" onClick={() => returnCheckout(c.id)}>
                <RotateCcw size={14} /> Return
              </button>
            </div>
          ))}
        </div>
      )}

      {history.length > 0 && (
        <>
          <h3 className="section-subhead">Past loans</h3>
          <div className="loan-list">
            {history.slice(0, 8).map((c) => (
              <div key={c.id} className="loan-row loan-history">
                <div className="loan-info">
                  <p className="loan-title">{c.book?.title || "Unknown book"}</p>
                  <p className="loan-sub">
                    {fmtDate(c.checkoutDate)} → returned {fmtDate(c.returnDate)}
                  </p>
                </div>
                <span className="pill pill-ok">Returned</span>
              </div>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
