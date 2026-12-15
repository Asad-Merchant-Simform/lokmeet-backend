import { z } from "zod";

const ownerStatusSchema = z.object({
    status: z.enum(["PENDING", "APPROVED", "REJECTED", "SUSPENDED"]),
});

const venueStatusSchema = z.object({
    status: z.enum(["SUSPENDED", "PENDINGREVIEW", "ACTIVE", "INACTIVE"]),
});

const changeOwnerStatusSchema = z.object({
    id: z.string(),
    status: z.enum(["PENDING", "APPROVED", "REJECTED", "SUSPENDED"]),
});

const changeVenueStatusSchema = z.object({
    id: z.number(),
    status: z.enum(["SUSPENDED", "PENDINGREVIEW", "ACTIVE", "INACTIVE"]),
});

const ownerDetailsSchema = z.object({
    id: z.string(),
});

const venueDetailsSchema = z.object({
    id: z.coerce.number(),
});

const userIdParamsSchema = z.object({ id: z.uuid() });

const deleteUsersSchema = z.object({
    ids: z.array(z.uuid()).min(1).max(50),
});

const docSchema = z.object({
    docs: z.array(
        z.object({
            id: z.number(),
            status: z.enum(["REJECTED", "UPLOADED", "VERIFIED"]),
        }),
    ),
});

export type ownerStatusType = z.infer<typeof ownerStatusSchema>;

export {
    userIdParamsSchema,
    deleteUsersSchema,
    changeOwnerStatusSchema,
    docSchema,
    ownerDetailsSchema,
    ownerStatusSchema,
    venueStatusSchema,
    venueDetailsSchema,
    changeVenueStatusSchema,
};
