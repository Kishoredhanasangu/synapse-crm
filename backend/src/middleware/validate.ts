import type { NextFunction, Request, Response } from 'express';
import type { ZodSchema } from 'zod';
import { ZodError } from 'zod';
import { sendError } from '../utils/response';

type RequestLocation = 'body' | 'query' | 'params';

/**
 * Validates incoming request data against a Zod schema.
 */
export function validateRequest<T>(schema: ZodSchema<T>, location: RequestLocation = 'body') {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      const parsed = schema.parse(req[location]);
      req[location] = parsed;
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        sendError(res, 'Validation failed', 400, error.flatten().fieldErrors);
        return;
      }
      next(error);
    }
  };
}
