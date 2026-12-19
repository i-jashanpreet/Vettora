import app from './app.js';
import env from './config/env.js';
import { connectDatabase } from './config/db.js';

async function startServer() {
  await connectDatabase();

  const server = app.listen(env.port, () => {
    console.log(`[Vettora] API server running on http://localhost:${env.port} (${env.nodeEnv})`);
  });

  const shutdown = (signal) => {
    console.log(`[Vettora] Received ${signal}. Shutting down gracefully...`);
    server.close(() => {
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

startServer();
