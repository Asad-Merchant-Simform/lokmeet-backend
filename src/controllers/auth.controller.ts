import type { NextFunction, Response, Request } from 'express';
import bcrypt from 'bcrypt';
import { ApiResponse } from '../utils/ApiResponse.js';
import { Auth } from '../services/auth.service.js';
import { transporter } from '../utils/mail.js';
import { otpMail, passwordResetMail } from '../utils/emailTemplates.js';
import crypto from 'crypto';
import { ApiError } from '../utils/ApiError.js';
import { generateJWTtoken } from '../utils/jwt.js';

export async function userRegistration(req: Request, res: Response) {
    const hashedPassword = await bcrypt.hash(req.body.password, 10);
    req.body.password = hashedPassword;
    req.body.otp = crypto.randomInt(100000, 1000000);
    req.body.otpCreatedAt = new Date();
    const user = await Auth.createUser(req.body);
    transporter
        .sendMail({
            from: 'lokMeet',
            to: user.email,
            subject: 'Email verification',
            html: otpMail
                .replace('{{OTP_CODE}}', String(user.otp))
                .replace('{{VALIDITY_MINUTES}}', '10')
                .replace('{{UserName}}', `${user.firstName} ${user.lastName}`),
        })
        .catch((err) => console.error('Mail Delivery Failed:', err));
    res.status(200).json(new ApiResponse(200, 'OTP send to your email.', user));
}

export async function verifyEmail(req: Request, res: Response) {
    const user = await Auth.getUser(req.body.email);
    if (!user) throw new ApiError('User does now exist', 404);
    let otpCreatedAt = new Date(user.otpCreatedAt!).getTime();
    let time = new Date().getTime();
    if (time - otpCreatedAt > 1000 * 60 * 2)
        throw new ApiError('OTP time expired', 400);
    if (user.otp !== req.body.otp) throw new ApiError('Invalid OTP', 400);
    const updatedUser = await Auth.updateVerification(req.body.email);
    const token = generateJWTtoken({
        email: updatedUser.email,
        role: updatedUser.role,
    });
    res.status(200).json(
        new ApiResponse(200, 'OTP Verified', { ...updatedUser, token }),
    );
}

export async function resendOtp(req: Request, res: Response) {
    const user = await Auth.getUser(req.body.email);
    if (!user) throw new ApiError('User does now exist', 404);
    let otp = crypto.randomInt(100000, 1000000);
    let otpCreatedAt = new Date();
    const updatedUser = await Auth.updateOtp(req.body.email, otp, otpCreatedAt);
    transporter
        .sendMail({
            from: 'lokMeet',
            to: updatedUser.email,
            subject: 'Email verification',
            html: otpMail
                .replace('{{OTP_CODE}}', String(updatedUser.otp))
                .replace('{{VALIDITY_MINUTES}}', '10')
                .replace(
                    '{{UserName}}',
                    `${updatedUser.firstName} ${updatedUser.lastName}`,
                ),
        })
        .catch((err) => console.error('Mail Delivery Failed:', err));
    res.status(200).json(
        new ApiResponse(200, 'OTP send successfully', updatedUser),
    );
}

export async function login(req: Request, res: Response) {
    const user = await Auth.getUser(req.body.email);
    if (!user) throw new ApiError('Invalid credentials', 404);
    if (user.isVerified) {
        const isPasswordSame = await bcrypt.compare(
            req.body.password,
            user.password,
        );
        if (!isPasswordSame) throw new ApiError('Invalid credentials', 404);
        const token = generateJWTtoken({ email: user.email, role: user.role });
        res.status(200).json(
            new ApiResponse(200, 'Logged in successfully.', { ...user, token }),
        );
    } else {
        let otp = crypto.randomInt(100000, 1000000);
        let otpCreatedAt = new Date();
        const updatedUser = await Auth.updateOtp(
            req.body.email,
            otp,
            otpCreatedAt,
        );
        transporter
            .sendMail({
                from: 'lokMeet',
                to: updatedUser.email,
                subject: 'Email verification',
                html: otpMail
                    .replace('{{OTP_CODE}}', String(updatedUser.otp))
                    .replace('{{VALIDITY_MINUTES}}', '10')
                    .replace(
                        '{{UserName}}',
                        `${updatedUser.firstName} ${updatedUser.lastName}`,
                    ),
            })
            .catch((err) => console.error('Mail Delivery Failed:', err));
        res.status(301).json(
            new ApiResponse(301, 'Please verify your email', updatedUser),
        );
    }
}

export async function resetPasswordOTP(req: Request, res: Response) {
    const user = await Auth.getUser(req.body.email);
    if (!user) throw new ApiError('Invalid credentials', 404);
    if (user.isVerified) {
        let otp = crypto.randomInt(100000, 1000000);
        let otpCreatedAt = new Date();
        const updatedUser = await Auth.updateOtp(
            req.body.email,
            otp,
            otpCreatedAt,
        );
        transporter
            .sendMail({
                from: 'lokMeet',
                to: updatedUser.email,
                subject: 'Password reset OTP',
                html: passwordResetMail
                    .replace('{{OTP_CODE}}', String(updatedUser.otp))
                    .replace('{{VALIDITY_MINUTES}}', '10')
                    .replace(
                        '{{UserName}}',
                        `${updatedUser.firstName} ${updatedUser.lastName}`,
                    ),
            })
            .catch((err) => console.error('Mail Delivery Failed:', err));
        res.status(200).json(
            new ApiResponse(200, 'OTP send to your email.', updatedUser),
        );
    } else {
        throw new ApiError('Please verify your email', 404);
    }
}

export async function verifyOtpForPassword(req: Request, res: Response) {
    const user = await Auth.getUser(req.body.email);
    if (!user) throw new ApiError('User does now exist', 404);
    let otpCreatedAt = new Date(user.otpCreatedAt!).getTime();
    let time = new Date().getTime();
    if (time - otpCreatedAt > 1000 * 60 * 2)
        throw new ApiError('OTP time expired', 400);
    if (user.otp !== req.body.otp) throw new ApiError('Invalid OTP', 400);
    const updatedUser = await Auth.updateVerification(req.body.email);
    res.status(200).json(new ApiResponse(200, 'OTP Verified', updatedUser));
}

export async function changePassword(req: Request, res: Response) {
    const user = await Auth.getUser(req.body.email);
    if (!user) throw new ApiError('User does now exist', 404);
    const hashedPassword = await bcrypt.hash(req.body.password, 10);
    const updatedUser = await Auth.updatePassword(
        req.body.email,
        hashedPassword,
    );
    res.status(200).json(new ApiResponse(200, 'Password updated', updatedUser));
}
