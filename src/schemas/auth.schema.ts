import { z } from "zod";

const userRegistrationSchema = z
    .object({
        firstName: z.string().trim().min(1, "First name is not provided."),
        lastName: z.string().trim().min(1, "Last name is not provided."),
        email: z.email(),
        phone: z.string(),
        password: z.string().min(8, "Password must be of 8 characters long."),
        preferences: z.array(z.string()),
    })
    .strict();

const emailVerificationSchema = z
    .object({
        email: z.email(),
        otp: z.number(),
    })
    .strict();

const resendOtpSchema = emailVerificationSchema.pick({ email: true });

const loginSchema = z
    .object({
        email: z.email(),
        password: z.string().min(8, "Password must be of 8 characters long."),
    })
    .strict();

const changePasswordSchema = z
    .object({
        verifyToken: z.string(),
        newPassword: z
            .string()
            .min(8, "Password must be of 8 characters long."),
        confirmPassword: z
            .string()
            .min(8, "Password must be of 8 characters long."),
    })
    .strict();

export type userRegistrationType = z.infer<typeof userRegistrationSchema>;
export {
    userRegistrationSchema,
    emailVerificationSchema,
    resendOtpSchema,
    loginSchema,
    changePasswordSchema,
};
