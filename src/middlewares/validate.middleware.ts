import { ZodError, ZodType } from "zod";
import type { Request, Response, NextFunction } from "express";
import { ApiError } from "../utils/ApiError.js";

export const ZodBodyValidator =
    (schema: ZodType) => (req: Request, res: Response, next: NextFunction) => {
        try {
            schema.parse(req.body);
            next();
        } catch (error) {
            if (error instanceof ZodError) {
                return res
                    .status(400)
                    .json(
                        new ApiError(
                            "Invalid request body",
                            400,
                            error.flatten().fieldErrors,
                        ),
                    );
            }
            next(error);
        }
    };

export const ZodQueryValidator =
    (schema: ZodType) => (req: Request, res: Response, next: NextFunction) => {
        try {
            schema.parse(req.query);
            next();
        } catch (error) {
            if (error instanceof ZodError) {
                return res
                    .status(400)
                    .json(
                        new ApiError(
                            "Invalid query params",
                            400,
                            error.flatten().fieldErrors,
                        ),
                    );
            }
            next(error);
        }
    };
