"use client";

import React, { useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import BuyerDashboard from '@/components/buyer/BuyerDashboard';
import BuilderDashboard from '@/components/builder/BuilderDashboard';
import { useRouter } from 'next/navigation';
import LandingPage from '@/components/landing/LandingPage';

export default function Home() {
  const { currentUser, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && (currentUser?.role === 'admin' || currentUser?.role === 'super_admin')) {
      router.push('/admin');
    }
  }, [currentUser, loading, router]);

  if (loading) {
    return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>Loading...</div>;
  }

  if (!currentUser || currentUser.role === 'guest') {
    return <LandingPage />;
  }

  if (currentUser.role === 'builder') {
    return <BuilderDashboard />;
  }

  if (currentUser.role === 'admin' || currentUser.role === 'super_admin') {
    return null;
  }

  return <BuyerDashboard />;
}
