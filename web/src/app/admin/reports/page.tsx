'use client';

import React from 'react';
import { AlertTriangle, Trash2, Check, ShieldAlert } from 'lucide-react';

export default function AdminReports() {
  const reports = [
    { id: 1, type: 'Group', content: 'Fraudulent group claiming fake inventory...', reportedBy: 14, item: 'Aura Premium Deal' },
    { id: 2, type: 'Post', content: 'Crypto scam link posted in community', reportedBy: 5, item: 'Pune Buyers Club' },
    { id: 3, type: 'User', content: 'Broker posing as buyer to harvest leads', reportedBy: 8, item: 'User ID: 89912' }
  ];

  return (
    <div>
      <h1 style={{ fontSize: '2rem', fontWeight: 800, color: '#0f172a', marginBottom: '8px' }}>Reports & Moderation</h1>
      <p style={{ color: '#64748b', marginBottom: '32px' }}>Review flagged content, fraudulent groups, and reported users.</p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {reports.map(report => (
          <div key={report.id} style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
              <div>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '0.75rem', fontWeight: 700, color: '#dc2626', background: '#fee2e2', padding: '4px 10px', borderRadius: '16px', letterSpacing: '0.5px', textTransform: 'uppercase', marginBottom: 12 }}>
                  <AlertTriangle size={14} /> Reported {report.type}
                </div>
                <div style={{ fontSize: '1rem', fontWeight: 600, color: '#334155' }}>Target: {report.item}</div>
              </div>
              <span style={{ fontSize: '0.85rem', fontWeight: 600, background: '#f1f5f9', padding: '6px 12px', borderRadius: 8, color: '#475569' }}>
                <span style={{ color: '#dc2626' }}>{report.reportedBy} users</span> reported this
              </span>
            </div>
            
            <div style={{ background: '#fef2f2', borderLeft: '4px solid #dc2626', padding: '16px', fontSize: '1rem', color: '#7f1d1d', marginBottom: 24, borderRadius: '0 8px 8px 0' }}>
              <strong>Reason:</strong> "{report.content}"
            </div>

            <div style={{ display: 'flex', gap: 12 }}>
              <button style={{ flex: 1, padding: '12px', fontSize: '0.95rem', background: '#dc2626', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, cursor: 'pointer' }} onClick={() => window.confirm('Are you sure you want to permanently delete this content?')}>
                <Trash2 size={18}/> Remove Content / Suspend Target
              </button>
              <button style={{ flex: 1, padding: '12px', fontSize: '0.95rem', background: '#f8fafc', color: '#334155', border: '1px solid #cbd5e1', borderRadius: '8px', fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, cursor: 'pointer' }}>
                <Check size={18}/> Dismiss Report
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
