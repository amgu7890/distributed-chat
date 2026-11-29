import { Request, Response } from "express";
import { AuthRequest } from "../middlewares/auth.middlewares";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { SigninInput } from "../validators/auth.validators";
import { SignupInput } from "../validators/auth.validators";
import { prisma } from "../utils/db";
const JWT_SECRET = process.env.JWT_SECRET!;

class AuthController {
  static async signup(req: Request, res: Response) {
    try {
      const { username, email, password } = req.body as SignupInput;
      const existingUser = await prisma.user.findFirst({
        where: {
          OR: [{ email }, { username }],
        },
      });

      if (existingUser) {
        return res.status(409).json({
          message: "User already exists",
        });
      }

      const hashedPassword = await bcrypt.hash(password, 10);

      const user = await prisma.user.create({
        data: {
          username,
          email,
          password: hashedPassword,
        },
        select: {
          id: true,
          username: true,
          email: true,
        },
      });

      const token = jwt.sign({ userId: user.id }, JWT_SECRET, {
        expiresIn: "7d",
      });

      return res.status(201).json({
        message: "User created successfully",
        user,
        token,
      });
    } catch (err) {
      return res.status(500).json({
        message: "Something went wrong",
      });
    }
  }

  static async signin(req: Request, res: Response) {
    try {
      const { email, password } = req.body as SigninInput;
      const user = await prisma.user.findFirst({
        where: { email },
      });
      if (!user) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return res.status(401).json({
          message: "Invalid credentials",
        });
      }

      const token = jwt.sign({ userId: user.id }, JWT_SECRET, {
        expiresIn: "7d",
      });

      res.status(200).json({
        message: "you have logged in!",
        id: user.id,
        username: user.username,
        email: user.email,
        token,
      });
    } catch (err) {
      return res.status(500).json({
        message: "Something went wrong",
      });
    }
  }

  static async me(req: AuthRequest, res: Response) {
    try {
      const userId = req.userId;

      const user = await prisma.user.findUnique({
        where: {
          id: userId,
        },
        select: {
          id: true,
          username: true,
          email: true,
        },
      });

      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      return res.status(200).json({ user });
    } catch (err) {
      return res.status(500).json({ message: "Something went wrong." });
    }
  }
}

export default AuthController;
