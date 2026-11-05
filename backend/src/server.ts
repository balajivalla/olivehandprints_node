import "dotenv/config";

import app from "./app.js";

import { env } from "./config/env.js";
import { prisma } from "./config/database.js";

const startServer = async (): Promise<void> => {
  try {
    // Connect to PostgreSQL
    await prisma.$connect();

    console.log("PostgreSQL connected successfully");

    // Start Express server
    const server = app.listen(env.PORT, () => {
      console.log(
        `Server running at http://localhost:${env.PORT}`
      );

      console.log(`Environment: ${env.NODE_ENV}`);
    });

    // Graceful shutdown
    const shutdown = async (signal: string) => {
      console.log(`${signal} received. Shutting down...`);

      server.close(async () => {
        try {
          await prisma.$disconnect();

          console.log("Database disconnected");

          process.exit(0);
        } catch (error) {
          console.error("Shutdown error:", error);

          process.exit(1);
        }
      });
    };

    process.on("SIGINT", () => shutdown("SIGINT"));

    process.on("SIGTERM", () => shutdown("SIGTERM"));
  } catch (error) {
    console.error("Unable to start server:", error);

    await prisma.$disconnect();

    process.exit(1);
  }
};

startServer();