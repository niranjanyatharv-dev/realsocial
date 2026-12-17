'use client';
import { API_BASE_URL } from '@/config/api';

import React, { useState, useEffect } from 'react';
import { Layers, ShieldCheck, XCircle, CheckCircle } from 'lucide-react';

export default function AdminGroups() {
  const [deals, setDeals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDeals = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/v1/groups/deals`);
        const data = await res.json();
        if (data.status === 'success') {
          setDeals(data.data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchDeals();
  }, []);

  return (
    <div>
      <h1 style={{ fontSize: '2rem', fontWeight: 800, color: '#0f172a', marginBottom: '8px' }}>Manage Groups & Deals</h1>
      <p style={{ color: '#64748b', marginBottom: '32px' }}>Review, approve, or reject builder deals and monitor groups.</p>

      <div style={{ background: 'white', borderRadius: '12px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead style={{ background: '#f8fafc', fontSize: '0.85rem', color: '#64748b', textTransform: 'uppercase' }}>
            <tr>
              <th style={{ padding: '16px 24px', fontWeight: 600 }}>Deal Info</th>
              <th style={{ padding: '16px 24px', fontWeight: 600 }}>Builder / Project</th>
              <th style={{ padding: '16px 24px', fontWeight: 600 }}>Traction</th>
              <th style={{ padding: '16px 24px', fontWeight: 600 }}>Status</th>
              <th style={{ padding: '16px 24px', fontWeight: 600 }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={5} style={{ padding: 24, textAlign: 'center' }}>Loading...</td></tr>
            ) : deals.length === 0 ? (
              <tr><td colSpan={5} style={{ padding: 24, textAlign: 'center' }}>No deals found.</td></tr>
            ) : deals.map((deal) => (
              <tr key={deal.id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                <td style={{ padding: '16px 24px' }}>
                  <div style={{ fontWeight: 700, color: '#0f172a', marginBottom: 4 }}>{deal.title}</div>
                  <div style={{ fontSize: '0.85rem', color: '#64748b' }}>Created: {new Date(deal.createdAt).toLocaleDateString()}</div>
                </td>
                <td style={{ padding: '16px 24px' }}>
                  <div style={{ fontWeight: 600, color: '#334155', marginBottom: 4 }}>{deal.business?.name || 'Unknown Builder'}</div>
                  <div style={{ fontSize: '0.85rem', color: '#64748b' }}>Project ID: {deal.projectId || 'N/A'}</div>
                </td>
                <td style={{ padding: '16px 24px' }}>
                  <div style={{ fontSize: '0.9rem', color: '#16a34a', fontWeight: 600 }}>{deal.members?.length || 0} Joined</div>
                  <div style={{ fontSize: '0.85rem', color: '#f59e0b', fontWeight: 600 }}>{deal.buyersNeeded} Required</div>
                </td>
                <td style={{ padding: '16px 24px' }}>
                  <span style={{ padding: '4px 10px', background: '#dcfce7', color: '#16a34a', borderRadius: '16px', fontSize: '0.75rem', fontWeight: 700 }}>
                    Active
                  </span>
                </td>
                <td style={{ padding: '16px 24px' }}>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button style={{ padding: '6px 12px', background: 'white', border: '1px solid #16a34a', color: '#16a34a', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.8rem', fontWeight: 600 }}>
                      <CheckCircle size={14} /> Approve
                    </button>
                    <button style={{ padding: '6px 12px', background: 'white', border: '1px solid #dc2626', color: '#dc2626', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.8rem', fontWeight: 600 }}>
                      <XCircle size={14} /> Reject
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
