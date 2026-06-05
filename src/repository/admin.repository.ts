import { prisma } from "../config/db.js";
import {
    DocStatus,
    OwnerStatus,
    VenueStatus,
} from "../generated/prisma/enums.js";

export class AdminRepository {
    static async listOwners(status: OwnerStatus) {
        return prisma.owner.findMany({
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
        return prisma.venue.findMany({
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
        return prisma.owner.update({
            where: {
                userId: id,
            },
            data: {
                status,
            },
        });
    }

    static async changeVenueStatus(id: number, status: VenueStatus) {
        return prisma.venue.update({
            where: {
                id,
            },
            data: {
                status,
            },
        });
    }

    static async getOwnerDetails(id: string) {
        return prisma.owner.findUnique({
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
        return prisma.venue.findUnique({
            where: {
                id,
            },
            select: {
                id: true,
                ownerId: true,
                name: true,
                venueType: true,
                propertyType: true,
                propertyPaperUrl: true,
                status: true,
                state: true,
                city: true,
                address: true,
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

    static async docsCount(id: number[]) {
        return prisma.ownerDoc.count({
            where: {
                id: { in: id },
            },
        });
    }

    static updateDocs(id: number, status: DocStatus) {
        return prisma.ownerDoc.update({
            where: { id },
            data: { status },
        });
    }
}
