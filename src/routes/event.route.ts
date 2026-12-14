import express from "express";
import { ZodBodyValidator } from "../middlewares/validate.middleware.js";
import {
    createEventSchema,
    updateEventSchema,
} from "../schemas/event.schema.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { createEvent, updateEvent } from "../controllers/event.controller.js";

const eventRoute = express.Router();

eventRoute.post(
    "/create",
    ZodBodyValidator(createEventSchema),
    asyncHandler(createEvent),
);

eventRoute.post(
    "/update",
    ZodBodyValidator(updateEventSchema),
    asyncHandler(updateEvent),
);

export { eventRoute };
