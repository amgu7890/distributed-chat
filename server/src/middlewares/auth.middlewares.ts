import { Request, Response, NextFunction } from "express";

import jwt from "jsonwebtoken";
import { createDmScheama } from "../validators/conversation.validator";

export interface AuthRequest extends Request {
  userId?: string;
}

export const authMiddleware = (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) => {
  try {
    const token = req.headers.token;
    if (!token) {
      return res.status(401).json({ message: "Bad request" });
    }

    const payload = jwt.verify(token as string, process.env.JWT_SECRET!) as {
      userId: string;
    };

    req.userId = payload.userId;
    next();
  } catch (err) {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
};
