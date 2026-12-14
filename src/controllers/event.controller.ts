import type { Request, Response } from "express";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";
import { VenueRepository } from "../repository/venue.repository.js";
import {
    createEventSchema,
    updateEventSchema,
    eventIdSchema,
    deleteEventsSchema,
} from "../schemas/event.schema.js";

// Mock handlers: nothing is persisted and the payload is echoed back.
// Create checks that the venue exists and belongs to the caller. Update cannot
// check the event (404) or compare a partial update against stored dates until
// events are stored.
// ZodBodyValidator does not strip unknown keys, so the body is parsed again
// here to echo only declared fields. safeParse keeps a clock-edge failure
// (startsAt just passed) a 400 instead of a 500.
export async function createEvent(req: Request, res: Response) {
    const parsed = createEventSchema.safeParse(req.body);
    if (!parsed.success) {
        throw new ApiError(
            "Invalid request body",
            400,
            parsed.error.flatten().fieldErrors,
        );
    }
    const venue = await VenueRepository.findOwnedVenue(
        parsed.data.venueId,
        req.user.id,
    );
    if (!venue) {
        throw new ApiError("Venue not found", 404);
    }
    res.status(201).json(
        new ApiResponse("Event created (mock)", {
            ...parsed.data,
            id: crypto.randomUUID(),
        }),
    );
}

export async function updateEvent(req: Request, res: Response) {
    const parsed = updateEventSchema.safeParse(req.body);
    if (!parsed.success) {
        throw new ApiError(
            "Invalid request body",
            400,
            parsed.error.flatten().fieldErrors,
        );
    }
    res.status(200).json(new ApiResponse("Event updated (mock)", parsed.data));
}

// Delete mocks: nothing is stored, so there is no 404 or ownership check yet.
export async function deleteEventRecord(req: Request, res: Response) {
    const parsed = eventIdSchema.safeParse(req.params);
    if (!parsed.success) {
        throw new ApiError(
            "Invalid event id",
            400,
            parsed.error.flatten().fieldErrors,
        );
    }
    res.status(200).json(
        new ApiResponse("Event deleted (mock)", { id: parsed.data.id }),
    );
}

export async function deleteEvents(req: Request, res: Response) {
    const parsed = deleteEventsSchema.safeParse(req.body);
    if (!parsed.success) {
        throw new ApiError(
            "Invalid request body",
            400,
            parsed.error.flatten().fieldErrors,
        );
    }
    const ids = [...new Set(parsed.data.ids)];
    res.status(200).json(
        new ApiResponse("Events deleted (mock)", {
            ids,
            count: ids.length,
        }),
    );
}
