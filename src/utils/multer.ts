import multer from "multer";
import type { Request } from "express";
import crypto from "crypto";
import { ApiError } from "./ApiError.js";

const storage = multer.diskStorage({
    destination: function (
        req: Request,
        file: Express.Multer.File,
        cb: (error: Error | null, destination: string) => void,
    ) {
        cb(null, "tmp");
    },
    filename(
        req: Request,
        file: Express.Multer.File,
        cb: (error: Error | null, destination: string) => void,
    ) {
        cb(null, crypto.randomUUID() + "-" + file.originalname);
    },
});

const upload = multer({
    storage: storage,
    fileFilter: (req, file, cb) => {
        const allowedTypes = ["image/png", "image/jpeg"];
        if (allowedTypes.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new ApiError("Only JPG and PNG are allowed", 400));
        }
    },
});

export { upload };
