import express, { Application } from 'express';
import cookieParser from 'cookie-parser';
import authRouter from '../../auth';

/**
 * Creates a minimal Express app that mounts only the auth router.
 * This avoids spinning up the WebSocket server or connecting to MongoDB.
 */
export const buildApp = (): Application => {
  const app = express();
  app.use(express.json());
  app.use(cookieParser());
  app.use('/api/auth', authRouter);
  return app;
};
