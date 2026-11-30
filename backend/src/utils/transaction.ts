import { Prisma } from "../generated/prisma/client.js";

import { prisma } from "../config/database.js";

import { CommerceError } from "./commerce-error.js";

export async function runCommerceTransaction<T>(
  callback: (
    tx: Prisma.TransactionClient
  ) => Promise<T>
): Promise<T> {
  const maxAttempts = 3;

  for (
    let attempt = 1;
    attempt <= maxAttempts;
    attempt++
  ) {
    try {
      return await prisma.$transaction(
        callback,
        {
          isolationLevel:
            Prisma.TransactionIsolationLevel
              .Serializable,
        }
      );
    } catch (error) {
      const isRetryable =
        error instanceof
          Prisma.PrismaClientKnownRequestError &&
        (
          error.code === "P2034" ||
          error.code === "P2002"
        );

      if (!isRetryable) {
        throw error;
      }

      if (attempt === maxAttempts) {
        throw new CommerceError(
          409,
          "CONCURRENT_UPDATE",
          "Your shopping data changed. Please try again."
        );
      }

      await new Promise<void>((resolve) =>
        setTimeout(resolve, attempt * 50)
      );
    }
  }

  throw new Error("Transaction failed.");
}