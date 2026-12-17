'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { api } from '../services/api';

type User = {
  id: string;
  role: string;
  full_name: string;
  email: string;
  avatar_url: string;
};

type AuthContextType = {
  currentUser: User | null;
  loading: boolean;
  switchRole: (roleId: string) => Promise<void>;
  logout: () => void;
  loginReal: (user: any, token: string) => void;
  updateCurrentUser: (updates: Partial<User>) => void;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const guestUser: User = {
    id: 'guest',
    role: 'guest',
    full_name: 'Guest User',
    email: '',
    avatar_url: 'https://cdn-icons-png.flaticon.com/512/149/149071.png'
  };

  useEffect(() => {
    const initAuth = async () => {
      try {
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
          setCurrentUser(JSON.parse(storedUser));
        } else {
          // Default to guest if no logged in user in localStorage
          setCurrentUser(guestUser);
        }
      } catch (error) {
        console.error("Failed to load user", error);
        setCurrentUser(guestUser);
      } finally {
        setLoading(false);
      }
    };
    initAuth();
  }, []);

  const switchRole = async (roleId: string) => {
    setLoading(true);
    try {
      const user = await api.getUserById(roleId);
      if (user) {
        setCurrentUser(user as User);
        if (roleId === 'guest') {
          localStorage.removeItem('user');
          localStorage.removeItem('token');
        } else {
          localStorage.setItem('user', JSON.stringify(user));
        }
      }
    } catch (error) {
      console.error("Failed to switch role", error);
    } finally {
      setLoading(false);
    }
  };

  const loginReal = (userData: any, token: string) => {
    localStorage.setItem('token', token);
    const mappedUser = {
      id: userData.id,
      role: userData.role,
      email: userData.email,
      full_name: userData.profile ? `${userData.profile.firstName || ''} ${userData.profile.lastName || ''}`.trim() || 'User' : 'User',
      avatar_url: userData.profile?.avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=150'
    };
    localStorage.setItem('user', JSON.stringify(mappedUser));
    setCurrentUser(mappedUser);
  };

  const updateCurrentUser = (updates: Partial<User>) => {
    setCurrentUser(prev => {
      if (!prev) return prev;
      const updated = { ...prev, ...updates };
      if (updated.id !== 'guest') {
        localStorage.setItem('user', JSON.stringify(updated));
      }
      return updated;
    });
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setCurrentUser(guestUser);
    window.location.href = '/';
  };

  return (
    <AuthContext.Provider value={{ currentUser, loading, switchRole, logout, loginReal, updateCurrentUser }}>
      {children}
    </AuthContext.Provider>
  );
};
