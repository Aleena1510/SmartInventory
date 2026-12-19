import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import { sendEmail } from '../utils/sendEmail.js';
import { passwordChangedTemplate } from '../utils/emailTemplates.js';
import { setAuthCookie, signToken } from './auth.controller.js';

export async function getMe(req, res) {
  const u = req.user;
  return res.json({
    id: u._id,
    name: u.name,
    email: u.email,
    role: u.role,
    phone: u.phone,
    address: u.address,
    isVerified: u.isVerified,
    isActive: u.isActive,
    createdAt: u.createdAt,
  });
}

export async function updateMe(req, res) {
  const { name, phone, address } = req.body;
  const user = await User.findByIdAndUpdate(
    req.user._id,
    {
      name: name.trim(),
      phone: phone !== undefined ? phone.trim() : req.user.phone,
      address: address !== undefined ? address.trim() : req.user.address,
    },
    { new: true, runValidators: true }
  );

  return res.json({
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    phone: user.phone,
    address: user.address,
  });
}

export async function changePassword(req, res) {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+password');

  if (!user || !(await bcrypt.compare(currentPassword, user.password))) {
    return res.status(400).json({ message: 'Current password is incorrect' });
  }

  user.password = await bcrypt.hash(newPassword, 12);
  user.passwordChangedAt = new Date();
  await user.save();

  await sendEmail({ to: user.email, ...passwordChangedTemplate(user.name) });

  // Issue a fresh cookie so the current user stays logged in while older sessions are invalidated
  const token = signToken(user._id);
  setAuthCookie(res, token);

  return res.json({ message: 'Password updated successfully' });
}
