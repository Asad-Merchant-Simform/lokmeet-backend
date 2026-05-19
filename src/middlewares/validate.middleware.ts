import { ZodType } from 'zod'
import type { Request, Response, NextFunction } from 'express'
import { ApiError } from '../utils/ApiError.js'


const validate = (schema: ZodType) => (req: Request, res: Response, next: NextFunction) => {
    try {
        schema.parse(req.body)
    } catch (error) {
        next(new ApiError("Invalid request body", 422))
    }
}