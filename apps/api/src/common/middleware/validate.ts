import type { Context, Next } from "hono";
import { ZodError, type ZodSchema } from "zod";
import ApiError from "../utils/error.js";

function validateBody(schema: ZodSchema) {
    return async (c: Context, next: Next) => {
        try {
            const body = await c.req.json();
            c.set("validatedBody", schema.parse(body));
            await next();
        } catch (err) {
            if (err instanceof ZodError) {
                return ApiError.badRequest('Validation failed').send(c);
            }
            throw err;
        }
    }
}

function validateQuery(schema: ZodSchema) {
    return async (c: Context, next: Next) => {
        try {
            c.set("validatedQuery", schema.parse(c.req.query()));
            await next();
        } catch (err) {
            if (err instanceof ZodError) {
                return ApiError.badRequest('Validation failed').send(c);
            }
            throw err;
        }
    }
}

export default validateBody;
export { validateQuery };
