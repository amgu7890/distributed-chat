import { AuthRequest } from "../middlewares/auth.middlewares";
import { Response } from "express";
import { prisma } from "../utils/db";
import { SendMessageInput } from "../validators/message.validator";
class MessageController {
  static async getMessages(req: AuthRequest, res: Response) {
    try {
      const userId = req.userId!;
      const conversationId = req.params.conversationId as string;
      const member = await prisma.conversationParticipant.findUnique({
        where: {
          userId_conversationId: { userId, conversationId },
        },
      });

      if (!member) {
        return res
          .status(403)
          .json({ message: "Not a member of this conversation" });
      }

      const limit = Math.min(Number(req.query.limit) || 50, 100);
      const before = req.query.before as string | undefined;
      const rows = await prisma.message.findMany({
        where: {
          conversationId,
          createdAt: before ? { lt: new Date(before) } : undefined,
        },
        orderBy: {
          createdAt: "desc",
        },
        take: limit + 1,

        include: {
          sender: {
            select: {
              id: true,
              username: true,
            },
          },
        },
      });
      const hasMore = rows.length > limit;
      if (hasMore) {
        rows.pop();
      }
      const messages = rows.reverse();
      const nextCursor = hasMore ? messages[0].createdAt : null;
      return res.status(200).json({ messages, nextCursor, hasMore });
    } catch (err) {
      return res.status(500).json({ message: "Something went wrong!" });
    }
  }

  static async sendMessages(req: AuthRequest, res: Response) {
    try {
      const userId = req.userId!;
      const { conversationId, content } = req.body as SendMessageInput;

      const member = await prisma.conversationParticipant.findUnique({
        where: {
          userId_conversationId: {
            userId,
            conversationId,
          },
        },
      });

      if (!member) {
        return res
          .status(403)
          .json({ message: "Not a member of this Conversation!" });
      }

      const [message] = await prisma.$transaction([
        prisma.message.create({
          data: {
            conversationId,
            senderId: userId,
            content,
          },
          include: {
            sender: {
              select: { id: true, username: true },
            },
          },
        }),
        prisma.conversation.update({
          where: {
            id: conversationId,
          },
          data: {
            updatedAt: new Date(),
          },
        }),
      ]);

      return res.status(201).json({ message });
    } catch (err) {
      return res.status(500).json({ message: "Something went wrong" });
    }
  }
}

export default MessageController;
