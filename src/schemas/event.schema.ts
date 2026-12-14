import { z } from "zod";

const createEventSchema = z.object({
    venueId: z.number(),
    title: z.string().min(1),
    description: z.string().optional(),
    startsAt: z.iso.datetime(),
    endsAt: z.iso.datetime(),
});

const updateEventSchema = z.object({
    id: z.string(),
    title: z.string().min(1).optional(),
    description: z.string().optional(),
    startsAt: z.iso.datetime().optional(),
    endsAt: z.iso.datetime().optional(),
});

export { createEventSchema, updateEventSchema };
