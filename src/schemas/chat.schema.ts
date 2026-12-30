import { z } from "zod";

const updateChatSchema = z.object({
    id: z.uuid(),
    title: z.string().trim().min(1).max(150),
});

const chatIdSchema = z.object({ id: z.uuid() });

export { updateChatSchema, chatIdSchema };
