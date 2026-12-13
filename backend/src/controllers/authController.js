import { User } from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import { signToken } from '../utils/token.js';

const session = (user) => ({ token: signToken(user._id), user });

export async function register(req, res) {
  // A repeated email is rejected by the unique index and reported as 409.
  const user = await User.create(req.body);
  res.status(201).json({ success: true, data: session(user) });
}

export async function login(req, res) {
  const user = await User.findOne({ email: req.body.email }).select('+password');
  // Same message for both cases, so nobody can probe which emails are registered here.
  if (!user || !(await user.matchesPassword(req.body.password))) {
    throw new AppError(401, 'Incorrect email or password');
  }
  res.json({ success: true, data: session(user) });
}

export function getMe(req, res) {
  res.json({ success: true, data: { user: req.user } });
}

export async function updateMe(req, res) {
  req.user.name = req.body.name;
  await req.user.save();
  res.json({ success: true, data: { user: req.user } });
}

export async function changePassword(req, res) {
  const user = await User.findById(req.user._id).select('+password');
  if (!(await user.matchesPassword(req.body.currentPassword))) {
    // 400, not 401: the session is fine, only this field is wrong.
    throw new AppError(400, 'Current password is incorrect');
  }
  user.password = req.body.newPassword;
  await user.save();
  // Old tokens are now rejected, so hand back a fresh one.
  res.json({ success: true, data: session(user) });
}
