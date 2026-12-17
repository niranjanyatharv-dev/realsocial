'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  ChevronLeft, Star, CheckCircle, MessageCircle, FileText, Phone, Mail, Globe, MapPin, Award, Check, ShieldCheck, Edit3, Building2, Clock
} from 'lucide-react';
import { mockServices } from '../../data/mock_services';
import { API_BASE_URL } from '@/config/api';
import { useAuth } from '@/contexts/AuthContext';
import { ServiceQuoteModal } from './ServiceQuoteModal';

const SERVICE_COVERS = {
  decor: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?q=80&w=1200&auto=format&fit=crop',
  cleaning: 'https://images.unsplash.com/photo-1581578731548-c6464c695295?q=80&w=1200&auto=format&fit=crop',
  autoCare: 'https://images.unsplash.com/photo-1520340356584-f9917d1eea6f?q=80&w=1200&auto=format&fit=crop',
  finance: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?q=80&w=1200&auto=format&fit=crop',
  legal: 'https://images.unsplash.com/photo-1589829085413-56de8ae18c73?q=80&w=1200&auto=format&fit=crop',
  architect: 'https://images.unsplash.com/photo-1503387762-592deb58ef4e?q=80&w=1200&auto=format&fit=crop',
  default: 'https://images.unsplash.com/photo-1497366216548-37526070297c?q=80&w=1200&auto=format&fit=crop',
};

const CATEGORY_LABELS: Record<string, string> = {
  services: 'Service Provider',
  home_loans: 'Home & Auto Loans',
  loans: 'Home & Auto Loans',
  legal: 'Legal & Property Documentation',
  interior: 'Interior Design & Decor',
  architect: 'Architecture & Planning',
  vaastu: 'Vaastu & Property Inspection',
  property_management: 'Property Management',
  insurance: 'Insurance Advisory',
  packers_movers: 'Packers & Movers',
  home_automation: 'Home Automation',
};

const deriveServiceMetadata = (b: any) => {
  const rawCat = String(b.category || 'services').toLowerCase();
  const text = `${b.name || ''} ${b.description || ''}`.toLowerCase();
  const offerings: string[] = [];
  let displayCategory = CATEGORY_LABELS[rawCat] || String(b.category || 'Services').replace(/_/g, ' ');
  let defaultCover = SERVICE_COVERS.default;

  if (rawCat === 'interior' || /decor|decore|interior|modular|furnish|wallpaper|renovat/.test(text)) {
    displayCategory = rawCat === 'services' && /clean/.test(text)
      ? 'Home Decor & Cleaning Services'
      : 'Interior Design & Decor';
    defaultCover = SERVICE_COVERS.decor;
    offerings.push('Custom Home Decor & Design', 'Interior Styling & Fit-Outs', 'Space Planning');
  }

  if (/clean|housekeep|sanitiz|maid|deep clean/.test(text)) {
    if (rawCat === 'services' && !/decor|decore|interior/.test(text)) {
      displayCategory = 'Home Cleaning & Maintenance';
      defaultCover = SERVICE_COVERS.cleaning;
    }
    offerings.push('Deep Home Cleaning', 'Kitchen & Bath Sanitization', 'Post-Renovation Cleanup');
  }

  if (/wash|detailing|car|bike|auto|ceramic|polish/.test(text)) {
    if (rawCat === 'services') {
      displayCategory = 'Auto Wash & Detailing';
      defaultCover = SERVICE_COVERS.autoCare;
    }
    offerings.push('Car & Bike Washing', 'Interior & Exterior Detailing', 'Protective Coating & Care');
  }

  if (rawCat === 'home_loans' || rawCat === 'loans') {
    defaultCover = SERVICE_COVERS.finance;
    offerings.push('Home & Mortgage Loan Advisory', 'Auto Finance & Refinance', 'CIBIL & Eligibility Check', 'Bank Paperwork Support');
  } else if (rawCat === 'legal') {
    defaultCover = SERVICE_COVERS.legal;
    offerings.push('Title Search & RERA Verification', 'Sale Deed & Agreement Drafting', 'Stamp Duty & Registration Help');
  } else if (rawCat === 'architect') {
    defaultCover = SERVICE_COVERS.architect;
    offerings.push('2D Floor Plans & 3D Elevations', 'Structural & Interior Layout', 'Approval Drawings & Supervision');
  } else if (rawCat === 'vaastu') {
    defaultCover = SERVICE_COVERS.decor;
    offerings.push('Residential & Commercial Vaastu Audit', 'Floor Plan Optimization', 'Pre-Purchase Property Inspection');
  } else if (rawCat === 'property_management') {
    offerings.push('Verified Tenant Placement', 'Rent & Maintenance Management', 'Periodic Property Inspection');
  } else if (rawCat === 'home_automation') {
    offerings.push('Smart Lighting & Controls', 'Security & Access Automation', 'Climate & Voice Setup');
  }

  if (offerings.length === 0) {
    offerings.push(displayCategory, 'On-Site Assessment', 'End-to-End Service Execution');
  }
  offerings.push('Consultation & Custom Quote');

  const uniqueOfferings = Array.from(new Set(offerings));
  const fullLocation = [b.officeAddress, b.city, b.state, b.pinCode].filter(Boolean).join(', ') || 'Service Area Not Set';
  const shortLocation = [b.city, b.state].filter(Boolean).join(', ') || b.officeAddress || 'India';

  return {
    id: b.id,
    name: b.name,
    category: displayCategory,
    rawCategory: b.category,
    rating: b.rating || 4.8,
    reviews: b.reviews || 0,
    isVerified: b.verificationStatus === 'verified',
    desc: b.description || `${displayCategory} specialist serving ${shortLocation}.`,
    img: b.coverUrl || defaultCover,
    avatar: b.logoUrl || defaultCover,
    defaultCover,
    location: shortLocation,
    fullAddress: fullLocation,
    phone: b.phone || '',
    email: b.email || '',
    website: b.website || '',
    gstNumber: b.gstNumber || '',
    establishedYear: b.establishedYear || null,
    experience: b.establishedYear ? `Since ${b.establishedYear}` : 'Verified Service Business',
    completedProjects: b._count?.projects || 0,
    services: uniqueOfferings,
    portfolio: Array.isArray(b.portfolio) ? b.portfolio : [],
    members: Array.isArray(b.members) ? b.members : [],
  };
};

