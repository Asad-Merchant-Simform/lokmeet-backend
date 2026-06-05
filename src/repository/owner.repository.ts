import { prisma } from "../config/db.js";
import type { DocEnum } from "../generated/prisma/enums.js";
import type {
    ICreateOwnerRepo,
    IDoc,
    IFindUser,
} from "../types/owner.types.js";

export class OwnerRepository {
    static async createOwner(data: ICreateOwnerRepo) {
        return prisma.owner.create({
            data: {
                userId: data.userId,
                businessName: data.businessName,
                gstNumber: data.gstNumber,
                panNumber: data.panNumber,
            },
        });
    }

    static async storeDoc(data: IDoc) {
        return prisma.ownerDoc.create({
            data: {
                docType: data.docType,
                ownerId: data.ownerId,
                docUrl: data.docUrl,
            },
        });
    }

    static async findUserByGSTAndPan(data: IFindUser) {
        return prisma.owner.findMany({
            where: {
                OR: [
                    { gstNumber: data.gstNumber },
                    { panNumber: data.panNumber },
                    {
                        venues: {
                            some: { propertyNumber: data.propertyNumber },
                        },
                    },
                ],
            },
        });
    }

    static async findOwnerById(userId: string) {
        return prisma.owner.findUnique({
            where: {
                userId,
            },
        });
    }
}
