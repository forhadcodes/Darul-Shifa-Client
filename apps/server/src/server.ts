import { app } from './app.ts';
import { connectDB, disconnectDB } from './config/db.ts';
import { env } from './config/env.ts';
import { createIndexes } from './db/indexes.ts';

async function main(): Promise<void> {
  // Start listening even if Atlas is unreachable; /api/health reports db: disconnected.
  try {
    await connectDB();
    await createIndexes();
  } catch (err) {
    console.warn('MongoDB unavailable — starting without database:', err instanceof Error ? err.message : err);
  }

  const server = app.listen(env.PORT, () => {
    console.log(`Darul Shifa server listening on port ${env.PORT}`);
  });

  const shutdown = async (): Promise<void> => {
    server.close();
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
