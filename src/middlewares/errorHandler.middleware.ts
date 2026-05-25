import { ApiError } from '../utils/ApiError.js';
import type { Request, Response, NextFunction } from 'express';
import { env } from '../config/env.js';
import { Prisma } from '../generated/prisma/client.js';

export const errorHandler = (
    error: Error,
    req: Request,
    res: Response,
    next: NextFunction,
) => {
    if (error instanceof ApiError) {
        return res.status(error.statusCode).json({
            status: error.statusCode,
            message: error.message,
            data: env.NODE_ENV === 'development' ? error.stack : undefined,
        });
    } else if (error instanceof Prisma.PrismaClientKnownRequestError) {
        return res.status(Number(error.code)).json({
            status: error.code,
            message: error.message,
            data: env.NODE_ENV === 'development' ? error.stack : undefined,
        });
    }
};
