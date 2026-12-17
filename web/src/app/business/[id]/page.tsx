"use client";
import { API_BASE_URL } from '@/config/api';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Building, MapPin, Mail, Phone, BadgeCheck, CheckCircle2, ChevronRight, Grid, Image as ImageIcon, MessageSquare, Info, Check, LayoutDashboard } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import DealerBrandProfile from '@/components/dealers/DealerBrandProfile';
import ProviderProfileView from '@/components/services/ProviderProfileView';

const SERVICE_CATEGORIES = new Set([
  'services',
  'home_loans',
  'loans',
  'interior',
  'architect',
  'legal',
  'vaastu',
  'property_management',
  'insurance',
  'packers_movers',
  'home_automation',
]);

export default function BusinessProfile() {
  const params = useParams();
  const router = useRouter();
  const { currentUser } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  
  const [business, setBusiness] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isFollowing, setIsFollowing] = useState(false);
  const [togglingFollow, setTogglingFollow] = useState(false);

  useEffect(() => {
    if (params.id && params.id !== 'demo-123') {
      fetch(`${API_BASE_URL}/api/v1/businesses/${params.id}`)
        .then(res => res.json())
        .then(data => {
          if (data.status === 'success') {
            const cat = String(data.data.category || '').toLowerCase();
            if (SERVICE_CATEGORIES.has(cat)) {
              setBusiness(data.data);
              return;
            }
            let displayStatus = 'Business Profile';
            if (data.data.verificationStatus === 'verified') displayStatus = 'Verified Business';
            else if (data.data._count?.projects > 0) displayStatus = 'Active Business';
            
            setBusiness({
              ...data.data,
              status: displayStatus,
              location: data.data.city ? `${data.data.city}${data.data.state ? `, ${data.data.state}` : ''}` : 'Location not set',
              logoUrl: data.data.logoUrl || 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?q=80&w=300',
              coverUrl: data.data.coverUrl || 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?q=80&w=2075&auto=format&fit=crop',
              phone: data.data.phone || 'Not provided',
              email: data.data.email || 'Not provided',
              description: data.data.description || 'No description provided.',
            });
          }
        })
        .catch(err => console.error("Error fetching business:", err))
        .finally(() => setLoading(false));
    } else {
      // Demo fallback
      setBusiness({
        id: params.id,
        name: 'Prestige Estates',
        category: 'Builder / Developer',
        description: 'Creating luxurious living spaces for the modern family. With over 20 years of experience, we focus on quality, transparency, and timely delivery.',
        location: 'Mumbai, MH',
        email: 'contact@prestigeestates.com',
        phone: '+91 98765 43210',
        coverUrl: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?q=80&w=2075&auto=format&fit=crop',
        logoUrl: 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?q=80&w=300',
        status: 'Verified Business'
      });
      setLoading(false);
    }
  }, [params.id]);

  useEffect(() => {
    if (!currentUser?.id || currentUser.id === 'guest' || !params.id) return;
    fetch(`${API_BASE_URL}/api/v1/users/${currentUser.id}/following`)
      .then(res => res.json())
      .then(data => {
        if (data.status === 'success' && Array.isArray(data.data)) {
          const followed = data.data.some(
            (f: any) => f.targetType === 'business' && f.targetId === params.id
          );
          setIsFollowing(followed);
        }
      })
      .catch(err => console.error('Error checking follow status:', err));
  }, [currentUser?.id, params.id]);

  const handleToggleFollow = async () => {
    if (!currentUser || currentUser.id === 'guest' || currentUser.role === 'guest') {
      router.push('/login');
      return;
    }
    if (!params.id || togglingFollow) return;

    const prev = isFollowing;
    setIsFollowing(!prev);
    setTogglingFollow(true);

    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/users/${currentUser.id}/follow`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ targetType: 'business', targetId: params.id })
      });
      const data = await res.json();
      if (!res.ok || data.status !== 'success') {
        setIsFollowing(prev);
      } else if (data.data?.status === 'followed') {
        setIsFollowing(true);
      } else if (data.data?.status === 'unfollowed') {
        setIsFollowing(false);
      }
    } catch (err) {
      console.error('Failed to toggle follow:', err);
      setIsFollowing(prev);
    } finally {
      setTogglingFollow(false);
    }
  };

  if (loading) {
    return <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-main)' }}>Loading profile...</div>;
  }

  if (!business) {
    return <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-main)' }}>Business not found</div>;
  }

  if (business.category === 'dealer' || business.category === 'auto_dealer') {
    return <DealerBrandProfile id={business.id} mode="dealer" />;
  }

  if (SERVICE_CATEGORIES.has(String(business.category || '').toLowerCase())) {
    return <ProviderProfileView providerId={business.id} initialBusiness={business} />;
  }

  const renderStatusBadge = () => {
    if (business.status === 'Verified Business') {
      return (
        <div style={{ display: 'flex', alignItems: 'center', gap: 4, background: '#dcfce7', color: '#166534', padding: '4px 10px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 700 }}>
          <BadgeCheck size={14} /> Verified Business
        </div>
      );
    } else if (business.status === 'Active Business') {
      return (
        <div style={{ display: 'flex', alignItems: 'center', gap: 4, background: '#e0f2fe', color: '#0369a1', padding: '4px 10px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 700 }}>
          <CheckCircle2 size={14} /> Active Business
        </div>
      );
    }
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: 4, background: '#f1f5f9', color: '#475569', padding: '4px 10px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 700 }}>
        <Building size={14} /> Business Profile
      </div>
    );
  };

  return (
    <div style={{ background: 'var(--bg-main)', minHeight: '100vh', fontFamily: 'Inter, sans-serif' }}>
      
      {/* Header with Cover */}
      <div style={{ position: 'relative', height: '200px', width: '100%' }}>
        <img src={business.coverUrl} alt="Cover" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', background: 'linear-gradient(to bottom, rgba(0,0,0,0.4), transparent)' }}></div>
        
        {/* Nav Back */}
        <button onClick={() => router.back()} style={{ position: 'absolute', top: 16, left: 16, background: 'rgba(255,255,255,0.2)', backdropFilter: 'blur(10px)', border: 'none', borderRadius: '50%', width: 40, height: 40, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'white' }}>
          <ArrowLeft size={24} />
        </button>
      </div>

      {/* Profile Info Overlay */}
      <div style={{ padding: '0 20px', position: 'relative', zIndex: 10, marginTop: '-50px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
          <div style={{ position: 'relative' }}>
            <img 
              src={business.logoUrl} 
              alt={business.name} 
              style={{ width: 100, height: 100, borderRadius: '16px', objectFit: 'cover', border: '4px solid var(--bg-main)', background: 'white' }} 
            />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: 12 }}>
            {(() => {
              const isDealerBiz = business.category === 'dealer' || business.category === 'auto_dealer';
              const canOpenDealerDash = isDealerBiz && currentUser && ['dealer', 'broker', 'admin', 'super_admin'].includes(currentUser.role);
              const canOpenBuilderDash = !isDealerBiz && currentUser && ['builder', 'admin', 'super_admin'].includes(currentUser.role);
              const targetDashboard = canOpenDealerDash ? '/dealers/dashboard' : (currentUser?.role === 'dealer' ? '/dealers/dashboard' : '/builder/dashboard');
              if (!canOpenDealerDash && !canOpenBuilderDash && currentUser?.role !== 'dealer') return null;
              return (
                <button
                  onClick={() => router.push(targetDashboard)}
                  style={{
                    background: '#0f172a',
                    color: 'white',
                    border: 'none',
                    padding: '8px 16px',
                    borderRadius: '20px',
                    fontSize: '0.86rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}
                >
                  <LayoutDashboard size={15} /> Go to Dashboard
                </button>
              );
            })()}
            <button
              onClick={handleToggleFollow}
              disabled={togglingFollow}
              style={{
                background: isFollowing ? '#eff6ff' : 'var(--primary-blue)',
                color: isFollowing ? 'var(--primary-blue)' : 'white',
                border: isFollowing ? '1px solid var(--primary-blue)' : 'none',
                padding: '8px 20px',
                borderRadius: '20px',
                fontSize: '0.9rem',
                fontWeight: 700,
                cursor: togglingFollow ? 'wait' : 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                transition: 'all 0.15s ease'
              }}
            >
              {isFollowing ? <><Check size={15} /> Following</> : '+ Follow'}
            </button>
          </div>
        </div>

        <div style={{ marginTop: '12px' }}>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800, margin: '0 0 4px', color: 'var(--text-primary)' }}>{business.name}</h1>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', fontWeight: 500 }}>{business.category}</span>
            <span style={{ color: 'var(--border-light)' }}>•</span>
            <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 4 }}><MapPin size={14} /> {business.location}</span>
          </div>
          
          {renderStatusBadge()}
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', overflowX: 'auto', borderBottom: '1px solid var(--border-light)', marginTop: '24px', padding: '0 20px', gap: '24px', scrollbarWidth: 'none' }}>
        {[
          { id: 'overview', label: 'Overview', icon: <Building size={16} /> },
          { id: 'projects', label: 'Projects', icon: <Grid size={16} /> },
          { id: 'posts', label: 'Posts', icon: <ImageIcon size={16} /> },
          { id: 'reviews', label: 'Reviews', icon: <MessageSquare size={16} /> },
          { id: 'about', label: 'About', icon: <Info size={16} /> }
        ].map(tab => (
          <div 
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{ 
              padding: '12px 0', 
              color: activeTab === tab.id ? 'var(--primary-blue)' : 'var(--text-secondary)',
              fontWeight: activeTab === tab.id ? 700 : 600,
              borderBottom: activeTab === tab.id ? '2px solid var(--primary-blue)' : '2px solid transparent',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              whiteSpace: 'nowrap',
              fontSize: '0.95rem'
            }}
          >
            {tab.label}
          </div>
        ))}
      </div>

      {/* Tab Content */}
      <div style={{ padding: '24px 20px' }}>
        
        {activeTab === 'overview' && (
          <div className="tab-overview" style={{ animation: 'fadeIn 0.3s' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 800, margin: '0 0 12px' }}>About the Business</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: 1.6, margin: '0 0 24px' }}>
              {business.description}
            </p>

            <h3 style={{ fontSize: '1.1rem', fontWeight: 800, margin: '0 0 12px' }}>Contact Info</h3>
            <div style={{ background: 'var(--bg-surface)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-light)', padding: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
                <div style={{ width: 36, height: 36, borderRadius: '50%', background: '#eff6ff', color: 'var(--primary-blue)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Phone size={18} /></div>
                <div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Phone</div>
                  <div style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-primary)' }}>{business.phone}</div>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ width: 36, height: 36, borderRadius: '50%', background: '#eff6ff', color: 'var(--primary-blue)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Mail size={18} /></div>
                <div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Email</div>
                  <div style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-primary)' }}>{business.email}</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'projects' && (
          <div className="tab-projects" style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-secondary)' }}>
            <Grid size={48} color="var(--border-light)" style={{ marginBottom: 16 }} />
            <h3 style={{ margin: '0 0 8px', color: 'var(--text-primary)' }}>No Projects Yet</h3>
            <p style={{ fontSize: '0.9rem', margin: 0 }}>This business hasn't uploaded any projects.</p>
          </div>
        )}
        
        {activeTab === 'posts' && (
          <div className="tab-posts" style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-secondary)' }}>
            <ImageIcon size={48} color="var(--border-light)" style={{ marginBottom: 16 }} />
            <h3 style={{ margin: '0 0 8px', color: 'var(--text-primary)' }}>No Posts Yet</h3>
            <p style={{ fontSize: '0.9rem', margin: 0 }}>This business hasn't made any announcements.</p>
          </div>
        )}

        {activeTab === 'reviews' && (
          <div className="tab-reviews" style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-secondary)' }}>
            <MessageSquare size={48} color="var(--border-light)" style={{ marginBottom: 16 }} />
            <h3 style={{ margin: '0 0 8px', color: 'var(--text-primary)' }}>No Reviews</h3>
            <p style={{ fontSize: '0.9rem', margin: 0 }}>Be the first to leave a review!</p>
          </div>
        )}

        {activeTab === 'about' && (
          <div className="tab-about" style={{ animation: 'fadeIn 0.3s' }}>
            <div style={{ background: 'var(--bg-surface)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-light)', padding: '20px' }}>
               <h3 style={{ fontSize: '1rem', fontWeight: 800, margin: '0 0 16px' }}>Business Verification</h3>
               <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                 {business.status === 'Verified Business' ? (
                   <>
                    <BadgeCheck size={24} color="#16a34a" />
                    <div>
                      <div style={{ fontWeight: 700, color: 'var(--text-primary)', marginBottom: 4 }}>Identity Verified by Admin</div>
                      <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>This business has provided authentic registration details.</div>
                    </div>
                   </>
                 ) : (
                   <>
                    <Building size={24} color="#64748b" />
                    <div>
                      <div style={{ fontWeight: 700, color: 'var(--text-primary)', marginBottom: 4 }}>Unverified Profile</div>
                      <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>This is a user-created profile and has not yet been verified by our team.</div>
                    </div>
                   </>
                 )}
               </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
