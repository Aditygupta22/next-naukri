import asyncHandler from '../utils/asyncHandler.js';
import ApiError from '../utils/ApiError.js';
import { verifyToken } from '../utils/jwt.js';
import { User, SeekerProfile, EmployerProfile } from '../models/index.js';

export const authenticate = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization;

  if (!header || !header.startsWith('Bearer ')) {
    throw new ApiError(401, 'Authentication required');
  }

  const token = header.split(' ')[1];
  const decoded = verifyToken(token);

  const user = await User.findByPk(decoded.id, {
    include: [
      { model: SeekerProfile, as: 'seekerProfile' },
      { model: EmployerProfile, as: 'employerProfile' },
    ],
  });

  if (!user) {
    throw new ApiError(401, 'User not found');
  }

  if (user.status === 'blocked') {
    throw new ApiError(403, 'Account is blocked');
  }

  req.user = user;
  next();
});

export const authorize = (...roles) =>
  asyncHandler(async (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      throw new ApiError(403, 'You do not have permission to perform this action');
    }
    next();
  });
