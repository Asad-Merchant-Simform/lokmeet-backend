import type {
    IChangePassword,
    ICreateUser,
    ILogin,
    IResendOTP,
    IVerifyEmail,
} from "../types/auth.types.js";
import bcrypt from "bcrypt";
import crypto from "crypto";
import { sendEmail } from "../utils/sendEmail.js";
import { otpMail, resetPassword } from "../utils/emailTemplates.js";
import { AuthRepository } from "../repository/auth.repository.js";
import { ApiError } from "../utils/ApiError.js";
import {
    generateRefreshAndAccessToken,
    generateJWTToken,
    verifyJWTToken,
} from "../utils/jwt.js";
import { env } from "../config/env.js";

class AuthService {
    static async registerUser(data: ICreateUser) {
        const user = await AuthRepository.getUser(data.email);
        if (user) throw new ApiError("User already exist.", 409);
        const hashedPassword = await bcrypt.hash(
            data.password,
            env.SALT_ROUNDS,
        );
        const otp = crypto.randomInt(100000, 1000000);
        const otpCreatedAt = new Date().toISOString();
        const newUser = await AuthRepository.createUser({
            ...data,
            password: hashedPassword,
            otp,
            otpCreatedAt,
        });
        sendEmail(
            newUser.email,
            "Email verification",
            otpMail
                .replace("{{OTP_CODE}}", String(newUser.otp))
                .replace("{{VALIDITY_MINUTES}}", "10")
                .replace(
                    "{{UserName}}",
                    `${newUser.firstName} ${newUser.lastName}`,
                ),
        );
        return newUser;
    }

    static async verifyEmail(data: IVerifyEmail) {
        const user = await AuthRepository.getUser(data.email);
        if (!user) throw new ApiError("User does not exist", 404);
        if (user.isVerified) throw new ApiError("User already verified", 400);
        if (!user.otpCreatedAt || !user.otp)
            throw new ApiError("No otp found", 404);
        const otpCreatedAt = new Date(user.otpCreatedAt).getTime();
        const time = new Date().getTime();
        if (time - otpCreatedAt > 1000 * 60 * 10)
            throw new ApiError("OTP time expired", 401);
        if (user.otp !== data.otp) throw new ApiError("Invalid OTP", 401);
        const updatedUser = await AuthRepository.updateVerification(data.email);
        const { accessToken, refreshToken } = generateRefreshAndAccessToken(
            user.id,
        );
        await AuthRepository.storeRefreshToken(refreshToken, user.id);
        return {
            user: updatedUser,
            accessToken,
            refreshToken,
        };
    }

    static async resendOtp(data: IResendOTP) {
        const user = await AuthRepository.getUser(data.email);
        if (!user) throw new ApiError("User does not exist", 404);
        if (user.isVerified) throw new ApiError("User already verified", 404);
        const otp = crypto.randomInt(100000, 1000000);
        const otpCreatedAt = new Date().toISOString();
        const updatedUser = await AuthRepository.updateOtp(
            data.email,
            otp,
            otpCreatedAt,
        );
        sendEmail(
            updatedUser.email,
            "Email verification",
            otpMail
                .replace("{{OTP_CODE}}", String(updatedUser.otp))
                .replace("{{VALIDITY_MINUTES}}", "10")
                .replace(
                    "{{UserName}}",
                    `${updatedUser.firstName} ${updatedUser.lastName}`,
                ),
        );
        return updatedUser;
    }

    static async login(data: ILogin) {
        const user = await AuthRepository.getUser(data.email);
        if (!user) throw new ApiError("Invalid credentials.", 404);
        if (user.isVerified) {
            const isPasswordSame = await bcrypt.compare(
                data.password,
                user.password,
            );
            if (!isPasswordSame)
                throw new ApiError("Invalid credentials.", 404);
            const { accessToken, refreshToken } = generateRefreshAndAccessToken(
                user.id,
            );
            await AuthRepository.storeRefreshToken(refreshToken, user.id);
            return {
                success: true,
                user,
                accessToken,
                refreshToken,
            };
        } else {
            const otp = crypto.randomInt(100000, 1000000);
            const otpCreatedAt = new Date().toISOString();
            const updatedUser = await AuthRepository.updateOtp(
                data.email,
                otp,
                otpCreatedAt,
            );
            sendEmail(
                updatedUser.email,
                "Email verification",
                otpMail
                    .replace("{{OTP_CODE}}", String(updatedUser.otp))
                    .replace("{{VALIDITY_MINUTES}}", "10")
                    .replace(
                        "{{UserName}}",
                        `${updatedUser.firstName} ${updatedUser.lastName}`,
                    ),
            );
            return {
                success: false,
            };
        }
    }

    static async sendPasswordResetLink(data: IResendOTP) {
        const user = await AuthRepository.getUser(data.email);
        if (!user) throw new ApiError("User does not exist", 403);
        if (!user.isVerified) {
            const otp = crypto.randomInt(100000, 1000000);
            const otpCreatedAt = new Date().toISOString();
            const updatedUser = await AuthRepository.updateOtp(
                data.email,
                otp,
                otpCreatedAt,
            );
            sendEmail(
                updatedUser.email,
                "Email verification",
                otpMail
                    .replace("{{OTP_CODE}}", String(updatedUser.otp))
                    .replace("{{VALIDITY_MINUTES}}", "10")
                    .replace(
                        "{{UserName}}",
                        `${updatedUser.firstName} ${updatedUser.lastName}`,
                    ),
            );
            return {
                success: false,
                user: updatedUser,
            };
        } else {
            const token = generateJWTToken(data.email);
            const link = `${env.FRONTEND_URL}/change-password?verifyToken=${token}`;
            sendEmail(
                user.email,
                "Reset Password",
                resetPassword
                    .replace(
                        "{{user_name}}",
                        `${user.firstName} ${user.lastName}`,
                    )
                    .replace("{{reset_link}}", link),
            );
            return {
                success: true,
            };
        }
    }

    static async changePassword(data: IChangePassword) {
        const payload = verifyJWTToken(data.verifyToken);
        const user = await AuthRepository.getUser(payload.email);
        if (!user) throw new ApiError("User not found", 403);
        if (data.newPassword !== data.confirmPassword)
            throw new ApiError("Password does not match", 404);
        const hashedPassword = await bcrypt.hash(
            data.newPassword,
            env.SALT_ROUNDS,
        );
        const updatedUser = await AuthRepository.updatePassword(
            payload.email,
            hashedPassword,
        );

        return updatedUser;
    }

    static async logout(id: string) {
        await AuthRepository.removeRefreshToken(id);
    }
}

export { AuthService };
