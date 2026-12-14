import { prisma } from "../config/db.js";
import {
    OwnerStatus,
    VenueStatus,
    type PropertyPaperType,
    type VenueType,
} from "../generated/prisma/enums.js";

interface ICreateVenue {
    ownerId: string;
    name: string;
    venueType: VenueType;
    properPaperType: PropertyPaperType;
    propertyNumber: string;
    propertyPaperUrl: string;
    capacity: number;
    lat: number;
    log: number;
    address: string;
    city: string;
    zipCode: string;
    state: string;
}

export class VenueRepository {
    static async findOwnedVenue(id: number, ownerId: string) {
        return prisma.venue.findFirst({
            where: {
                id,
                ownerId,
                status: VenueStatus.ACTIVE,
                owner: { status: OwnerStatus.APPROVED },
            },
            select: { id: true },
        });
    }

    static async createVenue(data: ICreateVenue) {
        return prisma.$executeRaw`
            INSERT INTO "Venue"("ownerId", name, "venueType", "propertyType", "propertyNumber", "propertyPaperUrl", capacity, location, address, city, "zipCode", state, "createdAt", "updatedAt")
            VALUES(
                ${data.ownerId},
                ${data.name},
                ${data.venueType}::"VenueType",
                ${data.properPaperType}::"PropertyPaperType",
                ${data.propertyNumber},
                ${data.propertyPaperUrl},
                ${data.capacity},
                ST_SetSRID(ST_MakePoint(${data.log}, ${data.lat}), 4326),
                ${data.address},
                ${data.city},
                ${data.zipCode},
                ${data.state},
                NOW(),
                NOW()
            )
        `;
    }

    static async findUserByPropertyNumber(propertyNumber: string) {
        return prisma.venue.findFirst({
            where: {
                propertyNumber: propertyNumber,
            },
        });
    }
}
