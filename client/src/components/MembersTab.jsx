import React, { useState } from "react";
import { Plus, Users, Trash2 } from "lucide-react";
import { fmtDate } from "../lib/constants.js";
import EmptyState from "./common/EmptyState.jsx";
import Modal from "./common/Modal.jsx";
import MemberForm from "./MemberForm.jsx";

export default function MembersTab({ members, checkouts, addMember, removeMember }) {
  const [showForm, setShowForm] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null);

  const loansFor = (memberId) => checkouts.filter((c) => c.memberId === memberId && !c.returnDate).length;

  const handleAdd = async (member) => {
    const ok = await addMember(member);
    if (ok) setShowForm(false);
  };

  const handleRemove = async (member) => {
    const ok = await removeMember(member);
    if (ok) setConfirmDelete(null);
  };

  return (
    <section>
      <div className="toolbar">
        <p className="section-hint">{members.length} members</p>
        <button className="btn btn-primary" onClick={() => setShowForm(true)}>
          <Plus size={16} /> Add member
        </button>
      </div>

      {members.length === 0 ? (
        <EmptyState icon={Users} title="No members yet" hint="Add someone to start lending books." />
      ) : (
        <div className="member-list">
          {members.map((m) => (
            <div key={m.id} className="member-row">
              <div className="avatar">{m.name.charAt(0).toUpperCase()}</div>
              <div className="loan-info">
                <p className="loan-title">{m.name}</p>
                <p className="loan-sub">
                  {m.email} · member since {fmtDate(m.memberSince)}
                </p>
              </div>
              {m.userId && <span className="pill pill-account">Account holder</span>}
              <span className="pill pill-ok">{loansFor(m.id)} on loan</span>
              <button className="icon-btn" onClick={() => setConfirmDelete(m)}>
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
      )}

      {showForm && <MemberForm onCancel={() => setShowForm(false)} onSave={handleAdd} />}

      {confirmDelete && (
        <Modal title="Remove this member?" onClose={() => setConfirmDelete(null)}>
          <p className="confirm-text">{confirmDelete.name} will be removed from the roster.</p>
          <div className="modal-actions">
            <button className="btn" onClick={() => setConfirmDelete(null)}>
              Cancel
            </button>
            <button className="btn btn-danger" onClick={() => handleRemove(confirmDelete)}>
              Remove member
            </button>
          </div>
        </Modal>
      )}
    </section>
  );
}
