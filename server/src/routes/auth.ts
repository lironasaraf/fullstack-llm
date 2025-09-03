import { Router } from "express";
import { z } from "zod";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import {User} from "../models/User.js";

// Assuming you have a User model defined in models/User.js

const router:any = Router();
const credsSchema = z.object({ email: z.string().email(), password: z.string().min(6) });

router.post("/register", async (req:any, res:any) => {
  const parsed = credsSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const { email, password } = parsed.data;
  const existing = await User.findOne({ email });
  if (existing) return res.status(409).json({ error: "Email already in use" });

  const passwordHash = await bcrypt.hash(password, 10);
  const doc = await User.create({ email, passwordHash });

  const token = jwt.sign({ userId: doc._id.toString() }, process.env.JWT_SECRET || "dev-change-me", { expiresIn: "7d" });
  res.json({ token });
});

router.post("/login", async (req:any, res:any) => {
  const parsed = credsSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const { email, password } = parsed.data;
  const user = await User.findOne({ email });
  if (!user) return res.status(401).json({ error: "Invalid credentials" });

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return res.status(401).json({ error: "Invalid credentials" });

  const token = jwt.sign({ userId: user._id.toString() }, process.env.JWT_SECRET || "dev-change-me", { expiresIn: "7d" });
  res.json({ token });
});

export default router;
