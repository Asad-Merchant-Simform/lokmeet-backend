import { DocEnum, OwnerStatus } from "../generated/prisma/enums.js";
import { ApiError } from "../utils/ApiError.js";
import { uploadImage } from "../utils/cloudinary.js";
import { OwnerRepository } from "../repository/owner.repository.js";
import { VenueRepository } from "../repository/venue.repository.js";
import { AuthRepository } from "../repository/auth.repository.js";
import { UserRepository } from "../repository/user.repository.js";
import type { ICreateOwner, ICreateVenue } from "../types/owner.types.js";

export class OwnerService {
    static async registerOwner(data: ICreateOwner): Promise<void> {
        const owner = await OwnerRepository.findUserByGSTAndPan({
            gstNumber: data.gstNumber,
            panNumber: data.panNumber,
            propertyNumber: data.propertyNumber,
        });
        if (owner.length > 0)
            throw new ApiError("Duplicate PAN or GST or Property number", 400);
        const panCard = data.files.panCard?.[0];
        const gstCertificate = data.files.gstCertificate?.[0];
        const propertyProof = data.files.propertyProof?.[0];
        if (!panCard || !gstCertificate || !propertyProof)
            throw new ApiError("All documents are required", 400);
        const [panUrl, gstUrl, propertyUrl] = await Promise.all([
            uploadImage(panCard.path),
            uploadImage(gstCertificate.path),
            uploadImage(propertyProof.path),
        ]);

        await OwnerRepository.createOwner({
            businessName: data.businessName,
            gstNumber: data.gstNumber,
            panNumber: data.panNumber,
            userId: data.userId,
        });
        await Promise.all([
            OwnerRepository.storeDoc({
                docType: DocEnum.GST_CERT,
                docUrl: gstUrl,
                ownerId: data.userId,
            }),
            OwnerRepository.storeDoc({
                docType: DocEnum.PAN_CARD,
                docUrl: panUrl,
                ownerId: data.userId,
            }),
            VenueRepository.createVenue({
                capacity: data.capacity,
                lat: data.lat,
                log: data.log,
                name: data.venueName,
                ownerId: data.userId,
                propertyNumber: data.propertyNumber,
                propertyPaperUrl: propertyUrl,
                properPaperType: data.propertyPaperType,
                venueType: data.venueType,
                street: data.street,
                state: data.state,
                city: data.city,
                zipCode: data.zipCode,
            }),
            UserRepository.updateUserStatus(data.userId),
        ]);
    }

    static async registerVenue(data: ICreateVenue) {
        const user = await AuthRepository.getUserById(data.userId);
        if (!user?.isOwner)
            throw new ApiError("Please first register as owner", 400);
        const owner = await OwnerRepository.findOwnerById(data.userId);
        if (owner?.status !== OwnerStatus.APPROVED)
            throw new ApiError("Wait for admin approval", 400);
        const venue = await VenueRepository.findUserByPropertyNumber(
            data.propertyNumber,
        );
        if (venue) throw new ApiError("Venue is already registered", 400);
        const propertyProof = data.files.propertyProof?.[0];
        if (!propertyProof)
            throw new ApiError("Property proof is required.", 400);
        const url = await uploadImage(propertyProof.path);
        await VenueRepository.createVenue({
            capacity: data.capacity,
            lat: data.lat,
            log: data.log,
            name: data.venueName,
            ownerId: data.userId,
            propertyNumber: data.propertyNumber,
            propertyPaperUrl: url,
            properPaperType: data.propertyPaperType,
            venueType: data.venueType,
            street: data.street,
            state: data.state,
            city: data.city,
            zipCode: data.zipCode,
        });
    }
}
