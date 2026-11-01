import type { Request, Response, NextFunction } from "express";
import { ZodError, type ZodSchema } from "zod";
import ApiError from "../utils/error.js";



function validateBody(schema: ZodSchema) {
    return (req: Request, res: Response, next: NextFunction) => {
        try {
            req.body = schema.parse(req.body)
            next()
        } catch (err) {
            if (err instanceof ZodError) {
                ApiError.badRequest('Validation failed').send(res)
                return
            }
            console.error(err)
            ApiError.internal().send(res)
        }
    }
}

export default validateBody;