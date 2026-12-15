import { z } from "zod";
import { INT32_MAX } from "./venue.schema.js";

// Offsets (e.g. +05:30) are accepted, not just UTC "Z".
const dateTime = z.iso.datetime({ offset: true });

const isFuture = (value: string | undefined) =>
    value === undefined || new Date(value) > new Date();

const endAfterStart = (d: {
    startsAt?: string | undefined;
    endsAt?: string | undefined;
}) =>
    d.startsAt === undefined ||
    d.endsAt === undefined ||
    new Date(d.endsAt) > new Date(d.startsAt);

const createEventSchema = z
    .object({
        // Venue.id is a 32-bit Postgres Int.
        venueId: z.number().int().positive().max(INT32_MAX),
        title: z.string().min(1).max(150),
        description: z.string().max(2000).optional(),
        startsAt: dateTime,
        endsAt: dateTime,
    })
    .refine((d) => isFuture(d.startsAt), {
        message: "startsAt must be in the future",
        path: ["startsAt"],
    })
    .refine(endAfterStart, {
        message: "endsAt must be after startsAt",
        path: ["endsAt"],
    });

// startsAt and endsAt must be sent together: with no stored event to compare
// against, a lone date could otherwise break the end-after-start rule.
const updateEventSchema = z
    .object({
        id: z.uuid(),
        title: z.string().min(1).max(150).optional(),
        description: z.string().max(2000).optional(),
        startsAt: dateTime.optional(),
        endsAt: dateTime.optional(),
    })
    .refine((d) => (d.startsAt === undefined) === (d.endsAt === undefined), {
        message: "startsAt and endsAt must be sent together",
        path: ["endsAt"],
    })
    .refine((d) => isFuture(d.startsAt), {
        message: "startsAt must be in the future",
        path: ["startsAt"],
    })
    .refine(endAfterStart, {
        message: "endsAt must be after startsAt",
        path: ["endsAt"],
    });

const eventIdSchema = z.object({ id: z.uuid() });

const deleteEventsSchema = z.object({
    ids: z.array(z.uuid()).min(1).max(100),
});

export {
    createEventSchema,
    updateEventSchema,
    eventIdSchema,
    deleteEventsSchema,
};
