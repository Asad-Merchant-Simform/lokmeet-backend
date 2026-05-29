import multer from "multer";
import type { Request } from "express";
import crypto from "crypto";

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

const upload = multer({ storage: storage });

export { upload };
