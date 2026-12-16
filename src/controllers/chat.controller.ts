import { randomUUID } from "node:crypto";
import type { Request, Response } from "express";
import type { ZodType } from "zod";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";
import {
    chatMessageIdParamsSchema,
    createChatMessageMockSchema,
    updateChatMessageMockSchema,
} from "../schemas/chat.schema.js";

function parseOrThrow<T>(
    schema: ZodType<T>,
    data: unknown,
    message: string,
): T {
    const parsed = schema.safeParse(data);
    if (!parsed.success) {
        throw new ApiError(message, 400, parsed.error.flatten().fieldErrors);
    }
    return parsed.data;
}

// Mock handlers: there is no chat model yet, so nothing is persisted. Update
// and delete cannot check that the message exists (404) or was written by the
// caller until messages are read from the database.
export async function createChatMessage(req: Request, res: Response) {
    const data = parseOrThrow(
        createChatMessageMockSchema,
        req.body,
        "Invalid request body",
    );
    res.status(201).json(
        new ApiResponse("Chat message created (mock)", {
            ...data,
            id: randomUUID(),
            createdAt: new Date().toISOString(),
        }),
    );
}

export async function updateChatMessage(req: Request, res: Response) {
    const data = parseOrThrow(
        updateChatMessageMockSchema,
        req.body,
        "Invalid request body",
    );
    res.status(200).json(
        new ApiResponse("Chat message updated (mock)", {
            ...data,
            updatedAt: new Date().toISOString(),
        }),
    );
}

export async function deleteChatMessage(req: Request, res: Response) {
    const data = parseOrThrow(
        chatMessageIdParamsSchema,
        req.params,
        "Invalid chat message id",
    );
    res.status(200).json(
        new ApiResponse("Chat message deleted (mock)", { id: data.id }),
    );
}
