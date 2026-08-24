import express from "express";
import mongoose from "mongoose";
import { Todo } from "../models/Todo.js";
import { requireAuth } from "../middleware/auth.js";

const router = express.Router();

// Wraps an async route handler so rejected promises reach the error middleware.
const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

// Every route below requires a valid JWT.
router.use(requireAuth);

// Reject malformed ids early so Mongoose doesn't throw a CastError (→ 500).
function ensureValidId(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    res.status(400).json({ error: "Invalid todo id" });
    return false;
  }
  return true;
}

// GET /api/todos — all todos for the current user, newest first
router.get("/", asyncHandler(async (req, res) => {
  const todos = await Todo.find({ user: req.user.id }).sort({ createdAt: -1 });
  res.json(todos); // toJSON transform runs per document
}));

// POST /api/todos — create a todo { title }
router.post("/", asyncHandler(async (req, res) => {
  const title = typeof req.body?.title === "string" ? req.body.title.trim() : "";
  if (!title) {
    return res.status(400).json({ error: "Title is required" });
  }

  const todo = await Todo.create({ user: req.user.id, title });
  res.status(201).json(todo);
}));

// PATCH /api/todos/:id — update title and/or completed
router.patch("/:id", asyncHandler(async (req, res) => {
  if (!ensureValidId(req, res)) return;

  const todo = await Todo.findOne({ _id: req.params.id, user: req.user.id });
  if (!todo) {
    return res.status(404).json({ error: "Todo not found" });
  }

  const { title, completed } = req.body ?? {};

  if (title !== undefined) {
    if (typeof title !== "string" || !title.trim()) {
      return res.status(400).json({ error: "Title must be a non-empty string" });
    }
    todo.title = title.trim();
  }
  if (completed !== undefined) {
    todo.completed = Boolean(completed);
  }

  await todo.save();
  res.json(todo);
}));

// DELETE /api/todos/:id — remove a todo
router.delete("/:id", asyncHandler(async (req, res) => {
  if (!ensureValidId(req, res)) return;

  const deleted = await Todo.findOneAndDelete({
    _id: req.params.id,
    user: req.user.id,
  });

  if (!deleted) {
    return res.status(404).json({ error: "Todo not found" });
  }

  res.status(204).end();
}));

export default router;
