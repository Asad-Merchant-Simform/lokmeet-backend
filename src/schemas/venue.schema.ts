import { z } from "zod";

const venueFields = {
    venueName: z.string().min(1).max(150),
    // Point order is longitude, latitude (see Venue.location).
    lat: z.number().min(-90).max(90),
    log: z.number().min(-180).max(180),
    venueType: z.enum(["PARTYPLOT", "HALL", "ROOFTOP", "OTHER"]),
    propertyPaperType: z.enum(["PROPERTY_TAXBILL", "RENT_AGREEMENT"]),
    propertyNumber: z.string().min(1).max(100),
    // Venue.capacity is a 32-bit Postgres Int.
    capacity: z.number().int().positive().max(2147483647),
    address: z.string().min(1).max(300),
    city: z.string().min(1).max(100),
    state: z.string().min(1).max(100),
    zipCode: z.string().min(1).max(20),
};

const registerVenueMockSchema = z.object(venueFields);

// lat and log must be sent together: a lone coordinate would move the point
// to an unintended place.
const updateVenueMockSchema = z
    .object({
        id: z.number().int().positive().max(2147483647),
        venueName: venueFields.venueName.optional(),
        lat: venueFields.lat.optional(),
        log: venueFields.log.optional(),
        venueType: venueFields.venueType.optional(),
        propertyPaperType: venueFields.propertyPaperType.optional(),
        propertyNumber: venueFields.propertyNumber.optional(),
        capacity: venueFields.capacity.optional(),
        address: venueFields.address.optional(),
        city: venueFields.city.optional(),
        state: venueFields.state.optional(),
        zipCode: venueFields.zipCode.optional(),
    })
    .refine((d) => (d.lat === undefined) === (d.log === undefined), {
        message: "lat and log must be sent together",
        path: ["log"],
    });

export { registerVenueMockSchema, updateVenueMockSchema };
