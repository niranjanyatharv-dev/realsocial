import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Settings } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const RoleSwitcher = () => {
  const { currentUser, switchRole } = useAuth();
  const navigate = useNavigate();
  
  if (!currentUser) return null;

  const roles = [
    { id: 'usr_3', label: 'Buyer View' },
    { id: 'usr_1', label: 'Builder View' },
    { id: 'usr_4', label: 'Broker View' },
    { id: 'usr_5', label: 'Service View' },
    { id: 'usr_6', label: 'Admin View' },
  ];

  return (
    <div style={{
      position: 'fixed',
      bottom: '80px', // above bottom nav
      right: '20px',
      background: 'rgba(255,255,255,0.95)',
      backdropFilter: 'blur(8px)',
      padding: '12px',
      borderRadius: '12px',
      boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
      border: '1px solid var(--border-light)',
      zIndex: 9999,
      display: 'flex',
      flexDirection: 'column',
      gap: '8px',
      minWidth: '150px'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
        <Settings size={14} /> Dev: Switch Role
      </div>
      
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
        <img src={currentUser.avatar_url} style={{width: 24, height: 24, borderRadius: '50%'}} alt="avatar" />
        <span style={{fontSize: '0.8rem', fontWeight: 600}}>{currentUser.full_name}</span>
      </div>

      <select 
        value={currentUser.id} 
        onChange={async (e) => {
          await switchRole(e.target.value);
          navigate('/');
        }}
        style={{
          padding: '6px',
          borderRadius: '6px',
          border: '1px solid var(--border-light)',
          fontSize: '0.8rem',
          outline: 'none',
          cursor: 'pointer'
        }}
      >
        {roles.map(r => (
          <option key={r.id} value={r.id}>{r.label}</option>
        ))}
      </select>
    </div>
  );
};
