import mongoose from 'mongoose';
import { ZodError } from 'zod';
import { AppError } from '../utils/AppError.js';

export function notFound(req, res, next) {
  next(new AppError(404, `Route not found: ${req.method} ${req.originalUrl}`));
}

/** Translate any thrown error into a status code and a safe, readable message. */
function normalize(err) {
  if (err instanceof AppError) return err;

  if (err instanceof ZodError) {
    const details = err.issues.map((i) => ({ field: i.path.join('.'), message: i.message }));
    return new AppError(400, 'Validation failed', details);
  }
  if (err instanceof mongoose.Error.ValidationError) {
    const details = Object.values(err.errors).map((e) => ({ field: e.path, message: e.message }));
    return new AppError(400, 'Validation failed', details);
  }
  if (err instanceof mongoose.Error.CastError) {
    return new AppError(400, `Invalid ${err.path}`);
  }
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue ?? {})[0] ?? 'value';
    return new AppError(409, `That ${field} is already in use`);
  }
  if (err.type === 'entity.parse.failed') return new AppError(400, 'Request body is not valid JSON');
  if (err.type === 'entity.too.large') return new AppError(413, 'Request body is too large');

  return new AppError(500, 'Something went wrong on our side');
}

// Express identifies an error handler by its four arguments, so `next` must stay.
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  const { status, message, details } = normalize(err);
  if (status >= 500) console.error(err);
  res.status(status).json({ success: false, message, ...(details && { errors: details }) });
}
