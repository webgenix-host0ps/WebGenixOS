import http from 'http';
import app from './app';
import config from '@config/index';
import { connectDatabase } from '@database/index';
import logger from '@utils/logger';
import { initSocketIO } from '@utils/socket';

async function startServer(): Promise<void> {
  try {
    await connectDatabase();

    const server = http.createServer(app);
    initSocketIO(server);

    server.listen(config.port, () => {
      logger.info(`CompanyOS API server started on port ${config.port}`);
      logger.info(`Environment: ${config.env}`);
      logger.info(`API Prefix: ${config.apiPrefix}`);
      logger.info('WebSocket server initialized');
    });
  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
}

process.on('unhandledRejection', (reason: Error) => {
  logger.error('Unhandled Rejection:', reason);
});

process.on('uncaughtException', (error: Error) => {
  logger.error('Uncaught Exception:', error);
  process.exit(1);
});

process.on('SIGTERM', async () => {
  logger.info('SIGTERM received. Shutting down gracefully...');
  process.exit(0);
});

startServer();
