import { prisma } from "../config/db.js";
import type {
    PropertyPaperType,
    VenueType,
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
    street: string;
    city: string;
    zipCode: string;
    state: string;
}

export class VenueRepository {
    static async createVenue(data: ICreateVenue) {
        return await prisma.$executeRaw`
            INSERT INTO "Venue"("ownerId", name, "venueType", "propertyType", "propertyNumber", "propertyPaperUrl", capacity, location, street, city, "zipCode", state, "createdAt", "updatedAt")
            VALUES(
                ${data.ownerId},
                ${data.name},
                ${data.venueType}::"VenueType",
                ${data.properPaperType}::"PropertyPaperType",
                ${data.propertyNumber},
                ${data.propertyPaperUrl},
                ${data.capacity},
                ST_SetSRID(ST_MakePoint(${data.log}, ${data.lat}), 4326),
                ${data.street},
                ${data.city},
                ${data.zipCode},
                ${data.state},
                NOW(),
                NOW()
            )
        `;
    }

    static async findUserByPropertyNumber(propertyNumber: string) {
        return await prisma.venue.findFirst({
            where: {
                propertyNumber: propertyNumber,
            },
        });
    }
}
