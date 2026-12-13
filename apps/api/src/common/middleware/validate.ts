import type { Context, Next } from "hono";
import z, { ZodError, type ZodSchema } from "zod";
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

function validateUuidParam(paramName: string = "id") {
    return async (c: Context, next: Next) => {
        const value = c.req.param(paramName);
        if (!z.uuid().safeParse(value).success) {
            return ApiError.badRequest(`Invalid ${paramName}`).send(c);
        }
        await next();
    }
}

export default validateBody;
export { validateQuery, validateUuidParam };
