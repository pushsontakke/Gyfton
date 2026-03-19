import apiClient, { setAuthToken, clearAuthToken } from './client';
import type {
  User,
  Company,
  LoginCredentials,
  LoginResponse,
  RegisterData,
  RegisterResponse,
} from '@/types';

/**
 * Authentication API endpoints
 */
export const authApi = {
  /**
   * Login user
   */
  login: async (credentials: LoginCredentials) => {
    const response = await apiClient.post<LoginResponse>('/api/v1/auth/login/', credentials);
    // Store token on successful login
    if (response.data.token) {
      setAuthToken(response.data.token);
    }
    return response;
  },

  /**
   * Register new company and admin user
   */
  register: (data: RegisterData) =>
    apiClient.post<RegisterResponse>('/api/v1/auth/register/', data),

  /**
   * Logout user
   */
  logout: async () => {
    try {
      await apiClient.post('/api/v1/auth/logout/');
    } finally {
      clearAuthToken();
    }
  },

  /**
   * Get current user profile
   */
  me: () => apiClient.get<User>('/api/v1/auth/me/'),

  /**
   * Update user profile
   */
  updateProfile: (data: Partial<User>) =>
    apiClient.patch<User>('/api/v1/auth/me/', data),

  /**
   * Get current user's company
   */
  getCompany: () => apiClient.get<Company>('/api/v1/auth/company/'),

  /**
   * Update company
   */
  updateCompany: (data: Partial<Company>) =>
    apiClient.patch<Company>('/api/v1/auth/company/', data),

  /**
   * Change password
   */
  changePassword: (data: { current_password: string; new_password: string }) =>
    apiClient.post('/api/v1/auth/password/change/', data),

  /**
   * Request password reset
   */
  requestPasswordReset: (email: string) =>
    apiClient.post('/api/v1/auth/password/reset/', { email }),

  /**
   * Confirm password reset
   */
  confirmPasswordReset: (data: { token: string; password: string }) =>
    apiClient.post('/api/v1/auth/password/reset/confirm/', data),
};
