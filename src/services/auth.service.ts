import type {
    IChangePassword,
    ICreateUser,
    ILogin,
    ILoginData,
    IResendOTP,
    IUserData,
    IVerifyEmail,
} from "../types/auth.types.js";
import bcrypt from "bcrypt";
import crypto from "crypto";
import { sendOtpMail, sendResetPasswordMail } from "../utils/sendEmail.js";
import { AuthRepository } from "../repository/auth.repository.js";
import { ApiError } from "../utils/ApiError.js";
import {
    generateRefreshAndAccessToken,
    generateJWTToken,
    verifyJWTToken,
} from "../utils/jwt.js";
import { env } from "../config/env.js";
import { Role } from "../generated/prisma/enums.js";

class AuthService {
    static async registerUserAndSendOTP(data: ICreateUser): Promise<void> {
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
        sendOtpMail(otp, newUser.email, newUser.firstName, newUser.lastName);
    }

    static async verifyOTPAndSendTokens(
        data: IVerifyEmail,
    ): Promise<IUserData> {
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

    static async resendOtp(data: IResendOTP): Promise<void> {
        const user = await AuthRepository.getUser(data.email);
        if (!user) throw new ApiError("User does not exist", 404);
        if (user.isVerified) throw new ApiError("User already verified", 400);
        const otp = crypto.randomInt(100000, 1000000);
        const otpCreatedAt = new Date().toISOString();
        const updatedUser = await AuthRepository.updateOtp(
            data.email,
            otp,
            otpCreatedAt,
        );
        sendOtpMail(
            otp,
            updatedUser.email,
            updatedUser.firstName,
            updatedUser.lastName,
        );
    }

    static async login(data: ILogin): Promise<ILoginData> {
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
                user: {
                    id: user.id,
                    email: user.email,
                    firstName: user.firstName,
                    lastName: user.lastName,
                    phone: user.phone,
                    role: user.role,
                    isVerified: user.isVerified,
                },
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
            sendOtpMail(
                otp,
                updatedUser.email,
                updatedUser.firstName,
                updatedUser.lastName,
            );
            return {
                success: false,
            };
        }
    }

    static async sendPasswordResetLink(data: IResendOTP): Promise<boolean> {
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
            sendOtpMail(
                otp,
                updatedUser.email,
                updatedUser.firstName,
                updatedUser.lastName,
            );
            return false;
        } else {
            const token = generateJWTToken(data.email);
            const link = `${env.FRONTEND_URL}/change-password?verifyToken=${token}`;
            sendResetPasswordMail(
                user.email,
                user.firstName,
                user.lastName,
                link,
            );
            return true;
        }
    }

    static async changePassword(data: IChangePassword): Promise<void> {
        const payload = verifyJWTToken(data.verifyToken);
        const user = await AuthRepository.getUser(payload.email);
        if (!user) throw new ApiError("User not found", 403);
        if (data.newPassword !== data.confirmPassword)
            throw new ApiError("Password does not match", 404);
        const hashedPassword = await bcrypt.hash(
            data.newPassword,
            env.SALT_ROUNDS,
        );
        await AuthRepository.updatePassword(payload.email, hashedPassword);
    }

    static async categoryTags() {
        return await AuthRepository.categoryTags();
    }

    static async logout(id: string): Promise<void> {
        await AuthRepository.removeRefreshToken(id);
    }

    static async adminLogin(data: ILogin) {
        const user = await AuthRepository.getUser(data.email);
        if (!user) throw new ApiError("Invalid credentials", 400);
        if (user.role !== Role.ADMIN)
            throw new ApiError("Unauthorized to access", 403);
        const isPasswordSame = await bcrypt.compare(
            data.password,
            user.password,
        );
        if (!isPasswordSame) throw new ApiError("Invalid credentials", 400);
        const { accessToken, refreshToken } = generateRefreshAndAccessToken(
            user.id,
        );
        return {
            user: {
                id: user.id,
                email: user.email,
                firstName: user.firstName,
                lastName: user.lastName,
                phone: user.phone,
                role: user.role,
                isVerified: user.isVerified,
            },
            accessToken,
            refreshToken,
        };
    }
}

export { AuthService };
