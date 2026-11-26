
import type {
  Request,
  Response,
  NextFunction,
} from "express";

import jwt from "jsonwebtoken";

import { env } from "../config/env.js";

import {
  prisma,
} from "../config/database.js";

type AllowedRole =
  | "ADMIN"
  | "CUSTOMER";

interface AuthenticatedUser {
  id: string;

  role: AllowedRole;

  isActive: boolean;
}

// AUTHENTICATION MIDDLEWARE
export const authenticate = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const accessToken =
    req.cookies?.accessToken;

  // Check whether cookie exists
  if (
    typeof accessToken !== "string" ||
    !accessToken
  ) {
    res.status(401).json({
      success: false,

      message:
        "Authentication required",
    });

    return;
  }

  let userId: string;

  // Verify access token
  try {
    const decoded = jwt.verify(
      accessToken,
      env.JWT_ACCESS_SECRET,
      {
        algorithms: ["HS256"],
      }
    );

    if (
      typeof decoded === "string" ||
      typeof decoded.sub !== "string"
    ) {
      res.status(401).json({
        success: false,

        message:
          "Invalid access token",
      });

      return;
    }

    userId = decoded.sub;

  } catch {
    res.status(401).json({
      success: false,

      message:
        "Invalid or expired access token",
    });

    return;
  }

  // Retrieve current user
  try {
    const user =
      await prisma.user.findUnique({
        where: {
          id: userId,
        },

        select: {
          id: true,

          role: true,

          isActive: true,
        },
      });

    // Verify user status
    if (!user || !user.isActive) {
      res.status(401).json({
        success: false,

        message:
          "User not found or account inactive",
      });

      return;
    }

    // Store authenticated user
    res.locals.authUser = user;

    next();

  } catch (error) {
    next(error);
  }
};

// ROLE AUTHORIZATION MIDDLEWARE
export const authorizeRoles = (
  ...allowedRoles: AllowedRole[]
) => {
  return (
    _req: Request,
    res: Response,
    next: NextFunction
  ): void => {
    const user =
      res.locals.authUser as
        | AuthenticatedUser
        | undefined;

    // Check authentication
    if (!user || !user.isActive) {
      res.status(401).json({
        success: false,

        message:
          "Authentication required",
      });

      return;
    }

    // Check user role
    if (
      !allowedRoles.includes(user.role)
    ) {
      res.status(403).json({
        success: false,

        message:
          "You do not have permission to access this resource",
      });

      return;
    }

    next();
  };
};