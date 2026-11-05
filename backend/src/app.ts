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

const app = express();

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
app.use(express.json());

// Parse URL-encoded requests
app.use(express.urlencoded({ extended: true }));

app.use(cookieParser());

// Main API routes
app.use("/api", apiRoutes);

// Handle invalid routes
app.use(notFoundHandler);

// Global error handler
app.use(errorHandler);

export default app;