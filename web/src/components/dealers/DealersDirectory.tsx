"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  ChevronLeft, Search, MapPin, Star, ShieldCheck, 
  Building2, Users, ArrowRight, Car, Bike, Zap, Plus 
} from 'lucide-react';
import { mockBrands, mockDealers } from '@/data/dealerBrandData';
import { API_BASE_URL } from '@/config/api';
import { useAuth } from '../../contexts/AuthContext';

export const DealersDirectory = () => {
  const router = useRouter();
  const { currentUser } = useAuth();
  const [activeTab, setActiveTab] = useState<'all' | 'brands' | 'dealers'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCity, setSelectedCity] = useState('All');
  const [liveDealers, setLiveDealers] = useState<any[]>([]);

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/v1/dealers`)
      .then(res => res.json())
      .then(json => {
        if (json.status === 'success' && Array.isArray(json.data)) {
          setLiveDealers(json.data);
        }
      })
      .catch(err => console.error('Failed to fetch registered dealers:', err));
  }, []);

  const allDealers = [
    ...liveDealers,
    ...mockDealers.filter(md => !liveDealers.some(ld => ld.id === md.id))
  ];

  const isDealerManager = Boolean(
    currentUser && ['dealer', 'broker', 'admin', 'super_admin'].includes(currentUser.role)
  );

  const filteredBrands = mockBrands.filter(b => 
    b.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    b.tagline.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredDealers = allDealers.filter(d => {
    const matchesQuery = d.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         (d.brandName || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
                         (d.city || '').toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCity = selectedCity === 'All' || d.city === selectedCity;
    return matchesQuery && matchesCity;
  });

  return (
    <div style={{ background: 'var(--bg-main, #f8fafc)', minHeight: '100vh', paddingBottom: '70px' }}>
      
      {/* Header */}
      <div style={{
        padding: '24px 20px', background: 'white', borderBottom: '1px solid var(--border-light, #e2e8f0)',
        position: 'sticky', top: 0, zIndex: 10
      }}>
        <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <button
                onClick={() => router.back()}
                style={{
                  background: '#f1f5f9', border: 'none', borderRadius: '50%',
                  width: 36, height: 36, display: 'flex', alignItems: 'center', justifyContent: 'center',
                  cursor: 'pointer'
                }}
              >
                <ChevronLeft size={20} />
              </button>
              <div>
                <h1 style={{ fontSize: '1.45rem', margin: 0, fontWeight: 800, color: '#0f172a' }}>
                  OEM Brands & Authorized Dealerships
                </h1>
                <p style={{ margin: 0, fontSize: '0.82rem', color: '#64748b' }}>
                  Direct factory warranty partners and verified vehicle test drive hubs
                </p>
              </div>
            </div>

            <button
              onClick={() => router.push(isDealerManager ? '/dealers/dashboard' : '/register?role=dealer')}
              style={{
                background: '#2563eb', color: 'white', border: 'none',
                borderRadius: 10, padding: '10px 16px', fontSize: '0.84rem', fontWeight: 700,
                display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer',
                boxShadow: '0 2px 8px rgba(37,99,235,0.22)'
              }}
            >
              <Plus size={16} />
              {isDealerManager ? 'Dealer Dashboard & Add Vehicle' : 'Register as Auto Dealer'}
            </button>
          </div>

          {/* Search Bar */}
          <div style={{ position: 'relative', marginBottom: 14 }}>
            <Search size={16} color="#94a3b8" style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)' }} />
            <input 
              type="text" 
              placeholder="Search OEM brand (e.g. Mahindra, Tata, Royal Enfield) or dealer name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                width: '100%', padding: '10px 14px 10px 40px', borderRadius: 10,
                border: '1px solid #cbd5e1', background: '#f8fafc', fontSize: '0.9rem', outline: 'none'
              }}
            />
          </div>

          {/* Tabs */}
          <div style={{ display: 'flex', gap: 8 }}>
            {[
              { id: 'all', label: 'All Partners' },
              { id: 'brands', label: 'OEM Brands' },
              { id: 'dealers', label: 'Regional Dealerships' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                style={{
                  padding: '7px 14px', borderRadius: 999, fontSize: '0.82rem', fontWeight: 600,
                  border: activeTab === tab.id ? '1px solid var(--primary-blue, #2563eb)' : '1px solid #e2e8f0',
                  background: activeTab === tab.id ? '#eff6ff' : 'white',
                  color: activeTab === tab.id ? 'var(--primary-blue, #2563eb)' : '#64748b',
                  cursor: 'pointer'
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '24px 16px' }}>
        
        {/* OEM BRANDS SECTION */}
        {(activeTab === 'all' || activeTab === 'brands') && (
          <div style={{ marginBottom: 32 }}>
            <h2 style={{ fontSize: '1.15rem', fontWeight: 800, marginBottom: 14, color: '#1e293b' }}>
              Official OEM Manufacturers
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
              {filteredBrands.map(brand => (
                <div
                  key={brand.id}
                  onClick={() => router.push(`/brand/${brand.id}`)}
                  style={{
                    background: 'white', borderRadius: 14, border: '1px solid #e2e8f0',
                    padding: '18px', cursor: 'pointer', display: 'flex', flexDirection: 'column',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.02)', transition: 'all 0.15s'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                    <img
                      src={brand.logo}
                      alt={brand.name}
                      style={{ width: 48, height: 48, borderRadius: 10, objectFit: 'cover', border: '1px solid #f1f5f9' }}
                    />
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700 }}>{brand.name}</h3>
                        <ShieldCheck size={16} color="var(--primary-blue, #2563eb)" />
                      </div>
                      <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{brand.tagline}</div>
                    </div>
                  </div>

                  <p style={{ fontSize: '0.82rem', color: '#475569', lineHeight: 1.5, margin: '0 0 14px', flex: 1 }}>
                    {brand.description}
                  </p>

                  <div style={{
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    borderTop: '1px solid #f1f5f9', paddingTop: 10, fontSize: '0.78rem'
                  }}>
                    <span style={{ color: '#16a34a', fontWeight: 700 }}>
                      {brand.activeBulkPools} Active Bulk Pools
                    </span>
                    <span style={{ color: 'var(--primary-blue, #2563eb)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4 }}>
                      View Showroom <ArrowRight size={13} />
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* REGIONAL DEALERSHIPS SECTION */}
        {(activeTab === 'all' || activeTab === 'dealers') && (
          <div>
            <h2 style={{ fontSize: '1.15rem', fontWeight: 800, marginBottom: 14, color: '#1e293b' }}>
              Authorized Regional Dealers
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
              {filteredDealers.map(dealer => (
                <div
                  key={dealer.id}
                  onClick={() => router.push(`/dealer/${dealer.id}`)}
                  style={{
                    background: 'white', borderRadius: 14, border: '1px solid #e2e8f0',
                    padding: '18px', cursor: 'pointer', display: 'flex', flexDirection: 'column',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.02)'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
                    <div>
                      <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>
                        {dealer.brandName} Partner
                      </span>
                      <h3 style={{ margin: '2px 0 4px', fontSize: '1.05rem', fontWeight: 700 }}>{dealer.name}</h3>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.78rem', color: '#64748b' }}>
                        <MapPin size={12} /> {dealer.address}, {dealer.city}
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 3, background: '#fef3c7', padding: '3px 8px', borderRadius: 6 }}>
                      <Star size={13} fill="#f59e0b" color="#f59e0b" />
                      <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#b45309' }}>{dealer.rating}</span>
                    </div>
                  </div>

                  <div style={{
                    background: '#f8fafc', padding: '8px 12px', borderRadius: 8,
                    marginBottom: 12, fontSize: '0.78rem', color: '#475569'
                  }}>
                    🚗 {dealer.vehiclesCount} vehicles in stock • VIP Delivery Desk
                  </div>

                  <div style={{
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    borderTop: '1px solid #f1f5f9', paddingTop: 10, fontSize: '0.78rem', marginTop: 'auto'
                  }}>
                    <span style={{ color: '#16a34a', fontWeight: 600 }}>
                      ✓ {dealer.openDeals} Active Bulk Buy Pools
                    </span>
                    <span style={{ color: 'var(--primary-blue, #2563eb)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4 }}>
                      Dealer Profile <ArrowRight size={13} />
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default DealersDirectory;

