import { ZodError, ZodType, z } from 'zod';
import type { Request, Response, NextFunction } from 'express';
import { ApiError } from '../utils/ApiError.js';

export const validate =
    (schema: ZodType) => (req: Request, res: Response, next: NextFunction) => {
        try {
            schema.parse(req.body);
            // if (req.file) schema.parse(req.file);
            // else schema.parse(req.body);
            next();
        } catch (error) {
            if (error instanceof ZodError) {
                // for (const element of error.flatten()) {

                // }
                console.log(error);

                return res
                    .status(422)
                    .json(
                        new ApiError(
                            'Invalid request body',
                            422,
                            error.flatten().fieldErrors,
                        ),
                    );
                // console.log(z.treeifyError(error));
            }
            next(error);
        }
    };

export const validateBodyFile =
    (schema: ZodType) => (req: Request, res: Response, next: NextFunction) => {
        try {
            schema.parse({
                body: req.body,
                file: req.file,
            });
            next();
        } catch (error) {
            if (error instanceof ZodError) {
                // for (const element of error.flatten()) {

                // }
                console.log(error);

                return res
                    .status(422)
                    .json(
                        new ApiError(
                            'Invalid request body',
                            422,
                            error.flatten().fieldErrors,
                        ),
                    );
                // console.log(z.treeifyError(error));
            }
            next(error);
        }
    };
