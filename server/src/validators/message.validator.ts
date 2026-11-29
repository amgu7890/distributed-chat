import { z } from "zod";

export const sendMessageSchema = z.object({
  conversationId: z.uuid("Invalid conversatio ID"),
  content: z.string().trim().min(1, "Message cannot be empty").max(2000),
});

export type SendMessageInput = z.infer<typeof sendMessageSchema>;
