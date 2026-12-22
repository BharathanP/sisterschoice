import React, { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/authService';
import toast from 'react-hot-toast';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('scl_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [loading, setLoading] = useState(true);

  // Load current user on initial mount
  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem('scl_token');
      if (token) {
        try {
          const data = await authService.getMe();
          if (data.user) {
            setUser(data.user);
            localStorage.setItem('scl_user', JSON.stringify(data.user));
          }
        } catch (error) {
          console.warn('Session expired or token invalid');
          localStorage.removeItem('scl_token');
          localStorage.removeItem('scl_user');
          setUser(null);
        }
      }
      setLoading(false);
    };

    initAuth();
  }, []);

  const login = async (credentials) => {
    try {
      const data = await authService.login(credentials);
      setUser(data.user);
      toast.success(data.message || `Welcome back, ${data.user.name}! 🌾`);
      return { success: true, user: data.user };
    } catch (error) {
      const msg = error.response?.data?.message || 'Login failed. Please check credentials.';
      toast.error(msg);
      return { success: false, error: msg };
    }
  };

  const register = async (userData) => {
    try {
      const data = await authService.register(userData);
      setUser(data.user);
      toast.success('Account created successfully! Welcome to Sisters Choice Laddus 🌾');
      return { success: true, user: data.user };
    } catch (error) {
      const msg = error.response?.data?.message || 'Registration failed';
      toast.error(msg);
      return { success: false, error: msg };
    }
  };

  const logout = async () => {
    try {
      await authService.logout();
    } catch (err) {
      // Ignore network errors on logout
    }
    setUser(null);
    localStorage.removeItem('scl_token');
    localStorage.removeItem('scl_user');
    toast.success('Logged out successfully');
  };

  const updateProfile = async (formData) => {
    try {
      const data = await authService.updateDetails(formData);
      setUser(data.user);
      toast.success('Profile updated successfully');
      return { success: true };
    } catch (error) {
      const msg = error.response?.data?.message || 'Update failed';
      toast.error(msg);
      return { success: false, error: msg };
    }
  };

  const value = {
    user,
    setUser,
    loading,
    isAuthenticated: !!user,
    isAdmin: user?.role === 'admin',
    login,
    register,
    logout,
    updateProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);
