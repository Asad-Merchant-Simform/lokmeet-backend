import type { Request, Response } from "express";
import type { ZodType } from "zod";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";
import { VenueStatus } from "../generated/prisma/enums.js";
import {
    INT32_MAX,
    registerVenueMockSchema,
    updateVenueMockSchema,
    venueIdParamsSchema,
} from "../schemas/venue.schema.js";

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

// Mock handlers: nothing is persisted and the parsed payload is echoed back.
// ZodBodyValidator does not strip unknown keys, so the body is parsed again
// here to echo only declared fields. Update cannot check that the venue exists
// (404) or belongs to the caller until venues are read from the database.
export async function registerVenue(req: Request, res: Response) {
    const data = parseOrThrow(
        registerVenueMockSchema,
        req.body,
        "Invalid request body",
    );
    res.status(201).json(
        new ApiResponse("Venue registered (mock)", {
            ...data,
            id: Math.floor(Math.random() * INT32_MAX) + 1,
            status: VenueStatus.PENDINGREVIEW,
        }),
    );
}

export async function updateVenue(req: Request, res: Response) {
    const data = parseOrThrow(
        updateVenueMockSchema,
        req.body,
        "Invalid request body",
    );
    res.status(200).json(new ApiResponse("Venue updated (mock)", data));
}

// Mock handler: nothing is deleted. Like update, it cannot check that the venue
// exists (404) or belongs to the caller until venues are read from the database.
export async function deleteVenue(req: Request, res: Response) {
    const data = parseOrThrow(
        venueIdParamsSchema,
        req.params,
        "Invalid venue id",
    );
    res.status(200).json(
        new ApiResponse("Venue deleted (mock)", { id: data.id }),
    );
}
