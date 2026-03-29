const express = require('express');
const { register, login, refresh, logout, getCsrfToken } = require('./auth.controller');
const { registerSchema, loginSchema } = require('./auth.validation');
const { authLimiter } = require('../../middleware/rateLimiter');
const { protect } = require('../../middleware/auth.middleware');

// Zod Validation Wrapper Middleware
const validate = (schema) => (req, res, next) => {
  try {
    schema.parse({ body: req.body, query: req.query, params: req.params });
    next();
  } catch (err) {
    next(err);
  }
};

const router = express.Router();

router.get('/csrf-token', getCsrfToken);
router.post('/register', authLimiter, validate(registerSchema), register);
router.post('/login', authLimiter, validate(loginSchema), login);
router.post('/refresh', refresh);
router.post('/logout', protect, logout);

module.exports = router;
