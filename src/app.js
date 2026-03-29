const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const csurf = require('csurf');
const { apiLimiter } = require('./middleware/rateLimiter');
const errorHandler = require('./middleware/errorHandler');
const authRoutes = require('./modules/auth/auth.routes');

const app = express();

// Security HTTP headers
app.use(helmet());

// Cross-Origin Resource Sharing (Strict Policy)
app.use(cors({
  origin: process.env.CORS_ORIGIN,
  credentials: true, // Allow cookies
}));

// Parsers
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));
app.use(cookieParser());

// Anti-CSRF Middleware
const csrfProtection = csurf({ 
  cookie: { 
    httpOnly: true, 
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'strict' : 'lax'
  } 
});

// Protect all routes with CSRF (exclude APIs that don't need it if necessary)
app.use(csrfProtection);

// Global Rate Limiting
app.use('/api', apiLimiter);

// Routes mounting
app.use('/api/v1/auth', authRoutes);

// Health check endpoint
app.get('/health', (req, res) => res.status(200).json({ status: 'UP' }));

// 404 handler
app.use((req, res, next) => {
  res.status(404).json({ status: 'error', message: `Route ${req.originalUrl} not found` });
});

// Centralized Global Error Handler
app.use(errorHandler);

module.exports = app;
