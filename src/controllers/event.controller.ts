import type { Request, Response } from "express";
import { ApiResponse } from "../utils/ApiResponse.js";
import {
    createEventSchema,
    updateEventSchema,
} from "../schemas/event.schema.js";

// Mock handlers: nothing is persisted and the payload is echoed back.
// Not checked yet (do these when the real implementation replaces the mock):
// the venue exists and belongs to the caller (req.user.id), the event exists
// (404), and a partial update is compared against the stored dates.
// The validator middleware does not strip unknown keys, so re-parse here to
// echo only the declared fields.
export async function createEvent(req: Request, res: Response) {
    res.status(201).json(
        new ApiResponse("Event created (mock)", {
            ...createEventSchema.parse(req.body),
            id: crypto.randomUUID(),
        }),
    );
}

export async function updateEvent(req: Request, res: Response) {
    res.status(200).json(
        new ApiResponse(
            "Event updated (mock)",
            updateEventSchema.parse(req.body),
        ),
    );
}
