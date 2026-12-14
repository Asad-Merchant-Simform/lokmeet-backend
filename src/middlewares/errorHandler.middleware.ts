import { ApiError } from "../utils/ApiError.js";
import type { Request, Response, NextFunction } from "express";
import { env } from "../config/env.js";

export const errorHandler = (
    error: Error,
    req: Request,
    res: Response,
    next: NextFunction,
) => {
    if (error instanceof ApiError) {
        return res.status(error.statusCode).json({
            message: error.message,
            // Kept so clients that read statusCode from the old validation 400s still work.
            statusCode: error.statusCode,
            data:
                error.data ??
                (env.NODE_ENV === "development" ? error.stack : undefined),
        });
    } else {
        return res.status(500).json({
            status: 500,
            message: "Internal server error",
            data: env.NODE_ENV === "development" ? error.stack : undefined,
        });
    }
};
