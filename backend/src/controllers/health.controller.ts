import type { Request, Response } from "express";

import { prisma } from "../config/database.js";

export const checkHealth = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    await prisma.$queryRaw`SELECT 1`;

    res.status(200).json({
      success: true,
      message: "Olive Handprints E-commerce API is running",
      database: "connected",
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Database health check failed:", error);

    res.status(503).json({
      success: false,
      message:
        "API is running, but the database is unavailable",
      database: "disconnected",
      timestamp: new Date().toISOString(),
    });
  }
};