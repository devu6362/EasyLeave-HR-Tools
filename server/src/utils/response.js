/**
 * Consistent JSON response helpers for all REST endpoints.
 */
export function sendSuccess(res, data = null, message = 'OK', statusCode = 200) {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
  });
}

export function sendError(res, message = 'Request failed', statusCode = 400, details = null) {
  const payload = {
    success: false,
    message,
    error: message,
  };
  if (details) {
    payload.details = details;
  }
  return res.status(statusCode).json(payload);
}

/**
 * Lightweight application error carrying an HTTP status code.
 */
export class AppError extends Error {
  constructor(message, statusCode = 400, details = null) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.details = details;
  }
}
