'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Building, Lock, ArrowRight } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

export default function BuilderDashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { currentUser, loading, logout } = useAuth();

  const isGuest = !currentUser || currentUser.role === 'guest';
  const isAuthorized =
    currentUser?.role === 'builder' ||
    currentUser?.role === 'admin' ||
    currentUser?.role === 'super_admin';

  useEffect(() => {
    if (!loading && isGuest) {
      router.replace('/login');
    }
  }, [loading, isGuest, router]);

  if (loading || isGuest) {
    return (
      <div style={{
        width: '100%',
        minHeight: 'calc(100vh - 64px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#f8fafc',
        color: '#64748b',
        fontWeight: 600
      }}>
        Checking builder authentication...
      </div>
    );
  }

  if (!isAuthorized) {
    return (
      <div style={{
        width: '100%',
        minHeight: 'calc(100vh - 64px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#f8fafc',
        padding: '24px'
      }}>
        <div style={{
          maxWidth: '440px',
          width: '100%',
          background: 'white',
          borderRadius: '20px',
          border: '1px solid #e2e8f0',
          padding: '32px 24px',
          textAlign: 'center',
          boxShadow: '0 12px 30px -10px rgba(0,0,0,0.08)'
        }}>
          <div style={{
            width: 52,
            height: 52,
            borderRadius: '14px',
            background: '#eff6ff',
            color: 'var(--primary-blue, #2563eb)',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '14px'
          }}>
            <Lock size={24} />
          </div>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0f172a', margin: '0 0 8px' }}>
            Builder Account Required
          </h2>
          <p style={{ fontSize: '0.88rem', color: '#64748b', margin: '0 0 24px', lineHeight: 1.5 }}>
            You are currently signed in as <strong>{currentUser.full_name}</strong> ({currentUser.role.replace('_', ' ')}). Sign in with a Builder account to access the Builder Dashboard.
          </p>
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button
              onClick={() => router.push('/')}
              style={{
                background: '#f1f5f9',
                color: '#334155',
                border: 'none',
                padding: '10px 18px',
                borderRadius: '10px',
                fontWeight: 700,
                fontSize: '0.86rem',
                cursor: 'pointer'
              }}
            >
              Go Home
            </button>
            <button
              onClick={logout}
              style={{
                background: 'var(--primary-blue, #2563eb)',
                color: 'white',
                border: 'none',
                padding: '10px 18px',
                borderRadius: '10px',
                fontWeight: 700,
                fontSize: '0.86rem',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px'
              }}
            >
              <Building size={15} /> Switch Account <ArrowRight size={15} />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
