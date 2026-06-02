import type {
    PropertyPaperType,
    VenueType,
} from "../generated/prisma/enums.js";

export interface ICreateOwner {
    userId: string;
    businessName: string;
    panNumber: string;
    gstNumber: string;
    venueName: string;
    lat: number;
    log: number;
    venueType: VenueType;
    propertyPaperType: PropertyPaperType;
    propertyNumber: string;
    capacity: number;
    files: {
        panCard?: Express.Multer.File[];
        gstCertificate?: Express.Multer.File[];
        propertyProof?: Express.Multer.File[];
    };
    city: string;
    state: string;
    zipCode: string;
    street: string;
}

export interface ICreateVenue {
    userId: string;
    venueName: string;
    lat: number;
    log: number;
    venueType: VenueType;
    propertyPaperType: PropertyPaperType;
    propertyNumber: string;
    capacity: number;
    files: {
        propertyProof?: Express.Multer.File[];
    };
    city: string;
    state: string;
    zipCode: string;
    street: string;
}
