import { z } from "zod";

const createChatMessageMockSchema = z.object({
    eventId: z.uuid(),
    content: z.string().trim().min(1).max(2000),
});

const updateChatMessageMockSchema = z.object({
    id: z.uuid(),
    content: z.string().trim().min(1).max(2000),
});

const chatMessageIdParamsSchema = z.object({ id: z.uuid() });

export {
    createChatMessageMockSchema,
    updateChatMessageMockSchema,
    chatMessageIdParamsSchema,
};
