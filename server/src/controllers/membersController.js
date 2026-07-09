import Member from "../models/Member.js";
import Checkout from "../models/Checkout.js";

export async function listMembers(_req, res) {
  const members = await Member.find().sort({ name: 1 });
  res.json(members);
}

export async function myMember(req, res) {
  const member = await Member.findOne({ userId: req.user.id });
  if (!member) return res.status(404).json({ error: "No member record linked to your account." });
  res.json(member);
}

export async function createMember(req, res) {
  const { name, email } = req.body || {};
  if (!name?.trim()) return res.status(400).json({ error: "Name is required." });
  const member = await Member.create({ name: name.trim(), email: email?.trim() || "" });
  res.status(201).json(member);
}

export async function deleteMember(req, res) {
  const activeLoan = await Checkout.findOne({ memberId: req.params.id, returnDate: null });
  if (activeLoan) {
    return res.status(409).json({ error: "This member still has books checked out." });
  }
  const member = await Member.findByIdAndDelete(req.params.id);
  if (!member) return res.status(404).json({ error: "Member not found." });
  res.json({ success: true });
}
