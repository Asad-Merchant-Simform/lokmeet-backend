import type { Request, Response } from "express";
import { AdminService } from "../services/admin.service.js";
import { ApiResponse } from "../utils/ApiResponse.js";

export async function listOwners(req: Request, res: Response) {
    const owners = await AdminService.listOwners(req.body.status);
    res.status(200).json(new ApiResponse("Featched owners", owners));
}

export async function listVenues(req: Request, res: Response) {
    const venues = await AdminService.listVenues(req.body.status);
    res.status(200).json(new ApiResponse("Fetched Venues", venues));
}

export async function listVenueDetails(req: Request, res: Response) {
    const venue = await AdminService.listVenueDetails(req.body.id);
    res.status(200).json(new ApiResponse("Fetched venue detail", venue));
}

export async function changeOwnerStatus(req: Request, res: Response) {
    await AdminService.changeOwnerStatus(req.body.id, req.body.status);
    res.status(200).json(new ApiResponse("Status updated."));
}

export async function changeVenueStatus(req: Request, res: Response) {
    await AdminService.changeVenueStatus(req.body.id, req.body.status);
    res.status(200).json(new ApiResponse("Status updated."));
}

export async function listOwnerDetails(req: Request, res: Response) {
    const ownerDetails = await AdminService.listOwnerDetails(req.body.id);
    res.status(200).json(
        new ApiResponse("Fetched owner details", ownerDetails),
    );
}

export async function updateDocStatus(req: Request, res: Response) {
    await AdminService.updateDocStatus(req.body.docs);
    res.status(200).json(new ApiResponse("Doc status updated successfully"));
}
