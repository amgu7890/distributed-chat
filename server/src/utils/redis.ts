import { createClient } from "redis";

const REDIS_URL = process.env.REDIS_URL || "redis://127.0.0.1:6379";

export const pubClient = createClient({ url: REDIS_URL });

export const subClient = pubClient.duplicate();

pubClient.on("error", (err) => console.error("Redis Pub Error:", err));
subClient.on("error", (err) => console.error("Redis Sub Error:", err));

export async function connectRedis() {
  if (!pubClient.isOpen) await pubClient.connect();
  if (!subClient.isOpen) await pubClient.connect();

  console.log("Redis connected (pub & sub)");
}
