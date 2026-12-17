'use client';

import React from 'react';
import { BarChart2, Users, FileText, CheckCircle, Clock, AlertTriangle } from 'lucide-react';

export default function AdminOverview() {
  return (
    <div>
      <h1 style={{ fontSize: '2rem', fontWeight: 800, color: '#0f172a', marginBottom: '8px' }}>Dashboard Overview</h1>
      <p style={{ color: '#64748b', marginBottom: '32px' }}>Welcome back, Admin. Here is what is happening on RealSocial today.</p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '24px', marginBottom: '40px' }}>
        <div style={{ background: 'white', padding: '24px', borderRadius: '16px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)', border: '1px solid #e2e8f0' }}>
          <div style={{ color: '#64748b', fontSize: '0.9rem', fontWeight: 600, marginBottom: '8px' }}>Total Active Users</div>
          <div style={{ fontSize: '2rem', fontWeight: 800, color: '#0f172a' }}>14,500</div>
          <div style={{ color: '#16a34a', fontSize: '0.85rem', fontWeight: 600, marginTop: '8px' }}>+12% this week</div>
        </div>
        <div style={{ background: 'white', padding: '24px', borderRadius: '16px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)', border: '1px solid #e2e8f0' }}>
          <div style={{ color: '#64748b', fontSize: '0.9rem', fontWeight: 600, marginBottom: '8px' }}>Active Group Deals</div>
          <div style={{ fontSize: '2rem', fontWeight: 800, color: '#0f172a' }}>142</div>
          <div style={{ color: '#16a34a', fontSize: '0.85rem', fontWeight: 600, marginTop: '8px' }}>+5 this week</div>
        </div>
        <div style={{ background: 'white', padding: '24px', borderRadius: '16px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)', border: '1px solid #e2e8f0' }}>
          <div style={{ color: '#64748b', fontSize: '0.9rem', fontWeight: 600, marginBottom: '8px' }}>Pending Reports</div>
          <div style={{ fontSize: '2rem', fontWeight: 800, color: '#ef4444' }}>28</div>
          <div style={{ color: '#ef4444', fontSize: '0.85rem', fontWeight: 600, marginTop: '8px' }}>Requires attention</div>
        </div>
        <div style={{ background: 'white', padding: '24px', borderRadius: '16px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)', border: '1px solid #e2e8f0' }}>
          <div style={{ color: '#64748b', fontSize: '0.9rem', fontWeight: 600, marginBottom: '8px' }}>Builder Verifications</div>
          <div style={{ fontSize: '2rem', fontWeight: 800, color: '#0f172a' }}>12</div>
          <div style={{ color: '#eab308', fontSize: '0.85rem', fontWeight: 600, marginTop: '8px' }}>Pending review</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px' }}>
        <div style={{ background: 'white', borderRadius: '16px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
          <div style={{ padding: '20px 24px', borderBottom: '1px solid #e2e8f0' }}>
            <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700 }}>Recent Platform Activity</h3>
          </div>
          <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {[
              { title: 'New Group Deal created by Aura Developers', time: '10 mins ago', icon: <CheckCircle size={16} color="#16a34a" /> },
              { title: 'Spam post reported by 5 users in Pune Community', time: '2 hours ago', icon: <AlertTriangle size={16} color="#ef4444" /> },
              { title: 'Builder verification submitted by Lodha Group', time: '5 hours ago', icon: <Clock size={16} color="#f59e0b" /> }
            ].map((activity, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '12px', paddingBottom: '16px', borderBottom: i !== 2 ? '1px solid #e2e8f0' : 'none' }}>
                <div style={{ padding: '8px', background: '#f8fafc', borderRadius: '8px' }}>
                  {activity.icon}
                </div>
                <div>
                  <div style={{ fontWeight: 600, color: '#334155' }}>{activity.title}</div>
                  <div style={{ fontSize: '0.85rem', color: '#64748b' }}>{activity.time}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
