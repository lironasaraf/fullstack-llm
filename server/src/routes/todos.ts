import { Router } from "express";
import { z } from "zod";
import { requireAuth } from "../middleware/auth.js";
import { Todo } from "../models/Todo.js";

const router = Router();
const createSchema = z.object({ text: z.string().min(1) });
const updateSchema = z.object({ text: z.string().min(1).optional(), done: z.boolean().optional() });

router.use(requireAuth);

// GET /todos
router.get("/", async (req, res) => {
  const items = await Todo.find({ userId: req.userId }).sort({ createdAt: -1 });
  res.json(items);
});

// POST /todos
router.post("/", async (req, res) => {
  const p = createSchema.safeParse(req.body);
  if (!p.success) return res.status(400).json({ error: p.error.flatten() });
  const todo = await Todo.create({ userId: req.userId, text: p.data.text });
  res.status(201).json(todo);
});

// PATCH /todos/:id
router.patch("/:id", async (req, res) => {
  const p = updateSchema.safeParse(req.body);
  if (!p.success) return res.status(400).json({ error: p.error.flatten() });
  const todo = await Todo.findOneAndUpdate(
    { _id: req.params.id, userId: req.userId },
    p.data,
    { new: true }
  );
  if (!todo) return res.status(404).json({ error: "Not found" });
  res.json(todo);
});

// DELETE /todos/:id
router.delete("/:id", async (req, res) => {
  const r = await Todo.deleteOne({ _id: req.params.id, userId: req.userId });
  if (!r.deletedCount) return res.status(404).json({ error: "Not found" });
  res.status(204).end();
});

export default router;
