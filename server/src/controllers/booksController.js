import Book from "../models/Book.js";
import Checkout from "../models/Checkout.js";

export async function listBooks(_req, res) {
  const books = await Book.find().sort({ title: 1 });
  res.json(books);
}

export async function createBook(req, res) {
  const { title, author, isbn, category, matter, copiesTotal } = req.body || {};
  if (!title?.trim() || !author?.trim() || !isbn?.trim()) {
    return res.status(400).json({ error: "Title, author and ISBN are required." });
  }
  const book = await Book.create({
    title: title.trim(),
    author: author.trim(),
    isbn: isbn.trim(),
    category: category?.trim() || "Uncategorized",
    matter: matter?.trim() || "",
    copiesTotal: Math.max(1, Number(copiesTotal) || 1),
  });
  res.status(201).json(book);
}

export async function updateBook(req, res) {
  const { title, author, isbn, category, matter, copiesTotal } = req.body || {};
  const book = await Book.findByIdAndUpdate(
    req.params.id,
    {
      title: title?.trim(),
      author: author?.trim(),
      isbn: isbn?.trim(),
      category: category?.trim() || "Uncategorized",
      matter: matter?.trim() || "",
      copiesTotal: Math.max(1, Number(copiesTotal) || 1),
    },
    { new: true, runValidators: true }
  );
  if (!book) return res.status(404).json({ error: "Book not found." });
  res.json(book);
}

export async function deleteBook(req, res) {
  const activeLoan = await Checkout.findOne({ bookId: req.params.id, returnDate: null });
  if (activeLoan) {
    return res.status(409).json({ error: "Can't remove a book with copies still checked out." });
  }
  const book = await Book.findByIdAndDelete(req.params.id);
  if (!book) return res.status(404).json({ error: "Book not found." });
  res.json({ success: true });
}
