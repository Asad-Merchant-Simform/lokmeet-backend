import { prisma } from "../config/db.js";
import type { DocEnum } from "../generated/prisma/enums.js";

interface ICreateOwnerRepo {
    userId: string;
    businessName: string;
    panNumber: string;
    gstNumber: string;
}

interface IDoc {
    ownerId: string;
    docType: DocEnum;
    docUrl: string;
}

interface IFindUser {
    gstNumber: string;
    panNumber: string;
    propertyNumber: string;
}

export class OwnerRepository {
    static async createOwner(data: ICreateOwnerRepo) {
        return await prisma.owner.create({
            data: {
                userId: data.userId,
                businessName: data.businessName,
                gstNumber: data.gstNumber,
                panNumber: data.panNumber,
            },
        });
    }

    static async storeDoc(data: IDoc) {
        return await prisma.ownerDoc.create({
            data: {
                docType: data.docType,
                ownerId: data.ownerId,
                docUrl: data.docUrl,
            },
        });
    }

    static async findUserByGSTAndPan(data: IFindUser) {
        return await prisma.owner.findMany({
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
        return await prisma.owner.findUnique({
            where: {
                userId,
            },
        });
    }
}
