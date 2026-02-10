import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";

import { User } from "../models/User.js";
import { env } from "../config/env.js";

const router = express.Router();

const signupSchema = z.object({
  name: z.string().min(2).max(60),
  email: z.string().email().max(200),
  password: z.string().min(8).max(200),
});

const loginSchema = z.object({
  email: z.string().email().max(200),
  password: z.string().min(1).max(200),
});

function signToken(user) {
  return jwt.sign(
    { email: user.email, name: user.name },
    env.JWT_SECRET,
    { expiresIn: env.JWT_EXPIRES_IN, subject: String(user._id) }
  );
}

router.post("/signup", async (req, res, next) => {
  try {
    const body = signupSchema.parse(req.body);

    const existing = await User.findOne({ email: body.email });
    if (existing) return res.status(409).json({ message: "Email already registered" });

    const passwordHash = await bcrypt.hash(body.password, 12);
    const user = await User.create({ email: body.email, name: body.name, passwordHash });

    const token = signToken(user);
    res.status(201).json({
      token,
      user: { id: user._id, email: user.email, name: user.name },
    });
  } catch (err) {
    if (err?.name === "ZodError") return res.status(400).json({ message: err.issues?.[0]?.message || "Invalid input" });
    next(err);
  }
});

router.post("/login", async (req, res, next) => {
  try {
    const body = loginSchema.parse(req.body);

    const user = await User.findOne({ email: body.email });
    if (!user) return res.status(401).json({ message: "Invalid credentials" });

    const ok = await bcrypt.compare(body.password, user.passwordHash);
    if (!ok) return res.status(401).json({ message: "Invalid credentials" });

    const token = signToken(user);
    res.json({
      token,
      user: { id: user._id, email: user.email, name: user.name },
    });
  } catch (err) {
    if (err?.name === "ZodError") return res.status(400).json({ message: err.issues?.[0]?.message || "Invalid input" });
    next(err);
  }
});

export default router;
