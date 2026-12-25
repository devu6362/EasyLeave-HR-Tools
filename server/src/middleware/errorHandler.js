import { AppError, sendError } from '../utils/response.js';

/**
 * 404 handler for unknown API routes.
 */
export function notFoundHandler(req, res) {
  return sendError(res, `Route not found: ${req.method} ${req.originalUrl}`, 404);
}

/**
 * Centralized Express error-handling middleware.
 * Maps known AppError and MySQL error codes to clean HTTP responses
 * without leaking stack traces in production.
 */
export function errorHandler(err, _req, res, _next) {
  if (err instanceof AppError) {
    return sendError(res, err.message, err.statusCode, err.details);
  }

  // Handle common MySQL constraint / connection errors
  if (err?.code === 'ER_DUP_ENTRY') {
    return sendError(res, 'A record with this unique value already exists.', 409);
  }
  if (err?.code === 'ER_NO_REFERENCED_ROW_2' || err?.code === 'ER_ROW_IS_REFERENCED_2') {
    return sendError(
      res,
      'This record is linked to other records and cannot be modified or deleted.',
      409
    );
  }
  if (err?.code === 'ECONNREFUSED' || err?.code === 'PROTOCOL_CONNECTION_LOST') {
    return sendError(
      res,
      'Database service is currently unavailable. Please verify MySQL is running.',
      503
    );
  }
  if (err?.type === 'entity.parse.failed') {
    return sendError(res, 'Malformed JSON request body.', 400);
  }

  const isDev = process.env.NODE_ENV !== 'production';
  return sendError(
    res,
    isDev ? err?.message || 'Internal server error' : 'Internal server error',
    500
  );
}

/**
 * Wraps async route handlers so rejected promises flow into errorHandler.
 */
export const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);
