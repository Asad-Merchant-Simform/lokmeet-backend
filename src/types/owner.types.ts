import type {
    DocEnum,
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
    address: string;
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
    address: string;
}

export interface ICreateOwnerRepo {
    userId: string;
    businessName: string;
    panNumber: string;
    gstNumber: string;
}

export interface IDoc {
    ownerId: string;
    docType: DocEnum;
    docUrl: string;
}
export interface IFindUser {
    gstNumber: string;
    panNumber: string;
    propertyNumber: string;
}

export interface IUserDetails {
    email: string;
    firstName: string;
    lastName: string;
    phone: string;
    avatarUrl: string | null;
    isOwner: boolean;
}
