import React, { createContext, useContext, useState, useEffect } from 'react';
import * as authService from '../services/authService';
import * as notificationService from '../services/notificationService';

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [unreadCount, setUnreadCount] = useState(0);

  // Load user from storage on mount
  useEffect(() => {
    const currentUser = authService.getCurrentUser();
    if (currentUser) {
      setUser(currentUser);
    }
    setLoading(false);
  }, []);

  // Update unread count when user changes
  useEffect(() => {
    if (user) {
      const updateUnreadCount = () => {
        const count = notificationService.getUnreadCount();
        setUnreadCount(count);
      };
      updateUnreadCount();
      // Update every 5 seconds
      const interval = setInterval(updateUnreadCount, 5000);
      return () => clearInterval(interval);
    }
  }, [user]);

  const login = async (email, password) => {
    try {
      const response = await authService.login(email, password);
      setUser(response.user);
      return response;
    } catch (error) {
      throw error;
    }
  };

  const register = async (userData) => {
    try {
      const response = await authService.register(userData);
      setUser(response.user);
      return response;
    } catch (error) {
      throw error;
    }
  };

  const logout = () => {
    authService.logout();
    setUser(null);
    setUnreadCount(0);
  };

  const value = {
    user,
    loading,
    isAuthenticated: !!user,
    login,
    register,
    logout,
    unreadCount,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
