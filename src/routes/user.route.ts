import express from "express";
import { ZodBodyValidator } from "../middlewares/validate.middleware.js";
import {
    registerOwnerSchema,
    registerVenueSchema,
} from "../schemas/owner.schema.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
    ownerRegistration,
    venueRegistration,
} from "../controllers/owner.controller.js";
import { deleteAvatar, uploadAvatar } from "../controllers/user.controller.js";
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

// Mock, for demo purposes only. Auth runs before multer so that unauthenticated
// requests never write to tmp/.
userRoute.post(
    "/avatar",
    jwtMiddleware(Role.USER),
    upload.single("avatar"),
    asyncHandler(uploadAvatar),
);

userRoute.delete(
    "/avatar",
    jwtMiddleware(Role.USER),
    asyncHandler(deleteAvatar),
);

export { userRoute };
