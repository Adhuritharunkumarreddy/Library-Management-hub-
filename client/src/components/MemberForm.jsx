import React, { useState } from "react";
import { Check } from "lucide-react";
import Modal from "./common/Modal.jsx";
import Field from "./common/Field.jsx";

export default function MemberForm({ onCancel, onSave }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  return (
    <Modal title="Add a member" onClose={onCancel}>
      <div className="form-grid">
        <Field label="Full name">
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Jane Doe" />
        </Field>
        <Field label="Email">
          <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="jane@example.com" />
        </Field>
      </div>
      <div className="modal-actions">
        <button className="btn" onClick={onCancel}>
          Cancel
        </button>
        <button className="btn btn-primary" disabled={!name.trim()} onClick={() => onSave({ name: name.trim(), email: email.trim() })}>
          <Check size={16} /> Add to roster
        </button>
      </div>
    </Modal>
  );
}
