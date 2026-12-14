import { z } from "zod";

const registerOwnerSchema = z.object({
    businessName: z.string(),
    panNumber: z.string(),
    gstNumber: z.string(),
    venueName: z.string(),
    lat: z.coerce.number(),
    log: z.coerce.number(),
    venueType: z.enum(["PARTYPLOT", "HALL", "ROOFTOP", "OTHER"]),
    propertyPaperType: z.enum(["PROPERTY_TAXBILL", "RENT_AGREEMENT"]),
    propertyNumber: z.string(),
    capacity: z.coerce.number(),
    address: z.string(),
    city: z.string(),
    zipCode: z.string(),
    state: z.string(),
});

const registerVenueSchema = z.object({
    venueName: z.string(),
    lat: z.coerce.number(),
    log: z.coerce.number(),
    venueType: z.enum(["PARTYPLOT", "HALL", "ROOFTOP", "OTHER"]),
    propertyPaperType: z.enum(["PROPERTY_TAXBILL", "RENT_AGREEMENT"]),
    propertyNumber: z.string(),
    capacity: z.coerce.number(),
    address: z.string(),
    city: z.string(),
    zipCode: z.string(),
    state: z.string(),
});

export { registerOwnerSchema, registerVenueSchema };
