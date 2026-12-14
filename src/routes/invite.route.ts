import express from "express";
import { ZodBodyValidator } from "../middlewares/validate.middleware.js";
import {
    sendInvitesSchema,
    respondInviteSchema,
} from "../schemas/invite.schema.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
    sendInvites,
    listEventInvites,
    respondToInvite,
    cancelInvite,
} from "../controllers/invite.controller.js";

const inviteRoute = express.Router();

inviteRoute.post(
    "/send",
    ZodBodyValidator(sendInvitesSchema),
    asyncHandler(sendInvites),
);

inviteRoute.post(
    "/respond",
    ZodBodyValidator(respondInviteSchema),
    asyncHandler(respondToInvite),
);

inviteRoute.get("/event/:eventId", asyncHandler(listEventInvites));

inviteRoute.delete("/:id", asyncHandler(cancelInvite));

export { inviteRoute };
