/**
 * Authentication service
 * Handles user registration, login, logout, and session management
 */

import { storage, STORAGE_KEYS } from '../utils/localStorage';
import { delay } from '../utils/helpers';

// Mock user database
const getUsers = () => {
  return storage.get('booking_app_users') || [];
};

const saveUsers = (users) => {
  storage.set('booking_app_users', users);
};

/**
 * Register a new user
 */
export const register = async (userData) => {
  await delay(800); // Simulate network delay

  const users = getUsers();
  
  // Check if user already exists
  const existingUser = users.find(u => u.email === userData.email);
  if (existingUser) {
    throw new Error('User with this email already exists');
  }

  // Create new user
  const newUser = {
    id: `user-${Date.now()}`,
    email: userData.email,
    name: userData.name,
    password: userData.password, // In real app, this would be hashed
    createdAt: new Date().toISOString(),
  };

  users.push(newUser);
  saveUsers(users);

  // Auto-login after registration
  const token = `token-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  storage.set(STORAGE_KEYS.USER, newUser);
  storage.set(STORAGE_KEYS.TOKEN, token);

  return {
    user: { ...newUser, password: undefined },
    token,
  };
};

/**
 * Login user
 */
export const login = async (email, password) => {
  await delay(800); // Simulate network delay

  const users = getUsers();
  const user = users.find(u => u.email === email && u.password === password);

  if (!user) {
    throw new Error('Invalid email or password');
  }

  // Generate token
  const token = `token-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  
  // Store session
  storage.set(STORAGE_KEYS.USER, user);
  storage.set(STORAGE_KEYS.TOKEN, token);

  return {
    user: { ...user, password: undefined },
    token,
  };
};

/**
 * Logout user
 */
export const logout = () => {
  storage.remove(STORAGE_KEYS.USER);
  storage.remove(STORAGE_KEYS.TOKEN);
};

/**
 * Get current user from storage
 */
export const getCurrentUser = () => {
  return storage.get(STORAGE_KEYS.USER);
};

/**
 * Get current token
 */
export const getToken = () => {
  return storage.get(STORAGE_KEYS.TOKEN);
};

/**
 * Check if user is authenticated
 */
export const isAuthenticated = () => {
  return !!getToken() && !!getCurrentUser();
};
