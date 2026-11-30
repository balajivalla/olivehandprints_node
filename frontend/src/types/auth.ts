export type UserRole =
  | "ADMIN"
  | "CUSTOMER";

export interface AuthUser {
  id: string;

  name: string;

  email: string;

  phone: string | null;

  role: UserRole;

  isActive: boolean;

  createdAt: string;
}

export interface LoginInput {
  email: string;

  password: string;
}

export interface RegisterInput {
  name: string;

  email: string;

  password: string;

  phone?: string;
}

export interface AuthResponse {
  success: boolean;

  message?: string;

  user?: AuthUser;

  errors?: {
    formErrors?: string[];

    fieldErrors?: Record<
      string,
      string[] | undefined
    >;
  };
}

export interface AuthContextValue {
  user: AuthUser | null;

  loading: boolean;

  login: (
    data: LoginInput
  ) => Promise<AuthUser>;

  register: (
    data: RegisterInput
  ) => Promise<AuthUser>;

  logout: () => Promise<void>;

  refreshUser:
    () => Promise<AuthUser | null>;
}