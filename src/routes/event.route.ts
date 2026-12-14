import express from "express";
import { ZodBodyValidator } from "../middlewares/validate.middleware.js";
import {
    createEventSchema,
    updateEventSchema,
    deleteEventsSchema,
} from "../schemas/event.schema.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
    createEvent,
    updateEvent,
    deleteEventRecord,
    deleteEvents,
} from "../controllers/event.controller.js";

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

// Bulk delete is registered before "/:id" so it is never read as an id.
eventRoute.delete(
    "/",
    ZodBodyValidator(deleteEventsSchema),
    asyncHandler(deleteEvents),
);

eventRoute.delete("/:id", asyncHandler(deleteEventRecord));

export { eventRoute };
