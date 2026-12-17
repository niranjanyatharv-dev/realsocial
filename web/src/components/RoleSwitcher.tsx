'use client';

import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Settings, ChevronDown, ChevronUp, User } from 'lucide-react';
import { useRouter } from 'next/navigation';

export const RoleSwitcher = () => {
  const { currentUser, switchRole } = useAuth();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const router = useRouter();
  
  if (!currentUser) return null;

  const roles = [
    { id: 'guest', label: 'Guest / Landing Page' },
    { id: 'usr_3', label: 'Buyer View' },
    { id: 'usr_1', label: 'Builder View' },
    { id: 'usr_4', label: 'Broker View' },
    { id: 'usr_5', label: 'Service View' },
    { id: 'usr_6', label: 'Admin View' },
  ];

  if (isCollapsed) {
    return (
      <button
        onClick={() => setIsCollapsed(false)}
        title="Open Role Switcher"
        style={{
          position: 'fixed',
          bottom: '24px',
          right: '16px',
          zIndex: 9999,
          background: '#0f172a',
          color: 'white',
          border: '1px solid #334155',
          borderRadius: '50px',
          padding: '8px 14px',
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          boxShadow: '0 8px 24px rgba(0,0,0,0.25)',
          cursor: 'pointer',
          fontSize: '0.75rem',
          fontWeight: 600
        }}
      >
        <Settings size={14} color="#38bdf8" />
        <span>Role</span>
      </button>
    );
  }

  return (
    <div style={{
      position: 'fixed',
      bottom: '20px',
      right: '16px',
      background: 'rgba(255, 255, 255, 0.96)',
      backdropFilter: 'blur(12px)',
      padding: '10px 14px',
      borderRadius: '14px',
      boxShadow: '0 10px 30px rgba(0, 0, 0, 0.15), 0 1px 3px rgba(0,0,0,0.08)',
      border: '1px solid #e2e8f0',
      zIndex: 9999,
      display: 'flex',
      flexDirection: 'column',
      gap: '8px',
      minWidth: '170px',
      maxWidth: '220px'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.72rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
          <Settings size={13} color="#2563eb" /> Dev Switcher
        </div>
        <button
          onClick={() => setIsCollapsed(true)}
          style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#94a3b8', padding: '2px', display: 'flex' }}
          title="Minimize"
        >
          <ChevronDown size={14} />
        </button>
      </div>
      
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <img 
          src={currentUser.avatar_url || 'https://cdn-icons-png.flaticon.com/512/149/149071.png'} 
          style={{ width: '22px', height: '22px', borderRadius: '50%', objectFit: 'cover', border: '1px solid #cbd5e1' }} 
          alt="avatar" 
        />
        <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#0f172a', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {currentUser.full_name}
        </span>
      </div>

      <select 
        value={currentUser.id} 
        onChange={async (e) => {
          await switchRole(e.target.value);
          router.push('/');
        }}
        style={{
          padding: '6px 8px',
          borderRadius: '8px',
          border: '1px solid #cbd5e1',
          fontSize: '0.75rem',
          fontWeight: 600,
          outline: 'none',
          cursor: 'pointer',
          width: '100%',
          background: '#f8fafc',
          color: '#0f172a'
        }}
      >
        {roles.map(r => (
          <option key={r.id} value={r.id}>{r.label}</option>
        ))}
      </select>
    </div>
  );
};
