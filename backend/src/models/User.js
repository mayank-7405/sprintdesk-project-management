import bcrypt from 'bcrypt';
import mongoose from 'mongoose';

const SALT_ROUNDS = 12;

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 60 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    // `select: false` keeps the hash out of every query unless it is asked for.
    password: { type: String, required: true, select: false },
    passwordChangedAt: { type: Date, select: false },
  },
  { timestamps: true },
);

// Hash here, so no code path can save a plain-text password through save() or create().
userSchema.pre('save', async function hashPassword() {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, SALT_ROUNDS);
  if (!this.isNew) this.passwordChangedAt = new Date();
});

userSchema.methods.matchesPassword = function matchesPassword(candidate) {
  return bcrypt.compare(candidate, this.password);
};

// What leaves the server when a user is turned into JSON.
userSchema.set('toJSON', {
  transform: (doc, user) => ({
    _id: user._id,
    name: user.name,
    email: user.email,
    createdAt: user.createdAt,
  }),
});

export const User = mongoose.model('User', userSchema);
