import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

// Load environment variables from .env file — must happen before any env var is read
dotenv.config();

import healthRouter from './routes/health.routes.js';
import authRouter from './routes/auth.routes.js';
import productRouter from './routes/product.routes.js';
import inventoryRouter from './routes/inventory.routes.js';
import orderRouter from './routes/order.routes.js';
import analyticsRouter from './routes/analytics.routes.js';

const app = express();

// ─── Middleware ───────────────────────────────────────────────

// Parse incoming JSON request bodies
app.use(express.json());

// CORS — allow requests from the configured frontend origin (CLIENT_URL).
// In development Vite auto-increments the port (5173 → 5174 if busy),
// so we allow both typical local ports. Production always uses CLIENT_URL.
const allowedOrigins = process.env.NODE_ENV === 'production'
  ? [process.env.CLIENT_URL]
  : [
      process.env.CLIENT_URL,
      'http://localhost:5173',
      'http://localhost:5174'
    ].filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (curl, Postman, server-to-server)
      if (!origin) return callback(null, true);
      if (allowedOrigins.includes(origin)) return callback(null, true);
      callback(new Error(`CORS: origin ${origin} not allowed`));
    },
    credentials: true,
  })
);

// ─── Routes ──────────────────────────────────────────────────
app.use('/api/health', healthRouter);
app.use('/api/auth', authRouter);
app.use('/api/products', productRouter);
app.use('/api/inventory', inventoryRouter);
app.use('/api/orders', orderRouter);
app.use('/api/analytics', analyticsRouter);

// ─── 404 Handler ─────────────────────────────────────────────
// Catches any request that doesn't match a defined route
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

export default app;

