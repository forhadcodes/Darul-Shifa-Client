import { app } from './app.ts';
import { connectDB, disconnectDB } from './config/db.ts';
import { env } from './config/env.ts';
import { createIndexes } from './db/indexes.ts';
import { startHoldCleaner } from './services/holdCleaner.ts';

async function main(): Promise<void> {
  // Start listening even if Atlas is unreachable; /api/health reports db: disconnected.
  let dbReady = false;
  try {
    await connectDB();
    await createIndexes();
    dbReady = true;
  } catch (err) {
    console.warn('MongoDB unavailable — starting without database:', err instanceof Error ? err.message : err);
  }

  const holdTimer = dbReady ? startHoldCleaner() : null;

  const server = app.listen(env.PORT, () => {
    if (dbReady) {
      console.log('Darul Shifa Doctor Portal is Running Successfully');
    } else {
      console.warn('Darul Shifa Doctor Portal is running without a database connection');
    }
    console.log(`Darul Shifa server listening on port ${env.PORT}`);
  });

  const shutdown = async (): Promise<void> => {
    server.close();
    if (holdTimer) clearInterval(holdTimer);
    await disconnectDB();
    process.exit(0);
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

main().catch((err: unknown) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
