import 'dotenv/config';
import express, { Application } from 'express';
import cookieParser from 'cookie-parser';
import http from 'http';

import connectDB from './models';
import { corsMiddleware } from './middleware';
import authRouter from './auth';
import { createWebSocketServer } from './rooms';

const PORT = process.env.PORT ?? 5000;
const WS_PORT = 8080;

const app: Application = express();

// Middleware
app.use(corsMiddleware);
app.use(express.json());
app.use(cookieParser());

// Routes
app.use('/api/auth', authRouter);

// Database
connectDB();

// WebSocket server
createWebSocketServer(WS_PORT);

// HTTP server
const server = http.createServer(app);
server.listen(PORT, () => {
  console.log(`HTTP server running on port ${PORT}`);
  console.log(`WebSocket server running on port ${WS_PORT}`);
});
