import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { sendEmail } from '../utils/sendEmail.js';
import {
  verifyTemplate,
  verifiedSuccessTemplate,
  resetPasswordTemplate,
  passwordChangedTemplate,
} from '../utils/emailTemplates.js';

const sha256 = (v) => crypto.createHash('sha256').update(v).digest('hex');

export function signToken(userId) {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: '1d' });
}

// export function setAuthCookie(res, token) {
//   res.cookie('token', token, {
//     httpOnly: true,
//     secure: process.env.NODE_ENV === 'production',
//     sameSite: 'lax',
//     maxAge: 24 * 60 * 60 * 1000,
//   });
// }
export function setAuthCookie(res, token) {
  res.cookie('token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    maxAge: 24 * 60 * 60 * 1000,
    path: '/',
  });
}

export async function register(req, res) {
  const { name, email, password } = req.body; // Never read "role" here
  const normalizedEmail = email.toLowerCase().trim();

  if (await User.findOne({ email: normalizedEmail })) {
    return res.status(409).json({ message: 'Email already registered' });
  }

  const raw = crypto.randomBytes(32).toString('hex');
  const hashedPassword = await bcrypt.hash(password, 12);

  await User.create({
    name: name.trim(),
    email: normalizedEmail,
    password: hashedPassword,
    role: 'user',
    isVerified: false,
    isActive: true,
    verifyTokenHash: sha256(raw),
    verifyTokenExpires: new Date(Date.now() + 24 * 60 * 60 * 1000),
  });

  const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
  const link = `${clientUrl}/verify-email/${raw}`;
  await sendEmail({ to: normalizedEmail, ...verifyTemplate(name, link) });

  return res.status(201).json({ message: 'Check your email to verify' });
}

export async function verifyEmail(req, res) {
  const tokenHash = sha256(req.params.token);
  const user = await User.findOne({
    verifyTokenHash: tokenHash,
    verifyTokenExpires: { $gt: new Date() },
  });

  if (!user) {
    return res
      .status(400)
      .json({ message: 'Verification link is invalid or expired' });
  }

  user.isVerified = true;
  user.verifyTokenHash = undefined;
  user.verifyTokenExpires = undefined;
  await user.save();

  await sendEmail({ to: user.email, ...verifiedSuccessTemplate(user.name) });

  return res.json({ message: 'Email verified successfully' });
}

export async function resendVerification(req, res) {
  const normalizedEmail = req.body.email.toLowerCase().trim();
  const user = await User.findOne({ email: normalizedEmail });

  if (user && !user.isVerified) {
    const raw = crypto.randomBytes(32).toString('hex');
    user.verifyTokenHash = sha256(raw);
    user.verifyTokenExpires = new Date(Date.now() + 24 * 60 * 60 * 1000);
    await user.save();

    const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
    const link = `${clientUrl}/verify-email/${raw}`;
    await sendEmail({ to: user.email, ...verifyTemplate(user.name, link) });
  }

  return res.json({
    message:
      'If that account exists and is unverified, a verification link has been sent',
  });
}

export async function login(req, res) {
  const { email, password } = req.body;
  const user = await User.findOne({ email: email.toLowerCase().trim() }).select(
    '+password'
  );

  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }

  if (!user.isVerified) {
    return res.status(403).json({ message: 'Verify your email first' });
  }

  if (!user.isActive) {
    return res.status(403).json({ message: 'Account deactivated' });
  }

  const token = signToken(user._id);
  setAuthCookie(res, token);

  return res.json({
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone,
      address: user.address,
    },
  });
}

// export async function logout(_req, res) {
//   res.clearCookie('token', {
//     httpOnly: true,
//     secure: process.env.NODE_ENV === 'production',
//     sameSite: 'lax',
//   });
//   return res.json({ message: 'Logged out' });
// }
export async function logout(_req, res) {
  res.clearCookie('token', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    path: '/',
  });

  return res.json({ message: 'Logged out' });
}
export async function forgotPassword(req, res) {
  const normalizedEmail = req.body.email.toLowerCase().trim();
  const user = await User.findOne({ email: normalizedEmail });

  if (user && user.isActive) {
    const raw = crypto.randomBytes(32).toString('hex');
    user.resetTokenHash = sha256(raw);
    user.resetTokenExpires = new Date(Date.now() + 15 * 60 * 1000);
    await user.save();

    const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
    const link = `${clientUrl}/reset-password/${raw}`;
    await sendEmail({ to: user.email, ...resetPasswordTemplate(user.name, link) });
  }

  // Same response whether or not the account exists
  return res.json({
    message:
      'If an account with that email exists, a password reset link has been sent',
  });
}

export async function resetPassword(req, res) {
  const tokenHash = sha256(req.params.token);
  const user = await User.findOne({
    resetTokenHash: tokenHash,
    resetTokenExpires: { $gt: new Date() },
  });

  if (!user) {
    return res.status(400).json({ message: 'Reset link is invalid or expired' });
  }

  user.password = await bcrypt.hash(req.body.password, 12);
  user.resetTokenHash = undefined;
  user.resetTokenExpires = undefined;
  user.passwordChangedAt = new Date();
  await user.save();

  await sendEmail({ to: user.email, ...passwordChangedTemplate(user.name) });

  return res.json({ message: 'Password reset successful. Please log in.' });
}
