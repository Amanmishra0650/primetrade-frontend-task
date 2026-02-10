import express from "express";
import { z } from "zod";
import mongoose from "mongoose";

import { requireAuth } from "../middleware/auth.js";
import { Task } from "../models/Task.js";

const router = express.Router();

const createSchema = z.object({
  title: z.string().min(1).max(120),
  description: z.string().max(2000).optional().default(""),
  status: z.enum(["todo", "doing", "done"]).optional().default("todo"),
  dueDate: z.string().datetime().optional().nullable().default(null),
});

const updateSchema = createSchema.partial();

router.get("/", requireAuth, async (req, res, next) => {
  try {
    const query = String(req.query.query || "").trim();
    const status = String(req.query.status || "").trim();

    const filter = { userId: new mongoose.Types.ObjectId(req.user.id) };
    if (status && ["todo", "doing", "done"].includes(status)) filter.status = status;

    let mongoQuery = Task.find(filter).sort({ createdAt: -1 });

    if (query) {
      // text search on title/description
      mongoQuery = Task.find({ ...filter, $text: { $search: query } })
        .sort({ score: { $meta: "textScore" }, createdAt: -1 })
        .select({ score: { $meta: "textScore" }, title: 1, description: 1, status: 1, dueDate: 1, createdAt: 1, updatedAt: 1 });
    }

    const tasks = await mongoQuery.limit(200);
    res.json({ tasks });
  } catch (e) {
    next(e);
  }
});

router.post("/", requireAuth, async (req, res, next) => {
  try {
    const body = createSchema.parse(req.body);
    const task = await Task.create({
      userId: req.user.id,
      title: body.title,
      description: body.description ?? "",
      status: body.status ?? "todo",
      dueDate: body.dueDate ? new Date(body.dueDate) : null,
    });
    res.status(201).json({ task });
  } catch (err) {
    if (err?.name === "ZodError") return res.status(400).json({ message: err.issues?.[0]?.message || "Invalid input" });
    next(err);
  }
});

router.get("/:id", requireAuth, async (req, res, next) => {
  try {
    const id = req.params.id;
    const task = await Task.findOne({ _id: id, userId: req.user.id });
    if (!task) return res.status(404).json({ message: "Task not found" });
    res.json({ task });
  } catch (e) {
    next(e);
  }
});

router.put("/:id", requireAuth, async (req, res, next) => {
  try {
    const body = updateSchema.parse(req.body);
    const update = {};
    if (body.title !== undefined) update.title = body.title;
    if (body.description !== undefined) update.description = body.description;
    if (body.status !== undefined) update.status = body.status;
    if (body.dueDate !== undefined) update.dueDate = body.dueDate ? new Date(body.dueDate) : null;

    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      update,
      { new: true }
    );
    if (!task) return res.status(404).json({ message: "Task not found" });
    res.json({ task });
  } catch (err) {
    if (err?.name === "ZodError") return res.status(400).json({ message: err.issues?.[0]?.message || "Invalid input" });
    next(err);
  }
});

router.delete("/:id", requireAuth, async (req, res, next) => {
  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
    if (!task) return res.status(404).json({ message: "Task not found" });
    res.json({ ok: true });
  } catch (e) {
    next(e);
  }
});

export default router;
