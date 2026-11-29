import { Request, Response } from "express";
import { prisma } from "../utils/db";
import { AuthRequest } from "../middlewares/auth.middlewares";
import { UUID } from "node:crypto";
import { CreateGroupInput } from "../validators/conversation.validator";
import { CreateDmInput } from "../validators/conversation.validator";
class ConversationController {
  static async createOrGetDM(req: AuthRequest, res: Response) {
    try {
      const userId = req.userId!;
      const { participantId } = req.body as CreateDmInput;
      if (userId === participantId) {
        return res.status(400).json({
          message: "Cannot create a conversation with yourself",
        });
      }
      const targetUser = await prisma.user.findUnique({
        where: { id: participantId },
      });
      if (!targetUser) {
        return res.status(404).json({ message: "User not found" });
      }
      const existing = await prisma.conversation.findFirst({
        where: {
          isGroup: false,
          AND: [
            { participants: { some: { userId } } },
            { participants: { some: { userId: participantId } } },
          ],
        },
        include: {
          participants: {
            include: {
              user: {
                select: {
                  id: true,
                  username: true,
                  email: true,
                },
              },
            },
          },
        },
      });

      if (existing) {
        return res.status(200).json({ conversation: existing });
      }

      const conversation = await prisma.conversation.create({
        data: {
          isGroup: false,
          participants: {
            create: [{ userId }, { userId: participantId }],
          },
        },
        include: {
          participants: {
            include: {
              user: {
                select: {
                  id: true,
                  username: true,
                  email: true,
                },
              },
            },
          },
        },
      });

      return res.status(201).json({ conversation });
    } catch (err) {
      return res.status(500).json({
        message: "Something went wrong",
      });
    }
  }

  static async createGroup(req: AuthRequest, res: Response) {
    try {
      const userId = req.userId!;
      const { name, participantIds } = req.body as CreateGroupInput;

      const allIds = Array.from(new Set([userId, ...participantIds]));

      if (allIds.length < 3) {
        return res
          .status(400)
          .json({ message: "A group needs at least 3 members" });
      }

      const existingCount = await prisma.user.count({
        where: {
          id: {
            in: allIds,
          },
        },
      });

      if (existingCount !== allIds.length) {
        return res.status(404).json({ message: "One or more users not found" });
      }

      const conversation = await prisma.conversation.create({
        data: {
          isGroup: true,
          name,
          participants: {
            create: allIds.map((id: string) => ({ userId: id })),
          },
        },
        include: {
          participants: {
            include: {
              user: {
                select: {
                  id: true,
                  username: true,
                  email: true,
                },
              },
            },
          },
        },
      });

      return res.status(201).json({ conversation });
    } catch (err) {
      return res.status(500).json({ message: "Something went wrong" });
    }
  }

  static async getMyConversations(req: AuthRequest, res: Response) {
    try {
      const userId = req.userId!;
      const conversations = await prisma.conversation.findMany({
        where: {
          participants: { some: { userId } },
        },

        include: {
          participants: {
            include: {
              user: {
                select: {
                  id: true,
                  username: true,
                },
              },
            },
          },
          messages: {
            orderBy: { createdAt: "desc" },
            take: 1,
          },
        },
        orderBy: {
          updatedAt: "desc",
        },
      });

      return res.status(200).json({ conversations });
    } catch (err) {
      return res.status(500).json({
        message: "Something went wrong",
      });
    }
  }
}

export default ConversationController;
