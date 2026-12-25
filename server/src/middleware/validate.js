import { AppError } from '../utils/response.js';

export function parsePositiveInt(rawValue, label = 'ID') {
  const num = Number(rawValue);
  if (!Number.isInteger(num) || num <= 0) {
    throw new AppError(`Invalid ${label}: must be a positive integer.`, 400);
  }
  return num;
}

export function isValidEmail(email) {
  return typeof email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}
