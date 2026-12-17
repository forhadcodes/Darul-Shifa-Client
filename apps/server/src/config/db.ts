import { MongoClient, type Db } from 'mongodb';
import { env } from './env.ts';

let client: MongoClient | null = null;

/** Single MongoClient shared by the whole server process. */
export async function connectDB(): Promise<void> {
  if (client) return;
  const next = new MongoClient(env.DATABASE_URL, { serverSelectionTimeoutMS: 5000 });
  try {
    await next.connect();
    await next.db().command({ ping: 1 });
    client = next;
    console.log('MongoDB connected');
  } catch (err) {
    await next.close();
    throw err;
  }
}

export async function disconnectDB(): Promise<void> {
  await client?.close();
  client = null;
}

export function getMongoClient(): MongoClient {
  if (!client) throw new Error('Database is not connected. Call connectDB() first.');
  return client;
}

export function getDb(): Db {
  return getMongoClient().db();
}
