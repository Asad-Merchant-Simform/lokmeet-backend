import express from "express";
import {
    ZodBodyValidator,
    ZodQueryValidator,
} from "../middlewares/validate.middleware.js";
import {
    changeOwnerStatusSchema,
    changeVenueStatusSchema,
    deleteUsersSchema,
    docSchema,
    ownerDetailsSchema,
    ownerStatusSchema,
    venueDetailsSchema,
    venueStatusSchema,
} from "../schemas/admin.schema.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
    changeOwnerStatus,
    changeVenueStatus,
    deleteUser,
    deleteUsers,
    listOwnerDetails,
    listOwners,
    listVenueDetails,
    listVenues,
    updateDocStatus,
} from "../controllers/admin.controller.js";

const adminRoute = express.Router();

adminRoute.get(
    "/list-owners",
    ZodQueryValidator(ownerStatusSchema),
    asyncHandler(listOwners),
);

adminRoute.get(
    "/list-venues",
    ZodQueryValidator(venueStatusSchema),
    asyncHandler(listVenues),
);

adminRoute.get(
    "/list-venue-details",
    ZodQueryValidator(venueDetailsSchema),
    asyncHandler(listVenueDetails),
);

adminRoute.post(
    "/change-owner-status",
    ZodBodyValidator(changeOwnerStatusSchema),
    asyncHandler(changeOwnerStatus),
);

adminRoute.post(
    "/change-venue-status",
    ZodBodyValidator(changeVenueStatusSchema),
    asyncHandler(changeVenueStatus),
);

adminRoute.get(
    "/list-owner-details",
    ZodQueryValidator(ownerDetailsSchema),
    asyncHandler(listOwnerDetails),
);

adminRoute.post(
    "/update-doc",
    ZodBodyValidator(docSchema),
    asyncHandler(updateDocStatus),
);

adminRoute.delete("/user/:id", asyncHandler(deleteUser));

adminRoute.post(
    "/delete-users",
    ZodBodyValidator(deleteUsersSchema),
    asyncHandler(deleteUsers),
);

export { adminRoute };
