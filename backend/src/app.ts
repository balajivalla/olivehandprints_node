
import cookieParser from "cookie-parser";

import express from "express";

import cors from "cors";

import helmet from "helmet";

import morgan from "morgan";

import { env } from "./config/env.js";

import apiRoutes from "./routes/index.js";

import {
  notFoundHandler,
} from "./middleware/not-found.middleware.js";

import {
  errorHandler,
} from "./middleware/error.middleware.js";

import {
  validateOrigin,
} from "./middleware/origin.middleware.js";

const app = express();

// Disable Express identification
app.disable("x-powered-by");

// Security headers
app.use(helmet());

// CORS configuration
app.use(
  cors({
    origin: env.FRONTEND_URL,

    credentials: true,
  })
);

// Request logging
app.use(morgan("dev"));

// Parse JSON requests
app.use(
  express.json({
    limit: "1mb",
  })
);

// Parse URL-encoded requests
app.use(
  express.urlencoded({
    extended: true,

    limit: "1mb",
  })
);

// Parse authentication cookies
app.use(cookieParser());

// Validate request origin
app.use(validateOrigin);

// Prevent caching authentication responses
app.use(
  "/api/auth",
  (_req, res, next) => {
    res.setHeader(
      "Cache-Control",
      "no-store"
    );

    next();
  }
);

// Main API routes
app.use(
  "/api",
  apiRoutes
);

// Handle invalid routes
app.use(notFoundHandler);

// Global error handler
app.use(errorHandler);

export default app;