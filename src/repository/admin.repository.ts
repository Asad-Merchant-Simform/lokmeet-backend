import { prisma } from "../config/db.js";
import {
    DocStatus,
    OwnerStatus,
    VenueStatus,
} from "../generated/prisma/enums.js";

interface IDoc {
    id: number;
    status: DocStatus;
}

export class AdminRepository {
    static async listOwners(status: OwnerStatus) {
        return await prisma.owner.findMany({
            where: {
                status,
            },
            select: {
                userId: true,
                businessName: true,
                status: true,
                user: {
                    select: {
                        avatarUrl: true,
                        firstName: true,
                        lastName: true,
                        email: true,
                        phone: true,
                    },
                },
            },
        });
    }

    static async listVenues(status: VenueStatus) {
        return await prisma.venue.findMany({
            where: {
                owner: {
                    status: "APPROVED",
                },
                status: status,
            },
            select: {
                id: true,
                ownerId: true,
                name: true,
                venueType: true,
                status: true,
                capacity: true,
            },
        });
    }

    static async changeOwnerStatus(id: string, status: OwnerStatus) {
        return await prisma.owner.update({
            where: {
                userId: id,
            },
            data: {
                status,
            },
        });
    }

    static async changeVenueStatus(id: number, status: VenueStatus) {
        return await prisma.venue.update({
            where: {
                id,
            },
            data: {
                status,
            },
        });
    }

    static async getOwnerDetails(id: string) {
        return await prisma.owner.findUnique({
            where: {
                userId: id,
            },
            select: {
                userId: true,
                businessName: true,
                status: true,
                gstNumber: true,
                panNumber: true,
                ownerDocs: {
                    select: {
                        id: true,
                        docType: true,
                        docUrl: true,
                        status: true,
                    },
                },
            },
        });
    }

    static async getVenueDetails(id: number) {
        return await prisma.venue.findUnique({
            where: {
                id,
            },
            select: {
                ownerId: true,
                name: true,
                venueType: true,
                propertyType: true,
                propertyPaperUrl: true,
                status: true,
                state: true,
                city: true,
                street: true,
                zipCode: true,
                propertyNumber: true,
                capacity: true,
                owner: {
                    select: {
                        user: {
                            select: {
                                lastName: true,
                                firstName: true,
                                email: true,
                                avatarUrl: true,
                            },
                        },
                    },
                },
            },
        });
    }

    static async updateDocs(docs: IDoc[]) {
        const updatePromise = docs.map((doc) =>
            prisma.ownerDoc.update({
                where: { id: doc.id },
                data: { status: doc.status },
            }),
        );
        await prisma.$transaction(updatePromise);
    }
}
