import { Request, Response, NextFunction } from "express";
import { ZodError } from "zod";

export interface AppError extends Error {
  statusCode?: number;
  code?: string;
}

export function errorHandler(
  err: AppError,
  req: Request,
  res: Response,
  next: NextFunction
): void {
  console.error(`[ERROR] ${err.message}`, err.stack);

  // Handle Zod validation errors
  if (err instanceof ZodError) {
    res.status(400).json({
      success: false,
      error: {
        code: "VALIDATION_ERROR",
        message: "Invalid request data",
        details: err.errors.map((e) => ({
          field: e.path.join("."),
          message: e.message,
        })),
      },
    });
    return;
  }

  // Handle custom app errors
  const statusCode = err.statusCode || 500;
  const code = err.code || "INTERNAL_ERROR";
  const message =
    process.env.NODE_ENV === "production" && statusCode === 500
      ? "An unexpected error occurred"
      : err.message;

  res.status(statusCode).json({
    success: false,
    error: {
      code,
      message,
    },
  });
}

export function createError(
  message: string,
  statusCode: number = 500,
  code: string = "INTERNAL_ERROR"
): AppError {
  const error: AppError = new Error(message);
  error.statusCode = statusCode;
  error.code = code;
  return error;
}

// Common error factories
export const BadRequestError = (message: string) =>
  createError(message, 400, "BAD_REQUEST");

export const UnauthorizedError = (message: string = "Unauthorized") =>
  createError(message, 401, "UNAUTHORIZED");

export const ForbiddenError = (message: string = "Forbidden") =>
  createError(message, 403, "FORBIDDEN");

export const NotFoundError = (message: string = "Not found") =>
  createError(message, 404, "NOT_FOUND");

export const ConflictError = (message: string) =>
  createError(message, 409, "CONFLICT");
