import jwt, { type JwtPayload } from "jsonwebtoken";

import { prisma } from "../config/database.js";
import { env } from "../config/env.js";

import {
  hashPassword,
  comparePassword,
} from "../utils/password.js";

import {
  generateAccessToken,
  generateRefreshToken,
  hashToken,
} from "../utils/tokens.js";

const publicUserSelect = {
  id: true,
  name: true,
  email: true,
  phone: true,
  role: true,
  isActive: true,
  createdAt: true,
};

export const registerUser = async (data: {
  name: string;
  email: string;
  password: string;
}) => {
  const existingUser = await prisma.user.findUnique({
    where: { email: data.email },
  });

  if (existingUser) {
    throw new Error("EMAIL_ALREADY_EXISTS");
  }

  const hashedPassword = await hashPassword(data.password);

  return prisma.user.create({
    data: {
      name: data.name,
      email: data.email,
      password: hashedPassword,
      role: "CUSTOMER",
    },
    select: publicUserSelect,
  });
};

export const loginUser = async (
  email: string,
  password: string
) => {
  const user = await prisma.user.findUnique({
    where: { email },
  });

  if (!user || !user.isActive) {
    throw new Error("INVALID_CREDENTIALS");
  }

  const passwordMatches = await comparePassword(
    password,
    user.password
  );

  if (!passwordMatches) {
    throw new Error("INVALID_CREDENTIALS");
  }

  const {
    password: ignoredPassword,
    ...safeUser
  } = user;

  return safeUser;
};

export const createSession = async (userId: string) => {
  const accessToken = generateAccessToken(userId);
  const refreshToken = generateRefreshToken(userId);

  await prisma.refreshToken.create({
    data: {
      userId,
      tokenHash: hashToken(refreshToken),
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    },
  });

  return {
    accessToken,
    refreshToken,
  };
};

export const refreshSession = async (token: string) => {
  let payload: JwtPayload;

  try {
    const decoded = jwt.verify(
      token,
      env.JWT_REFRESH_SECRET
    );

    if (
      typeof decoded === "string" ||
      typeof decoded.sub !== "string"
    ) {
      return null;
    }

    payload = decoded;
  } catch {
    return null;
  }

  const tokenHash = hashToken(token);

  const existingToken = await prisma.refreshToken.findUnique({
    where: { tokenHash },
    include: { user: true },
  });

  if (
    !existingToken ||
    existingToken.revokedAt ||
    existingToken.expiresAt <= new Date() ||
    existingToken.userId !== payload.sub ||
    !existingToken.user.isActive
  ) {
    return null;
  }

  const accessToken = generateAccessToken(existingToken.userId);
  const refreshToken = generateRefreshToken(existingToken.userId);

  const rotated = await prisma.$transaction(async (tx) => {
    const revoked = await tx.refreshToken.updateMany({
      where: {
        id: existingToken.id,
        revokedAt: null,
      },
      data: {
        revokedAt: new Date(),
      },
    });

    if (revoked.count !== 1) {
      return false;
    }

    await tx.refreshToken.create({
      data: {
        userId: existingToken.userId,
        tokenHash: hashToken(refreshToken),
        expiresAt: new Date(
          Date.now() + 7 * 24 * 60 * 60 * 1000
        ),
      },
    });

    return true;
  });

  if (!rotated) {
    return null;
  }

  const {
    password: ignoredPassword,
    ...safeUser
  } = existingToken.user;

  return {
    user: safeUser,
    accessToken,
    refreshToken,
  };
};

export const revokeRefreshToken = async (token: string) => {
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

export const getPublicUser = async (userId: string) => {
  return prisma.user.findUnique({
    where: { id: userId },
    select: publicUserSelect,
  });
};