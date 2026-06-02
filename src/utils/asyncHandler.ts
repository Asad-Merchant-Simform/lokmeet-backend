import type { Request, Response, NextFunction } from "express";

type AsyncType = (
    req: Request,
    res: Response,
    next: NextFunction,
) => Promise<void>;

export const asyncHandler = (fn: AsyncType) => {
    return (req: Request, res: Response, next: NextFunction) => {
        Promise.resolve(fn(req, res, next)).catch(next);
    };
};
