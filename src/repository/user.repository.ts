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
}
