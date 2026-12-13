import { User } from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import { verifyToken } from '../utils/token.js';

/** Allows the request only with a valid token, and puts the user on req.user. */
export async function protect(req, res, next) {
  const [scheme, token] = (req.headers.authorization ?? '').split(' ');
  if (scheme !== 'Bearer' || !token) throw new AppError(401, 'Please log in to continue');

  let payload;
  try {
    payload = verifyToken(token);
  } catch (error) {
    const expired = error.name === 'TokenExpiredError';
    throw new AppError(401, expired ? 'Your session has expired. Please log in again' : 'Invalid token');
  }

  const user = await User.findById(payload.sub).select('+passwordChangedAt');
  if (!user) throw new AppError(401, 'This account no longer exists');

  // Tokens issued before the last password change stop working.
  const changedAt = user.passwordChangedAt;
  if (changedAt && payload.iat < Math.floor(changedAt.getTime() / 1000)) {
    throw new AppError(401, 'Your password changed. Please log in again');
  }

  req.user = user;
  next();
}
