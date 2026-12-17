'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import {
  ChevronLeft, Search, Home, Briefcase, Paintbrush, Scale, Shield, Truck,
  Settings, Users, Star, CheckCircle, MessageCircle, FileText, ArrowRight,
  Calculator, Plus, MapPin, RotateCcw, Car
} from 'lucide-react';
import { mockServices } from '../../data/mock_services';
import { API_BASE_URL } from '@/config/api';
import { useAuth } from '@/contexts/AuthContext';
import { ServiceQuoteModal } from './ServiceQuoteModal';

const DEFAULT_SERVICE_COVER = 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?q=80&w=1200&auto=format&fit=crop';

const CATEGORY_MAP: Record<string, string> = {
  home_loans: 'Home Loans',
  loans: 'Home Loans',
  legal: 'Legal Services',
  interior: 'Interior Design',
  architect: 'Architecture',
  vaastu: 'Vaastu & Inspection',
  property_management: 'Property Mgmt',
  agency: 'Real Estate Advisory',
  services: 'General Services'
};

const CATEGORIES = [
  { id: 'all', name: 'All Services', icon: <Briefcase size={20} /> },
  { id: 'Home Loans', name: 'Home Loans', icon: <Home size={20} /> },
  { id: 'Legal Services', name: 'Legal Services', icon: <Scale size={20} /> },
  { id: 'Interior Design', name: 'Interior Design', icon: <Paintbrush size={20} /> },
  { id: 'Architecture', name: 'Architecture', icon: <Briefcase size={20} /> },
  { id: 'Home Automation', name: 'Home Automation', icon: <Settings size={20} /> },
  { id: 'Insurance', name: 'Insurance', icon: <Shield size={20} /> },
  { id: 'Packers & Movers', name: 'Packers & Movers', icon: <Truck size={20} /> },
  { id: 'Property Mgmt', name: 'Property Mgmt', icon: <Users size={20} /> }
];

const EXCLUDED_NON_SERVICE_CATEGORIES = new Set(['builder', 'dealer', 'auto_dealer', 'broker']);

const normalizeBusinessToProvider = (b: any) => {
  const displayCat = CATEGORY_MAP[b.category] || (b.category ? String(b.category).replace(/_/g, ' ') : 'General Services');
  return {
    id: b.id,
    name: b.name,
    category: displayCat,
    rating: 4.8,
    reviews: 0,
    isVerified: b.verificationStatus === 'verified',
    isRegisteredLive: true,
    desc: b.description || `${displayCat} specialist serving ${b.city || 'your area'}.`,
    img: b.coverUrl || DEFAULT_SERVICE_COVER,
    avatar: b.logoUrl || DEFAULT_SERVICE_COVER,
    location: [b.city, b.state].filter(Boolean).join(', ') || b.officeAddress || 'India',
    phone: b.phone || 'Contact on enquiry',
    email: b.email || '',
    services: [displayCat, 'Consultation', 'Custom Quote']
  };
};

