import { body } from 'express-validator';
import User, { isPasswordWithinBcryptLimit } from '../models/User.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { createToken } from '../utils/token.js';

export const registerRules = [
  body('name').trim().isLength({ min: 2, max: 60 }).withMessage('Name must contain 2–60 characters.'),
  body('email').trim().isEmail().withMessage('Enter a valid email address.'),
  body('password')
    .isLength({ min: 8 }).withMessage('Password must contain at least 8 characters.')
    .custom(isPasswordWithinBcryptLimit).withMessage('Password must be no more than 72 UTF-8 bytes.')
];
export const loginRules = [
  body('email').trim().isEmail().withMessage('Enter a valid email address.'),
  body('password')
    .notEmpty().withMessage('Password is required.')
    .bail()
    .custom(isPasswordWithinBcryptLimit).withMessage('Password must be no more than 72 UTF-8 bytes.')
];

export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  const normalizedEmail = email.toLowerCase().trim();
  if (await User.exists({ email: normalizedEmail })) return res.status(409).json({ message: 'An account with this email already exists.' });
  const user = await User.create({ name, email: normalizedEmail, password });
  return res.status(201).json({ token: createToken(user._id), user: { id: user._id, name: user.name, email: user.email } });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
  if (!user || !(await user.comparePassword(password))) return res.status(401).json({ message: 'Email or password is incorrect.' });
  return res.json({ token: createToken(user._id), user: { id: user._id, name: user.name, email: user.email } });
});

export const me = asyncHandler(async (req, res) => {
  res.json({ user: { id: req.user._id, name: req.user.name, email: req.user.email } });
});
