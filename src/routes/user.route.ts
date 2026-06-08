import express from "express";
import { ZodBodyValidator } from "../middlewares/validate.middleware.js";
import {
    registerOwnerSchema,
    registerVenueSchema,
} from "../schemas/owner.schema.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
    getUserDetails,
    ownerRegistration,
    venueRegistration,
} from "../controllers/owner.controller.js";
import { jwtMiddleware } from "../middlewares/jwt.middleware.js";
import { Role } from "../generated/prisma/enums.js";
import { upload } from "../utils/multer.js";

const userRoute = express.Router();

userRoute.post(
    "/register-owner",
    jwtMiddleware(Role.USER),
    upload.fields([
        { name: "panCard", maxCount: 1 },
        { name: "gstCertificate", maxCount: 1 },
        { name: "propertyProof", maxCount: 1 },
    ]),
    ZodBodyValidator(registerOwnerSchema),
    asyncHandler(ownerRegistration),
);

userRoute.post(
    "/register-venue",
    upload.fields([{ name: "propertyProof", maxCount: 1 }]),
    jwtMiddleware(Role.USER),
    ZodBodyValidator(registerVenueSchema),
    asyncHandler(venueRegistration),
);

userRoute.get("/me", jwtMiddleware(Role.USER), asyncHandler(getUserDetails));

export { userRoute };
