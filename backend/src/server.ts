import { app } from './app';
import { env } from './config/env';
import { getFirebaseAdmin } from './config/firebase';
import { logger } from './utils/logger';

function startServer() {
  // Attempt optional Firebase Admin initialization (gracefully skipped if unconfigured)
  getFirebaseAdmin();

  const server = app.listen(env.PORT, () => {
    logger.info(`Synapse backend listening on http://localhost:${env.PORT} (${env.NODE_ENV})`);
  });

  const shutdown = (signal: string) => {
    logger.info(`Received ${signal}. Closing server gracefully...`);
    server.close(() => {
      logger.info('Server closed.');
      process.exit(0);
    });
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

startServer();
