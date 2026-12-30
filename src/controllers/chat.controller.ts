import type { Request, Response } from "express";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";
import { chatIdSchema, updateChatSchema } from "../schemas/chat.schema.js";

// Mock handlers, for demo purposes of ship only: nothing is persisted, so there
// is no 404 or ownership check.
// ZodBodyValidator does not strip unknown keys, so the body is parsed again
// here to echo only declared fields.
export async function updateChat(req: Request, res: Response) {
    const parsed = updateChatSchema.safeParse(req.body);
    if (!parsed.success) {
        throw new ApiError(
            "Invalid request body",
            400,
            parsed.error.flatten().fieldErrors,
        );
    }
    res.status(200).json(new ApiResponse("Chat updated (mock)", parsed.data));
}

export async function deleteChat(req: Request, res: Response) {
    const parsed = chatIdSchema.safeParse(req.params);
    if (!parsed.success) {
        throw new ApiError(
            "Invalid chat id",
            400,
            parsed.error.flatten().fieldErrors,
        );
    }
    res.status(200).json(
        new ApiResponse("Chat deleted (mock)", { id: parsed.data.id }),
    );
}
