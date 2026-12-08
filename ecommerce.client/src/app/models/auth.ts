export type UserRole = 'Admin' | 'Customer';

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthUser {
  userId: number;
  name: string;
  email: string;
  role: UserRole;
}

export interface AuthResponse extends AuthUser {
  accessToken: string;
  tokenType: 'Bearer';
  expiresAt: string;
}
