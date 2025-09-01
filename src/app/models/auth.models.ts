// Authentication models
export interface LoginRequest {
  username: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
  role: string;
  profileImage?: string;
}

export interface LoginResponse {
  token: string;
  username: string;
  email: string;
  role: string;
  expiresAt: string;
  privileges: string[];
  profileImage?: string;
}

export interface User {
  id?: number;
  username: string;
  email: string;
  role: 'HR' | 'User' | 'Admin';
  isActive?: boolean;
  profileImage?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  errors?: string[];
}