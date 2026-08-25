import jwt from 'jsonwebtoken';
import env from '../config/env.js';

export const signToken = (payload) =>
  jwt.sign(payload, env.jwt.secret, { expiresIn: env.jwt.expiresIn });

export const verifyToken = (token) => jwt.verify(token, env.jwt.secret);

export const generateOtp = () => String(Math.floor(100000 + Math.random() * 900000));
