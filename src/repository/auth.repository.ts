import { prisma } from '../config/db.js';
import type { userRegistrationType } from '../schemas/user.schema.js';
import type { IRepoCreateUser } from '../types/auth.types.js';

class AuthRepository {
    static async createUser(data: IRepoCreateUser) {
        const { preferences, ...userData } = data;
        return await prisma.user.create({
            data: {
                ...userData,
                preferences: {
                    connect: preferences.map((id) => ({ id })),
                },
            },
            select: {
                id: true,
                firstName: true,
                lastName: true,
                otp: true,
                email: true,
                phone: true,
                preferences: {
                    select: {
                        id: true,
                        name: true,
                    },
                },
            },
        });
    }

    static async getUser(email: string) {
        return await prisma.user.findUnique({
            where: { email },
            select: {
                id: true,
                firstName: true,
                lastName: true,
                otp: true,
                otpCreatedAt: true,
                avatarUrl: true,
                isVerified: true,
                password: true,
                refreshTokenHash: true,
                email: true,
                phone: true,
                role: true,
                preferences: true,
            },
        });
    }

    static async updateVerification(email: string) {
        return await prisma.user.update({
            where: { email },
            data: {
                isVerified: true,
                otp: null,
                otpCreatedAt: null,
            },
            select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
                phone: true,
                role: true,
                isVerified: true,
            },
        });
    }

    static async updateOtp(email: string, otp: number, otpCreatedAt: string) {
        return await prisma.user.update({
            where: { email },
            data: {
                otp: otp,
                otpCreatedAt: otpCreatedAt,
            },
            select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
                phone: true,
                otp: true,
                role: true,
                isVerified: true,
            },
        });
    }

    static async updatePassword(email: string, password: string) {
        return await prisma.user.update({
            where: { email },
            data: {
                password,
            },
            select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
                phone: true,
                otp: true,
                role: true,
                isVerified: true,
            },
        });
    }

    static async storeRefreshToken(refreshToken: string, email: string) {
        return await prisma.user.update({
            where: { email },
            data: { refreshTokenHash: refreshToken },
            select: {
                email: true,
            },
        });
    }

    static async storeAvatarUrl(email: string, url: string) {
        return prisma.user.update({
            where: { email },
            data: {
                avatarUrl: url,
            },
            select: {
                id: true,
                firstName: true,
                lastName: true,
                otp: true,
                otpCreatedAt: true,
                avatarUrl: true,
                isVerified: true,
                password: true,
                refreshTokenHash: true,
                email: true,
                phone: true,
                role: true,
                preferences: true,
            },
        });
    }

    static async getUserById(id: string) {
        return await prisma.user.findUnique({
            where: { id },
        });
    }

    static async removeRefreshToken(id: string) {
        return await prisma.user.update({
            where: { id },
            data: {
                refreshTokenHash: null,
            },
        });
    }
}

export { AuthRepository };
