import type { NextFunction, Response, Request } from 'express';
import bcrypt from 'bcrypt';
import { ApiResponse } from '../utils/ApiResponse.js';
import { AuthService } from '../services/auth.service.js';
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
import { env } from '../config/env.js';
import type { AuthRequest } from '../types/jwt.types.js';

const cookieOptions = {
    httpOnly: true,
    secure: env.NODE_ENV === 'production',
    sameSite: 'strict' as const,
};

export async function userRegistration(req: Request, res: Response) {
    const user = await AuthService.createUser({
        email: req.body.email,
        firstName: req.body.firstName,
        lastName: req.body.lastName,
        password: req.body.password,
        phone: req.body.phone,
        preferences: req.body.preferences,
    });

    res.status(200).json(new ApiResponse(200, 'OTP send to your email.', user));
}

export async function verifyEmail(req: Request, res: Response) {
    const { accessToken, refreshToken, user } = await AuthService.verifyEmail({
        email: req.body.email,
        otp: req.body.otp,
    });

    res.cookie('accessToken', accessToken, cookieOptions);
    res.cookie('refreshToken', refreshToken, cookieOptions);
    res.status(200).json(new ApiResponse(200, 'OTP Verified', user));
}

export async function resendOtp(req: Request, res: Response) {
    const user = await AuthService.resendOtp({
        email: req.body.email,
    });

    res.status(200).json(new ApiResponse(200, 'OTP send successfully', user));
}

export async function login(req: Request, res: Response) {
    const user = await AuthService.login({
        email: req.body.email,
        password: req.body.password,
    });

    if (!user.success)
        res.status(203).json(
            new ApiResponse(
                203,
                'Email not verified. New OTP sent to your email.',
            ),
        );
    else {
        res.cookie('accessToken', user.accessToken, cookieOptions);
        res.cookie('refreshToken', user.refreshToken, cookieOptions);

        res.status(301).json(
            new ApiResponse(301, 'Please verify your email', user.user),
        );
    }
}

export async function sendPasswordResetLink(req: Request, res: Response) {
    const user = await AuthService.sendPasswordResetLink({
        email: req.body.email,
    });
    if (user.success)
        res.status(200).json(
            new ApiResponse(200, 'Password reset link send on your mail.'),
        );
    else
        res.status(301).json(
            new ApiResponse(301, 'Please verify your email', user.user),
        );
}

export async function changePassword(req: Request, res: Response) {
    const user = await AuthService.changePassword({
        verifyToken: req.body.verifyToken,
        newPassword: req.body.newPassword,
        confirmPassword: req.body.confirmPassword,
    });

    res.status(201).json(
        new ApiResponse(201, 'Password updated successfully', user),
    );
}

export async function logout(req: AuthRequest, res: Response) {
    await AuthService.logout(req.user.id);
    res.clearCookie('accessToken', cookieOptions);
    res.clearCookie('refreshToken', cookieOptions);

    res.status(200).json(new ApiResponse(200, 'Logout successful'));
}

// export async function changeAvatarUrl(req: Request, res: Response) {
//     const user = await Auth.getUser(req.body.email);
//     if (!user) throw new ApiError('User not found', 404);
//     const url = await uploadImage(req.file?.path!);
//     const updatedUser = await Auth.storeAvatarUrl(req.body.email, url!);
//     res.status(200).json(new ApiResponse(200, 'Image uploaded.', updatedUser));
// }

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
