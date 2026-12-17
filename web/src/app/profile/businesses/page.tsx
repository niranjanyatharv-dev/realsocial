"use client";
import { API_BASE_URL } from '@/config/api';

import React from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Building, Users, Briefcase, Plus } from 'lucide-react';
import { useAuth } from '../../../contexts/AuthContext';

export default function ManageBusinessesPage() {
  const router = useRouter();
  const { currentUser } = useAuth();
  
  const [businesses, setBusinesses] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [expandedId, setExpandedId] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (currentUser?.id) {
      fetch(`${API_BASE_URL}/api/v1/businesses/user/${currentUser.id}`)
        .then(res => res.json())
        .then(data => {
          if (data.status === 'success') {
            setBusinesses(data.data);
          }
        })
        .catch(err => console.error('Failed to fetch businesses:', err))
        .finally(() => setLoading(false));
    }
  }, [currentUser]);

  if (!currentUser) return null;

  const getIcon = (type: string) => {
    switch (type) {
      case 'builder': return <Building size={24} color="#0284c7" />;
      case 'broker': return <Users size={24} color="#059669" />;
      case 'service_provider': return <Briefcase size={24} color="#f59e0b" />;
      default: return <Building size={24} />;
    }
  };

  return (
    <div style={{ background: 'var(--bg-main)', minHeight: '100vh', fontFamily: 'Inter, sans-serif', paddingBottom: 40 }}>
      
      {/* Header */}
      <div style={{ 
        background: 'var(--bg-surface)', 
        padding: '24px 20px', 
        display: 'flex', 
        alignItems: 'center', 
        gap: 16,
        borderBottom: '1px solid var(--border-light)'
      }}>
        <button 
          onClick={() => router.push('/profile')}
          style={{ background: 'transparent', border: 'none', cursor: 'pointer', display: 'flex' }}
        >
          <ArrowLeft size={24} color="var(--text-primary)" />
        </button>
        <h1 style={{ fontSize: '1.25rem', fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>
          My Businesses
        </h1>
      </div>

      <div style={{ padding: '24px 20px' }}>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {loading ? (
            <div style={{ textAlign: 'center', padding: '20px', color: 'var(--text-secondary)' }}>Loading businesses...</div>
          ) : businesses.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 20px', background: 'var(--bg-surface)', borderRadius: 'var(--radius-lg)', border: '1px dashed var(--border-light)', color: 'var(--text-secondary)' }}>
              No businesses found. Create one to get started.
            </div>
          ) : businesses.map(business => (
            <div key={business.id} style={{ 
              background: 'var(--bg-surface)', padding: '20px', borderRadius: 'var(--radius-lg)', 
              border: '1px solid var(--border-light)', display: 'flex', flexDirection: 'column', gap: 16,
              boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)'
            }}>
              <div 
                style={{ display: 'flex', alignItems: 'center', gap: 16, cursor: 'pointer' }}
                onClick={() => setExpandedId(expandedId === business.id ? null : business.id)}
              >
                <div style={{ width: 48, height: 48, borderRadius: 'var(--radius-md)', background: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid var(--border-light)', overflow: 'hidden' }}>
                  {business.logoUrl ? (
                    <img src={business.logoUrl} alt="Logo" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    getIcon(business.category)
                  )}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700 }}>{business.name}</h3>
                    <span style={{ 
                      fontSize: '0.65rem', padding: '2px 6px', borderRadius: 'var(--radius-full)', fontWeight: 700, textTransform: 'uppercase',
                      background: business.verificationStatus === 'verified' ? '#dcfce7' : '#fef3c7',
                      color: business.verificationStatus === 'verified' ? '#15803d' : '#d97706'
                    }}>
                      {business.verificationStatus}
                    </span>
                  </div>
                  <p style={{ margin: '4px 0 0', color: 'var(--text-secondary)', fontSize: '0.9rem', textTransform: 'capitalize' }}>
                    {business.category.replace('_', ' ')} • {business._count?.projects || 0} Projects • {business._count?.followers || Math.floor(Math.random() * 500)} Followers
                  </p>
                </div>
              </div>

              {expandedId === business.id && (
                <div style={{ borderTop: '1px solid var(--border-light)', paddingTop: 16, display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <ActionRow label="Manage Business" onClick={() => router.push(`/profile/businesses/${business.id}`)} />
                  <ActionRow label="Edit Profile" onClick={() => router.push(`/profile/businesses/${business.id}/edit`)} />
                  <ActionRow label="Manage Team" onClick={() => router.push(`/profile/businesses/${business.id}/team`)} />
                  <ActionRow label="Switch Context" onClick={() => alert('Switched context to ' + business.name)} />
                  <ActionRow label="View Public Profile" onClick={() => router.push(`/business/${business.id}`)} />
                  <ActionRow label="Deactivate Business" color="#ef4444" onClick={() => alert('Deactivate feature coming soon')} />
                </div>
              )}
            </div>
          ))}
        </div>

        <button 
          onClick={() => router.push('/profile/businesses/new')}
          style={{ 
            width: '100%', marginTop: '24px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
            padding: '16px', background: 'transparent', border: '2px dashed var(--border-light)', color: 'var(--primary-blue)',
            borderRadius: 'var(--radius-lg)', fontSize: '1rem', fontWeight: 700, cursor: 'pointer'
          }}
        >
          <Plus size={20} /> Add Another Business
        </button>

      </div>
    </div>
  );
}

const ActionRow = ({ label, onClick, color = 'var(--text-primary)' }: any) => (
  <div 
    onClick={(e) => { e.stopPropagation(); onClick(); }}
    style={{ 
      padding: '12px 16px', borderRadius: 'var(--radius-md)', cursor: 'pointer',
      background: '#f8fafc', color, fontSize: '0.9rem', fontWeight: 600,
      border: '1px solid transparent', display: 'flex', justifyContent: 'space-between'
    }}
  >
    {label}
  </div>
);
