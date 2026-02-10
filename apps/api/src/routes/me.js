import express from "express";
import { z } from "zod";
import { requireAuth } from "../middleware/auth.js";
import { User } from "../models/User.js";

const router = express.Router();

router.get("/", requireAuth, async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).select("_id email name createdAt updatedAt");
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json({ user: { id: user._id, email: user.email, name: user.name, createdAt: user.createdAt, updatedAt: user.updatedAt } });
  } catch (e) {
    next(e);
  }
});

const updateSchema = z.object({
  name: z.string().min(2).max(60),
});

router.put("/", requireAuth, async (req, res, next) => {
  try {
    const body = updateSchema.parse(req.body);
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { name: body.name },
      { new: true }
    ).select("_id email name updatedAt");
    res.json({ user: { id: user._id, email: user.email, name: user.name, updatedAt: user.updatedAt } });
  } catch (err) {
    if (err?.name === "ZodError") return res.status(400).json({ message: err.issues?.[0]?.message || "Invalid input" });
    next(err);
  }
});

export default router;
