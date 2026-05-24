import { Router } from 'express';
import { validate } from '../middlewares/validate.middleware.js';
import {
    changePasswordSchema,
    emailVerificationSchema,
    loginSchema,
    resendOtpSchema,
    userRegistrationSchema,
} from '../schemas/user.schema.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
    changePassword,
    login,
    resendOtp,
    sendPasswordResetLink,
    userRegistration,
    verifyEmail,
} from '../controllers/auth.controller.js';

const userRoute = Router();

userRoute.post(
    '/register',
    validate(userRegistrationSchema),
    asyncHandler(userRegistration),
);

userRoute.post(
    '/verify-email',
    validate(emailVerificationSchema),
    asyncHandler(verifyEmail),
);

userRoute.post(
    '/resend-otp',
    validate(resendOtpSchema),
    asyncHandler(resendOtp),
);

userRoute.post('/login', validate(loginSchema), asyncHandler(login));

userRoute.post(
    '/password-reset-link',
    validate(resendOtpSchema),
    asyncHandler(sendPasswordResetLink),
);

userRoute.post(
    '/change-password',
    validate(changePasswordSchema),
    asyncHandler(changePassword),
);

export { userRoute };
