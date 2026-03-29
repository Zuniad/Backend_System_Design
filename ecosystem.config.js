module.exports = {
  apps: [
    {
      name: 'saas-backend-api',
      script: 'src/server.js',
      instances: 'max', // Spawns as many instances as there are CPU cores
      exec_mode: 'cluster', // Enables Node.js clustering for high concurrency
      env: {
        NODE_ENV: 'development',
      },
      env_production: {
        NODE_ENV: 'production',
        PORT: 8000,
      },
      // Logs configuration (pairs with Pino)
      log_date_format: 'YYYY-MM-DD HH:mm Z',
      error_file: 'logs/err.log',
      out_file: 'logs/out.log',
      merge_logs: true,
      time: true,
    },
  ],
};
