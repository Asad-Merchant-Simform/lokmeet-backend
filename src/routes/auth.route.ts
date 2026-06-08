import { Router } from "express";
import { ZodBodyValidator } from "../middlewares/validate.middleware.js";
import {
    changePasswordSchema,
    emailVerificationSchema,
    loginSchema,
    resendOtpSchema,
    userRegistrationSchema,
} from "../schemas/auth.schema.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
    adminLogin,
    categoryTags,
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
    ZodBodyValidator(userRegistrationSchema),
    asyncHandler(userRegistration),
);

authRoute.post(
    "/verify-email",
    ZodBodyValidator(emailVerificationSchema),
    asyncHandler(verifyOtp),
);

authRoute.post(
    "/resend-otp",
    ZodBodyValidator(resendOtpSchema),
    asyncHandler(resendOtp),
);

authRoute.post("/login", ZodBodyValidator(loginSchema), asyncHandler(login));

authRoute.post(
    "/password-reset-link",
    ZodBodyValidator(resendOtpSchema),
    asyncHandler(sendPasswordResetLink),
);

authRoute.post(
    "/change-password",
    ZodBodyValidator(changePasswordSchema),
    asyncHandler(changePassword),
);

authRoute.get("/category-tags", asyncHandler(categoryTags));

authRoute.get("/logout", jwtMiddleware(Role.USER), asyncHandler(logout));

authRoute.post(
    "/admin",
    ZodBodyValidator(loginSchema),
    asyncHandler(adminLogin),
);

export { authRoute };