const ServicesMarketplace = () => {
  const router = useRouter();
  const { currentUser } = useAuth();
  const [selectedCat, setSelectedCat] = useState('All Services');
  const [searchQuery, setSearchQuery] = useState('');
  const [onlyVerified, setOnlyVerified] = useState(false);
  const [liveProviders, setLiveProviders] = useState<any[]>([]);
  const [quoteTarget, setQuoteTarget] = useState<{ name: string; category: string } | null>(null);

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/v1/businesses`)
      .then(res => res.json())
      .then(json => {
        if (json.status === 'success' && Array.isArray(json.data)) {
          const serviceBiz = json.data
            .filter((b: any) => !EXCLUDED_NON_SERVICE_CATEGORIES.has(String(b.category || '').toLowerCase()))
            .map(normalizeBusinessToProvider);
          setLiveProviders(serviceBiz);
        }
      })
      .catch(err => console.error('Failed to fetch registered service providers:', err));
  }, []);

  const allProviders = useMemo(() => {
    return [...liveProviders, ...mockServices];
  }, [liveProviders]);

  const filteredProviders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allProviders.filter(p => {
      if (selectedCat !== 'All Services' && !String(p.category).toLowerCase().includes(selectedCat.toLowerCase())) {
        return false;
      }
      if (onlyVerified && !p.isVerified) return false;
      if (q) {
        const haystack = `${p.name} ${p.category} ${p.desc} ${p.location || ''} ${(p.services || []).join(' ')}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [allProviders, selectedCat, onlyVerified, searchQuery]);

  const isServiceProviderAccount = Boolean(
    currentUser && ['service_provider', 'admin', 'super_admin'].includes(currentUser.role)
  );

  return (
    <div style={{ background: 'var(--bg-main, #f8fafc)', minHeight: '100vh', paddingBottom: '80px', fontFamily: 'Inter, sans-serif' }}>
      <ServiceQuoteModal
        isOpen={Boolean(quoteTarget)}
        onClose={() => setQuoteTarget(null)}
        providerName={quoteTarget?.name || ''}
        providerCategory={quoteTarget?.category}
      />

      {/* Sticky Header */}
      <div style={{ padding: '18px 20px', background: 'white', borderBottom: '1px solid #e2e8f0', position: 'sticky', top: 0, zIndex: 20 }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <button
                onClick={() => router.back()}
                style={{ background: '#f1f5f9', border: 'none', borderRadius: '50%', width: 38, height: 38, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
              >
                <ChevronLeft size={20} color="#0f172a" />
              </button>
              <div>
                <h1 style={{ fontSize: '1.35rem', fontWeight: 800, margin: 0, color: '#0f172a' }}>Services Marketplace</h1>
                <p style={{ margin: 0, fontSize: '0.82rem', color: '#64748b' }}>
                  Verified home &amp; auto loans, legal review, interiors, architects, and moving experts
                </p>
              </div>
            </div>

            <button
              onClick={() => router.push(isServiceProviderAccount ? '/profile/businesses' : '/register?role=service_provider')}
              style={{
                background: '#2563eb',
                color: 'white',
                border: 'none',
                borderRadius: 10,
                padding: '9px 16px',
                fontSize: '0.84rem',
                fontWeight: 700,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                cursor: 'pointer'
              }}
            >
              <Plus size={16} />
              {isServiceProviderAccount ? 'Manage My Service' : 'Register as Service Provider'}
            </button>
          </div>

          {/* Search Bar & Filters */}
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
            <div style={{ flex: '1 1 280px', position: 'relative' }}>
              <Search size={18} color="#94a3b8" style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)' }} />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search loans, legal, interior design, city, or provider name..."
                style={{
                  width: '100%',
                  padding: '11px 14px 11px 42px',
                  borderRadius: 12,
                  border: '1px solid #cbd5e1',
                  background: '#f8fafc',
                  fontSize: '0.9rem',
                  outline: 'none'
                }}
              />
            </div>

            <button
              type="button"
              onClick={() => setOnlyVerified(prev => !prev)}
              style={{
                padding: '10px 14px',
                borderRadius: 12,
                border: onlyVerified ? '1px solid #2563eb' : '1px solid #cbd5e1',
                background: onlyVerified ? '#eff6ff' : 'white',
                color: onlyVerified ? '#2563eb' : '#334155',
                fontSize: '0.84rem',
                fontWeight: 700,
                cursor: 'pointer'
              }}
            >
              {onlyVerified ? '✓ Verified Only' : 'Verified Only'}
            </button>

            {(selectedCat !== 'All Services' || searchQuery || onlyVerified) && (
              <button
                type="button"
                onClick={() => {
                  setSelectedCat('All Services');
                  setSearchQuery('');
                  setOnlyVerified(false);
                }}
                style={{
                  padding: '10px 14px',
                  borderRadius: 12,
                  border: 'none',
                  background: '#f1f5f9',
                  color: '#334155',
                  fontSize: '0.84rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 5
                }}
              >
                <RotateCcw size={14} /> Reset
              </button>
            )}
          </div>
        </div>
      </div>

      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '20px' }}>
        {/* Quick Calculators Strip */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 14, marginBottom: 22 }}>
          <div
            onClick={() => router.push('/calculator')}
            style={{
              background: 'linear-gradient(135deg, #2563eb, #0369a1)',
              color: 'white',
              borderRadius: 14,
              padding: '16px 18px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              cursor: 'pointer',
              boxShadow: '0 4px 12px rgba(37, 99, 235, 0.22)'
            }}
          >
            <div>
              <h3 style={{ margin: '0 0 4px', fontSize: '1.02rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: 7 }}>
                <Calculator size={18} /> Home Loan EMI Calculator
              </h3>
              <span style={{ fontSize: '0.82rem', opacity: 0.9 }}>Check monthly EMIs &amp; loan eligibility</span>
            </div>
            <ArrowRight size={20} />
          </div>

          <div
            onClick={() => router.push('/vehicle-calculator')}
            style={{
              background: 'linear-gradient(135deg, #0f172a, #1e293b)',
              color: 'white',
              borderRadius: 14,
              padding: '16px 18px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              cursor: 'pointer',
              boxShadow: '0 4px 12px rgba(15, 23, 42, 0.16)'
            }}
          >
            <div>
              <h3 style={{ margin: '0 0 4px', fontSize: '1.02rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: 7 }}>
                <Car size={18} /> Auto &amp; EV Finance Calculator
              </h3>
              <span style={{ fontSize: '0.82rem', opacity: 0.9 }}>Estimate car &amp; bike bulk-buy EMIs</span>
            </div>
            <ArrowRight size={20} />
          </div>
        </div>

        {/* Category Filter Pills */}
        <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 8, marginBottom: 20 }}>
          {CATEGORIES.map(cat => {
            const active = selectedCat === cat.name;
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCat(cat.name)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 7,
                  padding: '9px 15px',
                  borderRadius: 999,
                  fontSize: '0.84rem',
                  fontWeight: 700,
                  whiteSpace: 'nowrap',
                  cursor: 'pointer',
                  border: active ? '1px solid #2563eb' : '1px solid #e2e8f0',
                  background: active ? '#2563eb' : 'white',
                  color: active ? 'white' : '#334155'
                }}
              >
                {cat.icon}
                <span>{cat.name}</span>
              </button>
            );
          })}
        </div>

        {/* Providers Count */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 800, margin: 0, color: '#0f172a' }}>
            {selectedCat === 'All Services' ? 'Trusted Service Providers' : selectedCat} ({filteredProviders.length})
          </h2>
        </div>

        {/* Providers Grid */}
        {filteredProviders.length === 0 ? (
          <div style={{ background: 'white', borderRadius: 16, padding: 48, textAlign: 'center', border: '1px solid #e2e8f0' }}>
            <Briefcase size={36} color="#94a3b8" style={{ marginBottom: 10 }} />
            <h3 style={{ margin: '0 0 8px', color: '#0f172a' }}>No matching service providers</h3>
            <p style={{ margin: '0 0 18px', color: '#64748b', fontSize: '0.9rem' }}>
              Try clearing your search or selecting All Services.
            </p>
            <button
              onClick={() => {
                setSelectedCat('All Services');
                setSearchQuery('');
                setOnlyVerified(false);
              }}
              style={{ background: '#2563eb', color: 'white', border: 'none', padding: '10px 18px', borderRadius: 10, fontWeight: 700, cursor: 'pointer' }}
            >
              Show All Providers
            </button>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(310px, 1fr))', gap: 18 }}>
            {filteredProviders.map(provider => (
              <div
                key={provider.id}
                style={{
                  background: 'white',
                  borderRadius: 16,
                  border: '1px solid #e2e8f0',
                  overflow: 'hidden',
                  display: 'flex',
                  flexDirection: 'column',
                  boxShadow: '0 2px 10px rgba(15,23,42,0.03)'
                }}
              >
                <div
                  onClick={() => router.push(`/services/${provider.id}`)}
                  style={{ position: 'relative', height: 150, background: '#f1f5f9', cursor: 'pointer' }}
                >
                  <img
                    src={provider.img || DEFAULT_SERVICE_COVER}
                    alt={provider.name}
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = DEFAULT_SERVICE_COVER;
                    }}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                  <span style={{ position: 'absolute', top: 10, left: 10, background: 'rgba(255,255,255,0.94)', color: '#0f172a', padding: '4px 10px', borderRadius: 8, fontSize: '0.74rem', fontWeight: 700 }}>
                    {provider.category}
                  </span>
                  {provider.isRegisteredLive && (
                    <span style={{ position: 'absolute', top: 10, right: 10, background: '#2563eb', color: 'white', padding: '4px 8px', borderRadius: 8, fontSize: '0.7rem', fontWeight: 700 }}>
                      Registered
                    </span>
                  )}
                </div>

                <div style={{ padding: 16, flex: 1, display: 'flex', flexDirection: 'column' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                    <h3
                      onClick={() => router.push(`/services/${provider.id}`)}
                      style={{ margin: 0, fontSize: '1.08rem', fontWeight: 800, color: '#0f172a', cursor: 'pointer' }}
                    >
                      {provider.name}
                    </h3>
                    {provider.isVerified && <CheckCircle size={16} color="#2563eb" />}
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: '0.8rem', marginBottom: 10, flexWrap: 'wrap' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: '#eab308', fontWeight: 700 }}>
                      <Star size={14} fill="currentColor" /> {provider.rating}
                    </span>
                    <span style={{ color: '#64748b', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                      <MapPin size={13} /> {provider.location}
                    </span>
                  </div>

                  <p style={{ margin: '0 0 16px', fontSize: '0.86rem', color: '#475569', lineHeight: 1.45, flex: 1 }}>
                    {provider.desc}
                  </p>

                  <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
                    <button
                      onClick={() => router.push(`/messages?provider=${provider.id}`)}
                      style={{
                        flex: 1,
                        padding: '9px 10px',
                        borderRadius: 10,
                        border: '1px solid #cbd5e1',
                        background: 'white',
                        color: '#0f172a',
                        fontWeight: 700,
                        fontSize: '0.82rem',
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 6
                      }}
                    >
                      <MessageCircle size={15} /> Enquire
                    </button>
                    <button
                      onClick={() => setQuoteTarget({ name: provider.name, category: provider.category })}
                      style={{
                        flex: 1,
                        padding: '9px 10px',
                        borderRadius: 10,
                        border: 'none',
                        background: '#2563eb',
                        color: 'white',
                        fontWeight: 700,
                        fontSize: '0.82rem',
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 6
                      }}
                    >
                      <FileText size={15} /> Request Quote
                    </button>
                  </div>

                  <button
                    onClick={() => router.push(`/services/${provider.id}`)}
                    style={{
                      width: '100%',
                      padding: '8px',
                      borderRadius: 8,
                      border: 'none',
                      background: '#f8fafc',
                      color: '#2563eb',
                      fontWeight: 700,
                      fontSize: '0.82rem',
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 4
                    }}
                  >
                    View Full Profile <ArrowRight size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ServicesMarketplace;
