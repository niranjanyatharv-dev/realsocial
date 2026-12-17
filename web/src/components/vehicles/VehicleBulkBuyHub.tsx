"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Users, PlusCircle, Search, Timer, MapPin, 
  CheckCircle2, ShieldCheck, ArrowRight, Calculator,
  Car, Bike, Zap, Sparkles, Filter, ChevronRight
} from 'lucide-react';
import { 
  mockVehicles, 
  mockVehicleBulkDeals, 
  mockVehicleDemandPools, 
  vehicleCategories 
} from '@/data/vehicleData';
import { JoinGroupDealModal } from './JoinGroupDealModal';
import { CreateDemandPoolModal } from './CreateDemandPoolModal';
import { API_BASE_URL } from '@/config/api';
import { useAuth } from '@/contexts/AuthContext';

export const VehicleBulkBuyHub = () => {
  const router = useRouter();
  const { currentUser } = useAuth();
  const canCreatePool = Boolean(currentUser && ['builder', 'dealer'].includes(currentUser.role));
  const [activeTab, setActiveTab] = useState<'dealer_deals' | 'buyer_pools' | 'catalog'>('dealer_deals');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  
  const [dealsList, setDealsList] = useState<any[]>(mockVehicleBulkDeals);
  const [catalogVehicles, setCatalogVehicles] = useState<any[]>(mockVehicles);
  const [demandPoolsList, setDemandPoolsList] = useState<any[]>(mockVehicleDemandPools);
  const [joinedDealIds, setJoinedDealIds] = useState<Set<string>>(new Set());
  const [joinedPoolIds, setJoinedPoolIds] = useState<Set<string>>(new Set());
  const [joiningPoolId, setJoiningPoolId] = useState<string | null>(null);
  
  const [selectedDealForJoin, setSelectedDealForJoin] = useState<any>(null);
  const [isJoinModalOpen, setIsJoinModalOpen] = useState(false);
  const [isCreatePoolOpen, setIsCreatePoolOpen] = useState(false);

  useEffect(() => {
    // Load live dealer-added vehicles
    fetch(`${API_BASE_URL}/api/v1/dealers/vehicles/all`)
      .then(res => res.json())
      .then(json => {
        if (json.status === 'success' && Array.isArray(json.data) && json.data.length > 0) {
          setCatalogVehicles([...json.data, ...mockVehicles]);
        }
      })
      .catch(err => console.error('Failed to fetch live dealer vehicles:', err));

    // Load live auto group bulk-buy deals
    fetch(`${API_BASE_URL}/api/v1/groups/deals`)
      .then(res => res.json())
      .then(json => {
        if (json.status === 'success' && Array.isArray(json.data)) {
          const liveAutoDeals = json.data
            .filter((d: any) =>
              d.business?.category === 'dealer' ||
              d.business?.category === 'auto_dealer' ||
              String(d.config || '').startsWith('Car •') ||
              String(d.config || '').startsWith('Bike •')
            )
            .map((d: any) => {
              const reg = Number(d.regularPrice || 0);
              const grp = Number(d.groupPrice || 0);
              const diff = reg > grp ? reg - grp : 0;
              const daysLeft = d.expiresAt
                ? Math.max(1, Math.ceil((new Date(d.expiresAt).getTime() - Date.now()) / (1000 * 60 * 60 * 24)))
                : 15;
              const isBike = String(d.config || '').startsWith('Bike');
              return {
                id: d.id,
                isLive: true,
                vehicleId: d.id,
                category: isBike ? 'bikes' : 'cars',
                title: d.title,
                img: d.imageUrl || 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?q=80&w=1200',
                dealer: d.business?.name || 'Authorized Dealer',
                dealerCity: d.location || d.business?.city || 'Pune',
                regularPrice: reg > 0 ? `₹${reg.toLocaleString()}` : 'Showroom Price',
                groupPrice: grp > 0 ? `₹${grp.toLocaleString()}` : 'Fleet Rate',
                savings: diff > 0 ? `Save ₹${diff.toLocaleString()}` : 'FLEET DISCOUNT',
                buyersJoined: d.members?.length || 0,
                buyersNeeded: d.buyersNeeded || 10,
                memberUserIds: (d.members || []).map((m: any) => m.userId),
                daysLeft,
                perks: [...(d.tiers || []).map((t: any) => t.benefit), 'Priority Showroom Delivery']
              };
            });
          if (liveAutoDeals.length > 0) {
            setDealsList([...liveAutoDeals, ...mockVehicleBulkDeals]);
          }
        }
      })
      .catch(err => console.error('Failed to fetch auto bulk deals:', err));

    // Load live auto demand pools
    fetch(`${API_BASE_URL}/api/v1/groups/demand-pools`)
      .then(res => res.json())
      .then(json => {
        if (json.status === 'success' && Array.isArray(json.data)) {
          const vehicleKeywords = ['vehicle', 'car', 'suv', 'sedan', 'hatchback', 'bike', 'scooter', 'ev', 'tata', 'mahindra', 'hyundai', 'tvs', 'ather', 'ola', 'royal enfield'];
          const livePools = json.data
            .filter((p: any) => {
              const pt = String(p.propertyType || '').toLowerCase();
              return vehicleKeywords.some(k => pt.includes(k));
            })
            .map((p: any) => {
              const daysLeft = p.expiresAt
                ? Math.max(1, Math.ceil((new Date(p.expiresAt).getTime() - Date.now()) / (1000 * 60 * 60 * 24)))
                : 15;
              const isBike = String(p.propertyType || '').toLowerCase().includes('bike') || String(p.propertyType || '').toLowerCase().includes('scooter');
              const creatorName = p.creator?.profile
                ? `${p.creator.profile.firstName || ''} ${p.creator.profile.lastName || ''}`.trim() || 'Verified Organizer'
                : 'Verified Organizer';
              return {
                id: p.id,
                isLive: true,
                category: isBike ? 'bikes' : 'cars',
                creator: creatorName,
                creatorAvatar: p.creator?.profile?.avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=150',
                location: p.location || 'Pune',
                daysLeft,
                title: `${p.propertyType || 'Vehicle'} Group Pool — ${p.location || 'City'}`,
                targetModel: p.propertyType || 'Vehicle',
                budgetTarget: p.budgetMax ? `₹${Number(p.budgetMax).toLocaleString()}` : 'Group Fleet Quote',
                buyersJoined: p.members?.length || 1,
                buyersNeeded: p.buyersNeeded || 10,
                memberUserIds: (p.members || []).map((m: any) => m.userId),
                bidsReceived: 0,
                bestBid: 'Awaiting dealer bids'
              };
            });
          if (livePools.length > 0) {
            setDemandPoolsList([...livePools, ...mockVehicleDemandPools]);
          }
        }
      })
      .catch(err => console.error('Failed to fetch demand pools:', err));
  }, []);

  useEffect(() => {
    if (!currentUser?.id || currentUser.id === 'guest') return;
    setJoinedDealIds(prev => {
      const next = new Set(prev);
      dealsList.forEach(d => {
        if (d.memberUserIds?.includes(currentUser.id)) next.add(d.id);
      });
      return next;
    });
    setJoinedPoolIds(prev => {
      const next = new Set(prev);
      demandPoolsList.forEach(p => {
        if (p.memberUserIds?.includes(currentUser.id)) next.add(p.id);
      });
      return next;
    });
  }, [currentUser?.id, dealsList, demandPoolsList]);

  // Filter deals
  const filteredDeals = dealsList.filter(deal => {
    const matchesCategory = selectedCategory === 'all' || deal.category === selectedCategory || 
      (selectedCategory === 'ev' && (deal.id.includes('curvv') || deal.id.includes('ola')));
    const matchesSearch = deal.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          (deal.dealer || '').toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  // Filter demand pools
  const filteredPools = demandPoolsList.filter(pool => {
    const matchesCategory = selectedCategory === 'all' || pool.category === selectedCategory;
    const matchesSearch = pool.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          pool.targetModel.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          pool.location.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  // Filter vehicles catalog
  const filteredVehicles = catalogVehicles.filter(veh => {
    const matchesCategory = selectedCategory === 'all' || veh.category === selectedCategory ||
      (selectedCategory === 'ev' && (veh.subCategory || '').includes('EV'));
    const matchesSearch = veh.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          (veh.brand || '').toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleOpenJoin = (deal: any) => {
    if (!currentUser?.id || currentUser.role === 'guest') {
      router.push('/login?redirect=/bulk-buy');
      return;
    }
    if (joinedDealIds.has(deal.id) && deal.isLive) {
      router.push(`/groups/${deal.id}`);
      return;
    }
    setSelectedDealForJoin(deal);
    setIsJoinModalOpen(true);
  };

  const handlePoolCreated = (newPool: any) => {
    setDemandPoolsList([newPool, ...demandPoolsList]);
    setActiveTab('buyer_pools');
  };

  const handleJoinedSuccess = (dealId: string, alreadyJoined?: boolean) => {
    setJoinedDealIds(prev => new Set(prev).add(dealId));
    if (!alreadyJoined) {
      setDealsList(prev => prev.map(d => d.id === dealId ? { ...d, buyersJoined: d.buyersJoined + 1 } : d));
    }
  };

  const handleJoinDemandPool = async (pool: any) => {
    if (!currentUser?.id || currentUser.role === 'guest') {
      router.push('/login?redirect=/bulk-buy');
      return;
    }
    if (joinedPoolIds.has(pool.id)) return;

    const isLivePool = Boolean(pool.isLive || /^[0-9a-f-]{36}$/i.test(String(pool.id)));
    if (isLivePool) {
      setJoiningPoolId(pool.id);
      try {
        const res = await fetch(`${API_BASE_URL}/api/v1/groups/demand-pools/${pool.id}/join`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId: currentUser.id,
            preferredUnit: pool.targetModel,
            purpose: 'self',
            timeline: 'immediate'
          })
        });
        const json = await res.json();
        if (!res.ok || json.status !== 'success') {
          alert(json.message || 'Could not join buyer pool');
          return;
        }
        setJoinedPoolIds(prev => new Set(prev).add(pool.id));
        if (!json.alreadyJoined) {
          setDemandPoolsList(prev => prev.map(p => p.id === pool.id ? { ...p, buyersJoined: p.buyersJoined + 1 } : p));
        }
      } catch {
        alert('Network error while joining buyer pool.');
      } finally {
        setJoiningPoolId(null);
      }
    } else {
      setJoinedPoolIds(prev => new Set(prev).add(pool.id));
      setDemandPoolsList(prev => prev.map(p => p.id === pool.id ? { ...p, buyersJoined: p.buyersJoined + 1 } : p));
    }
  };

  return (
    <div style={{ background: 'var(--bg-main, #f8fafc)', minHeight: '100vh', paddingBottom: '80px' }}>
      
      {/* Join Modal */}
      <JoinGroupDealModal
        isOpen={isJoinModalOpen}
        onClose={() => setIsJoinModalOpen(false)}
        deal={selectedDealForJoin}
        onJoinedSuccess={handleJoinedSuccess}
      />

      {/* Create Pool Modal (Builders & Dealers only) */}
      {canCreatePool && (
        <CreateDemandPoolModal
          isOpen={isCreatePoolOpen}
          onClose={() => setIsCreatePoolOpen(false)}
          onPoolCreated={handlePoolCreated}
        />
      )}

      {/* Hero Banner Header */}
      <div style={{
        background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)',
        color: 'white', padding: '32px 20px', borderBottom: '1px solid #334155'
      }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16 }}>
            <div>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, marginBottom: 8, background: 'rgba(37, 99, 235, 0.25)', border: '1px solid rgba(59, 130, 246, 0.4)', padding: '4px 10px', borderRadius: 999 }}>
                <Users size={14} color="#60a5fa" />
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#93c5fd', letterSpacing: '0.5px' }}>
                  AUTOMOTIVE GROUP BUYING DESK
                </span>
              </div>
              <h1 style={{ fontSize: '2.1rem', fontWeight: 800, margin: '0 0 8px', letterSpacing: '-0.5px' }}>
                Car & Bike Bulk Buy
              </h1>
              <p style={{ fontSize: '0.95rem', color: '#94a3b8', margin: 0, maxWidth: '600px', lineHeight: 1.5 }}>
                Pool buying demand with real buyers across your city. Unlock direct dealer fleet pricing, zero waitlists, and corporate accessory bundles.
              </p>
            </div>

            {canCreatePool && (
              <div style={{ display: 'flex', gap: 10 }}>
                <button
                  onClick={() => setIsCreatePoolOpen(true)}
                  style={{
                    background: 'var(--primary-blue, #2563eb)', color: 'white', border: 'none',
                    padding: '12px 20px', borderRadius: '12px', fontWeight: 700,
                    display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: '0.9rem',
                    boxShadow: '0 4px 14px rgba(37, 99, 235, 0.4)'
                  }}
                >
                  <PlusCircle size={18} /> Start Buyer Pool
                </button>
              </div>
            )}
          </div>

          {/* Value Props Row */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 14, marginTop: 28 }}>
            <div style={{ background: 'rgba(255,255,255,0.06)', borderRadius: 12, padding: '12px 16px', display: 'flex', alignItems: 'center', gap: 12, border: '1px solid rgba(255,255,255,0.08)' }}>
              <div style={{ width: 36, height: 36, borderRadius: 8, background: '#22c55e20', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <ShieldCheck size={20} color="#4ade80" />
              </div>
              <div>
                <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'white' }}>Authorized Dealers Only</div>
                <div style={{ fontSize: '0.72rem', color: '#94a3b8' }}>100% OEM factory warranties</div>
              </div>
            </div>

            <div style={{ background: 'rgba(255,255,255,0.06)', borderRadius: 12, padding: '12px 16px', display: 'flex', alignItems: 'center', gap: 12, border: '1px solid rgba(255,255,255,0.08)' }}>
              <div style={{ width: 36, height: 36, borderRadius: 8, background: '#3b82f620', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Sparkles size={20} color="#60a5fa" />
              </div>
              <div>
                <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'white' }}>Average ₹1.2L Savings</div>
                <div style={{ fontSize: '0.72rem', color: '#94a3b8' }}>Tiered volume reductions</div>
              </div>
            </div>

            <div style={{ background: 'rgba(255,255,255,0.06)', borderRadius: 12, padding: '12px 16px', display: 'flex', alignItems: 'center', gap: 12, border: '1px solid rgba(255,255,255,0.08)' }}>
              <div style={{ width: 36, height: 36, borderRadius: 8, background: '#eab30820', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Timer size={20} color="#facc15" />
              </div>
              <div>
                <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'white' }}>Priority Batch Delivery</div>
                <div style={{ fontSize: '0.72rem', color: '#94a3b8' }}>Skip 6-month waitlists</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '20px 16px' }}>
        
        {/* Search & Categories Bar */}
        <div style={{
          background: 'white', padding: '14px 16px', borderRadius: 14,
          border: '1px solid var(--border-light, #e2e8f0)', marginBottom: 20,
          display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center', justifyContent: 'space-between',
          boxShadow: '0 2px 8px rgba(0,0,0,0.02)'
        }}>
          {/* Category Chips */}
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {[
              { id: 'all', label: 'All Vehicles', icon: Sparkles },
              { id: 'cars', label: 'Cars & SUVs', icon: Car },
              { id: 'bikes', label: 'Bikes & Scooters', icon: Bike },
              { id: 'ev', label: 'Electric (EV)', icon: Zap },
            ].map(cat => {
              const IconComp = cat.icon;
              const isSelected = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 6,
                    padding: '8px 14px', borderRadius: 999, fontSize: '0.84rem',
                    border: isSelected ? '1px solid var(--primary-blue, #2563eb)' : '1px solid #e2e8f0',
                    background: isSelected ? '#eff6ff' : 'white',
                    color: isSelected ? 'var(--primary-blue, #2563eb)' : '#475569',
                    fontWeight: isSelected ? 700 : 500, cursor: 'pointer', transition: 'all 0.15s'
                  }}
                >
                  <IconComp size={15} />
                  {cat.label}
                </button>
              );
            })}
          </div>

          {/* Search Input */}
          <div style={{ position: 'relative', minWidth: '260px', flex: 1, maxWidth: '340px' }}>
            <Search size={16} color="#94a3b8" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} />
            <input
              type="text"
              placeholder="Search Thar Roxx, Curvv, Hunter..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                width: '100%', padding: '9px 12px 9px 36px', borderRadius: 8,
                border: '1px solid #cbd5e1', fontSize: '0.86rem', outline: 'none'
              }}
            />
          </div>
        </div>

        {/* Navigation Tabs */}
        <div style={{
          display: 'flex', gap: 6, borderBottom: '2px solid #e2e8f0',
          marginBottom: 24, paddingBottom: 0
        }}>
          {[
            { id: 'dealer_deals', label: '🔥 Verified Dealer Bulk Deals', count: filteredDeals.length },
            { id: 'buyer_pools', label: '👥 Buyer Demand Pools', count: filteredPools.length },
            { id: 'catalog', label: '🚗 Eligible Vehicle Catalog', count: filteredVehicles.length }
          ].map(t => {
            const isActive = activeTab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id as any)}
                style={{
                  background: 'none', border: 'none',
                  padding: '12px 18px', fontSize: '0.92rem', fontWeight: isActive ? 700 : 600,
                  color: isActive ? 'var(--primary-blue, #2563eb)' : '#64748b',
                  borderBottom: isActive ? '3px solid var(--primary-blue, #2563eb)' : '3px solid transparent',
                  cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8,
                  marginBottom: -2
                }}
              >
                <span>{t.label}</span>
                <span style={{
                  fontSize: '0.75rem', background: isActive ? '#eff6ff' : '#f1f5f9',
                  color: isActive ? 'var(--primary-blue, #2563eb)' : '#64748b',
                  padding: '2px 8px', borderRadius: 999, fontWeight: 700
                }}>
                  {t.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: DEALER BULK DEALS */}
        {activeTab === 'dealer_deals' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(330px, 1fr))', gap: 20 }}>
            {filteredDeals.map(deal => {
              const progressPct = Math.min(100, Math.round((deal.buyersJoined / deal.buyersNeeded) * 100));
              return (
                <div
                  key={deal.id}
                  style={{
                    background: 'white', borderRadius: 16, border: '1px solid #e2e8f0',
                    overflow: 'hidden', display: 'flex', flexDirection: 'column',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.03)', transition: 'transform 0.2s, box-shadow 0.2s'
                  }}
                >
                  {/* Deal Header Img */}
                  <div style={{ position: 'relative', height: 190, background: '#1e293b' }}>
                    <img
                      src={deal.img || 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?q=80&w=1200&auto=format&fit=crop'}
                      alt={deal.title}
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = deal.category === 'bikes'
                          ? 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?q=80&w=1200&auto=format&fit=crop'
                          : 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?q=80&w=1200&auto=format&fit=crop';
                      }}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                    <div style={{
                      position: 'absolute', top: 12, left: 12,
                      background: 'rgba(15, 23, 42, 0.85)', backdropFilter: 'blur(4px)',
                      color: 'white', padding: '4px 10px', borderRadius: 999,
                      fontSize: '0.74rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 5
                    }}>
                      <Timer size={12} color="#f59e0b" />
                      <span>{deal.daysLeft} Days Left</span>
                    </div>

                    <div style={{
                      position: 'absolute', top: 12, right: 12,
                      background: '#16a34a', color: 'white',
                      padding: '4px 10px', borderRadius: 999,
                      fontSize: '0.74rem', fontWeight: 800, letterSpacing: '0.3px'
                    }}>
                      {deal.savings}
                    </div>

                    <div style={{
                      position: 'absolute', bottom: 10, left: 12, right: 12,
                      background: 'rgba(255,255,255,0.92)', backdropFilter: 'blur(4px)',
                      padding: '6px 10px', borderRadius: 8, fontSize: '0.76rem', color: '#1e293b',
                      display: 'flex', alignItems: 'center', gap: 6, fontWeight: 600
                    }}>
                      <MapPin size={13} color="var(--primary-blue, #2563eb)" />
                      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {deal.dealer} ({deal.dealerCity})
                      </span>
                    </div>
                  </div>

                  {/* Body */}
                  <div style={{ padding: '18px', flex: 1, display: 'flex', flexDirection: 'column' }}>
                    <h3 style={{ margin: '0 0 10px', fontSize: '1.05rem', fontWeight: 800, color: '#0f172a', lineHeight: 1.35 }}>
                      {deal.title}
                    </h3>

                    {/* Price Tier Block */}
                    <div style={{
                      background: '#f8fafc', padding: '10px 12px', borderRadius: 10,
                      border: '1px solid #edf2f7', marginBottom: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'baseline'
                    }}>
                      <div>
                        <div style={{ fontSize: '0.7rem', color: '#64748b', fontWeight: 600, textTransform: 'uppercase' }}>Bulk Pool Price</div>
                        <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--primary-blue, #2563eb)' }}>
                          {deal.groupPrice}
                        </div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: '0.7rem', color: '#94a3b8', textDecoration: 'line-through' }}>
                          {deal.regularPrice}
                        </div>
                        <div style={{ fontSize: '0.74rem', fontWeight: 700, color: '#166534' }}>
                          Verified Fleet Rate
                        </div>
                      </div>
                    </div>

                    {/* Quorum Progress */}
                    <div style={{ marginBottom: 16 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: 6 }}>
                        <span style={{ fontWeight: 700, color: '#334155' }}>
                          {deal.buyersJoined} of {deal.buyersNeeded} Buyers Joined
                        </span>
                        <span style={{ fontWeight: 700, color: 'var(--primary-blue, #2563eb)' }}>
                          {progressPct}%
                        </span>
                      </div>
                      <div style={{ width: '100%', height: 8, background: '#e2e8f0', borderRadius: 999, overflow: 'hidden' }}>
                        <div style={{
                          width: `${progressPct}%`, height: '100%',
                          background: 'linear-gradient(90deg, var(--primary-blue, #2563eb), #38bdf8)',
                          borderRadius: 999, transition: 'width 0.4s ease'
                        }} />
                      </div>
                    </div>

                    {/* Perks List */}
                    <div style={{ marginBottom: 18, flex: 1 }}>
                      <div style={{ fontSize: '0.76rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', marginBottom: 6 }}>
                        Included Dealer Group Perks
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                        {deal.perks?.slice(0, 2).map((perk: string, i: number) => (
                          <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 6, fontSize: '0.8rem', color: '#334155' }}>
                            <CheckCircle2 size={14} color="#16a34a" style={{ marginTop: 2, flexShrink: 0 }} />
                            <span>{perk}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Action Button */}
                    <div style={{ display: 'flex', gap: 8 }}>
                      {joinedDealIds.has(deal.id) ? (
                        <button
                          onClick={() => deal.isLive && router.push(`/groups/${deal.id}`)}
                          style={{
                            flex: 1, background: '#16a34a', color: 'white',
                            border: 'none', padding: '11px', borderRadius: 10, fontWeight: 700,
                            fontSize: '0.88rem', cursor: deal.isLive ? 'pointer' : 'default', display: 'flex',
                            alignItems: 'center', justifyContent: 'center', gap: 8
                          }}
                        >
                          <CheckCircle2 size={16} /> {deal.isLive ? "You're In — View Group →" : 'Joined Bulk Pool ✓'}
                        </button>
                      ) : (
                        <button
                          onClick={() => handleOpenJoin(deal)}
                          style={{
                            flex: 1, background: 'var(--primary-blue, #2563eb)', color: 'white',
                            border: 'none', padding: '11px', borderRadius: 10, fontWeight: 700,
                            fontSize: '0.88rem', cursor: 'pointer', display: 'flex',
                            alignItems: 'center', justifyContent: 'center', gap: 8,
                            boxShadow: '0 4px 10px rgba(37, 99, 235, 0.2)'
                          }}
                        >
                          <Users size={16} /> Join Bulk Buy Pool
                        </button>
                      )}
                      {deal.isLive && !joinedDealIds.has(deal.id) && (
                        <button
                          onClick={() => router.push(`/groups/${deal.id}`)}
                          style={{
                            background: '#f1f5f9', color: '#0f172a',
                            border: 'none', padding: '11px 14px', borderRadius: 10, fontWeight: 700,
                            fontSize: '0.84rem', cursor: 'pointer'
                          }}
                        >
                          Details
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* TAB 2: BUYER DEMAND POOLS */}
        {activeTab === 'buyer_pools' && (
          <div>
            {canCreatePool && (
              <div style={{
                background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: 14,
                padding: '16px 20px', marginBottom: 20, display: 'flex', justifyContent: 'space-between',
                alignItems: 'center', flexWrap: 'wrap', gap: 12
              }}>
                <div>
                  <h4 style={{ margin: '0 0 4px', fontSize: '1rem', fontWeight: 700, color: '#1e40af' }}>
                    Launch a New Vehicle Buyer Pool
                  </h4>
                  <p style={{ margin: 0, fontSize: '0.85rem', color: '#3b82f6' }}>
                    Create a demand pool for a model so local buyers can join together for fleet pricing.
                  </p>
                </div>
                <button
                  onClick={() => setIsCreatePoolOpen(true)}
                  style={{
                    background: 'var(--primary-blue, #2563eb)', color: 'white', border: 'none',
                    padding: '9px 16px', borderRadius: 8, fontWeight: 700, cursor: 'pointer',
                    fontSize: '0.85rem'
                  }}
                >
                  + Create Custom Pool
                </button>
              </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(330px, 1fr))', gap: 20 }}>
              {filteredPools.map(pool => (
                <div
                  key={pool.id}
                  style={{
                    background: 'white', borderRadius: 16, border: '1px solid #e2e8f0',
                    padding: '20px', display: 'flex', flexDirection: 'column',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.03)'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <img
                        src={pool.creatorAvatar}
                        alt={pool.creator}
                        style={{ width: 36, height: 36, borderRadius: '50%', objectFit: 'cover' }}
                      />
                      <div>
                        <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#1e293b' }}>{pool.creator}</div>
                        <div style={{ fontSize: '0.74rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: 4 }}>
                          <MapPin size={11} /> {pool.location}
                        </div>
                      </div>
                    </div>
                    <span style={{
                      fontSize: '0.72rem', background: '#f1f5f9', color: '#475569',
                      padding: '3px 8px', borderRadius: 999, fontWeight: 600
                    }}>
                      {pool.daysLeft}d left
                    </span>
                  </div>

                  <h3 style={{ fontSize: '1.05rem', fontWeight: 800, margin: '0 0 10px', color: '#0f172a' }}>
                    {pool.title}
                  </h3>

                  <div style={{
                    background: '#f8fafc', padding: '10px', borderRadius: 8,
                    marginBottom: 14, fontSize: '0.82rem', display: 'flex', justifyContent: 'space-between'
                  }}>
                    <div>
                      <span style={{ color: '#64748b' }}>Target Model:</span> <strong>{pool.targetModel}</strong>
                    </div>
                    <div>
                      <span style={{ color: '#64748b' }}>Target:</span> <strong>{pool.budgetTarget}</strong>
                    </div>
                  </div>

                  <div style={{ marginBottom: 16 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', marginBottom: 4 }}>
                      <span style={{ color: '#475569', fontWeight: 600 }}>Quorum Progress</span>
                      <span style={{ color: 'var(--primary-blue, #2563eb)', fontWeight: 700 }}>
                        {pool.buyersJoined} / {pool.buyersNeeded} Joined
                      </span>
                    </div>
                    <div style={{ width: '100%', height: 6, background: '#e2e8f0', borderRadius: 999 }}>
                      <div style={{
                        width: `${Math.min(100, (pool.buyersJoined / pool.buyersNeeded) * 100)}%`,
                        height: '100%', background: '#3b82f6', borderRadius: 999
                      }} />
                    </div>
                  </div>

                  <div style={{
                    background: '#f0fdf4', border: '1px dashed #86efac',
                    padding: '8px 12px', borderRadius: 8, fontSize: '0.78rem', color: '#166534',
                    marginBottom: 16
                  }}>
                    ⚡ <strong>Dealer Bids:</strong> {pool.bidsReceived > 0 ? `${pool.bidsReceived} Dealers bidding` : pool.bestBid}
                  </div>

                  {joinedPoolIds.has(pool.id) ? (
                    <button
                      disabled
                      style={{
                        width: '100%', background: '#dcfce7', color: '#166534',
                        border: '1.5px solid #86efac', padding: '10px',
                        borderRadius: 10, fontWeight: 700, fontSize: '0.86rem', cursor: 'default',
                        marginTop: 'auto'
                      }}
                    >
                      ✓ Joined Buyer Pool
                    </button>
                  ) : (
                    <button
                      disabled={joiningPoolId === pool.id}
                      onClick={() => handleJoinDemandPool(pool)}
                      style={{
                        width: '100%', background: 'white', color: 'var(--primary-blue, #2563eb)',
                        border: '1.5px solid var(--primary-blue, #2563eb)', padding: '10px',
                        borderRadius: 10, fontWeight: 700, fontSize: '0.86rem', cursor: joiningPoolId === pool.id ? 'wait' : 'pointer',
                        marginTop: 'auto'
                      }}
                    >
                      {joiningPoolId === pool.id ? 'Joining...' : '+ Join This Buyer Pool'}
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: VEHICLE CATALOG */}
        {activeTab === 'catalog' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(310px, 1fr))', gap: 20 }}>
            {filteredVehicles.map(veh => (
              <div
                key={veh.id}
                style={{
                  background: 'white', borderRadius: 16, border: '1px solid #e2e8f0',
                  overflow: 'hidden', display: 'flex', flexDirection: 'column',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.03)'
                }}
              >
                <div style={{ position: 'relative', height: 170 }}>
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
                  <span style={{
                    position: 'absolute', top: 10, left: 10,
                    background: 'rgba(0,0,0,0.7)', color: 'white',
                    fontSize: '0.72rem', fontWeight: 700, padding: '3px 8px', borderRadius: 6
                  }}>
                    {veh.subCategory}
                  </span>
                  {veh.bulkBuyAvailable && (
                    <span style={{
                      position: 'absolute', top: 10, right: 10,
                      background: '#16a34a', color: 'white',
                      fontSize: '0.72rem', fontWeight: 700, padding: '3px 8px', borderRadius: 6
                    }}>
                      Bulk Deal Ready
                    </span>
                  )}
                </div>

                <div style={{ padding: '16px', flex: 1, display: 'flex', flexDirection: 'column' }}>
                  <div style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 600 }}>{veh.brand}</div>
                  <h3 style={{ margin: '2px 0 6px', fontSize: '1.05rem', fontWeight: 800 }}>{veh.name}</h3>
                  <div style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--primary-blue, #2563eb)', marginBottom: 8 }}>
                    {veh.price}
                  </div>
                  <p style={{ fontSize: '0.8rem', color: '#64748b', margin: '0 0 14px', lineHeight: 1.4, flex: 1 }}>
                    {veh.summary}
                  </p>

                  <div style={{ display: 'flex', gap: 8 }}>
                    <button
                      onClick={() => {
                        const targetDeal = dealsList.find(d => d.vehicleId === veh.id);
                        if (targetDeal) {
                          handleOpenJoin(targetDeal);
                        } else {
                          setActiveTab('dealer_deals');
                        }
                      }}
                      style={{
                        flex: 1, background: 'var(--primary-blue, #2563eb)', color: 'white',
                        border: 'none', padding: '9px', borderRadius: 8, fontWeight: 700,
                        fontSize: '0.82rem', cursor: 'pointer'
                      }}
                    >
                      Join Bulk Pool
                    </button>
                    <button
                      onClick={() => router.push('/calculator')}
                      style={{
                        background: '#f1f5f9', color: '#334155', border: 'none',
                        padding: '9px 12px', borderRadius: 8, cursor: 'pointer'
                      }}
                      title="EMI Calculator"
                    >
                      <Calculator size={16} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
};

export default VehicleBulkBuyHub;

