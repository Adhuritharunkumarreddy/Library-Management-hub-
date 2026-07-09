import React, { useState } from "react";
import { Check } from "lucide-react";
import Modal from "./common/Modal.jsx";
import Field from "./common/Field.jsx";

export default function BookForm({ book, onCancel, onSave }) {
  const [form, setForm] = useState(
    book || { title: "", author: "", isbn: "", category: "", matter: "", copiesTotal: 1 }
  );
  const canSave = form.title.trim() && form.author.trim() && form.isbn.trim();

  return (
    <Modal title={book ? "Edit book" : "Add a book"} onClose={onCancel}>
      <div className="form-grid">
        <Field label="Title">
          <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="The Left Hand of Darkness" />
        </Field>
        <Field label="Author">
          <input value={form.author} onChange={(e) => setForm({ ...form, author: e.target.value })} placeholder="Ursula K. Le Guin" />
        </Field>
        <Field label="ISBN">
          <input value={form.isbn} onChange={(e) => setForm({ ...form, isbn: e.target.value })} placeholder="9780441478125" />
        </Field>
        <Field label="Category">
          <input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} placeholder="Science Fiction" />
        </Field>
        <Field label="Book matter">
          <textarea
            className="field-textarea"
            rows={4}
            value={form.matter || ""}
            onChange={(e) => setForm({ ...form, matter: e.target.value })}
            placeholder="What the book covers — subject, themes, or a short synopsis…"
          />
        </Field>
        <Field label="Copies owned">
          <input
            type="number"
            min={1}
            value={form.copiesTotal}
            onChange={(e) => setForm({ ...form, copiesTotal: Math.max(1, Number(e.target.value)) })}
          />
        </Field>
      </div>
      <div className="modal-actions">
        <button className="btn" onClick={onCancel}>
          Cancel
        </button>
        <button
          className="btn btn-primary"
          disabled={!canSave}
          onClick={() => onSave({ ...form, category: form.category.trim() || "Uncategorized", matter: (form.matter || "").trim() })}
        >
          <Check size={16} /> Save card
        </button>
      </div>
    </Modal>
  );
}
