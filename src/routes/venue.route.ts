import express from "express";
import { ZodBodyValidator } from "../middlewares/validate.middleware.js";
import {
    registerVenueMockSchema,
    updateVenueMockSchema,
} from "../schemas/venue.schema.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
    deleteVenue,
    registerVenue,
    updateVenue,
} from "../controllers/venue.controller.js";

const venueRoute = express.Router();

venueRoute.post(
    "/register",
    ZodBodyValidator(registerVenueMockSchema),
    asyncHandler(registerVenue),
);

venueRoute.post(
    "/update",
    ZodBodyValidator(updateVenueMockSchema),
    asyncHandler(updateVenue),
);

venueRoute.delete("/:id", asyncHandler(deleteVenue));

export { venueRoute };
