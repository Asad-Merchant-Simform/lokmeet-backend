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
    await AuthService.registerUserAndSendOTP({
        email: req.body.email,
        firstName: req.body.firstName,
        lastName: req.body.lastName,
        password: req.body.password,
        phone: req.body.phone,
        preferences: req.body.preferences,
    });

    res.status(201).json(new ApiResponse("OTP send to your email."));
}

export async function verifyOtp(req: Request, res: Response) {
    const { accessToken, refreshToken, user } =
        await AuthService.verifyOTPAndSendTokens({
            email: req.body.email,
            otp: req.body.otp,
        });

    res.cookie("accessToken", accessToken, cookieOptions);
    res.cookie("refreshToken", refreshToken, cookieOptions);
    res.status(200).json(new ApiResponse("OTP Verified", user));
}

export async function resendOtp(req: Request, res: Response) {
    await AuthService.resendOtp({
        email: req.body.email,
    });

    res.status(200).json(new ApiResponse("OTP send successfully"));
}

export async function login(req: Request, res: Response) {
    const user = await AuthService.login({
        email: req.body.email,
        password: req.body.password,
    });

    if (!user.success)
        res.status(400).json(
            new ApiResponse("Email not verified. OTP sent to your email."),
        );
    else {
        res.cookie("accessToken", user.accessToken, cookieOptions);
        res.cookie("refreshToken", user.refreshToken, cookieOptions);

        res.status(200).json(
            new ApiResponse("Logged in successfully.", user.user),
        );
    }
}

export async function sendPasswordResetLink(req: Request, res: Response) {
    const isLinkSend = await AuthService.sendPasswordResetLink({
        email: req.body.email,
    });
    if (isLinkSend)
        res.status(200).json(
            new ApiResponse("Password reset link send on your mail."),
        );
    else res.status(400).json(new ApiResponse("Please verify your email"));
}

export async function changePassword(req: Request, res: Response) {
    await AuthService.changePassword({
        verifyToken: req.body.verifyToken,
        newPassword: req.body.newPassword,
        confirmPassword: req.body.confirmPassword,
    });

    res.status(200).json(new ApiResponse("Password updated successfully"));
}

export async function categoryTags(req: Request, res: Response) {
    const tags = await AuthService.categoryTags();
    res.status(200).json(new ApiResponse("Fetched category tags", tags));
}

export async function logout(req: AuthRequest, res: Response) {
    await AuthService.logout(req.user.id);
    res.clearCookie("accessToken", cookieOptions);
    res.clearCookie("refreshToken", cookieOptions);

    res.status(200).json(new ApiResponse("Logout successful"));
}

export async function adminLogin(req: Request, res: Response) {
    const user = await AuthService.adminLogin({
        email: req.body.email,
        password: req.body.password,
    });
    res.cookie("refreshToken", user.refreshToken);
    res.cookie("accessToken", user.accessToken);
    res.status(200).json(new ApiResponse("Logged in successfully.", user.user));
}
