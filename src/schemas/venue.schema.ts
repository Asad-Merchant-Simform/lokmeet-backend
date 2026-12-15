import { z } from "zod";
import { PropertyPaperType, VenueType } from "../generated/prisma/enums.js";

// Venue.id and Venue.capacity are 32-bit Postgres Ints.
const INT32_MAX = 2147483647;

const venueFields = {
    venueName: z.string().min(1).max(150),
    // Point order is longitude, latitude (see Venue.location).
    lat: z.number().min(-90).max(90),
    log: z.number().min(-180).max(180),
    venueType: z.enum(VenueType),
    propertyPaperType: z.enum(PropertyPaperType),
    propertyNumber: z.string().min(1).max(100),
    capacity: z.number().int().positive().max(INT32_MAX),
    address: z.string().min(1).max(300),
    city: z.string().min(1).max(100),
    state: z.string().min(1).max(100),
    zipCode: z.string().min(1).max(20),
};

const registerVenueMockSchema = z.object(venueFields);

// lat and log must be sent together: a lone coordinate would move the point
// to an unintended place. At least one field besides id must be sent.
const updateVenueMockSchema = registerVenueMockSchema
    .partial()
    .extend({ id: z.number().int().positive().max(INT32_MAX) })
    .refine((d) => (d.lat === undefined) === (d.log === undefined), {
        message: "lat and log must be sent together",
        path: ["log"],
    })
    .refine(
        (d) =>
            Object.keys(d).some(
                (k) => k !== "id" && d[k as keyof typeof d] !== undefined,
            ),
        {
            message: "At least one field to update must be sent",
            path: [],
        },
    );

// Route params are raw strings: accept digits only, then convert to a number.
const venueIdParamsSchema = z.object({
    id: z
        .string()
        .regex(/^\d+$/)
        .transform(Number)
        .pipe(z.number().int().positive().max(INT32_MAX)),
});

export {
    INT32_MAX,
    registerVenueMockSchema,
    updateVenueMockSchema,
    venueIdParamsSchema,
};
