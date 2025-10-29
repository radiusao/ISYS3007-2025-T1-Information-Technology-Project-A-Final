import type { User } from '../types/user';

// Authentication utility functions

/**
 * Check if a user is authenticated by looking for token in local storage
 */
export const isAuthenticated = (): boolean => {
  return localStorage.getItem('authToken') !== null;
};

/**
 * Get the current user from local storage
 */
export const getCurrentUser = (): User | null => {
  const userString = localStorage.getItem('user');
  if (!userString) return null;
  
  try {
    return JSON.parse(userString);
  } catch {
    // If parsing fails, clear the invalid data
    localStorage.removeItem('user');
    return null;
  }
};

/**
 * Get the authentication token from local storage
 */
export const getAuthToken = (): string | null => {
  return localStorage.getItem('authToken');
};

/**
 * Log out the current user by removing auth data from local storage
 */
export const logout = (): void => {
  localStorage.removeItem('authToken');
  localStorage.removeItem('user');
};

/**
 * Check if the current user has a specific role
 */
export const hasRole = (role: string): boolean => {
  const user = getCurrentUser();
  if (!user) return false;
  
  return user.role === role;
};

/**
 * Check if the current user is an admin
 */
export const isAdmin = (): boolean => {
  return hasRole('admin');
};
