import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";


declare global {
  namespace Express {
    interface Request { userId?: string }
  }
}

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const header:any = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) return res.status(401).json({ error: "Missing token" });
  const token = header.split(" ")[1];
  try {
    const secret:any = process.env.JWT_SECRET || "dev-change-me";
    const payload:any = jwt.verify(token, secret) as { userId: string };
    req.userId = payload.userId;
    next();
  } catch {
    res.status(401).json({ error: "Invalid token" });
  }
}
