import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

export const MAX_PASSWORD_BYTES = 72;
export const isPasswordWithinBcryptLimit = password =>
  typeof password === 'string' && Buffer.byteLength(password, 'utf8') <= MAX_PASSWORD_BYTES;

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, minlength: 2, maxlength: 60 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 120 },
  password: {
    type: String,
    required: true,
    minlength: 8,
    select: false,
    validate: {
      validator: isPasswordWithinBcryptLimit,
      message: `Password must be no more than ${MAX_PASSWORD_BYTES} UTF-8 bytes.`
    }
  }
}, { timestamps: true });

userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 12);
});

userSchema.methods.comparePassword = function (candidate) {
  if (!isPasswordWithinBcryptLimit(candidate)) return false;
  return bcrypt.compare(candidate, this.password);
};

export default mongoose.model('User', userSchema);
