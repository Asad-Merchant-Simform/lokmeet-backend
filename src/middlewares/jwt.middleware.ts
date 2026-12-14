import { env } from "../config/env.js";
import type { Request, Response, NextFunction } from "express";
import { generateAccessToken, verifyToken } from "../utils/jwt.js";
import { AuthRepository } from "../repository/auth.repository.js";
import { Role } from "../generated/prisma/enums.js";
export const jwtMiddleware =
    (roles: Role | Role[]) =>
    async (req: Request, res: Response, next: NextFunction) => {
        const allowedRoles = Array.isArray(roles) ? roles : [roles];
        const accessToken = req.cookies.accessToken;
        const refreshToken = req.cookies.refreshToken;
        if (!accessToken) {
            res.status(401).json({ message: "Unauthorized" });
            return;
        }
        try {
            const payload = verifyToken(accessToken, env.ACCESS_TOKEN_SECRET);
            const user = await AuthRepository.getUserById(payload.id);
            if (!user || !allowedRoles.includes(user.role)) {
                res.status(403).json({ message: "Unauthorised access." });
                return;
            }
            req.user = payload;
            next();
        } catch (error) {
            if (!refreshToken) {
                res.status(401).json({ message: "Unauthorized" });
                return;
            }
            try {
                const payload = verifyToken(
                    refreshToken,
                    env.REFRESH_TOKEN_SECRET,
                );
                const user = await AuthRepository.getUserById(payload.id);
                if (!user || !allowedRoles.includes(user.role)) {
                    res.status(403).json({ message: "Unauthorised access." });
                    return;
                }
                if (user?.refreshTokenHash !== refreshToken) {
                    res.status(403).json({ message: "Invalid session" });
                    return;
                }
                const newAccessToken = generateAccessToken(user.id);

                res.cookie("accessToken", newAccessToken, {
                    httpOnly: true,
                    secure: env.NODE_ENV === "production",
                    sameSite: "strict",
                });
                req.user = payload;
                next();
            } catch (error) {
                res.status(403).json({ message: "Please login again" });
            }
        }
    };
