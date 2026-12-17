"use client";
import { API_BASE_URL } from '@/config/api';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  ChevronLeft, MapPin, Star, ShieldCheck, Phone, Mail, Clock, 
  CheckCircle2, Award, ChevronRight, ArrowRight, Calendar, Users, LayoutDashboard
} from 'lucide-react';
import { mockBrands, mockDealers } from '@/data/dealerBrandData';
import { mockVehicles } from '@/data/vehicleData';
import { TestDriveModal } from '../vehicles/TestDriveModal';
import { useAuth } from '@/contexts/AuthContext';

interface DealerBrandProfileProps {
  id?: string;
  mode?: 'dealer' | 'brand' | 'auto';
}

export const DealerBrandProfile = ({ id, mode = 'auto' }: DealerBrandProfileProps) => {
  const router = useRouter();
  const { currentUser } = useAuth();

  const dealerMatch = mockDealers.find(d => d.id === id);
  const brandMatch = mockBrands.find(b => b.id === id);

  const [liveEntity, setLiveEntity] = useState<any>(null);
  const [loadingLive, setLoadingLive] = useState(Boolean(id && !dealerMatch && !brandMatch));

  useEffect(() => {
    if (!id || dealerMatch || brandMatch) {
      setLoadingLive(false);
      return;
    }
    setLoadingLive(true);
    fetch(`${API_BASE_URL}/api/v1/dealers/${id}`)
      .then(res => res.json())
      .then(json => {
        if (json.status === 'success' && json.data) {
          setLiveEntity(json.data);
          setActiveTab('inventory');
        }
      })
      .catch(err => console.error('Failed to fetch dealer profile:', err))
      .finally(() => setLoadingLive(false));
  }, [id, dealerMatch, brandMatch]);

  const isDealer = mode === 'dealer' || Boolean(liveEntity) || (mode === 'auto' && Boolean(dealerMatch));
  const entity = liveEntity || (isDealer ? (dealerMatch || mockDealers[0]) : (brandMatch || mockBrands[0]));
  const displayVehicles = liveEntity ? (liveEntity.vehicles || []) : mockVehicles;
  const liveGroupDeals = liveEntity?.groupDeals || [];

  const [activeTab, setActiveTab] = useState(isDealer ? 'inventory' : 'models');
  const [isFollowing, setIsFollowing] = useState(false);
  const [isTestDriveOpen, setIsTestDriveOpen] = useState(false);
  const [selectedVehicleForDrive, setSelectedVehicleForDrive] = useState<any>(mockVehicles[0]);

  useEffect(() => {
    if (!currentUser?.id || currentUser.id === 'guest' || !entity?.id) return;
    fetch(`${API_BASE_URL}/api/v1/users/${currentUser.id}/following`)
      .then(res => res.json())
      .then(data => {
        if (data.status === 'success' && Array.isArray(data.data)) {
          const followed = data.data.some((f: any) => f.targetType === 'dealer' && f.targetId === entity.id);
          setIsFollowing(followed);
        }
      })
      .catch(() => {});
  }, [currentUser?.id, entity?.id]);

  const handleToggleFollow = async () => {
    const prev = isFollowing;
    setIsFollowing(!prev);
    if (!currentUser?.id || currentUser.id === 'guest') return;
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/users/${currentUser.id}/follow`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ targetType: 'dealer', targetId: entity.id })
      });
      const data = await res.json();
      if (res.ok && data.status === 'success') {
        setIsFollowing(data.data?.status === 'followed');
      }
    } catch {
      setIsFollowing(prev);
    }
  };

  const tabs = isDealer 
    ? [
        { id: 'inventory', label: 'Ready Inventory' },
        { id: 'deals', label: 'Bulk Buy Deals' },
        { id: 'about', label: 'Showroom & Workshop' },
        { id: 'reviews', label: 'Customer Reviews' }
      ]
    : [
        { id: 'models', label: 'Vehicle Lineup' },
        { id: 'dealers', label: 'Authorized Showrooms' },
        { id: 'deals', label: 'Brand Bulk Deals' },
        { id: 'about', label: 'Heritage & Vision' }
      ];

  const handleTestDriveForModel = (vehOrId: any) => {
    const v = typeof vehOrId === 'string'
      ? (displayVehicles.find((item: any) => item.id === vehOrId) || displayVehicles[0] || mockVehicles[0])
      : vehOrId;
    setSelectedVehicleForDrive(v);
    setIsTestDriveOpen(true);
  };

  return (
    <div style={{ background: 'var(--bg-main, #f8fafc)', minHeight: '100vh', paddingBottom: '70px' }}>
      
      {/* Test Drive Modal */}
      <TestDriveModal
        isOpen={isTestDriveOpen}
        onClose={() => setIsTestDriveOpen(false)}
        vehicle={selectedVehicleForDrive}
      />

      {/* Header Banner */}
      <div style={{ position: 'relative', height: '220px', background: '#0f172a' }}>
        <img
          src={entity.coverImg || 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?q=80&w=1200'}
          alt={entity.name}
          style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.85 }}
        />
        <button 
          onClick={() => router.back()}
          style={{
            position: 'absolute', top: 16, left: 16, zIndex: 30,
            background: 'rgba(255,255,255,0.9)', backdropFilter: 'blur(6px)',
            border: 'none', borderRadius: '50%', width: 40, height: 40,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            cursor: 'pointer', boxShadow: '0 2px 8px rgba(0,0,0,0.15)'
          }}
        >
          <ChevronLeft size={24} />
        </button>
      </div>

      <div style={{ maxWidth: '1000px', margin: '-50px auto 0', padding: '0 16px', position: 'relative', zIndex: 10 }}>
        
        {/* Info Card */}
        <div style={{
          background: 'white', borderRadius: 16, border: '1px solid #e2e8f0',
          padding: '24px', boxShadow: '0 4px 14px rgba(0,0,0,0.04)', marginBottom: 20
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16 }}>
            <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
              <img
                src={entity.logo}
                alt={entity.name}
                style={{ width: 72, height: 72, borderRadius: 14, objectFit: 'cover', border: '2px solid white', boxShadow: '0 2px 10px rgba(0,0,0,0.1)' }}
              />
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <h1 style={{ margin: 0, fontSize: '1.6rem', fontWeight: 800 }}>{entity.name}</h1>
                  <ShieldCheck size={20} color="var(--primary-blue, #2563eb)" />
                </div>
                <div style={{ fontSize: '0.85rem', color: '#64748b', marginTop: 2 }}>
                  {entity.tagline || `${entity.brandName || ''} Authorized Partner`}
                </div>
                {isDealer && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 6, fontSize: '0.82rem', color: '#475569' }}>
                    <MapPin size={14} color="#94a3b8" />
                    <span>{entity.address}, {entity.city}</span>
                    <span>•</span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 3, color: '#f59e0b', fontWeight: 700 }}>
                      <Star size={13} fill="#f59e0b" />
                      <span>{entity.rating} ({entity.reviewsCount || 120} reviews)</span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              {isDealer && currentUser && ['dealer', 'broker', 'admin', 'super_admin'].includes(currentUser.role) && (
                <button
                  onClick={() => router.push('/dealers/dashboard')}
                  style={{
                    background: '#0f172a',
                    color: 'white', border: 'none',
                    padding: '10px 18px', borderRadius: 10, fontWeight: 700, fontSize: '0.88rem',
                    cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 6
                  }}
                >
                  <LayoutDashboard size={16} /> Go to Dashboard
                </button>
              )}
              <button
                onClick={handleToggleFollow}
                style={{
                  background: isFollowing ? '#f1f5f9' : 'var(--primary-blue, #2563eb)',
                  color: isFollowing ? '#1e293b' : 'white', border: 'none',
                  padding: '10px 20px', borderRadius: 10, fontWeight: 700, fontSize: '0.88rem',
                  cursor: 'pointer'
                }}
              >
                {isFollowing ? 'Following Dealership' : '+ Follow Updates'}
              </button>
            </div>
          </div>
        </div>

        {/* Tab Headers */}
        <div style={{ display: 'flex', gap: 8, borderBottom: '2px solid #e2e8f0', marginBottom: 20 }}>
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                background: 'none', border: 'none', padding: '12px 16px',
                fontSize: '0.92rem', fontWeight: activeTab === tab.id ? 700 : 500,
                color: activeTab === tab.id ? 'var(--primary-blue, #2563eb)' : '#64748b',
                borderBottom: activeTab === tab.id ? '3px solid var(--primary-blue, #2563eb)' : '3px solid transparent',
                cursor: 'pointer', marginBottom: -2
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Content: Inventory / Models */}
        {(activeTab === 'inventory' || activeTab === 'models') && (
          loadingLive ? (
            <div style={{ background: 'white', borderRadius: 14, padding: 36, textAlign: 'center', border: '1px solid #e2e8f0', color: '#64748b' }}>
              Loading dealership inventory...
            </div>
          ) : displayVehicles.length === 0 ? (
            <div style={{ background: 'white', borderRadius: 14, padding: 40, textAlign: 'center', border: '1px solid #e2e8f0' }}>
              <h3 style={{ margin: '0 0 8px', fontSize: '1.1rem', fontWeight: 700, color: '#0f172a' }}>No Vehicles Listed Yet</h3>
              <p style={{ color: '#64748b', fontSize: '0.9rem', marginBottom: 16 }}>
                This dealership has not added vehicles to its online showroom inventory yet.
              </p>
              {currentUser && ['dealer', 'broker', 'admin', 'super_admin'].includes(currentUser.role) && (
                <button
                  onClick={() => router.push('/dealers/dashboard')}
                  style={{ background: '#2563eb', color: 'white', border: 'none', padding: '10px 18px', borderRadius: 10, fontWeight: 700, cursor: 'pointer' }}
                >
                  Open Dealer Console to Add Vehicles
                </button>
              )}
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
              {displayVehicles.map((veh: any) => (
                <div
                  key={veh.id}
                  style={{
                    background: 'white', borderRadius: 14, border: '1px solid #e2e8f0',
                    overflow: 'hidden', display: 'flex', flexDirection: 'column'
                  }}
                >
                  <div style={{ height: 160, position: 'relative' }}>
                    <img
                      src={veh.coverImg || 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?q=80&w=1200&auto=format&fit=crop'}
                      alt={veh.name}
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = veh.category === 'bikes'
                          ? 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?q=80&w=1200&auto=format&fit=crop'
                          : 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?q=80&w=1200&auto=format&fit=crop';
                      }}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                    <span style={{ position: 'absolute', top: 10, right: 10, background: veh.bulkBuyAvailable ? '#2563eb' : '#16a34a', color: 'white', fontSize: '0.72rem', fontWeight: 700, padding: '2px 8px', borderRadius: 4 }}>
                      {veh.bulkBuyAvailable ? 'Bulk Deal Live' : 'Ready Stock'}
                    </span>
                  </div>
                  <div style={{ padding: '16px', flex: 1, display: 'flex', flexDirection: 'column' }}>
                    <h4 style={{ margin: '0 0 4px', fontSize: '1rem', fontWeight: 700 }}>{veh.name}</h4>
                    <div style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--primary-blue, #2563eb)', marginBottom: 8 }}>
                      {veh.price}
                    </div>
                    <div style={{ display: 'flex', gap: 8, marginTop: 'auto' }}>
                      <button
                        onClick={() => router.push(`/vehicle/${veh.id}`)}
                        style={{
                          flex: 1, background: '#f1f5f9', color: '#1e293b', border: 'none',
                          padding: '9px', borderRadius: 8, fontWeight: 600, fontSize: '0.82rem', cursor: 'pointer'
                        }}
                      >
                        View Specs
                      </button>
                      <button
                        onClick={() => handleTestDriveForModel(veh)}
                        style={{
                          flex: 1, background: 'var(--primary-blue, #2563eb)', color: 'white', border: 'none',
                          padding: '9px', borderRadius: 8, fontWeight: 700, fontSize: '0.82rem', cursor: 'pointer'
                        }}
                      >
                        Test Drive
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )
        )}

        {/* Tab Content: Bulk Deals */}
        {activeTab === 'deals' && (
          liveGroupDeals.length > 0 ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
              {liveGroupDeals.map((deal: any) => (
                <div key={deal.id} style={{ background: 'white', borderRadius: 14, border: '1px solid #e2e8f0', padding: 18 }}>
                  <span style={{ fontSize: '0.72rem', fontWeight: 700, background: '#ecfdf5', color: '#059669', padding: '3px 8px', borderRadius: 12 }}>
                    {deal.members?.length || 0} / {deal.buyersNeeded} Joined
                  </span>
                  <h4 style={{ margin: '8px 0 4px', fontSize: '1.05rem', fontWeight: 800 }}>{deal.title}</h4>
                  <p style={{ margin: '0 0 12px', fontSize: '0.84rem', color: '#64748b' }}>{deal.description}</p>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontWeight: 800, color: '#2563eb' }}>₹{Number(deal.groupPrice || 0).toLocaleString()}</span>
                    <button
                      onClick={() => router.push(`/groups/${deal.id}`)}
                      style={{ background: '#2563eb', color: 'white', border: 'none', padding: '8px 14px', borderRadius: 8, fontWeight: 700, fontSize: '0.82rem', cursor: 'pointer' }}
                    >
                      View Group Deal
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ background: 'white', padding: '24px', borderRadius: 14, border: '1px solid #e2e8f0', textAlign: 'center' }}>
              <h3 style={{ margin: '0 0 8px', fontSize: '1.2rem', fontWeight: 800 }}>
                Authorized Bulk Buy Desk
              </h3>
              <p style={{ color: '#64748b', fontSize: '0.9rem', marginBottom: 20 }}>
                This dealership has dedicated fleet allocations with certified volume discount tiers.
              </p>
              <button
                onClick={() => router.push('/bulk-buy')}
                style={{
                  background: 'var(--primary-blue, #2563eb)', color: 'white', border: 'none',
                  padding: '12px 24px', borderRadius: 10, fontWeight: 700, cursor: 'pointer'
                }}
              >
                Browse Active Bulk Buy Deals →
              </button>
            </div>
          )
        )}

        {/* Tab Content: About / Showroom & Workshop */}
        {activeTab === 'about' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ background: 'white', padding: '24px', borderRadius: 14, border: '1px solid #e2e8f0' }}>
              <h3 style={{ margin: '0 0 10px', fontSize: '1.1rem', fontWeight: 700 }}>About {entity.name}</h3>
              <p style={{ margin: 0, fontSize: '0.92rem', lineHeight: 1.6, color: '#475569' }}>
                {entity.description || entity.summary}
              </p>
            </div>

            <div style={{ background: 'white', padding: '24px', borderRadius: 14, border: '1px solid #e2e8f0' }}>
              <h3 style={{ margin: '0 0 14px', fontSize: '1.05rem', fontWeight: 700 }}>Showroom Contact &amp; Location</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12, fontSize: '0.9rem', color: '#334155' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <MapPin size={16} color="#2563eb" />
                  <span>{entity.address}{entity.city ? `, ${entity.city}` : ''}{entity.state ? `, ${entity.state}` : ''}</span>
                </div>
                {entity.phone && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <Phone size={16} color="#2563eb" />
                    <span>{entity.phone}</span>
                  </div>
                )}
                {entity.email && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <Mail size={16} color="#2563eb" />
                    <span>{entity.email}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Tab Content: Customer Reviews */}
        {activeTab === 'reviews' && (
          <div style={{ background: 'white', padding: '32px', borderRadius: 14, border: '1px solid #e2e8f0', textAlign: 'center', color: '#64748b' }}>
            <Award size={32} color="#f59e0b" style={{ marginBottom: 8 }} />
            <h3 style={{ margin: '0 0 6px', fontSize: '1.05rem', fontWeight: 700, color: '#0f172a' }}>Customer Showroom Rating: {entity.rating || 4.8} / 5</h3>
            <p style={{ margin: 0, fontSize: '0.88rem' }}>Verified buyer reviews for {entity.name} will appear here as deliveries complete.</p>
          </div>
        )}

      </div>
    </div>
  );
};

export default DealerBrandProfile;

