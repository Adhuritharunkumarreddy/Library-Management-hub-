import React from "react";
import { todayISO, daysBetween, FINE_PER_DAY, FINE_CAP, SPINE_PALETTE } from "../lib/constants.js";
import AnimatedNumber from "./common/AnimatedNumber.jsx";

export default function DashboardTab({ books, members, activeCheckouts }) {
  const overdue = activeCheckouts.filter((c) => daysBetween(c.dueDate, todayISO()) > 0);
  const outstandingFines = overdue.reduce(
    (sum, c) => sum + Math.min(daysBetween(c.dueDate, todayISO()) * FINE_PER_DAY, FINE_CAP),
    0
  );
  const totalCopies = books.reduce((s, b) => s + b.copiesTotal, 0);

  const stats = [
    { label: "Titles in catalog", value: books.length },
    { label: "Copies owned", value: totalCopies },
    { label: "Books on loan", value: activeCheckouts.length },
    { label: "Overdue", value: overdue.length },
    { label: "Members", value: members.length },
    { label: "Fines outstanding", value: `$${outstandingFines.toFixed(2)}` },
  ];

  const byCategory = Object.entries(
    books.reduce((acc, b) => {
      acc[b.category] = (acc[b.category] || 0) + 1;
      return acc;
    }, {})
  ).sort((a, b) => b[1] - a[1]);

  return (
    <section>
      <div className="stat-grid">
        {stats.map((s, i) => {
          const c = SPINE_PALETTE[i % SPINE_PALETTE.length];
          return (
            <div key={s.label} className="stat-card" style={{ background: `linear-gradient(135deg, ${c.from}, ${c.to})` }}>
              <p className="stat-value">
                <AnimatedNumber value={s.value} />
              </p>
              <p className="stat-label">{s.label}</p>
            </div>
          );
        })}
      </div>

      <div className="dash-columns">
        <div className="dash-panel">
          <h3>By category</h3>
          {byCategory.length === 0 ? (
            <p className="empty-hint">Add books to see the breakdown.</p>
          ) : (
            <ul className="bar-list">
              {byCategory.map(([cat, count], i) => {
                const c = SPINE_PALETTE[i % SPINE_PALETTE.length];
                return (
                  <li key={cat}>
                    <span className="bar-label">{cat}</span>
                    <div className="bar-track">
                      <div
                        className="bar-fill"
                        style={{ width: `${(count / books.length) * 100}%`, background: `linear-gradient(90deg, ${c.from}, ${c.to})` }}
                      />
                    </div>
                    <span className="bar-count">{count}</span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="dash-panel">
          <h3>Overdue right now</h3>
          {overdue.length === 0 ? (
            <p className="empty-hint">Nothing overdue. The shelves are calm.</p>
          ) : (
            <ul className="overdue-list">
              {overdue.map((c) => {
                const book = books.find((b) => b.id === c.bookId);
                const member = members.find((m) => m.id === c.memberId);
                const days = daysBetween(c.dueDate, todayISO());
                return (
                  <li key={c.id}>
                    <span>{book?.title}</span>
                    <span className="overdue-days">
                      {days}d · {member?.name}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
