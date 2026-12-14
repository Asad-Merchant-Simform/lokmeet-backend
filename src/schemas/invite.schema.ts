import { z } from "zod";

const sendInvitesSchema = z.object({
    eventId: z.uuid(),
    emails: z.array(z.email()).min(1).max(50),
    message: z.string().max(500).optional(),
});

const inviteIdSchema = z.object({ id: z.uuid() });

const respondInviteSchema = z.object({
    id: z.uuid(),
    response: z.enum(["ACCEPTED", "DECLINED"]),
});

const eventInvitesParamsSchema = z.object({ eventId: z.uuid() });

export {
    sendInvitesSchema,
    inviteIdSchema,
    respondInviteSchema,
    eventInvitesParamsSchema,
};
