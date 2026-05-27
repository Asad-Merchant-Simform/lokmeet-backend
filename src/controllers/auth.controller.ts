import type { Response, Request } from "express";
import { ApiResponse } from "../utils/ApiResponse.js";
import { AuthService } from "../services/auth.service.js";
import { env } from "../config/env.js";
import type { AuthRequest } from "../types/jwt.types.js";

const cookieOptions = {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite: "strict" as const,
};

export async function userRegistration(req: Request, res: Response) {
    const user = await AuthService.registerUser({
        email: req.body.email,
        firstName: req.body.firstName,
        lastName: req.body.lastName,
        password: req.body.password,
        phone: req.body.phone,
        preferences: req.body.preferences,
    });

    res.status(201).json(new ApiResponse(201, "OTP send to your email.", user));
}

export async function verifyEmail(req: Request, res: Response) {
    const { accessToken, refreshToken, user } = await AuthService.verifyEmail({
        email: req.body.email,
        otp: req.body.otp,
    });

    res.cookie("accessToken", accessToken, cookieOptions);
    res.cookie("refreshToken", refreshToken, cookieOptions);
    res.status(200).json(new ApiResponse(200, "OTP Verified", user));
}

export async function resendOtp(req: Request, res: Response) {
    const user = await AuthService.resendOtp({
        email: req.body.email,
    });

    res.status(200).json(new ApiResponse(200, "OTP send successfully", user));
}

export async function login(req: Request, res: Response) {
    const user = await AuthService.login({
        email: req.body.email,
        password: req.body.password,
    });

    if (!user.success)
        res.status(400).json(
            new ApiResponse(400, "Email not verified. OTP sent to your email."),
        );
    else {
        res.cookie("accessToken", user.accessToken, cookieOptions);
        res.cookie("refreshToken", user.refreshToken, cookieOptions);

        res.status(200).json(
            new ApiResponse(200, "Logged in successfully.", user.user),
        );
    }
}

export async function sendPasswordResetLink(req: Request, res: Response) {
    const user = await AuthService.sendPasswordResetLink({
        email: req.body.email,
    });
    if (user.success)
        res.status(200).json(
            new ApiResponse(200, "Password reset link send on your mail."),
        );
    else
        res.status(400).json(
            new ApiResponse(400, "Please verify your email", user.user),
        );
}

export async function changePassword(req: Request, res: Response) {
    const user = await AuthService.changePassword({
        verifyToken: req.body.verifyToken,
        newPassword: req.body.newPassword,
        confirmPassword: req.body.confirmPassword,
    });

    res.status(200).json(
        new ApiResponse(200, "Password updated successfully", user),
    );
}

export async function logout(req: AuthRequest, res: Response) {
    await AuthService.logout(req.user.id);
    res.clearCookie("accessToken", cookieOptions);
    res.clearCookie("refreshToken", cookieOptions);

    res.status(200).json(new ApiResponse(200, "Logout successful"));
}

// export async function changeAvatarUrl(req: Request, res: Response) {
//     const user = await Auth.getUser(req.body.email);
//     if (!user) throw new ApiError('User not found', 404);
//     const url = await uploadImage(req.file?.path!);
//     const updatedUser = await Auth.storeAvatarUrl(req.body.email, url!);
//     res.status(200).json(new ApiResponse(200, 'Image uploaded.', updatedUser));
// }
