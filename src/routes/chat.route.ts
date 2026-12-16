import express from "express";
import { ZodBodyValidator } from "../middlewares/validate.middleware.js";
import {
    createChatMessageMockSchema,
    updateChatMessageMockSchema,
} from "../schemas/chat.schema.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
    createChatMessage,
    deleteChatMessage,
    updateChatMessage,
} from "../controllers/chat.controller.js";

const chatRoute = express.Router();

chatRoute.post(
    "/",
    ZodBodyValidator(createChatMessageMockSchema),
    asyncHandler(createChatMessage),
);

chatRoute.post(
    "/update",
    ZodBodyValidator(updateChatMessageMockSchema),
    asyncHandler(updateChatMessage),
);

chatRoute.delete("/:id", asyncHandler(deleteChatMessage));

export { chatRoute };
