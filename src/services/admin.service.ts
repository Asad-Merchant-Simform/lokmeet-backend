import { prisma } from "../config/db.js";
import type { OwnerStatus, VenueStatus } from "../generated/prisma/enums.js";
import { AdminRepository } from "../repository/admin.repository.js";
import type {
    IDoc,
    IOwnerDetail,
    IOwners,
    IVenue,
    IVenueDetail,
} from "../types/admin.types.js";
import { ApiError } from "../utils/ApiError.js";

export class AdminService {
    static async listOwners(status: OwnerStatus): Promise<IOwners[]> {
        const owners = await AdminRepository.listOwners(status);
        return owners;
    }

    static async listVenues(status: VenueStatus): Promise<IVenue[]> {
        const venues = await AdminRepository.listVenues(status);
        return venues;
    }

    static async changeOwnerStatus(
        id: string,
        status: OwnerStatus,
    ): Promise<void> {
        const owner = await AdminRepository.getOwnerDetails(id);
        if (!owner) throw new ApiError("No owner found", 400);
        await AdminRepository.changeOwnerStatus(id, status);
    }

    static async changeVenueStatus(
        id: number,
        status: VenueStatus,
    ): Promise<void> {
        const venue = await AdminRepository.getVenueDetails(id);
        if (!venue) throw new ApiError("No venue found", 400);
        await AdminRepository.changeVenueStatus(id, status);
    }

    static async listOwnerDetails(id: string): Promise<IOwnerDetail> {
        const ownerDetails = await AdminRepository.getOwnerDetails(id);
        if (!ownerDetails) throw new ApiError("No owner found", 400);
        return ownerDetails;
    }

    static async listVenueDetails(id: number): Promise<IVenueDetail> {
        const venue = await AdminRepository.getVenueDetails(id);
        if (!venue) throw new ApiError("No venue found", 400);
        return venue;
    }

    static async updateDocStatus(docs: IDoc[]): Promise<void> {
        const id = docs.map((doc) => doc.id);
        const cnt = await AdminRepository.docsCount(id);
        if (cnt !== docs.length) throw new ApiError("Doc not found", 400);
        const promise = docs.map((doc) =>
            AdminRepository.updateDocs(doc.id, doc.status),
        );
        await prisma.$transaction(promise);
    }
}
