'use client';

import React from 'react';
import { Search, ShieldAlert, CheckCircle } from 'lucide-react';

export default function AdminUsers() {
  const usersList = [
    { id: 1, name: 'Rahul Deshmukh', role: 'Buyer', status: 'Active', joined: '12 Jan 2024' },
    { id: 2, name: 'Aura Developers', role: 'Builder', status: 'Verified', joined: '05 Feb 2024' },
    { id: 3, name: 'Vikram Singh', role: 'Broker', status: 'Suspended', joined: '10 Mar 2024' },
    { id: 4, name: 'Priya Sharma', role: 'Buyer', status: 'Active', joined: '15 Apr 2024' }
  ];

  return (
    <div>
      <h1 style={{ fontSize: '2rem', fontWeight: 800, color: '#0f172a', marginBottom: '8px' }}>User Management</h1>
      <p style={{ color: '#64748b', marginBottom: '32px' }}>Monitor users, manage roles, and suspend malicious accounts.</p>

      <div style={{ display: 'flex', gap: 16, marginBottom: 24 }}>
        <div style={{ flex: 1, position: 'relative' }}>
          <Search size={20} color="#94a3b8" style={{ position: 'absolute', left: 16, top: 12 }} />
          <input 
            type="text" 
            placeholder="Search by name, email, or user ID..." 
            style={{ width: '100%', padding: '12px 16px 12px 48px', borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '1rem', outline: 'none' }} 
          />
        </div>
        <select style={{ padding: '12px 24px', borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '1rem', background: 'white', outline: 'none' }}>
          <option>All Roles</option>
          <option>Buyers</option>
          <option>Builders</option>
          <option>Brokers</option>
        </select>
      </div>

      <div style={{ background: 'white', borderRadius: '12px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead style={{ background: '#f8fafc', fontSize: '0.85rem', color: '#64748b', textTransform: 'uppercase' }}>
            <tr>
              <th style={{ padding: '16px 24px', fontWeight: 600 }}>User Info</th>
              <th style={{ padding: '16px 24px', fontWeight: 600 }}>Role</th>
              <th style={{ padding: '16px 24px', fontWeight: 600 }}>Status</th>
              <th style={{ padding: '16px 24px', fontWeight: 600 }}>Joined</th>
              <th style={{ padding: '16px 24px', fontWeight: 600 }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {usersList.map((user) => (
              <tr key={user.id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                <td style={{ padding: '16px 24px', fontWeight: 600, color: '#334155' }}>
                  {user.name}
                  <div style={{ fontSize: '0.8rem', color: '#94a3b8', fontWeight: 400 }}>ID: {user.id}000X</div>
                </td>
                <td style={{ padding: '16px 24px', color: '#475569', fontWeight: 500 }}>{user.role}</td>
                <td style={{ padding: '16px 24px' }}>
                  <span style={{ 
                    padding: '4px 10px', borderRadius: '16px', fontSize: '0.75rem', fontWeight: 700,
                    background: user.status === 'Active' ? '#dcfce7' : user.status === 'Verified' ? '#e0f2fe' : '#fee2e2',
                    color: user.status === 'Active' ? '#16a34a' : user.status === 'Verified' ? '#0284c7' : '#dc2626'
                  }}>
                    {user.status}
                  </span>
                </td>
                <td style={{ padding: '16px 24px', color: '#64748b', fontSize: '0.9rem' }}>{user.joined}</td>
                <td style={{ padding: '16px 24px' }}>
                  <button style={{ padding: '6px 16px', background: 'white', border: '1px solid #cbd5e1', color: '#334155', borderRadius: '6px', cursor: 'pointer', fontSize: '0.85rem', fontWeight: 600 }}>
                    Manage
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
