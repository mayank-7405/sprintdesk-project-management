import { createApp } from './app.js';
import { connectDB, disconnectDB } from './config/db.js';
import { env } from './config/env.js';

async function start() {
  await connectDB(env.MONGODB_URI);
  console.log('MongoDB connected');

  const app = createApp({ clientOrigin: env.CLIENT_ORIGIN, logRequests: env.NODE_ENV !== 'test' });
  const server = app.listen(env.PORT, (error) => {
    if (error) throw error;
    console.log(`API listening on http://localhost:${env.PORT}`);
  });

  const shutdown = () => server.close(() => disconnectDB().then(() => process.exit(0)));
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

start().catch((error) => {
  console.error(`Could not start the server: ${error.message}`);
  process.exit(1);
});
