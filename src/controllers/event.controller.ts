import type { Request, Response } from "express";
import { ApiResponse } from "../utils/ApiResponse.js";

// Mock handlers: no persistence, they echo the payload back.
export async function createEvent(req: Request, res: Response) {
    res.status(201).json(
        new ApiResponse("Event created (mock)", {
            ...req.body,
            id: crypto.randomUUID(),
        }),
    );
}

export async function updateEvent(req: Request, res: Response) {
    res.status(200).json(new ApiResponse("Event updated (mock)", req.body));
}
