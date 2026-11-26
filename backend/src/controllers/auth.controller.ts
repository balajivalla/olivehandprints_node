
import type {
  Request,
  Response,
} from "express";

import {
  registerSchema,
  loginSchema,
} from "../validators/auth.validator.js";

import {
  registerUser,
  loginUser,
  createSession,
  refreshSession,
  revokeRefreshToken,
  getPublicUser,
} from "../services/auth.service.js";

import {
  setAuthCookies,
  clearAuthCookies,
} from "../utils/auth-cookies.js";

type AllowedRole =
  | "ADMIN"
  | "CUSTOMER";

// CUSTOMER REGISTRATION
export const register = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const validation =
      registerSchema.safeParse(req.body);

    if (!validation.success) {
      res.status(400).json({
        success: false,

        message: "Validation failed",

        errors:
          validation.error.flatten(),
      });

      return;
    }

    // Create customer
    const user =
      await registerUser(
        validation.data
      );

    // Automatically create login session
    const tokens =
      await createSession(user.id);

    // Set authentication cookies
    setAuthCookies(
      res,
      tokens.accessToken,
      tokens.refreshToken
    );

    res.status(201).json({
      success: true,

      message: "Registration successful",

      user,
    });

  } catch (error) {
    if (
      error instanceof Error &&
      error.message ===
        "EMAIL_ALREADY_EXISTS"
    ) {
      res.status(409).json({
        success: false,

        message:
          "Email address is already registered",
      });

      return;
    }

    console.error(
      "Registration error:",
      error
    );

    res.status(500).json({
      success: false,

      message: "Unable to register user",
    });
  }
};

// SHARED LOGIN HANDLER
const handleLogin = async (
  req: Request,
  res: Response,
  requiredRole: AllowedRole
): Promise<void> => {
  try {
    const validation =
      loginSchema.safeParse(req.body);

    if (!validation.success) {
      res.status(400).json({
        success: false,

        message: "Validation failed",

        errors:
          validation.error.flatten(),
      });

      return;
    }

    const {
      email,
      password,
    } = validation.data;

    // Validate credentials
    const user =
      await loginUser(
        email,
        password
      );

    // Check role before creating session
    if (user.role !== requiredRole) {
      res.status(403).json({
        success: false,

        message:
          requiredRole === "CUSTOMER"
            ? "Please use the administrator login"
            : "Administrator access required",
      });

      return;
    }

    // Create authentication session
    const tokens =
      await createSession(user.id);

    // Set authentication cookies
    setAuthCookies(
      res,
      tokens.accessToken,
      tokens.refreshToken
    );

    res.status(200).json({
      success: true,

      message: "Login successful",

      user,
    });

  } catch (error) {
    if (
      error instanceof Error &&
      error.message ===
        "INVALID_CREDENTIALS"
    ) {
      res.status(401).json({
        success: false,

        message:
          "Invalid email or password",
      });

      return;
    }

    console.error(
      "Login error:",
      error
    );

    res.status(500).json({
      success: false,

      message: "Unable to login",
    });
  }
};

// CUSTOMER LOGIN
export const login = async (
  req: Request,
  res: Response
): Promise<void> => {
  await handleLogin(
    req,
    res,
    "CUSTOMER"
  );
};

// ADMINISTRATOR LOGIN
export const adminLogin = async (
  req: Request,
  res: Response
): Promise<void> => {
  await handleLogin(
    req,
    res,
    "ADMIN"
  );
};

// REFRESH AUTHENTICATION SESSION
export const refresh = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const oldRefreshToken =
      req.cookies?.refreshToken;

    if (
      typeof oldRefreshToken !== "string" ||
      !oldRefreshToken
    ) {
      res.status(401).json({
        success: false,

        message:
          "Refresh token is required",
      });

      return;
    }

    // Renew authentication session
    const result =
      await refreshSession(
        oldRefreshToken
      );

    if (!result) {
      res.status(401).json({
        success: false,

        message:
          "Invalid or expired refresh token",
      });

      return;
    }

    // Set renewed cookies
    setAuthCookies(
      res,
      result.accessToken,
      result.refreshToken
    );

    res.status(200).json({
      success: true,

      message:
        "Token refreshed successfully",

      user: result.user,
    });

  } catch (error) {
    console.error(
      "Refresh error:",
      error
    );

    res.status(500).json({
      success: false,

      message:
        "Unable to refresh token",
    });
  }
};

// USER LOGOUT
export const logout = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const refreshToken =
      req.cookies?.refreshToken;

    if (
      typeof refreshToken === "string" &&
      refreshToken
    ) {
      // Revoke refresh token
      await revokeRefreshToken(
        refreshToken
      );
    }

    // Remove authentication cookies
    clearAuthCookies(res);

    res.status(200).json({
      success: true,

      message: "Logout successful",
    });

  } catch (error) {
    console.error(
      "Logout error:",
      error
    );

    res.status(500).json({
      success: false,

      message: "Unable to logout",
    });
  }
};

// GET CURRENT AUTHENTICATED USER
export const me = async (
  _req: Request,
  res: Response
): Promise<void> => {
  try {
    const authUser =
      res.locals.authUser as
        | {
            id: string;

            role: AllowedRole;
          }
        | undefined;

    if (!authUser) {
      res.status(401).json({
        success: false,

        message:
          "Authentication required",
      });

      return;
    }

    // Retrieve latest user information
    const user =
      await getPublicUser(
        authUser.id
      );

    if (!user) {
      res.status(401).json({
        success: false,

        message:
          "User not found or account inactive",
      });

      return;
    }

    res.status(200).json({
      success: true,

      user,
    });

  } catch (error) {
    console.error(
      "Get user error:",
      error
    );

    res.status(500).json({
      success: false,

      message:
        "Unable to retrieve user",
    });
  }
};

// ADMINISTRATOR-ONLY ENDPOINT
export const adminOnly = (
  _req: Request,
  res: Response
): void => {
  res.status(200).json({
    success: true,

    message:
      "Welcome to the admin area",
  });
};

// CUSTOMER-ONLY ENDPOINT
export const customerOnly = (
  _req: Request,
  res: Response
): void => {
  res.status(200).json({
    success: true,

    message:
      "Welcome to the customer area",
  });
};