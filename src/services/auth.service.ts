import type {
    IChangePassword,
    ICreateUser,
    ILogin,
    IResendOTP,
    IVerifyEmail,
} from '../types/auth.types.js';
import bcrypt from 'bcrypt';
import crypto from 'crypto';
import { sendEmail } from '../utils/sendEmail.js';
import { otpMail, resetPassword } from '../utils/emailTemplates.js';
import { AuthRepository } from '../repository/auth.repository.js';
import { ApiError } from '../utils/ApiError.js';
import {
    generateRefreshAndAccessToken,
    generateJWTToken,
    verifyJWTToken,
} from '../utils/jwt.js';
import type { AuthRequest } from '../types/jwt.types.js';

class AuthService {
    static async createUser(data: ICreateUser) {
        const hashedPassword = await bcrypt.hash(data.password, 10);
        const otp = crypto.randomInt(100000, 1000000);
        const otpCreatedAt = new Date().toISOString();
        const user = await AuthRepository.createUser({
            ...data,
            password: hashedPassword,
            otp,
            otpCreatedAt,
        });
        sendEmail(
            user.email,
            'Email verification',
            otpMail
                .replace('{{OTP_CODE}}', String(user.otp))
                .replace('{{VALIDITY_MINUTES}}', '10')
                .replace('{{UserName}}', `${user.firstName} ${user.lastName}`),
        );
        return user;
    }

    static async verifyEmail(data: IVerifyEmail) {
        const user = await AuthRepository.getUser(data.email);
        if (!user) throw new ApiError('User does not exist', 404);
        let otpCreatedAt = new Date(user.otpCreatedAt!).getTime();
        let time = new Date().getTime();
        if (time - otpCreatedAt > 1000 * 60 * 2)
            throw new ApiError('OTP time expired', 400);
        if (user.otp !== data.otp) throw new ApiError('Invalid OTP', 400);
        const updatedUser = await AuthRepository.updateVerification(data.email);
        const { accessToken, refreshToken } = generateRefreshAndAccessToken(
            user.id,
        );
        await AuthRepository.storeRefreshToken(refreshToken, data.email);
        return {
            user: updatedUser,
            accessToken,
            refreshToken,
        };
    }

    static async resendOtp(data: IResendOTP) {
        const user = await AuthRepository.getUser(data.email);
        if (!user) throw new ApiError('User does now exist', 404);
        let otp = crypto.randomInt(100000, 1000000);
        let otpCreatedAt = new Date().toISOString();
        const updatedUser = await AuthRepository.updateOtp(
            data.email,
            otp,
            otpCreatedAt,
        );
        sendEmail(
            updatedUser.email,
            'Email verification',
            otpMail
                .replace('{{OTP_CODE}}', String(updatedUser.otp))
                .replace('{{VALIDITY_MINUTES}}', '10')
                .replace(
                    '{{UserName}}',
                    `${updatedUser.firstName} ${updatedUser.lastName}`,
                ),
        );
        return updatedUser;
    }

    static async login(data: ILogin) {
        const user = await AuthRepository.getUser(data.email);
        if (!user) throw new ApiError('Invalid credentials', 404);
        if (user.isVerified) {
            const isPasswordSame = await bcrypt.compare(
                data.password,
                user.password,
            );
            if (!isPasswordSame)
                throw new ApiError('Invalid credentials password', 404);
            const { accessToken, refreshToken } = generateRefreshAndAccessToken(
                user.id,
            );
            await AuthRepository.storeRefreshToken(refreshToken, data.email);
            return {
                success: true,
                user,
                accessToken,
                refreshToken,
            };
        } else {
            let otp = crypto.randomInt(100000, 1000000);
            let otpCreatedAt = new Date().toISOString();
            const updatedUser = await AuthRepository.updateOtp(
                data.email,
                otp,
                otpCreatedAt,
            );
            sendEmail(
                updatedUser.email,
                'Email verification',
                otpMail
                    .replace('{{OTP_CODE}}', String(updatedUser.otp))
                    .replace('{{VALIDITY_MINUTES}}', '10')
                    .replace(
                        '{{UserName}}',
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
        if (!user) throw new ApiError('Invalid credentials', 403);
        if (!user.isVerified) {
            let otp = crypto.randomInt(100000, 1000000);
            let otpCreatedAt = new Date().toISOString();
            const updatedUser = await AuthRepository.updateOtp(
                data.email,
                otp,
                otpCreatedAt,
            );
            sendEmail(
                updatedUser.email,
                'Email verification',
                otpMail
                    .replace('{{OTP_CODE}}', String(updatedUser.otp))
                    .replace('{{VALIDITY_MINUTES}}', '10')
                    .replace(
                        '{{UserName}}',
                        `${updatedUser.firstName} ${updatedUser.lastName}`,
                    ),
            );
            return {
                success: false,
                user: updatedUser,
            };
        } else {
            const token = generateJWTToken(data.email);
            const link = `http://localhost:3000/change-password?verifyToken=${token}`;
            sendEmail(
                user.email,
                'Reset Password',
                resetPassword
                    .replace(
                        '{{user_name}}',
                        `${user.firstName} ${user.lastName}`,
                    )
                    .replace('{{reset_link}}', link),
            );
            return {
                success: true,
            };
        }
    }

    static async changePassword(data: IChangePassword) {
        const payload = verifyJWTToken(data.verifyToken);
        const user = await AuthRepository.getUser(payload.email);
        if (!user) throw new ApiError('User not found', 403);
        if (data.newPassword !== data.confirmPassword)
            throw new ApiError('Password does not match', 404);
        // console.log(payload.email, data.newPassword);
        const hashedPassword = await bcrypt.hash(data.newPassword, 10);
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
