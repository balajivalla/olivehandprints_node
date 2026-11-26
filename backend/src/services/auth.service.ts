
import jwt from "jsonwebtoken";

import { prisma } from "../config/database.js";
import { env } from "../config/env.js";

import {
  Prisma,
} from "../generated/prisma/client.js";

import type {
  RegisterInput,
} from "../validators/auth.validator.js";

import {
  hashPassword,
  comparePassword,
} from "../utils/password.js";

import {
  generateAccessToken,
  generateRefreshToken,
  hashToken,
  getTokenExpiresAt,
} from "../utils/tokens.js";

// Public user fields
const publicUserSelect = {
  id: true,
  name: true,
  email: true,
  phone: true,
  role: true,
  isActive: true,
  createdAt: true,
} as const satisfies Prisma.UserSelect;

// CUSTOMER REGISTRATION
export const registerUser = async (
  data: RegisterInput
) => {
  const email = data.email
    .trim()
    .toLowerCase();

  // Check whether email already exists
  const existingUser =
    await prisma.user.findUnique({
      where: {
        email,
      },

      select: {
        id: true,
      },
    });

  if (existingUser) {
    throw new Error(
      "EMAIL_ALREADY_EXISTS"
    );
  }

  // Hash customer password
  const hashedPassword =
    await hashPassword(data.password);

  try {
    // Create customer
    return await prisma.user.create({
      data: {
        name: data.name.trim(),

        email,

        password: hashedPassword,

        phone: data.phone ?? null,

        role: "CUSTOMER",
      },

      select: publicUserSelect,
    });

  } catch (error) {
    // Handle simultaneous registration requests
    if (
      error instanceof
        Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      throw new Error(
        "EMAIL_ALREADY_EXISTS"
      );
    }

    throw error;
  }
};

// USER LOGIN
export const loginUser = async (
  email: string,
  password: string
) => {
  const normalizedEmail =
    email.trim().toLowerCase();

  // Retrieve user with password
  const user =
    await prisma.user.findUnique({
      where: {
        email: normalizedEmail,
      },

      select: {
        ...publicUserSelect,

        password: true,
      },
    });

  // Check whether user exists and is active
  if (!user || !user.isActive) {
    throw new Error(
      "INVALID_CREDENTIALS"
    );
  }

  // Compare supplied password
  const passwordMatches =
    await comparePassword(
      password,
      user.password
    );

  if (!passwordMatches) {
    throw new Error(
      "INVALID_CREDENTIALS"
    );
  }

  // Return only public user information
  return {
    id: user.id,

    name: user.name,

    email: user.email,

    phone: user.phone,

    role: user.role,

    isActive: user.isActive,

    createdAt: user.createdAt,
  };
};

// CREATE AUTHENTICATION SESSION
export const createSession = async (
  userId: string
) => {
  // Generate access token
  const accessToken =
    generateAccessToken(userId);

  // Generate refresh token
  const refreshToken =
    generateRefreshToken(userId);

  // Store only the refresh token hash
  await prisma.refreshToken.create({
    data: {
      userId,

      tokenHash:
        hashToken(refreshToken),

      expiresAt:
        getTokenExpiresAt(refreshToken),
    },
  });

  return {
    accessToken,

    refreshToken,
  };
};

// REFRESH AUTHENTICATION SESSION
export const refreshSession = async (
  token: string
) => {
  let userId: string;

  // Verify refresh token
  try {
    const decoded = jwt.verify(
      token,
      env.JWT_REFRESH_SECRET,
      {
        algorithms: ["HS256"],
      }
    );

    if (
      typeof decoded === "string" ||
      typeof decoded.sub !== "string"
    ) {
      return null;
    }

    userId = decoded.sub;

  } catch {
    return null;
  }

  // Generate hash of supplied refresh token
  const tokenHash = hashToken(token);

  // Find existing refresh token
  const existingToken =
    await prisma.refreshToken.findUnique({
      where: {
        tokenHash,
      },

      include: {
        user: {
          select: publicUserSelect,
        },
      },
    });

  // Validate stored refresh token
  if (
    !existingToken ||
    existingToken.revokedAt ||
    existingToken.expiresAt <= new Date() ||
    existingToken.userId !== userId ||
    !existingToken.user.isActive
  ) {
    return null;
  }

  // Generate renewed tokens
  const accessToken =
    generateAccessToken(userId);

  const refreshToken =
    generateRefreshToken(userId);

  // Atomically revoke previous token
  // and create replacement token
  const rotated =
    await prisma.$transaction(
      async (tx) => {
        const now = new Date();

        // Revoke previous token
        const revoked =
          await tx.refreshToken.updateMany({
            where: {
              id: existingToken.id,

              userId,

              revokedAt: null,

              expiresAt: {
                gt: now,
              },

              user: {
                isActive: true,
              },
            },

            data: {
              revokedAt: now,
            },
          });

        // Prevent reuse of a rotated token
        if (revoked.count !== 1) {
          return null;
        }

        // Retrieve latest user information
        const user =
          await tx.user.findUnique({
            where: {
              id: userId,
            },

            select: publicUserSelect,
          });

        if (!user || !user.isActive) {
          return null;
        }

        // Store replacement refresh token
        await tx.refreshToken.create({
          data: {
            userId,

            tokenHash:
              hashToken(refreshToken),

            expiresAt:
              getTokenExpiresAt(
                refreshToken
              ),
          },
        });

        return user;
      }
    );

  if (!rotated) {
    return null;
  }

  return {
    user: rotated,

    accessToken,

    refreshToken,
  };
};

// REVOKE REFRESH TOKEN
export const revokeRefreshToken = async (
  token: string
): Promise<void> => {
  await prisma.refreshToken.updateMany({
    where: {
      tokenHash: hashToken(token),

      revokedAt: null,
    },

    data: {
      revokedAt: new Date(),
    },
  });
};

// GET PUBLIC USER INFORMATION
export const getPublicUser = async (
  userId: string
) => {
  return prisma.user.findUnique({
    where: {
      id: userId,

      isActive: true,
    },

    select: publicUserSelect,
  });
};