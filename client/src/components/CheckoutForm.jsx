import React, { useState } from "react";
import { Check } from "lucide-react";
import { LOAN_DAYS, todayISO, addDays, fmtDate } from "../lib/constants.js";
import Modal from "./common/Modal.jsx";
import Field from "./common/Field.jsx";

export default function CheckoutForm({ books, members, onCancel, onSave }) {
  const [bookId, setBookId] = useState(books[0]?.id || "");
  const [memberId, setMemberId] = useState(members[0]?.id || "");

  return (
    <Modal title="Check out a book" onClose={onCancel}>
      <div className="form-grid">
        <Field label="Book">
          <select value={bookId} onChange={(e) => setBookId(e.target.value)}>
            {books.map((b) => (
              <option key={b.id} value={b.id}>
                {b.title}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Member">
          <select value={memberId} onChange={(e) => setMemberId(e.target.value)}>
            {members.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        </Field>
      </div>
      <p className="confirm-text">Due back in {LOAN_DAYS} days, on {fmtDate(addDays(todayISO(), LOAN_DAYS))}.</p>
      <div className="modal-actions">
        <button className="btn" onClick={onCancel}>
          Cancel
        </button>
        <button className="btn btn-primary" disabled={!bookId || !memberId} onClick={() => onSave({ bookId, memberId })}>
          <Check size={16} /> Confirm checkout
        </button>
      </div>
    </Modal>
  );
}
