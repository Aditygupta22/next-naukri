import { sendError } from '../utils/response.js';
import env from '../config/env.js';

export const notFound = (req, res, next) => {
  sendError(res, {
    statusCode: 404,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
};

export const errorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal server error';
  const isServerError = statusCode >= 500;

  if (env.nodeEnv === 'development' || isServerError) {
    console.error(err);
  }

  if (err.name === 'SequelizeUniqueConstraintError') {
    return sendError(res, {
      statusCode: 409,
      message: 'Resource already exists',
      errors: err.errors?.map((e) => e.message) || [],
    });
  }

  if (err.name === 'SequelizeValidationError') {
    return sendError(res, {
      statusCode: 400,
      message: 'Validation failed',
      errors: err.errors?.map((e) => e.message) || [],
    });
  }

  if (err.name === 'JsonWebTokenError') {
    return sendError(res, { statusCode: 401, message: 'Invalid token' });
  }

  if (err.name === 'TokenExpiredError') {
    return sendError(res, { statusCode: 401, message: 'Token expired' });
  }

  if (err.code === 'LIMIT_FILE_SIZE') {
    return sendError(res, { statusCode: 400, message: 'Uploaded file is too large' });
  }

  return sendError(res, {
    statusCode,
    message: env.isProd && isServerError ? 'Internal server error' : message,
    errors: env.isProd && isServerError ? [] : err.errors || [],
  });
};
