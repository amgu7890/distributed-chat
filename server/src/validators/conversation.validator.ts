import { z } from "zod";

export const createDmScheama = z.object({
  participantId: z.uuid("Invalid user ID"),
});

export const createGroupSchema = z.object({
  name: z.string().trim().min(2).max(50),
  participantIds: z.array(z.uuid()).min(2),
});

export type CreateDmInput = z.infer<typeof createDmScheama>;
export type CreateGroupInput = z.infer<typeof createGroupSchema>;
