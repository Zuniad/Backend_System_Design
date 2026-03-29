const logger = require('../config/logger');

const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal Server Error';

  // Zod Validation Error handling
  if (err.name === 'ZodError') {
    statusCode = 400;
    message = err.errors.map(e => `${e.path.join('.')}: ${e.message}`).join(', ');
  }

  // Prisma unique constraint violation
  if (err.code === 'P2002') {
    statusCode = 409;
    message = 'Duplicate field value entered';
  }

  // CSRF token validation failure
  if (err.code === 'EBADCSRFTOKEN') {
    statusCode = 403;
    message = 'Form tampered with (CSRF format mismatch)';
  }

  if (process.env.NODE_ENV !== 'test') {
    logger.error({ err, path: req.path, method: req.method });
  }

  res.status(statusCode).json({
    status: 'error',
    statusCode,
    message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};

module.exports = errorHandler;
