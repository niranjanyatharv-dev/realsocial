import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Initial fetch to get current user (mocked)
    const initAuth = async () => {
      try {
        const user = await api.getCurrentUser();
        setCurrentUser(user);
      } catch (error) {
        console.error("Failed to load user", error);
      } finally {
        setLoading(false);
      }
    };
    initAuth();
  }, []);

  // Development helper to switch roles without logging out
  const switchRole = async (roleId) => {
    setLoading(true);
    try {
      const user = await api.getUserById(roleId);
      setCurrentUser(user);
    } catch (error) {
      console.error("Failed to switch role", error);
    } finally {
      setLoading(false);
    }
  };

  const value = {
    currentUser,
    loading,
    switchRole
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};
