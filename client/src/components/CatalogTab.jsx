import React, { useState, useEffect, useMemo } from "react";
import { Search, Plus, X, Pencil, Trash2, ArrowLeftRight, Sparkles, BookOpen } from "lucide-react";
import { paletteFor } from "../lib/constants.js";
import BookCover from "./common/BookCover.jsx";
import EmptyState from "./common/EmptyState.jsx";
import Modal from "./common/Modal.jsx";
import BookForm from "./BookForm.jsx";

export default function CatalogTab({
  books,
  members,
  myMember,
  availableCopies,
  checkoutBook,
  saveBook,
  deleteBook,
  notify,
  session,
  query,
  setQuery,
}) {
  const [category, setCategory] = useState("All");
  const [editing, setEditing] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [flippedId, setFlippedId] = useState(null);
  const isAdmin = session.role === "admin";

  const [quickMember, setQuickMember] = useState(members[0]?.id || "");
  useEffect(() => {
    if (!members.some((m) => m.id === quickMember)) setQuickMember(members[0]?.id || "");
  }, [members, quickMember]);

  const quickCheckout = async (book, memberId) => {
    if (!memberId) {
      notify("Add a member first.", "warn");
      return;
    }
    const ok = await checkoutBook({ bookId: book.id, memberId });
    if (ok) setFlippedId(null);
  };

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(books.map((b) => b.category))).sort()],
    [books]
  );

  const filtered = books.filter((b) => {
    const q = query.trim().toLowerCase();
    const matchesQ = !q || b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q) || b.isbn.includes(q);
    const matchesCat = category === "All" || b.category === category;
    return matchesQ && matchesCat;
  });

  const handleSaveBook = async (book) => {
    const ok = await saveBook(book);
    if (ok) setEditing(null);
  };

  const handleDeleteBook = async (book) => {
    const ok = await deleteBook(book);
    if (ok) setConfirmDelete(null);
  };

  return (
    <section>
      <div className="toolbar">
        <div className="search-box">
          <Search size={16} strokeWidth={2} />
          <input placeholder="Search by title, author, or ISBN…" value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        {isAdmin && (
          <button className="btn btn-primary" onClick={() => setEditing("new")}>
            <Plus size={16} /> Add book
          </button>
        )}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No cards match this search"
          hint={isAdmin ? "Try a different title, author, or add a new book to the catalog." : "Try a different title, author, or ISBN."}
        />
      ) : (
        <div className="card-grid">
          {filtered.map((b) => {
            const avail = availableCopies(b.id);
            const isFlipped = flippedId === b.id;
            const { from, to } = paletteFor(b.category || b.title);
            return (
              <div key={b.id} className={`flip-card ${isFlipped ? "is-flipped" : ""}`} style={{ "--spine-from": from, "--spine-to": to }}>
                <div className="flip-inner">
                  <article className="index-card flip-front" onClick={() => setFlippedId(b.id)}>
                    <div className="index-card-top">
                      <span className="catalog-no">{b.isbn.slice(-6).padStart(6, "0")}</span>
                      {isAdmin && (
                        <div className="card-actions">
                          <button
                            className="icon-btn"
                            onClick={(e) => {
                              e.stopPropagation();
                              setEditing(b);
                            }}
                          >
                            <Pencil size={14} />
                          </button>
                          <button
                            className="icon-btn"
                            onClick={(e) => {
                              e.stopPropagation();
                              setConfirmDelete(b);
                            }}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      )}
                    </div>
                    <div className="card-cover-row">
                      <BookCover book={b} />
                      <div className="card-cover-text">
                        <h3 className="card-title">{b.title}</h3>
                        <p className="card-author">{b.author}</p>
                        <p className="card-category">{b.category}</p>
                      </div>
                    </div>
                    {b.matter && <p className="card-matter">{b.matter}</p>}
                    <div className="card-foot">
                      <span className={avail > 0 ? "pill pill-ok" : "pill pill-out"}>
                        {avail > 0 ? `${avail} available` : "All checked out"}
                      </span>
                      <span className="copies-total">{b.copiesTotal} total</span>
                    </div>
                    <span className="flip-hint">
                      <ArrowLeftRight size={11} /> tap to flip
                    </span>
                  </article>

                  <div className="index-card flip-back">
                    <button className="icon-btn flip-back-close" onClick={() => setFlippedId(null)}>
                      <X size={14} />
                    </button>
                    <div className="flip-back-head">
                      <BookCover book={b} size="small" />
                      <h4 className="flip-back-title">{b.title}</h4>
                    </div>
                    <dl className="flip-back-facts">
                      <div>
                        <dt>ISBN</dt>
                        <dd>{b.isbn}</dd>
                      </div>
                      <div>
                        <dt>Category</dt>
                        <dd>{b.category}</dd>
                      </div>
                      <div>
                        <dt>Copies</dt>
                        <dd>
                          {avail} of {b.copiesTotal} available
                        </dd>
                      </div>
                    </dl>
                    {b.matter && <p className="flip-back-matter">{b.matter}</p>}
                    {avail > 0 ? (
                      isAdmin ? (
                        members.length > 0 ? (
                          <div className="quick-checkout" onClick={(e) => e.stopPropagation()}>
                            <select value={quickMember} onChange={(e) => setQuickMember(e.target.value)}>
                              {members.map((m) => (
                                <option key={m.id} value={m.id}>
                                  {m.name}
                                </option>
                              ))}
                            </select>
                            <button className="btn btn-primary btn-sm" onClick={() => quickCheckout(b, quickMember)}>
                              <Sparkles size={13} /> Check out
                            </button>
                          </div>
                        ) : (
                          <p className="flip-back-note">Add a member to check this out.</p>
                        )
                      ) : myMember ? (
                        <div className="quick-checkout" onClick={(e) => e.stopPropagation()}>
                          <button className="btn btn-primary btn-sm btn-block" onClick={() => quickCheckout(b, myMember.id)}>
                            <Sparkles size={13} /> Check out to me
                          </button>
                        </div>
                      ) : (
                        <p className="flip-back-note">Your account isn't linked to a member record yet.</p>
                      )
                    ) : (
                      <p className="flip-back-note">Every copy is out on loan.</p>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {isAdmin && editing && <BookForm book={editing === "new" ? null : editing} onCancel={() => setEditing(null)} onSave={handleSaveBook} />}

      {isAdmin && confirmDelete && (
        <Modal title="Remove this book?" onClose={() => setConfirmDelete(null)}>
          <p className="confirm-text">“{confirmDelete.title}” will be removed from the catalog. This can't be undone.</p>
          <div className="modal-actions">
            <button className="btn" onClick={() => setConfirmDelete(null)}>
              Cancel
            </button>
            <button className="btn btn-danger" onClick={() => handleDeleteBook(confirmDelete)}>
              Remove book
            </button>
          </div>
        </Modal>
      )}
    </section>
  );
}
