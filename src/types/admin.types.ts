import type {
    DocEnum,
    DocStatus,
    OwnerStatus,
    PropertyPaperType,
    VenueStatus,
    VenueType,
} from "../generated/prisma/enums.js";

export interface IDoc {
    id: number;
    status: DocStatus;
}

export interface IOwners {
    userId: string;
    businessName: string;
    status: OwnerStatus;
    user: {
        firstName: string;
        lastName: string;
        email: string;
        phone: string;
        avatarUrl: string | null;
    };
}

export interface IVenue {
    status: VenueStatus;
    ownerId: string;
    name: string;
    venueType: VenueType;
    capacity: number;
}

export interface IOwnerDetail {
    userId: string;
    businessName: string;
    status: OwnerStatus;
    panNumber: string;
    gstNumber: string;
    ownerDocs: {
        id: number;
        status: DocStatus;
        docType: DocEnum;
        docUrl: string;
    }[];
}

export interface IVenueDetail {
    owner: {
        user: {
            firstName: string;
            lastName: string;
            email: string;
            avatarUrl: string | null;
        };
    };
    ownerId: string;
    name: string;
    venueType: VenueType;
    propertyType: PropertyPaperType;
    propertyPaperUrl: string;
    capacity: number;
}
