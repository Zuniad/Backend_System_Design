require('dotenv').config();
const app = require('./app');
const prisma = require('./config/db');
const logger = require('./config/logger');
const redisClient = require('./config/redis');

const PORT = process.env.PORT || 8000;

let server;

const startServer = async () => {
  try {
    // Attempt DB connection
    await prisma.$connect();
    logger.info('Connected to PostgreSQL (Neon DB)');
    
    server = app.listen(PORT, () => {
      logger.info(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
    });
  } catch (error) {
    logger.error({ err: error }, 'Failed to start server');
    process.exit(1);
  }
};

startServer();

// --- Graceful Shutdown Management ---
const unexpectedErrorHandler = (error) => {
  logger.error(error);
  if (server) {
    server.close(() => {
      logger.info('Server closed gracefully');
      process.exit(1);
    });
  } else {
    process.exit(1);
  }
};

process.on('uncaughtException', unexpectedErrorHandler);
process.on('unhandledRejection', unexpectedErrorHandler);

process.on('SIGTERM', () => {
  logger.info('SIGTERM received, shutting down gracefully...');
  if (server) {
    server.close(() => logger.info('Server closed.'));
  }
});
