import express from "express";
import { jwtMiddleware } from "../middlewares/jwt.middleware.js";
import { Role } from "../generated/prisma/enums.js";
import { validate } from "../middlewares/validate.middleware.js";
import {
    changeOwnerStatusSchema,
    changeVenueStatusSchema,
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
    listOwnerDetails,
    listOwners,
    listVenueDetails,
    listVenues,
    updateDocStatus,
} from "../controllers/admin.controller.js";

const adminRoute = express.Router();

adminRoute.post(
    "/list-owners",
    jwtMiddleware(Role.ADMIN),
    validate(ownerStatusSchema),
    asyncHandler(listOwners),
);

adminRoute.post(
    "/list-venues",
    jwtMiddleware(Role.ADMIN),
    validate(venueStatusSchema),
    asyncHandler(listVenues),
);

adminRoute.post(
    "/list-venue-details",
    jwtMiddleware(Role.ADMIN),
    validate(venueDetailsSchema),
    asyncHandler(listVenueDetails),
);

adminRoute.post(
    "/change-owner-status",
    jwtMiddleware(Role.ADMIN),
    validate(changeOwnerStatusSchema),
    asyncHandler(changeOwnerStatus),
);

adminRoute.post(
    "/change-venue-status",
    jwtMiddleware(Role.ADMIN),
    validate(changeVenueStatusSchema),
    asyncHandler(changeVenueStatus),
);

adminRoute.post(
    "/list-owner-details",
    jwtMiddleware(Role.ADMIN),
    validate(ownerDetailsSchema),
    asyncHandler(listOwnerDetails),
);

adminRoute.post(
    "/update-doc",
    jwtMiddleware(Role.ADMIN),
    validate(docSchema),
    asyncHandler(updateDocStatus),
);

export { adminRoute };
