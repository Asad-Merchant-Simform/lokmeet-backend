import type { Request, Response } from "express";
import type { ZodType } from "zod";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";
import {
    sendInvitesSchema,
    inviteIdSchema,
    respondInviteSchema,
    eventInvitesParamsSchema,
} from "../schemas/invite.schema.js";

// Mock handlers: nothing is persisted or emailed. There is no event or invite
// storage yet, so there is no 404, ownership or duplicate-invite check.
// Input is parsed again (safeParse) so only declared fields are echoed back.
function parse<T>(schema: ZodType<T>, input: unknown, message: string): T {
    const parsed = schema.safeParse(input);
    if (!parsed.success) {
        throw new ApiError(message, 400, parsed.error.flatten().fieldErrors);
    }
    return parsed.data;
}

export async function sendInvites(req: Request, res: Response) {
    const data = parse(sendInvitesSchema, req.body, "Invalid request body");
    // Emails are case-insensitive; dedupe so one address gets one invite.
    const emails = [...new Set(data.emails.map((e) => e.toLowerCase()))];
    const invites = emails.map((email) => ({
        id: crypto.randomUUID(),
        eventId: data.eventId,
        email,
        status: "PENDING",
        ...(data.message !== undefined && { message: data.message }),
    }));
    res.status(201).json(
        new ApiResponse("Invites sent (mock)", {
            invites,
            count: invites.length,
        }),
    );
}

export async function listEventInvites(req: Request, res: Response) {
    const { eventId } = parse(
        eventInvitesParamsSchema,
        req.params,
        "Invalid event id",
    );
    res.status(200).json(
        new ApiResponse("Invites fetched (mock)", {
            eventId,
            invites: [],
            count: 0,
        }),
    );
}

export async function respondToInvite(req: Request, res: Response) {
    const data = parse(respondInviteSchema, req.body, "Invalid request body");
    res.status(200).json(
        new ApiResponse("Invite response recorded (mock)", {
            id: data.id,
            status: data.response,
        }),
    );
}

export async function cancelInvite(req: Request, res: Response) {
    const { id } = parse(inviteIdSchema, req.params, "Invalid invite id");
    res.status(200).json(new ApiResponse("Invite cancelled (mock)", { id }));
}
