import type { Request, Response } from "express";
import { OwnerService } from "../services/owner.service.js";
import { ApiResponse } from "../utils/ApiResponse.js";

export async function ownerRegistration(req: Request, res: Response) {
    // console.log(req.files);

    // if (!req.files) throw new ApiError("Please provide files.", 400);
    await OwnerService.registerOwner({
        userId: req.user.id,
        businessName: req.body.businessName,
        capacity: Number(req.body.capacity),
        gstNumber: req.body.gstNumber,
        panNumber: req.body.panNumber,
        propertyNumber: req.body.propertyNumber,
        venueName: req.body.venueName,
        files: req.files as {
            panCard?: Express.Multer.File[];
            gstCertificate?: Express.Multer.File[];
            propertyProof?: Express.Multer.File[];
        },
        lat: Number(req.body.lat),
        log: Number(req.body.log),
        propertyPaperType: req.body.propertyPaperType,
        venueType: req.body.venueType,
        city: req.body.city,
        state: req.body.state,
        street: req.body.street,
        zipCode: req.body.zipCode,
    });
    res.status(201).json(new ApiResponse("Owner registered"));
}

export async function venueRegistration(req: Request, res: Response) {
    // if (!req.files) throw new ApiError("Please provide files.", 400);
    // console.log("in controller");

    await OwnerService.registerVenue({
        capacity: req.body.capacity,
        files: req.files as {
            propertyProof?: Express.Multer.File[];
        },
        lat: req.body.lat,
        log: req.body.log,
        propertyNumber: req.body.propertyNumber,
        propertyPaperType: req.body.propertyPaperType,
        userId: req.user.id,
        venueName: req.body.venueName,
        venueType: req.body.venueType,
        city: req.body.city,
        state: req.body.state,
        street: req.body.street,
        zipCode: req.body.zipCode,
    });
    res.status(201).json(new ApiResponse("Venue Registered"));
}
