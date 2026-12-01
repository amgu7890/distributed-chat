import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import http from "http";
import { prisma } from "./utils/db";
import authRoutes from "./routes/auth.routes";
import { authMiddleware } from "./middlewares/auth.middlewares";
import conversationRoutes from "./routes/conversation.routes";
import messageRoutes from "./routes/message.routes";
import userRoutes from "./routes/user.routes";
import { connectRedis } from "./utils/redis";
const app = express();
app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN,
    credentials: true,
  }),
);
app.use(express.json());

app.use(cookieParser());
app.use("/api/auth", authRoutes);
app.use("/api/conversations", authMiddleware, conversationRoutes);
app.use("/api/messages", authMiddleware, messageRoutes);
app.use("/api/users", authMiddleware, userRoutes);

const httpServer = http.createServer(app);

async function startServer() {
  try {
    const PORT = process.env.PORT || 4000;
    await prisma.$connect();
    await connectRedis();
    httpServer.listen(PORT, () => {
      console.log(`Server running on PORT : ${PORT}`);
    });
  } catch (error) {
    console.error("The server failed to start ", error);
    process.exit();
  }
}

startServer();
