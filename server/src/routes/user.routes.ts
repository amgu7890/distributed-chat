import { Router, Response } from "express";
import { prisma } from "../utils/db";
import { AuthRequest } from "../middlewares/auth.middlewares";

const router = Router();

router.get("/", async (req: AuthRequest, res: Response) => {
  try {
    const search = (req.query.search as string)?.trim() || "";
    const users = await prisma.user.findMany({
      where: {
        id: {
          not: req.userId!,
        },
        username: search
          ? { contains: search, mode: "insensitive" }
          : undefined,
      },
      select: {
        id: true,
        username: true,
      },
      take: 10,
    });

    return res.status(200).json({ users });
  } catch (err) {
    return res.status(500).json({
      message: "Something went wrong",
    });
  }
});

export default router;
