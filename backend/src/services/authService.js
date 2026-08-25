import crypto from 'crypto';
import ApiError from '../utils/ApiError.js';
import { hashPassword, comparePassword } from '../utils/hash.js';
import { signToken, generateOtp } from '../utils/jwt.js';
import { User, SeekerProfile, EmployerProfile } from '../models/index.js';

const OTP_TTL_MS = 10 * 60 * 1000;
const RESET_TTL_MS = 30 * 60 * 1000;

const getUserWithProfiles = async (userId) =>
  User.findByPk(userId, {
    include: [
      { model: SeekerProfile, as: 'seekerProfile' },
      { model: EmployerProfile, as: 'employerProfile' },
    ],
  });

const issueAuthPayload = async (user) => {
  const fullUser = await getUserWithProfiles(user.id);
  const token = signToken({
    id: fullUser.id,
    email: fullUser.email,
    role: fullUser.role,
  });

  return {
    token,
    user: fullUser,
  };
};

const assignOtp = async (user) => {
  const otp = generateOtp();
  await user.update({
    otp,
    otpExpiresAt: new Date(Date.now() + OTP_TTL_MS),
  });

  // Phase 1: log OTP to console (email service in later polish)
  console.log(`[NextNaukri OTP] ${user.email} => ${otp}`);
  return otp;
};

export const registerUser = async ({ email, password, role, firstName, lastName, companyName }) => {
  const existing = await User.unscoped().findOne({ where: { email } });
  if (existing) {
    throw new ApiError(409, 'Email is already registered');
  }

  if (role === 'seeker' && (!firstName || !lastName)) {
    throw new ApiError(400, 'First name and last name are required for seekers');
  }

  if (role === 'employer' && !companyName) {
    throw new ApiError(400, 'Company name is required for employers');
  }

  const hashed = await hashPassword(password);
  const status = role === 'employer' ? 'pending' : 'active';

  const user = await User.create({
    email,
    password: hashed,
    role,
    status,
    isEmailVerified: false,
  });

  if (role === 'seeker') {
    await SeekerProfile.create({
      userId: user.id,
      firstName,
      lastName,
    });
  }

  if (role === 'employer') {
    await EmployerProfile.create({
      userId: user.id,
      companyName,
      contactEmail: email,
      approvalStatus: 'pending',
    });
  }

  await assignOtp(user);
  return issueAuthPayload(user);
};

export const loginUser = async ({ email, password }) => {
  const user = await User.unscoped().findOne({ where: { email } });
  if (!user) {
    throw new ApiError(401, 'Invalid email or password');
  }

  const matched = await comparePassword(password, user.password);
  if (!matched) {
    throw new ApiError(401, 'Invalid email or password');
  }

  if (user.status === 'blocked') {
    throw new ApiError(403, 'Account is blocked');
  }

  if (!user.isEmailVerified) {
    await assignOtp(user);
  }

  return issueAuthPayload(user);
};

export const verifyOtp = async ({ email, otp }) => {
  const user = await User.unscoped().findOne({ where: { email } });
  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  if (!user.otp || !user.otpExpiresAt || user.otp !== otp) {
    throw new ApiError(400, 'Invalid OTP');
  }

  if (new Date() > new Date(user.otpExpiresAt)) {
    throw new ApiError(400, 'OTP has expired');
  }

  await user.update({
    isEmailVerified: true,
    otp: null,
    otpExpiresAt: null,
  });

  return issueAuthPayload(user);
};

export const resendOtp = async ({ email }) => {
  const user = await User.unscoped().findOne({ where: { email } });
  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  if (user.isEmailVerified) {
    throw new ApiError(400, 'Email is already verified');
  }

  await assignOtp(user);
  return { email: user.email };
};

export const forgotPassword = async ({ email }) => {
  const user = await User.unscoped().findOne({ where: { email } });
  if (!user) {
    // Do not reveal whether email exists
    return { message: 'If the email exists, a reset link has been generated' };
  }

  const resetToken = crypto.randomBytes(32).toString('hex');
  await user.update({
    resetToken,
    resetTokenExpiresAt: new Date(Date.now() + RESET_TTL_MS),
  });

  console.log(`[NextNaukri Reset Token] ${email} => ${resetToken}`);
  return { message: 'If the email exists, a reset link has been generated', resetToken };
};

export const resetPassword = async ({ token, password }) => {
  const user = await User.unscoped().findOne({ where: { resetToken: token } });
  if (!user || !user.resetTokenExpiresAt || new Date() > new Date(user.resetTokenExpiresAt)) {
    throw new ApiError(400, 'Invalid or expired reset token');
  }

  const hashed = await hashPassword(password);
  await user.update({
    password: hashed,
    resetToken: null,
    resetTokenExpiresAt: null,
  });

  return { message: 'Password reset successful' };
};

export const changePassword = async (userId, { currentPassword, newPassword }) => {
  const user = await User.unscoped().findByPk(userId);
  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  const matched = await comparePassword(currentPassword, user.password);
  if (!matched) {
    throw new ApiError(400, 'Current password is incorrect');
  }

  const hashed = await hashPassword(newPassword);
  await user.update({ password: hashed });
  return { message: 'Password changed successfully' };
};

export const getSession = async (userId) => getUserWithProfiles(userId);
