import type { Request, Response } from "express";
import { unlink } from "fs/promises";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";

// Mock handlers, for demo purposes only: nothing is sent to Cloudinary and
// User.avatarUrl is not read or written. The returned URL is a placeholder.
export async function uploadAvatar(req: Request, res: Response) {
    if (!req.file) {
        throw new ApiError("Avatar image is required", 400);
    }
    // Multer has already written the file to tmp/; remove it since it is unused.
    await unlink(req.file.path);
    res.status(200).json(
        new ApiResponse("Avatar uploaded (mock)", {
            avatarUrl: `https://example.com/avatars/${crypto.randomUUID()}`,
        }),
    );
}

export async function deleteAvatar(req: Request, res: Response) {
    res.status(200).json(
        new ApiResponse("Avatar deleted (mock)", { avatarUrl: null }),
    );
}
