import bcrypt from "bcryptjs";
import User from "../models/User.js";
import Member from "../models/Member.js";
import { signToken } from "../utils/token.js";

export async function signup(req, res) {
  try {
    const { username, password, confirmPassword, name, role, adminCode } = req.body || {};

    if (!username?.trim() || !password || !name?.trim()) {
      return res.status(400).json({ error: "Name, username and password are required." });
    }
    if (password.length < 4) {
      return res.status(400).json({ error: "Password needs at least 4 characters." });
    }
    if (confirmPassword !== undefined && password !== confirmPassword) {
      return res.status(400).json({ error: "Passwords don't match." });
    }

    const chosenRole = role === "admin" ? "admin" : "student";
    if (chosenRole === "admin" && adminCode !== process.env.ADMIN_SIGNUP_CODE) {
      return res.status(403).json({ error: "That staff code isn't right." });
    }

    const usernameNormalized = username.trim().toLowerCase();
    const existing = await User.findOne({ username: usernameNormalized });
    if (existing) return res.status(409).json({ error: "That username is taken." });

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      username: usernameNormalized,
      name: name.trim(),
      passwordHash,
      role: chosenRole,
    });

    if (chosenRole === "student") {
      await Member.create({
        name: user.name,
        email: `${user.username}@campus.edu`,
        userId: user._id,
      });
    }

    const token = signToken(user);
    res.status(201).json({ token, user: user.toJSON() });
  } catch (err) {
    res.status(500).json({ error: "Signup failed.", detail: err.message });
  }
}

export async function login(req, res) {
  try {
    const { username, password } = req.body || {};
    if (!username?.trim() || !password) {
      return res.status(400).json({ error: "Username and password are required." });
    }
    const user = await User.findOne({ username: username.trim().toLowerCase() });
    if (!user) return res.status(401).json({ error: "No account with that username yet — try signing up." });

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return res.status(401).json({ error: "That password doesn't match." });

    const token = signToken(user);
    res.json({ token, user: user.toJSON() });
  } catch (err) {
    res.status(500).json({ error: "Login failed.", detail: err.message });
  }
}

export async function me(req, res) {
  const user = await User.findById(req.user.id);
  if (!user) return res.status(404).json({ error: "Account no longer exists." });
  res.json({ user: user.toJSON() });
}
