import { createApp } from './app.js';
import { config } from './config.js';
import { logger } from './logger.js';

const app = createApp();

// On cPanel/Passenger the port is injected via PORT; fall back to API_PORT locally.
const port = process.env.PORT ? Number(process.env.PORT) : config.API_PORT;

const server = app.listen(port, () => {
  logger.info(`DewRoute API listening on port ${port}`);
});

const shutdown = (signal: string) => {
  logger.info(`${signal} received, shutting down`);
  server.close(() => process.exit(0));
};
process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
