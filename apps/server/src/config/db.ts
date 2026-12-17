import { MongoClient, type Db } from 'mongodb';
import { env } from './env.js';

let client: MongoClient | null = null;

/** Single MongoClient shared by the whole server process. */
export async function connectDB(): Promise<void> {
  if (client) return;
  client = new MongoClient(env.DATABASE_URL);
  await client.connect();
  await client.db().command({ ping: 1 });
  console.log('MongoDB connected');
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
