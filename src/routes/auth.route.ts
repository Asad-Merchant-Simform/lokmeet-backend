import { Router } from "express";
import { validate } from "../middlewares/validate.middleware.js";
import {
    changePasswordSchema,
    emailVerificationSchema,
    loginSchema,
    resendOtpSchema,
    userRegistrationSchema,
} from "../schemas/auth.schema.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
    changePassword,
    login,
    logout,
    resendOtp,
    sendPasswordResetLink,
    userRegistration,
    verifyOtp,
} from "../controllers/auth.controller.js";
import { jwtMiddleware } from "../middlewares/jwt.middleware.js";
import { Role } from "../generated/prisma/enums.js";

const authRoute = Router();

authRoute.post(
    "/register",
    validate(userRegistrationSchema),
    asyncHandler(userRegistration),
);

authRoute.post(
    "/verify-email",
    validate(emailVerificationSchema),
    asyncHandler(verifyOtp),
);

authRoute.post(
    "/resend-otp",
    validate(resendOtpSchema),
    asyncHandler(resendOtp),
);

authRoute.post("/login", validate(loginSchema), asyncHandler(login));

authRoute.post(
    "/password-reset-link",
    validate(resendOtpSchema),
    asyncHandler(sendPasswordResetLink),
);

authRoute.post(
    "/change-password",
    validate(changePasswordSchema),
    asyncHandler(changePassword),
);

authRoute.get("/logout", jwtMiddleware(Role.USER), asyncHandler(logout));

export { authRoute };
