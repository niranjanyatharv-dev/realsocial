"use client";
import { API_BASE_URL } from '@/config/api';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Users, Timer, TrendingUp, MapPin, Tag, ChevronRight, PlusCircle, Search } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

export default function GroupBuyingFeed() {
  const router = useRouter();
  const { currentUser } = useAuth();
  const canCreatePool = Boolean(currentUser && ['builder', 'dealer'].includes(currentUser.role));
  const [activeTab, setActiveTab] = useState('active_deals');

  const tabs = [
    { id: 'active_deals', label: 'Active Group Deals' },
    { id: 'popular', label: 'Popular Groups' },
    { id: 'near_me', label: 'Near Me' },
    { id: 'buyer_created', label: 'Buyer-Created Groups' },
    { id: 'expiring', label: 'Expiring Soon' }
  ];

  const [dummyDeals, setDummyDeals] = useState<any[]>([]);
  const [loadingDeals, setLoadingDeals] = useState(true);

  useEffect(() => {
    const fetchDeals = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/v1/groups/deals`);
        const data = await res.json();
        if (data.status === 'success') {
          // If no real deals yet, keep the UI nice by falling back to empty list, 
          // but for demo purposes, if db is empty we can leave it empty.
          setDummyDeals(data.data);
        }
      } catch (error) {
        console.error('Error fetching deals:', error);
      } finally {
        setLoadingDeals(false);
      }
    };
    fetchDeals();
  }, []);

  return (
    <div className="feed-column min-h-screen" style={{ background: 'var(--bg-main)' }}>
      
      {/* Header */}
      <div style={{ background: 'white', borderBottom: '1px solid var(--border-light)', padding: '24px 20px', position: 'sticky', top: 0, zIndex: 10 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <h1 style={{ fontSize: '1.75rem', fontWeight: 800, margin: '0 0 4px', letterSpacing: '-0.5px', display: 'flex', alignItems: 'center', gap: 8 }}>
              <Users size={24} color="var(--primary-blue)" /> Group Buying
            </h1>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', margin: 0 }}>
              Join forces with other buyers to unlock exclusive builder discounts.
            </p>
          </div>
          {canCreatePool && (
            <button 
              onClick={() => router.push('/groups/create')}
              style={{ 
                background: 'var(--primary-blue)', color: 'white', border: 'none', 
                padding: '8px 16px', borderRadius: 'var(--radius-full)', fontWeight: 600, 
                display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer', fontSize: '0.9rem',
                boxShadow: '0 4px 12px rgba(59, 130, 246, 0.2)'
              }}
            >
              <PlusCircle size={16} /> Create Group
            </button>
          )}
        </div>

        {/* Search */}
        <div style={{ position: 'relative', marginTop: 16 }}>
          <Search size={16} color="var(--text-secondary)" style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)' }} />
          <input 
            type="text" 
            placeholder="Search projects, locations, or builders..." 
            style={{ 
              width: '100%', padding: '12px 16px 12px 42px', borderRadius: 'var(--radius-full)', 
              border: '1px solid var(--border-medium)', background: '#f8fafc', fontSize: '0.95rem',
              outline: 'none'
            }}
          />
        </div>

        {/* Horizontal Tabs */}
        <div style={{ display: 'flex', gap: 12, marginTop: 20, overflowX: 'auto', paddingBottom: 4, scrollbarWidth: 'none' }} className="hide-scrollbar">
          {tabs.map(tab => (
            <button 
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{ 
                padding: '8px 16px', borderRadius: 'var(--radius-full)', whiteSpace: 'nowrap',
                background: activeTab === tab.id ? 'var(--text-primary)' : 'white',
                color: activeTab === tab.id ? 'white' : 'var(--text-secondary)',
                border: `1px solid ${activeTab === tab.id ? 'transparent' : 'var(--border-medium)'}`,
                fontWeight: 600, fontSize: '0.85rem', cursor: 'pointer', transition: 'all 0.2s ease'
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Feed Content */}
      <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: 24 }}>
        
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 800, margin: 0, color: 'var(--text-primary)' }}>Active Group Deals</h2>
        </div>

        {loadingDeals ? (
          <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-secondary)' }}>Loading deals...</div>
        ) : dummyDeals.length === 0 ? (
          <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-secondary)' }}>
            {canCreatePool ? 'No active group deals right now. Check back soon or create your own Demand Pool!' : 'No active group deals right now. Check back soon to join a group deal!'}
          </div>
        ) : dummyDeals.map((deal) => (
          <div 
            key={deal.id} 
            className="feed-card" 
            style={{ padding: 0, overflow: 'hidden', cursor: 'pointer', transition: 'transform 0.2s ease, box-shadow 0.2s ease' }}
            onClick={() => router.push(`/groups/${deal.id}`)}
            onMouseOver={(e) => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 12px 24px rgba(0,0,0,0.06)'; }}
            onMouseOut={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'var(--shadow-sm)'; }}
          >
            {/* Header Image & Tags */}
            <div style={{ height: 180, background: '#e2e8f0', position: 'relative' }}>
              {(deal.imageUrl || deal.project?.media?.[0]?.url) ? (
                <img 
                  src={deal.imageUrl || deal.project.media[0].url} 
                  alt={deal.title} 
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                  onError={(e) => {
                    e.currentTarget.src = 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?q=80&w=1080&auto=format&fit=crop';
                  }}
                />
              ) : (
                <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94a3b8' }}>No Image</div>
              )}
              <div style={{ position: 'absolute', top: 12, left: 12, background: 'rgba(255,255,255,0.95)', backdropFilter: 'blur(4px)', padding: '6px 10px', borderRadius: 'var(--radius-md)', fontSize: '0.75rem', fontWeight: 800, color: 'var(--primary-blue)', display: 'flex', alignItems: 'center', gap: 6, boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
                <TrendingUp size={14} /> GROUP DEAL
              </div>
              <div style={{ position: 'absolute', top: 12, right: 12, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)', padding: '6px 10px', borderRadius: 'var(--radius-md)', fontSize: '0.75rem', fontWeight: 700, color: 'white', display: 'flex', alignItems: 'center', gap: 6 }}>
                <Timer size={14} color="#facc15" /> Ends in {Math.ceil((new Date(deal.expiresAt).getTime() - Date.now()) / (1000 * 3600 * 24))} Days
              </div>
            </div>

            {/* Content */}
            <div style={{ padding: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                <div>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: 800, margin: '0 0 4px', color: 'var(--text-primary)' }}>
                    {deal.title}
                  </h3>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, color: 'var(--text-secondary)', fontSize: '0.85rem', fontWeight: 500 }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><MapPin size={14} /> {deal.location}</span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><Tag size={14} /> By {deal.business?.name}</span>
                  </div>
                </div>
              </div>

              {/* Pricing & Benefit Highlight */}
              <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '16px', marginTop: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', textDecoration: 'line-through', fontWeight: 600 }}>Regular: ₹{deal.regularPrice}L</div>
                  <div style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--text-primary)', marginTop: 2 }}>₹{deal.groupPrice}L</div>
                </div>
                <div style={{ background: '#dcfce7', color: '#16a34a', padding: '8px 12px', borderRadius: '8px', fontSize: '0.85rem', fontWeight: 700, textAlign: 'right' }}>
                  {deal.tiers?.length > 0 ? deal.tiers[0].benefit : 'Group Discount'}
                </div>
              </div>

              {/* Progress Bar */}
              <div style={{ marginTop: '20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', fontWeight: 700, marginBottom: 8 }}>
                  <span style={{ color: 'var(--primary-blue)' }}>{deal.members?.length || 0} Buyers Joined</span>
                  <span style={{ color: 'var(--text-secondary)' }}>Target: {deal.buyersNeeded}</span>
                </div>
                <div style={{ height: 8, background: '#e2e8f0', borderRadius: 4, overflow: 'hidden' }}>
                  <div style={{ width: `${((deal.members?.length || 0) / deal.buyersNeeded) * 100}%`, height: '100%', background: 'linear-gradient(90deg, var(--primary-blue), #6366f1)', borderRadius: 4 }} />
                </div>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: 8, fontWeight: 500 }}>
                  Only {deal.buyersNeeded - (deal.members?.length || 0)} more buyers needed to unlock this tier!
                </p>
              </div>

            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
