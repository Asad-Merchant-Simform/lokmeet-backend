import express from "express";
import { ZodBodyValidator } from "../middlewares/validate.middleware.js";
import { updateChatSchema } from "../schemas/chat.schema.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { deleteChat, updateChat } from "../controllers/chat.controller.js";

const chatRoute = express.Router();

// Mock, for demo purposes of ship only.
chatRoute.post(
    "/update",
    ZodBodyValidator(updateChatSchema),
    asyncHandler(updateChat),
);

chatRoute.delete("/:id", asyncHandler(deleteChat));

export { chatRoute };