interface ProviderProfileViewProps {
  providerId: string;
  initialBusiness?: any;
}

const ProviderProfileView = ({ providerId, initialBusiness }: ProviderProfileViewProps) => {
  const router = useRouter();
  const { currentUser } = useAuth();
  const staticMatch = mockServices.find(p => p.id === providerId);
  const [liveProvider, setLiveProvider] = useState<any>(() =>
    !staticMatch && initialBusiness ? deriveServiceMetadata(initialBusiness) : null
  );
  const [loading, setLoading] = useState(!staticMatch && !initialBusiness);
  const [isQuoteOpen, setIsQuoteOpen] = useState(false);
  const [isFollowing, setIsFollowing] = useState(false);
  const [togglingFollow, setTogglingFollow] = useState(false);

  useEffect(() => {
    if (staticMatch) {
      setLoading(false);
      return;
    }
    if (initialBusiness && initialBusiness.id === providerId) {
      setLiveProvider(deriveServiceMetadata(initialBusiness));
      setLoading(false);
      return;
    }
    fetch(`${API_BASE_URL}/api/v1/businesses/${providerId}`)
      .then(res => res.json())
      .then(json => {
        if (json.status === 'success' && json.data) {
          setLiveProvider(deriveServiceMetadata(json.data));
        }
      })
      .catch(err => console.error('Error loading provider:', err))
      .finally(() => setLoading(false));
  }, [providerId, staticMatch, initialBusiness]);

  useEffect(() => {
    if (staticMatch || !currentUser?.id || currentUser.id === 'guest' || !providerId) return;
    fetch(`${API_BASE_URL}/api/v1/users/${currentUser.id}/following`)
      .then(res => res.json())
      .then(data => {
        if (data.status === 'success' && Array.isArray(data.data)) {
          const followed = data.data.some(
            (f: any) => f.targetType === 'business' && f.targetId === providerId
          );
          setIsFollowing(followed);
        }
      })
      .catch(err => console.error('Error checking follow status:', err));
  }, [currentUser?.id, providerId, staticMatch]);

  const handleToggleFollow = async () => {
    if (!currentUser || currentUser.id === 'guest' || currentUser.role === 'guest') {
      router.push('/login');
      return;
    }
    if (!providerId || togglingFollow || staticMatch) return;

    const prev = isFollowing;
    setIsFollowing(!prev);
    setTogglingFollow(true);

    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/users/${currentUser.id}/follow`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ targetType: 'business', targetId: providerId })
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

  const provider = staticMatch || liveProvider;
  const fallbackCover = provider?.defaultCover || SERVICE_COVERS.default;
  const canEditProfile = Boolean(
    !staticMatch &&
    currentUser &&
    (
      ['admin', 'super_admin'].includes(currentUser.role) ||
      provider?.members?.some((m: any) => m.userId === currentUser.id)
    )
  );

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', background: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b' }}>
        Loading service provider profile...
      </div>
    );
  }

  if (!provider) {
    return (
      <div style={{ minHeight: '100vh', background: '#f8fafc', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 32, textAlign: 'center' }}>
        <h2 style={{ margin: '0 0 8px', color: '#0f172a' }}>Provider not found</h2>
        <button
          onClick={() => router.push('/services')}
          style={{ marginTop: 12, background: '#2563eb', color: 'white', border: 'none', padding: '10px 20px', borderRadius: 10, fontWeight: 700, cursor: 'pointer' }}
        >
          Back to Services
        </button>
      </div>
    );
  }

  return (
    <div style={{ background: 'var(--bg-main, #f8fafc)', minHeight: '100vh', paddingBottom: '80px', fontFamily: 'Inter, sans-serif' }}>
      <ServiceQuoteModal
        isOpen={isQuoteOpen}
        onClose={() => setIsQuoteOpen(false)}
        providerName={provider.name}
        providerCategory={provider.category}
      />

      {/* Header with Cover */}
      <div style={{ position: 'relative', height: '240px', background: '#0f172a' }}>
        <img
          src={provider.img || fallbackCover}
          alt="Cover"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = fallbackCover;
          }}
          style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.9 }}
        />
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, background: 'linear-gradient(rgba(0,0,0,0.45), transparent)', padding: '16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <button
            onClick={() => router.back()}
            style={{ background: 'rgba(255,255,255,0.9)', border: 'none', borderRadius: '50%', width: 38, height: 38, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#0f172a' }}
          >
            <ChevronLeft size={22} />
          </button>
          {canEditProfile && (
            <button
              onClick={() => router.push(`/profile/businesses/${provider.id}/edit`)}
              style={{ background: 'rgba(255,255,255,0.95)', border: 'none', borderRadius: 999, padding: '8px 14px', display: 'inline-flex', alignItems: 'center', gap: 6, cursor: 'pointer', color: '#0f172a', fontWeight: 700, fontSize: '0.82rem' }}
            >
              <Edit3 size={14} /> Edit Service Profile
            </button>
          )}
        </div>
      </div>

      <div style={{ maxWidth: 900, margin: '-44px auto 0', padding: '0 16px', position: 'relative', zIndex: 2 }}>
        {/* Profile Info Card */}
        <div style={{ background: 'white', borderRadius: 16, padding: '20px', boxShadow: '0 4px 16px rgba(15,23,42,0.05)', border: '1px solid #e2e8f0' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16 }}>
            <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
              <img
                src={provider.avatar || fallbackCover}
                alt={provider.name}
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = fallbackCover;
                }}
                style={{ width: 76, height: 76, borderRadius: 14, border: '3px solid white', objectFit: 'cover', boxShadow: '0 2px 10px rgba(0,0,0,0.1)', background: '#f8fafc' }}
              />
              <div>
                <h1 style={{ margin: '0 0 6px', fontSize: '1.35rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: 6, color: '#0f172a' }}>
                  {provider.name}
                  {provider.isVerified && <CheckCircle size={18} color="#2563eb" />}
                </h1>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <span style={{ fontSize: '0.82rem', color: '#2563eb', fontWeight: 700, background: '#eff6ff', padding: '3px 10px', borderRadius: 6, textTransform: 'capitalize' }}>
                    {provider.category}
                  </span>
                  <span style={{
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    padding: '3px 10px',
                    borderRadius: 999,
                    background: provider.isVerified ? '#dcfce7' : '#f1f5f9',
                    color: provider.isVerified ? '#166534' : '#475569',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4
                  }}>
                    <ShieldCheck size={13} /> {provider.isVerified ? 'Verified Service Partner' : 'Service Provider'}
                  </span>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              {!staticMatch && (
                <button
                  onClick={handleToggleFollow}
                  disabled={togglingFollow}
                  style={{
                    padding: '10px 16px',
                    borderRadius: 10,
                    border: isFollowing ? '1px solid #2563eb' : '1px solid #cbd5e1',
                    background: isFollowing ? '#eff6ff' : 'white',
                    color: isFollowing ? '#2563eb' : '#0f172a',
                    fontWeight: 700,
                    fontSize: '0.86rem',
                    cursor: togglingFollow ? 'wait' : 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6
                  }}
                >
                  {isFollowing ? <><Check size={15} /> Following</> : '+ Follow'}
                </button>
              )}
              <button
                onClick={() => router.push(`/messages?provider=${provider.id}`)}
                style={{ padding: '10px 16px', borderRadius: 10, border: '1px solid #cbd5e1', background: 'white', color: '#0f172a', fontWeight: 700, fontSize: '0.86rem', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 6 }}
              >
                <MessageCircle size={16} /> Message
              </button>
              <button
                onClick={() => setIsQuoteOpen(true)}
                style={{ padding: '10px 18px', borderRadius: 10, border: 'none', background: '#2563eb', color: 'white', fontWeight: 700, fontSize: '0.86rem', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 6 }}
              >
                <FileText size={16} /> Get Quote
              </button>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: '16px', paddingBottom: '16px', borderBottom: '1px solid #f1f5f9', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#eab308', fontSize: '0.92rem', fontWeight: 700 }}>
              <Star size={16} fill="currentColor" /> {provider.rating}
            </div>
            <span style={{ color: '#64748b', fontSize: '0.85rem' }}>
              {provider.reviews > 0 ? `${provider.reviews} Reviews` : 'Service Rating'}
            </span>
            <span style={{ color: '#cbd5e1' }}>•</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: '#64748b', fontSize: '0.85rem' }}>
              <MapPin size={14} /> {provider.location}
            </div>
          </div>

          <p style={{ margin: '16px 0 0', fontSize: '0.95rem', color: '#334155', lineHeight: 1.65 }}>
            {provider.desc}
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px', marginTop: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.9rem', background: '#f8fafc', padding: '10px 12px', borderRadius: 10 }}>
              <Award size={18} color="#2563eb" /> <span style={{ color: '#64748b' }}>Experience:</span> <strong>{provider.experience}</strong>
            </div>
            {staticMatch && provider.completedProjects > 0 ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.9rem', background: '#f8fafc', padding: '10px 12px', borderRadius: 10 }}>
                <CheckCircle size={18} color="#16a34a" /> <span style={{ color: '#64748b' }}>Completed Jobs:</span> <strong>{provider.completedProjects}+</strong>
              </div>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.9rem', background: '#f8fafc', padding: '10px 12px', borderRadius: 10 }}>
                <Clock size={18} color="#16a34a" /> <span style={{ color: '#64748b' }}>Booking:</span> <strong>Instant Quote & Chat</strong>
              </div>
            )}
          </div>
        </div>

        {/* Services Offered */}
        {provider.services && provider.services.length > 0 && (
          <div style={{ marginTop: 20, background: 'white', borderRadius: 16, padding: 20, border: '1px solid #e2e8f0' }}>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 800, margin: '0 0 14px', color: '#0f172a' }}>Services Offered</h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
              {provider.services.map((service: string, idx: number) => (
                <div key={idx} style={{ background: '#f8fafc', padding: '8px 14px', borderRadius: 20, fontSize: '0.84rem', color: '#0f172a', border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: 6, fontWeight: 600 }}>
                  <Check size={14} color="#2563eb" /> {service}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Portfolio Gallery */}
        {provider.portfolio && provider.portfolio.length > 0 && (
          <div style={{ marginTop: 20, background: 'white', borderRadius: 16, padding: 20, border: '1px solid #e2e8f0' }}>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 800, margin: '0 0 14px', color: '#0f172a' }}>Recent Work Portfolio</h3>
            <div style={{ display: 'flex', gap: '12px', overflowX: 'auto', paddingBottom: '6px' }}>
              {provider.portfolio.map((img: string, idx: number) => (
                <img
                  key={idx}
                  src={img}
                  alt={`Portfolio ${idx}`}
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = fallbackCover;
                  }}
                  style={{ width: '210px', height: '140px', objectFit: 'cover', borderRadius: 12, flexShrink: 0, border: '1px solid #e2e8f0' }}
                />
              ))}
            </div>
          </div>
        )}

        {/* Service Area & Contact Information */}
        <div style={{ marginTop: 20, background: 'white', borderRadius: 16, padding: '20px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <h3 style={{ fontSize: '1.05rem', fontWeight: 800, margin: 0, color: '#0f172a' }}>Service Area &amp; Contact Details</h3>
          {provider.fullAddress && (
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
              <div style={{ width: 36, height: 36, borderRadius: '50%', background: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#2563eb', flexShrink: 0 }}><MapPin size={18} /></div>
              <div>
                <div style={{ fontSize: '0.76rem', color: '#64748b', fontWeight: 600 }}>Office &amp; Service Location</div>
                <span style={{ fontSize: '0.94rem', color: '#334155', fontWeight: 600 }}>{provider.fullAddress}</span>
              </div>
            </div>
          )}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 36, height: 36, borderRadius: '50%', background: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#2563eb', flexShrink: 0 }}><Phone size={18} /></div>
            <div>
              <div style={{ fontSize: '0.76rem', color: '#64748b', fontWeight: 600 }}>Phone</div>
              {provider.phone ? (
                <a href={`tel:${provider.phone}`} style={{ fontSize: '0.94rem', color: '#0f172a', fontWeight: 600, textDecoration: 'none' }}>{provider.phone}</a>
              ) : (
                <span style={{ fontSize: '0.9rem', color: '#64748b' }}>Available via Message / Request Quote</span>
              )}
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 36, height: 36, borderRadius: '50%', background: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#2563eb', flexShrink: 0 }}><Mail size={18} /></div>
            <div>
              <div style={{ fontSize: '0.76rem', color: '#64748b', fontWeight: 600 }}>Email</div>
              {provider.email ? (
                <a href={`mailto:${provider.email}`} style={{ fontSize: '0.94rem', color: '#0f172a', fontWeight: 600, textDecoration: 'none' }}>{provider.email}</a>
              ) : (
                <span style={{ fontSize: '0.9rem', color: '#64748b' }}>Not provided</span>
              )}
            </div>
          </div>
          {provider.website && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{ width: 36, height: 36, borderRadius: '50%', background: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#2563eb', flexShrink: 0 }}><Globe size={18} /></div>
              <div>
                <div style={{ fontSize: '0.76rem', color: '#64748b', fontWeight: 600 }}>Website</div>
                <a
                  href={provider.website.startsWith('http') ? provider.website : `https://${provider.website}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ fontSize: '0.94rem', color: '#2563eb', fontWeight: 600, textDecoration: 'none' }}
                >
                  {provider.website}
                </a>
              </div>
            </div>
          )}
          {provider.gstNumber && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{ width: 36, height: 36, borderRadius: '50%', background: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#2563eb', flexShrink: 0 }}><Building2 size={18} /></div>
              <div>
                <div style={{ fontSize: '0.76rem', color: '#64748b', fontWeight: 600 }}>GST Registration</div>
                <span style={{ fontSize: '0.94rem', color: '#334155', fontWeight: 600 }}>{provider.gstNumber}</span>
              </div>
            </div>
          )}
        </div>

        {/* Service Quote CTA */}
        <div style={{ marginTop: 20, background: 'linear-gradient(135deg, #eff6ff, #f8fafc)', borderRadius: 16, padding: '20px', border: '1px solid #bfdbfe', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
          <div>
            <h3 style={{ margin: '0 0 4px', fontSize: '1.05rem', fontWeight: 800, color: '#0f172a' }}>
              Need {provider.category} Help?
            </h3>
            <p style={{ margin: 0, fontSize: '0.88rem', color: '#475569' }}>
              Share your requirements with {provider.name} to receive a personalized service estimate.
            </p>
          </div>
          <button
            onClick={() => setIsQuoteOpen(true)}
            style={{ background: '#2563eb', color: 'white', border: 'none', padding: '11px 20px', borderRadius: 10, fontWeight: 700, fontSize: '0.88rem', cursor: 'pointer' }}
          >
            Request Free Quote
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProviderProfileView;
