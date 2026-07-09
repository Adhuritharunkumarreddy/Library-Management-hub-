import React, { useState } from "react";
import { Plus, ClipboardList, AlertTriangle, RotateCcw } from "lucide-react";
import { todayISO, daysBetween, fmtDate, FINE_PER_DAY, FINE_CAP } from "../lib/constants.js";
import Stamp from "./common/Stamp.jsx";
import EmptyState from "./common/EmptyState.jsx";
import CheckoutForm from "./CheckoutForm.jsx";

export default function CirculationTab({ books, members, activeCheckouts, availableCopies, checkoutBook, returnCheckout }) {
  const [showForm, setShowForm] = useState(false);

  const checkoutsWithInfo = activeCheckouts
    .map((c) => ({
      ...c,
      book: books.find((b) => b.id === c.bookId),
      member: members.find((m) => m.id === c.memberId),
      overdueDays: Math.max(0, daysBetween(c.dueDate, todayISO())),
    }))
    .sort((a, b) => b.overdueDays - a.overdueDays);

  const doCheckout = async ({ bookId, memberId }) => {
    const ok = await checkoutBook({ bookId, memberId });
    if (ok) setShowForm(false);
  };

  const availableBooks = books.filter((b) => availableCopies(b.id) > 0);

  return (
    <section>
      <div className="toolbar">
        <p className="section-hint">
          {checkoutsWithInfo.length} book{checkoutsWithInfo.length !== 1 && "s"} currently out
        </p>
        <button className="btn btn-primary" onClick={() => setShowForm(true)} disabled={availableBooks.length === 0 || members.length === 0}>
          <Plus size={16} /> Check out a book
        </button>
      </div>

      {checkoutsWithInfo.length === 0 ? (
        <EmptyState icon={ClipboardList} title="Nothing checked out" hint="Check out a book to see it appear here." />
      ) : (
        <div className="loan-list">
          {checkoutsWithInfo.map((c) => (
            <div key={c.id} className={`loan-row ${c.overdueDays > 0 ? "loan-overdue" : ""}`}>
              <div className="loan-info">
                <p className="loan-title">{c.book?.title || "Unknown book"}</p>
                <p className="loan-sub">
                  {c.member?.name || "Unknown member"} · checked out {fmtDate(c.checkoutDate)}
                </p>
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

      {showForm && <CheckoutForm books={availableBooks} members={members} onCancel={() => setShowForm(false)} onSave={doCheckout} />}
    </section>
  );
}
