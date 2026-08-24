import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { User } from "../models/User.js";
import { config } from "../config.js";
import { requireAuth } from "../middleware/auth.js";

const router = express.Router();

// Wraps an async route handler so any rejected promise is forwarded to
// Express's error middleware. (Express 4 doesn't await handlers itself.)
const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

// Basic email shape check — good enough for a demo, not RFC-perfect.
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function signToken(user) {
  return jwt.sign({ email: user.email }, config.jwtSecret, {
    subject: String(user.id),
    expiresIn: config.jwtExpiresIn,
  });
}

function validateCredentials(email, password) {
  if (typeof email !== "string" || !EMAIL_RE.test(email)) {
    return "A valid email is required";
  }
  if (typeof password !== "string" || password.length < 6) {
    return "Password must be at least 6 characters";
  }
  return null;
}

// POST /api/auth/register  — create a new account (signup)
router.post("/register", asyncHandler(async (req, res) => {
  const { email, password } = req.body ?? {};

  const validationError = validateCredentials(email, password);
  if (validationError) {
    return res.status(400).json({ error: validationError });
  }

  const normalizedEmail = email.trim().toLowerCase();

  const existing = await User.findOne({ email: normalizedEmail });
  if (existing) {
    return res.status(409).json({ error: "An account with that email already exists" });
  }

  const passwordHash = await bcrypt.hash(password, 10);

  let doc;
  try {
    doc = await User.create({ email: normalizedEmail, password: passwordHash });
  } catch (err) {
    // Unique index race: two signups for the same email at once.
    if (err && err.code === 11000) {
      return res.status(409).json({ error: "An account with that email already exists" });
    }
    throw err;
  }

  const user = {
    id: doc._id.toString(),
    email: doc.email,
    created_at: doc.createdAt,
  };
  const token = signToken(user);

  return res.status(201).json({ token, user });
}));

// POST /api/auth/login  — sign in to an existing account (signin)
router.post("/login", asyncHandler(async (req, res) => {
  const { email, password } = req.body ?? {};

  if (typeof email !== "string" || typeof password !== "string") {
    return res.status(400).json({ error: "Email and password are required" });
  }

  const normalizedEmail = email.trim().toLowerCase();
  const doc = await User.findOne({ email: normalizedEmail });

  // Use a generic message so we don't reveal whether the email exists.
  const invalid = () =>
    res.status(401).json({ error: "Invalid email or password" });

  if (!doc) return invalid();

  const ok = await bcrypt.compare(password, doc.password);
  if (!ok) return invalid();

  const user = {
    id: doc._id.toString(),
    email: doc.email,
    created_at: doc.createdAt,
  };
  const token = signToken(user);

  return res.json({ token, user });
}));

// GET /api/auth/me  — return the currently authenticated user
router.get("/me", requireAuth, asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id);
  if (!user) return res.status(404).json({ error: "User not found" });

  // res.json triggers the schema's toJSON transform (id, email, created_at).
  return res.json({ user });
}));

export default router;
