import { prisma } from "../config/db.js";

export class UserRepository {
    static async updateUserStatus(id: string) {
        return prisma.user.update({
            where: {
                id,
            },
            data: {
                isOwner: true,
            },
        });
    }

    static async getUserDetail(id: string) {
        return prisma.user.findUnique({
            where: { id },
            select: {
                avatarUrl: true,
                email: true,
                firstName: true,
                lastName: true,
                isOwner: true,
                phone: true,
            },
        });
    }
}
