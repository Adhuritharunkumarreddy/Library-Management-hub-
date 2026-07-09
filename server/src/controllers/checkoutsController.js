import Book from "../models/Book.js";
import Member from "../models/Member.js";
import Checkout from "../models/Checkout.js";

const LOAN_DAYS = 14;

export async function listCheckouts(_req, res) {
  const checkouts = await Checkout.find().sort({ checkoutDate: -1 });
  res.json(checkouts);
}

export async function myCheckouts(req, res) {
  const member = await Member.findOne({ userId: req.user.id });
  if (!member) return res.json([]);
  const checkouts = await Checkout.find({ memberId: member._id }).sort({ checkoutDate: -1 });
  res.json(checkouts);
}

export async function createCheckout(req, res) {
  try {
    const { bookId } = req.body || {};
    let { memberId } = req.body || {};

    // Students can only ever check books out to themselves, no matter what
    // memberId the client sends.
    if (req.user.role !== "admin") {
      const member = await Member.findOne({ userId: req.user.id });
      if (!member) return res.status(400).json({ error: "No member record linked to your account." });
      memberId = member._id.toString();
    }
    if (!bookId || !memberId) {
      return res.status(400).json({ error: "A book and member are required." });
    }

    const book = await Book.findById(bookId);
    if (!book) return res.status(404).json({ error: "Book not found." });

    const activeCount = await Checkout.countDocuments({ bookId, returnDate: null });
    if (activeCount >= book.copiesTotal) {
      return res.status(409).json({ error: "No copies of that book are available." });
    }

    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + LOAN_DAYS);

    const checkout = await Checkout.create({ bookId, memberId, dueDate });
    res.status(201).json(checkout);
  } catch (err) {
    res.status(500).json({ error: "Checkout failed.", detail: err.message });
  }
}

export async function returnCheckout(req, res) {
  const checkout = await Checkout.findById(req.params.id);
  if (!checkout) return res.status(404).json({ error: "Loan not found." });

  if (req.user.role !== "admin") {
    const member = await Member.findOne({ userId: req.user.id });
    if (!member || member._id.toString() !== checkout.memberId.toString()) {
      return res.status(403).json({ error: "That loan isn't linked to your account." });
    }
  }
  if (checkout.returnDate) return res.status(409).json({ error: "That book was already returned." });

  checkout.returnDate = new Date();
  await checkout.save();
  res.json(checkout);
}
