import React, { createContext, useState, useContext, useEffect } from 'react';
import authService from '../services/authService';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [company, setCompany] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user is logged in on mount
    const initAuth = async () => {
      const token = authService.getToken();
      if (token) {
        try {
          const response = await authService.getMe();
          setUser(response.data.user);
          setCompany(response.data.company);
        } catch (error) {
          console.error('Failed to fetch user:', error);
          authService.logout();
        }
      } else {
        // Start the API while the visitor fills in the form.
        authService.warmUp();
      }
      setLoading(false);
    };

    initAuth();
  }, []);

  const login = async (credentials) => {
    const response = await authService.login(credentials);
    setUser(response.data.user);
    setCompany(response.data.company);
    return response;
  };

  const signup = async (userData) => {
    const response = await authService.signup(userData);
    setUser(response.data.user);
    setCompany(response.data.company);
    return response;
  };

  const logout = async () => {
    await authService.logout();
    setUser(null);
    setCompany(null);
  };

  const value = {
    user,
    company,
    loading,
    login,
    signup,
    logout,
    isAuthenticated: !!user
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;
