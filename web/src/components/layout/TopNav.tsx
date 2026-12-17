'use client';

import React from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '../../contexts/AuthContext';
import { Compass, Sparkles, Search, Bell, MessageCircle, Home, PlusSquare, LogOut, Users } from 'lucide-react';

export const TopNav = () => {
  const router = useRouter();
  const pathname = usePathname();
  const { currentUser, logout } = useAuth();

  const isGuest = !currentUser || currentUser.role === 'guest';

  return (
    <>
      {/* Desktop Navigation */}
      <nav className="desktop-nav">
        <div className="desktop-nav-content">
          <div className="logo" onClick={() => router.push('/')} style={{cursor: 'pointer', flexShrink: 0}}>
            <Compass size={28} /><span>RealSocial</span>
          </div>
          
          <div className="nav-center-links">
            <span className={`nav-text-link ${pathname === '/' ? 'active' : ''}`} onClick={() => router.push('/')}>Home</span>
            <span className={`nav-text-link ${pathname === '/discover' ? 'active' : ''}`} onClick={() => router.push('/discover')} style={{cursor: 'pointer'}}>Discover</span>

            <span className={`nav-text-link ${pathname === '/groups' ? 'active' : ''}`} onClick={() => router.push('/groups')} style={{cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 4}}><Users size={16} /> Group Buying</span>
            <span className={`nav-text-link ${pathname === '/bulk-buy' ? 'active' : ''}`} onClick={() => router.push('/bulk-buy')} style={{cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 4, fontWeight: pathname === '/bulk-buy' ? 700 : 500}}>🚗 Auto Bulk Buy</span>
            <span className={`nav-text-link ${pathname === '/dealers' ? 'active' : ''}`} onClick={() => router.push('/dealers')} style={{cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 4, fontWeight: pathname === '/dealers' ? 700 : 500}}>🏎️ Dealers</span>
            <span className="nav-text-link" style={{display: 'inline-flex', alignItems: 'center', gap: 4, color: 'var(--primary-blue)', fontWeight: 600, cursor: 'pointer'}}>
              <Sparkles size={14} color="var(--primary-blue)"/> AI Assistant
            </span>
          </div>

          <div className="nav-right-actions">
            {isGuest ? (
              <div className="flex gap-4">
                <button 
                  onClick={() => router.push('/login')}
                  className="nav-text-link"
                  style={{border: 'none', background: 'transparent'}}
                >
                  Log In
                </button>
                <button 
                  onClick={() => router.push('/register')}
                  style={{background: 'var(--primary-blue)', color: 'white', padding: '6px 16px', borderRadius: 'var(--radius-md)', fontWeight: 600, border: 'none', cursor: 'pointer', whiteSpace: 'nowrap'}}
                >
                  Sign Up
                </button>
              </div>
            ) : (
              <>
                <span className={`nav-icon-link ${pathname === '/create' ? 'active' : ''}`} onClick={() => router.push('/create')} style={{ cursor: 'pointer' }}><PlusSquare size={22} /></span>
                <span className="nav-icon-link"><Search size={22} /></span>
                <span className="nav-icon-link"><Bell size={22} /></span>
                <span className={`nav-icon-link ${pathname === '/messages' ? 'active' : ''}`} onClick={() => router.push('/messages')} style={{ cursor: 'pointer' }}><MessageCircle size={22} /></span>
                <span className="nav-icon-link" onClick={() => router.push('/profile')} style={{ cursor: 'pointer' }} title="Profile">
                  <img src={currentUser?.avatar_url} style={{width: 32, height: 32, borderRadius: '50%', border: '1px solid var(--border-light)', objectFit: 'cover', flexShrink: 0}} alt="Profile"/>
                </span>
                <span className="nav-icon-link" onClick={logout} title="Log Out" style={{cursor: 'pointer'}}>
                  <LogOut size={22} color="var(--text-secondary)" />
                </span>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Mobile Header */}
      <header className="mobile-header">
        <div className="logo" onClick={() => router.push('/')} style={{cursor: 'pointer'}}>
          <Compass size={24} /><span>RealSocial</span>
        </div>
        <div className="actions-left" style={{ gap: '8px', display: 'flex', alignItems: 'center' }}>
          {isGuest ? (
            <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
              <button 
                onClick={() => router.push('/login')}
                style={{
                  background: 'transparent',
                  border: '1px solid var(--border-medium, #cbd5e1)',
                  padding: '6px 12px',
                  borderRadius: 'var(--radius-md, 8px)',
                  fontWeight: 600,
                  fontSize: '0.8rem',
                  cursor: 'pointer',
                  color: 'var(--text-primary)'
                }}
              >
                Log In
              </button>
              <button 
                onClick={() => router.push('/register')}
                style={{
                  background: 'var(--primary-blue, #2563eb)',
                  color: 'white',
                  border: 'none',
                  padding: '6px 12px',
                  borderRadius: 'var(--radius-md, 8px)',
                  fontWeight: 600,
                  fontSize: '0.8rem',
                  cursor: 'pointer'
                }}
              >
                Sign Up
              </button>
            </div>
          ) : (
            <>
              <button className="icon-btn"><Search size={22} /></button>
              <button className="icon-btn"><Bell size={22} /></button>
            </>
          )}
        </div>
      </header>

      {/* Mobile Bottom Navigation */}
      {!isGuest && (
        <nav className="mobile-nav">
        <div className={`nav-item ${pathname === '/' ? 'active' : ''}`} onClick={() => router.push('/')}>
          <Home size={24} />
          <span style={{fontSize: '0.65rem', marginTop: 2}}>Home</span>
        </div>
        <div className={`nav-item ${pathname === '/discover' ? 'active' : ''}`} onClick={() => router.push('/discover')}>
          <Compass size={24} />
          <span style={{fontSize: '0.65rem', marginTop: 2}}>Discover</span>
        </div>
        <div className={`nav-item ${pathname === '/groups' ? 'active' : ''}`} onClick={() => router.push('/groups')}>
          <Users size={24} />
          <span style={{fontSize: '0.65rem', marginTop: 2}}>Groups</span>
        </div>
        <div className={`nav-item ${pathname === '/create' ? 'active' : ''}`} onClick={() => router.push('/create')}>
          <PlusSquare size={24} />
          <span style={{fontSize: '0.65rem', marginTop: 2}}>Create</span>
        </div>
        <div className={`nav-item ${pathname === '/messages' ? 'active' : ''}`} onClick={() => router.push('/messages')}>
          <MessageCircle size={24} />
          <span style={{fontSize: '0.65rem', marginTop: 2}}>Messages</span>
        </div>
        <div className={`nav-item ${pathname === '/profile' ? 'active' : ''}`} onClick={() => router.push('/profile')}>
          <img src={currentUser?.avatar_url} style={{width: 24, height: 24, borderRadius: '50%'}} alt="Profile"/>
          <span style={{fontSize: '0.65rem', marginTop: 2}}>Profile</span>
        </div>
      </nav>
      )}
    </>
  );
};
