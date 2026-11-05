import type { Request, Response } from "express";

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

// CUSTOMER REGISTRATION
export const register = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const validation = registerSchema.safeParse(req.body);

    if (!validation.success) {
      res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: validation.error.flatten(),
      });

      return;
    }

    const user = await registerUser(validation.data);

    const tokens = await createSession(user.id);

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
      error.message === "EMAIL_ALREADY_EXISTS"
    ) {
      res.status(409).json({
        success: false,
        message: "Email address is already registered",
      });

      return;
    }

    console.error("Registration error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to register user",
    });
  }
};

// CUSTOMER LOGIN
export const login = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const validation = loginSchema.safeParse(req.body);

    if (!validation.success) {
      res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: validation.error.flatten(),
      });

      return;
    }

    const { email, password } = validation.data;

    const user = await loginUser(email, password);

    const tokens = await createSession(user.id);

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
      error.message === "INVALID_CREDENTIALS"
    ) {
      res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });

      return;
    }

    console.error("Login error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to login",
    });
  }
};

// REFRESH ACCESS TOKEN
export const refresh = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const oldRefreshToken = req.cookies?.refreshToken;

    if (!oldRefreshToken) {
      res.status(401).json({
        success: false,
        message: "Refresh token is required",
      });

      return;
    }

    const result = await refreshSession(oldRefreshToken);

    if (!result) {
      clearAuthCookies(res);

      res.status(401).json({
        success: false,
        message: "Invalid or expired refresh token",
      });

      return;
    }

    setAuthCookies(
      res,
      result.accessToken,
      result.refreshToken
    );

    res.status(200).json({
      success: true,
      message: "Token refreshed successfully",
      user: result.user,
    });
  } catch (error) {
    console.error("Refresh error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to refresh token",
    });
  }
};

// CUSTOMER LOGOUT
export const logout = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const refreshToken = req.cookies?.refreshToken;

    if (refreshToken) {
      await revokeRefreshToken(refreshToken);
    }

    clearAuthCookies(res);

    res.status(200).json({
      success: true,
      message: "Logout successful",
    });
  } catch (error) {
    console.error("Logout error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to logout",
    });
  }
};

// GET LOGGED-IN CUSTOMER
export const me = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const authUser = res.locals.authUser as {
      id: string;
    };

    const user = await getPublicUser(authUser.id);

    if (!user) {
      res.status(404).json({
        success: false,
        message: "User not found",
      });

      return;
    }

    res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    console.error("Get user error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to retrieve user",
    });
  }
};

// ADMIN-ONLY TEST ENDPOINT
export const adminOnly = (
  req: Request,
  res: Response
): void => {
  res.status(200).json({
    success: true,
    message: "Welcome to the admin area",
  });
};