import { createApp } from './app';
import { assertRequiredEnv, env } from './config/env';
import { prisma } from './config/prisma';

const startServer = async () => {
  assertRequiredEnv();

  const app = createApp();
  const server = app.listen(env.port, '0.0.0.0', () => {
    console.log(
      `[Sri Ganesh Jewellery API] Listening on http://0.0.0.0:${env.port} (${env.nodeEnv})`
    );
  });

  const shutdown = async (signal: string) => {
    console.log(`[Sri Ganesh Jewellery API] ${signal} received. Shutting down gracefully...`);
    server.close(async () => {
      await prisma.$disconnect();
      process.exit(0);
    });
  };

  process.on('SIGTERM', () => void shutdown('SIGTERM'));
  process.on('SIGINT', () => void shutdown('SIGINT'));
};

startServer().catch(async (err) => {
  console.error('[Sri Ganesh Jewellery API] Failed to start server:', err);
  await prisma.$disconnect();
  process.exit(1);
});
