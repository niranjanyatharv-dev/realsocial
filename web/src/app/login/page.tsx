'use client';
import { API_BASE_URL } from '@/config/api';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../contexts/AuthContext';
import { Compass, Eye, EyeOff, Lock, Mail, ArrowRight, ShieldCheck, Sparkles, Building, Car } from 'lucide-react';
import Link from 'next/link';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const { loginReal, switchRole } = useAuth();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Login failed');
      }

      loginReal(data.data.user, data.data.token);
      const params = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
      const redirectParam = params?.get('redirect');
      if (redirectParam && redirectParam.startsWith('/')) {
        router.push(redirectParam);
      } else if (data.data.user?.role === 'super_admin' || data.data.user?.role === 'admin') {
        router.push('/admin');
      } else if (data.data.user?.role === 'dealer') {
        router.push('/dealers/dashboard');
      } else {
        router.push('/');
      }
    } catch (err: any) {
      const msg = err?.message || '';
      if (msg === 'Load failed' || msg === 'Failed to fetch') {
        setError(`Cannot reach the API server (${API_BASE_URL}). Please make sure the backend server is running.`);
      } else if (email && password) {
        setError(msg || 'Invalid credentials');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickDemoLogin = async (roleId: string) => {
    setIsLoading(true);
    await switchRole(roleId);
    router.push('/');
  };

  return (
    <div style={{
      minHeight: 'calc(100vh - 80px)',
      background: 'radial-gradient(ellipse at top, #f1f5f9, var(--bg-main, #f8fafc))',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '32px 16px'
    }}>
      <div style={{
        width: '100%',
        maxWidth: '460px',
        background: 'var(--bg-surface, #ffffff)',
        borderRadius: '24px',
        border: '1px solid var(--border-light, #e2e8f0)',
        boxShadow: '0 20px 40px -15px rgba(15, 23, 42, 0.08), 0 0 1px 1px rgba(15, 23, 42, 0.04)',
        padding: '40px 32px',
        position: 'relative',
        overflow: 'hidden'
      }}>
        
        {/* Decorative Top Accent Glow */}
        <div style={{
          position: 'absolute',
          top: 0,
          left: '10%',
          right: '10%',
          height: '4px',
          background: 'linear-gradient(90deg, #3b82f6, #2563eb, #60a5fa)',
          borderRadius: '0 0 8px 8px'
        }} />

        {/* Brand Logo & Header */}
        <div style={{ textAlign: 'center', marginBottom: '28px' }}>
          <div 
            onClick={() => router.push('/')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              cursor: 'pointer',
              marginBottom: '16px'
            }}
          >
            <div style={{
              width: '42px',
              height: '42px',
              borderRadius: '12px',
              background: 'linear-gradient(135deg, #2563eb, #1d4ed8)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 8px 16px -4px rgba(37, 99, 235, 0.35)'
            }}>
              <Compass size={24} color="#ffffff" />
            </div>
            <span style={{ fontSize: '1.45rem', fontWeight: 800, letterSpacing: '-0.5px', color: '#0f172a' }}>
              RealSocial
            </span>
          </div>

          <h1 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#0f172a', margin: '0 0 6px', letterSpacing: '-0.3px' }}>
            Welcome back
          </h1>
          <p style={{ fontSize: '0.88rem', color: '#64748b', margin: 0 }}>
            Sign in to access your properties, bulk deals & network
          </p>
        </div>

        {/* Error Alert */}
        {error && (
          <div style={{
            background: '#fef2f2',
            border: '1px solid #fee2e2',
            color: '#b91c1c',
            fontSize: '0.85rem',
            padding: '12px 14px',
            borderRadius: '12px',
            marginBottom: '20px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            <span>⚠️ {error}</span>
          </div>
        )}

        {/* Main Form */}
        <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          
          {/* Email Field */}
          <div>
            <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
              Email address
            </label>
            <div style={{ position: 'relative' }}>
              <Mail 
                size={18} 
                color="#94a3b8" 
                style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)' }} 
              />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                style={{
                  width: '100%',
                  padding: '12px 14px 12px 42px',
                  borderRadius: '12px',
                  border: '1px solid #cbd5e1',
                  background: '#f8fafc',
                  fontSize: '0.92rem',
                  color: '#0f172a',
                  outline: 'none',
                  transition: 'all 0.15s ease'
                }}
                onFocus={(e) => {
                  e.currentTarget.style.borderColor = 'var(--primary-blue, #2563eb)';
                  e.currentTarget.style.background = '#ffffff';
                  e.currentTarget.style.boxShadow = '0 0 0 3px rgba(37, 99, 235, 0.1)';
                }}
                onBlur={(e) => {
                  e.currentTarget.style.borderColor = '#cbd5e1';
                  e.currentTarget.style.background = '#f8fafc';
                  e.currentTarget.style.boxShadow = 'none';
                }}
              />
            </div>
          </div>

          {/* Password Field */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
              <label style={{ fontSize: '0.84rem', fontWeight: 600, color: '#334155' }}>
                Password
              </label>
              <span style={{ fontSize: '0.8rem', color: 'var(--primary-blue, #2563eb)', fontWeight: 600, cursor: 'pointer' }}>
                Forgot password?
              </span>
            </div>
            <div style={{ position: 'relative' }}>
              <Lock 
                size={18} 
                color="#94a3b8" 
                style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)' }} 
              />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                style={{
                  width: '100%',
                  padding: '12px 42px 12px 42px',
                  borderRadius: '12px',
                  border: '1px solid #cbd5e1',
                  background: '#f8fafc',
                  fontSize: '0.92rem',
                  color: '#0f172a',
                  outline: 'none',
                  transition: 'all 0.15s ease'
                }}
                onFocus={(e) => {
                  e.currentTarget.style.borderColor = 'var(--primary-blue, #2563eb)';
                  e.currentTarget.style.background = '#ffffff';
                  e.currentTarget.style.boxShadow = '0 0 0 3px rgba(37, 99, 235, 0.1)';
                }}
                onBlur={(e) => {
                  e.currentTarget.style.borderColor = '#cbd5e1';
                  e.currentTarget.style.background = '#f8fafc';
                  e.currentTarget.style.boxShadow = 'none';
                }}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: 'absolute',
                  right: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: '#94a3b8',
                  padding: '4px'
                }}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {/* Remember Me */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <input
              type="checkbox"
              id="remember"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              style={{
                width: '16px',
                height: '16px',
                accentColor: 'var(--primary-blue, #2563eb)',
                cursor: 'pointer'
              }}
            />
            <label htmlFor="remember" style={{ fontSize: '0.84rem', color: '#64748b', cursor: 'pointer' }}>
              Remember me on this browser
            </label>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading}
            style={{
              width: '100%',
              background: 'var(--primary-blue, #2563eb)',
              color: '#ffffff',
              border: 'none',
              padding: '13px 20px',
              borderRadius: '12px',
              fontSize: '0.95rem',
              fontWeight: 700,
              cursor: isLoading ? 'not-allowed' : 'pointer',
              opacity: isLoading ? 0.7 : 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              boxShadow: '0 4px 14px rgba(37, 99, 235, 0.35)',
              transition: 'all 0.15s ease',
              marginTop: '6px'
            }}
          >
            {isLoading ? 'Signing in...' : 'Sign In'}
            {!isLoading && <ArrowRight size={18} />}
          </button>
        </form>

        {/* Divider */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          margin: '24px 0 20px',
          color: '#cbd5e1'
        }}>
          <div style={{ flex: 1, borderTop: '1px solid #e2e8f0' }} />
          <span style={{ padding: '0 12px', fontSize: '0.75rem', fontWeight: 700, color: '#94a3b8', letterSpacing: '0.5px' }}>
            OR 1-CLICK DEMO ACCESS
          </span>
          <div style={{ flex: 1, borderTop: '1px solid #e2e8f0' }} />
        </div>

        {/* Quick Demo Role Selector Buttons */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
          <button
            type="button"
            onClick={() => handleQuickDemoLogin('usr_3')}
            style={{
              background: '#f8fafc',
              border: '1px solid #e2e8f0',
              padding: '10px 12px',
              borderRadius: '10px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              fontSize: '0.82rem',
              fontWeight: 600,
              color: '#334155',
              cursor: 'pointer',
              transition: 'all 0.15s ease'
            }}
          >
            <ShieldCheck size={16} color="var(--primary-blue, #2563eb)" />
            Buyer View
          </button>

          <button
            type="button"
            onClick={() => handleQuickDemoLogin('usr_1')}
            style={{
              background: '#f8fafc',
              border: '1px solid #e2e8f0',
              padding: '10px 12px',
              borderRadius: '10px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              fontSize: '0.82rem',
              fontWeight: 600,
              color: '#334155',
              cursor: 'pointer',
              transition: 'all 0.15s ease'
            }}
          >
            <Building size={16} color="#d97706" />
            Builder View
          </button>
        </div>

        {/* Footer Link */}
        <div style={{ textAlign: 'center', marginTop: '24px', fontSize: '0.88rem', color: '#64748b', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <div>
            Don’t have an account?{' '}
            <Link 
              href="/register" 
              style={{ color: 'var(--primary-blue, #2563eb)', fontWeight: 700, textDecoration: 'none' }}
            >
              Create free account
            </Link>
          </div>
          <div>
            <Link
              href="/admin/login"
              style={{ fontSize: '0.8rem', color: '#475569', fontWeight: 600, textDecoration: 'none' }}
            >
              Super Admin Portal →
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
}
