'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Shield, Users, AlertTriangle, BarChart2, Layers, LogOut } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { currentUser, loading, logout } = useAuth();

  const isLoginRoute = pathname === '/admin/login';
  const isAuthorizedAdmin = currentUser?.role === 'super_admin' || currentUser?.role === 'admin';

  useEffect(() => {
    if (isLoginRoute || loading) return;
    if (!isAuthorizedAdmin) {
      router.replace('/admin/login');
    }
  }, [isLoginRoute, loading, isAuthorizedAdmin, router]);

  if (isLoginRoute) {
    return <>{children}</>;
  }

  if (loading || !isAuthorizedAdmin) {
    return (
      <div style={{ minHeight: '100vh', width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f1f5f9', color: '#475569', fontWeight: 600 }}>
        Checking Super Admin credentials...
      </div>
    );
  }

  const navItems = [
    { name: 'Dashboard', path: '/admin', icon: <BarChart2 size={20} /> },
    { name: 'Manage Groups', path: '/admin/groups', icon: <Layers size={20} /> },
    { name: 'Users', path: '/admin/users', icon: <Users size={20} /> },
    { name: 'Reports & Content', path: '/admin/reports', icon: <AlertTriangle size={20} /> },
  ];

  return (
    <div style={{ display: 'flex', minHeight: '100vh', width: '100%', background: '#f1f5f9' }}>
      {/* Sidebar */}
      <aside style={{ width: 260, background: '#0f172a', color: 'white', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', flexShrink: 0 }}>
        <div>
          <div style={{ padding: '24px', display: 'flex', alignItems: 'center', gap: 12, borderBottom: '1px solid #1e293b' }}>
            <Shield color="#38bdf8" size={28} />
            <div>
              <h2 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 800 }}>Admin Center</h2>
              <span style={{ fontSize: '0.7rem', color: '#38bdf8', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                {currentUser.role.replace('_', ' ')}
              </span>
            </div>
          </div>
          <nav style={{ padding: '16px 8px', flex: 1, display: 'flex', flexDirection: 'column', gap: 4 }}>
            {navItems.map((item) => {
              const isActive = pathname === item.path;
              return (
                <Link 
                  key={item.name} 
                  href={item.path} 
                  style={{
                    display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px', borderRadius: 8,
                    textDecoration: 'none', color: isActive ? 'white' : '#94a3b8',
                    background: isActive ? '#3b82f6' : 'transparent',
                    fontWeight: isActive ? 600 : 500,
                    transition: 'all 0.2s'
                  }}
                >
                  {item.icon} {item.name}
                </Link>
              );
            })}
          </nav>
        </div>

        <div style={{ padding: '16px', borderTop: '1px solid #1e293b', display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <div style={{ fontSize: '0.82rem', color: '#cbd5e1', fontWeight: 600 }}>
            {currentUser.full_name}
            <div style={{ fontSize: '0.72rem', color: '#64748b', fontWeight: 400 }}>{currentUser.email}</div>
          </div>
          <button
            onClick={logout}
            style={{
              display: 'flex', alignItems: 'center', gap: 8, padding: '10px 12px',
              borderRadius: 8, background: '#1e293b', border: '1px solid #334155',
              color: '#f87171', fontSize: '0.84rem', fontWeight: 700, cursor: 'pointer'
            }}
          >
            <LogOut size={16} /> Log Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main style={{ flex: 1, padding: '32px', overflowY: 'auto', minWidth: 0 }}>
        {children}
      </main>
    </div>
  );
}
