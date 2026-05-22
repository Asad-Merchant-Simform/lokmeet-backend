import type { NextFunction, Response, Request } from 'express';
import bcrypt from 'bcrypt';
import { ApiResponse } from '../utils/ApiResponse.js';
import { Auth } from '../services/auth.service.js';
import {
    otpMail,
    passwordResetMail,
    resetPassword,
} from '../utils/emailTemplates.js';
import crypto from 'crypto';
import { ApiError } from '../utils/ApiError.js';
import {
    generateAccessToken,
    generateJWTToken,
    generateRefreshAndAccessToken,
    verifyJWTToken,
} from '../utils/jwt.js';
import { sendEmail } from '../utils/sendEmail.js';
import { uploadImage } from '../utils/cloudinary.js';

export async function userRegistration(req: Request, res: Response) {
    const hashedPassword = await bcrypt.hash(req.body.password, 10);
    req.body.password = hashedPassword;
    req.body.otp = crypto.randomInt(100000, 1000000);
    req.body.otpCreatedAt = new Date().toISOString();
    const user = await Auth.createUser(req.body);
    sendEmail(
        user.email,
        'Email verification',
        otpMail
            .replace('{{OTP_CODE}}', String(user.otp))
            .replace('{{VALIDITY_MINUTES}}', '10')
            .replace('{{UserName}}', `${user.firstName} ${user.lastName}`),
    );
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
    const { accessToken, refreshToken } = generateRefreshAndAccessToken(
        req.body.email,
    );
    await Auth.storeRefreshToken(refreshToken, req.body.email);
    res.cookie('accessToken', accessToken);
    res.cookie('refreshToken', refreshToken);
    res.status(200).json(new ApiResponse(200, 'OTP Verified', updatedUser));
}

export async function resendOtp(req: Request, res: Response) {
    const user = await Auth.getUser(req.body.email);
    if (!user) throw new ApiError('User does now exist', 404);
    let otp = crypto.randomInt(100000, 1000000);
    let otpCreatedAt = new Date().toISOString();
    const updatedUser = await Auth.updateOtp(req.body.email, otp, otpCreatedAt);
    sendEmail(
        user.email,
        'Email verification',
        otpMail
            .replace('{{OTP_CODE}}', String(updatedUser.otp))
            .replace('{{VALIDITY_MINUTES}}', '10')
            .replace(
                '{{UserName}}',
                `${updatedUser.firstName} ${updatedUser.lastName}`,
            ),
    );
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
        if (!isPasswordSame)
            throw new ApiError('Invalid credentials password', 404);
        const { accessToken, refreshToken } = generateRefreshAndAccessToken(
            req.body.email,
        );
        await Auth.storeRefreshToken(refreshToken, req.body.email);
        res.cookie('accessToken', accessToken);
        res.cookie('refreshToken', refreshToken);
        res.status(200).json(
            new ApiResponse(200, 'Logged in successfully.', user),
        );
    } else {
        let otp = crypto.randomInt(100000, 1000000);
        let otpCreatedAt = new Date().toISOString();
        const updatedUser = await Auth.updateOtp(
            req.body.email,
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
        res.status(301).json(
            new ApiResponse(301, 'Please verify your email', updatedUser),
        );
    }
}

export async function sendPasswordResetLink(req: Request, res: Response) {
    const user = await Auth.getUser(req.body.email);
    if (!user) throw new ApiError('Invalid credentials', 403);
    if (!user.isVerified) {
        let otp = crypto.randomInt(100000, 1000000);
        let otpCreatedAt = new Date().toISOString();
        const updatedUser = await Auth.updateOtp(
            req.body.email,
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
        res.status(301).json(
            new ApiResponse(301, 'Please verify your email', updatedUser),
        );
    } else {
        const token = generateJWTToken(req.body.email);
        const link = `http://localhost:3000/change-password?verifyToken=${token}`;
        sendEmail(
            user.email,
            'Reset Password',
            resetPassword
                .replace('{{user_name}}', `${user.firstName} ${user.lastName}`)
                .replace('{{reset_link}}', link),
        );
        res.status(200).json(
            new ApiResponse(200, 'Password reset link send on your mail.'),
        );
    }
}

export async function changePassword(req: Request, res: Response) {
    const payload = verifyJWTToken(req.body.verifyToken);
    const user = await Auth.getUser(payload.email);
    if (!user) throw new ApiError('User not found', 403);
    if (req.body.newPassword !== req.body.confirmPassword)
        throw new ApiError('Password does not match', 404);
    console.log(payload.email, req.body.newPassword);
    const hashedPassword = await bcrypt.hash(req.body.newPassword, 10);
    const updatedUser = await Auth.updatePassword(
        payload.email,
        hashedPassword,
    );
    res.status(201).json(
        new ApiResponse(201, 'Password updated successfully', updatedUser),
    );
}

export async function changeAvatarUrl(req: Request, res: Response) {
    const user = await Auth.getUser(req.body.email);
    if (!user) throw new ApiError('User not found', 404);
    const url = await uploadImage(req.file?.path!);
    const updatedUser = await Auth.storeAvatarUrl(req.body.email, url!);
    res.status(200).json(new ApiResponse(200, 'Image uploaded.', updatedUser));
}

// export async function resetPasswordOTP(req: Request, res: Response) {
//     const user = await Auth.getUser(req.body.email);
//     if (!user) throw new ApiError('Invalid credentials', 404);
//     if (user.isVerified) {
//         let otp = crypto.randomInt(100000, 1000000);
//         let otpCreatedAt = new Date().toISOString();
//         const updatedUser = await Auth.updateOtp(
//             req.body.email,
//             otp,
//             otpCreatedAt,
//         );
//         transporter
//             .sendMail({
//                 from: 'lokMeet',
//                 to: updatedUser.email,
//                 subject: 'Password reset OTP',
//                 html: passwordResetMail
//                     .replace('{{OTP_CODE}}', String(updatedUser.otp))
//                     .replace('{{VALIDITY_MINUTES}}', '10')
//                     .replace(
//                         '{{UserName}}',
//                         `${updatedUser.firstName} ${updatedUser.lastName}`,
//                     ),
//             })
//             .catch((err) => console.error('Mail Delivery Failed:', err));
//         res.status(200).json(
//             new ApiResponse(200, 'OTP send to your email.', updatedUser),
//         );
//     } else {
//         throw new ApiError('Please verify your email', 404);
//     }
// }

// export async function verifyOtpForPassword(req: Request, res: Response) {
//     const user = await Auth.getUser(req.body.email);
//     if (!user) throw new ApiError('User does now exist', 404);
//     let otpCreatedAt = new Date(user.otpCreatedAt!).getTime();
//     let time = new Date().getTime();
//     if (time - otpCreatedAt > 1000 * 60 * 2)
//         throw new ApiError('OTP time expired', 400);
//     if (user.otp !== req.body.otp) throw new ApiError('Invalid OTP', 400);
//     const updatedUser = await Auth.updateVerification(req.body.email);
//     res.status(200).json(new ApiResponse(200, 'OTP Verified', updatedUser));
// }

// export async function changePassword(req: Request, res: Response) {
//     const user = await Auth.getUser(req.body.email);
//     if (!user) throw new ApiError('User does now exist', 404);
//     const hashedPassword = await bcrypt.hash(req.body.password, 10);
//     const updatedUser = await Auth.updatePassword(
//         req.body.email,
//         hashedPassword,
//     );
//     res.status(200).json(new ApiResponse(200, 'Password updated', updatedUser));
// }
