
"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
  type ReactNode,
} from "react";

import type {
  AuthUser,
  AuthContextValue,
  LoginInput,
  RegisterInput,
} from "@/types/auth";

import {
  login as loginRequest,
  register as registerRequest,
  logout as logoutRequest,
  getCurrentUser,
  refreshSession,
} from "@/lib/auth-api";

// Create authentication context
const AuthContext =
  createContext<AuthContextValue | undefined>(
    undefined
  );

interface AuthProviderProps {
  children: ReactNode;
}

export default function AuthProvider({
  children,
}: AuthProviderProps) {

  const [user, setUser] =
    useState<AuthUser | null>(null);

  const [loading, setLoading] =
    useState(true);

  // Retrieve or restore current session
  const refreshUser = useCallback(
    async (): Promise<AuthUser | null> => {

      let currentUser =
        await getCurrentUser();

      // Access token may have expired
      if (!currentUser) {
        currentUser =
          await refreshSession();
      }

      setUser(currentUser);

      return currentUser;
    },
    []
  );

  // Initialize authentication when app loads
  useEffect(() => {
    let active = true;

    async function initializeAuth() {
      try {
        let currentUser =
          await getCurrentUser();

        if (!currentUser) {
          currentUser =
            await refreshSession();
        }

        if (active) {
          setUser(currentUser);
        }

      } catch (error) {
        console.error(
          "Authentication initialization failed:",
          error
        );

        if (active) {
          setUser(null);
        }

      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void initializeAuth();

    return () => {
      active = false;
    };

  }, []);

  // Customer login
  const login = useCallback(
    async (
      data: LoginInput
    ): Promise<AuthUser> => {

      const loggedInUser =
        await loginRequest(data);

      setUser(loggedInUser);

      return loggedInUser;
    },
    []
  );

  // Customer registration
  const register = useCallback(
    async (
      data: RegisterInput
    ): Promise<AuthUser> => {

      const registeredUser =
        await registerRequest(data);

      setUser(registeredUser);

      return registeredUser;
    },
    []
  );

  // Logout
  const logout = useCallback(
    async (): Promise<void> => {

      await logoutRequest();

      setUser(null);
    },
    []
  );

  // Authentication context values
  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      login,
      register,
      logout,
      refreshUser,
    }),
    [
      user,
      loading,
      login,
      register,
      logout,
      refreshUser,
    ]
  );

  return (
    <AuthContext.Provider value={value}>

      {children}

    </AuthContext.Provider>
  );
}

// Custom authentication hook
export function useAuth():
  AuthContextValue {

  const context =
    useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used within AuthProvider"
    );
  }

  return context;
}