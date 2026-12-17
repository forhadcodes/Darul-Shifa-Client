import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import { getDb } from './config/db.ts';
import { env } from './config/env.ts';
import { errorHandler, notFound } from './middleware/error.ts';
import { authCheckRouter } from './routes/authCheck.routes.ts';
import { doctorsRouter } from './routes/doctors.routes.ts';

export const app = express();

app.use(helmet());
app.use(cors({ origin: env.CLIENT_URL, credentials: true }));
app.use(express.json({ limit: '1mb' }));
app.use(morgan(env.NODE_ENV === 'production' ? 'combined' : 'dev'));

app.get('/api/health', async (_req, res) => {
  try {
    await getDb().command({ ping: 1 });
    res.json({ status: 'ok', db: 'connected' });
  } catch {
    res.json({ status: 'ok', db: 'disconnected' });
  }
});

app.use(authCheckRouter);
app.use(doctorsRouter);

app.use(notFound);
app.use(errorHandler);
