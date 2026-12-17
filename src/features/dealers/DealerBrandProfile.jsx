import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ChevronLeft, MapPin, Star, ShieldCheck, Phone, Mail, Clock, 
  CheckCircle2, Award, ChevronRight 
} from 'lucide-react';
import { mockBrands, mockDealers } from '../../data/dealerBrandData';
import { mockVehicles } from '../../data/vehicleData';
import TestDriveModal from '../vehicles/TestDriveModal';

const DealerBrandProfile = ({ mode = 'auto' }) => {
  const { id } = useParams();
  const navigate = useNavigate();

  // Determine if this is a dealer or brand
  const dealerMatch = mockDealers.find(d => d.id === id);
  const brandMatch = mockBrands.find(b => b.id === id);

  const isDealer = mode === 'dealer' || (mode === 'auto' && Boolean(dealerMatch));
  const entity = isDealer ? (dealerMatch || mockDealers[0]) : (brandMatch || mockBrands[0]);

  const [activeTab, setActiveTab] = useState(isDealer ? 'inventory' : 'models');
  const [isFollowing, setIsFollowing] = useState(false);
  const [isTestDriveOpen, setIsTestDriveOpen] = useState(false);
  const [selectedVehicleForDrive, setSelectedVehicleForDrive] = useState(mockVehicles[0]);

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

  const handleTestDriveForModel = (modelId) => {
    const v = mockVehicles.find(item => item.id === modelId) || mockVehicles[0];
    setSelectedVehicleForDrive(v);
    setIsTestDriveOpen(true);
  };

  return (
    <div className="feed-column" style={{ background: 'var(--bg-main)', minHeight: '100vh', paddingBottom: '70px' }}>
      
      {/* Test Drive Booking Modal */}
      <TestDriveModal
        isOpen={isTestDriveOpen}
        onClose={() => setIsTestDriveOpen(false)}
        vehicle={selectedVehicleForDrive}
      />

      {/* Back Button */}
      <button 
        onClick={() => navigate(-1)}
        style={{
          position: 'absolute', top: 16, left: 16, zIndex: 60,
          background: 'rgba(255,255,255,0.9)', backdropFilter: 'blur(6px)',
          border: 'none', borderRadius: '50%', width: 40, height: 40,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          cursor: 'pointer', boxShadow: 'var(--shadow-sm)'
        }}
      >
        <ChevronLeft size={24} />
      </button>

      {/* Cover Media */}
      <div style={{ position: 'relative', height: '240px', background: '#0f172a', overflow: 'hidden' }}>
        <img 
          src={entity.coverImg} 
          alt={entity.name} 
          style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
        />
        <div style={{
          position: 'absolute', bottom: 12, right: 16,
          background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)',
          color: 'white', padding: '4px 10px', borderRadius: 'var(--radius-full)',
          fontSize: '0.75rem', fontWeight: 600
        }}>
          {isDealer ? 'Authorized Showroom & 3S Facility' : 'Official OEM Brand Hub'}
        </div>
      </div>

      {/* Profile Header */}
      <div style={{
        background: 'var(--bg-surface)', padding: '0 20px 20px',
        borderBottom: '1px solid var(--border-light)', position: 'relative'
      }}>
        {/* Logo Avatar */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: '-40px', marginBottom: 12 }}>
          <img 
            src={entity.logo} 
            alt={entity.name} 
            style={{
              width: 84, height: 84, borderRadius: 'var(--radius-lg)',
              border: '4px solid var(--bg-surface)', objectFit: 'cover',
              background: 'white', boxShadow: 'var(--shadow-md)'
            }} 
          />

          <div style={{ display: 'flex', gap: 10 }}>
            <button 
              className="btn-secondary" 
              style={{
                padding: '8px 16px', borderRadius: 'var(--radius-full)', fontWeight: 600,
                background: isFollowing ? '#f1f5f9' : 'white', fontSize: '0.85rem'
              }}
              onClick={() => setIsFollowing(!isFollowing)}
            >
              {isFollowing ? '✓ Following' : '+ Follow'}
            </button>
            
            {isDealer && (
              <a 
                href={`tel:${entity.phone}`}
                className="btn-primary" 
                style={{
                  padding: '8px 16px', borderRadius: 'var(--radius-full)', fontWeight: 600,
                  fontSize: '0.85rem', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 6
                }}
              >
                <Phone size={14} /> Call Showroom
              </a>
            )}
          </div>
        </div>

        {/* Title & Tagline */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
          <h1 style={{ fontSize: '1.5rem', margin: 0, letterSpacing: '-0.5px' }}>{entity.name}</h1>
          <ShieldCheck size={20} color="var(--primary-blue)" />
        </div>

        <p style={{ margin: '0 0 10px', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
          {entity.tagline}
        </p>

        {/* Location & Rating row */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <MapPin size={15} color="var(--primary-blue)" /> {entity.city || entity.headquarters}
          </div>
          <span>•</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: '#eab308' }}>
            <Star size={14} fill="currentColor" /> {entity.rating} ({entity.reviewsCount} Reviews)
          </div>
          <span>•</span>
          <span className="rera-badge" style={{ background: '#ecfdf5', color: '#065f46', border: '1px solid #a7f3d0' }}>
            <CheckCircle2 size={12} /> {entity.verificationBadge}
          </span>
        </div>

        {/* Stats Strip */}
        <div style={{
          display: 'grid', gridTemplateColumns: isDealer ? 'repeat(3, 1fr)' : 'repeat(4, 1fr)',
          gap: 10, marginTop: 16, background: 'var(--bg-main)', padding: '12px', borderRadius: 'var(--radius-md)'
        }}>
          {isDealer ? (
            <>
              <div style={{ textAlign: 'center' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block' }}>Ready Stock</span>
                <strong style={{ fontSize: '1rem', color: 'var(--text-primary)' }}>12+ Units</strong>
              </div>
              <div style={{ textAlign: 'center' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block' }}>Active Bulk Pools</span>
                <strong style={{ fontSize: '1rem', color: 'var(--primary-blue)' }}>{entity.activeDeals?.length || 1} Open</strong>
              </div>
              <div style={{ textAlign: 'center' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block' }}>Test Drive Fleet</span>
                <strong style={{ fontSize: '1rem', color: '#16a34a' }}>Doorstep Active</strong>
              </div>
            </>
          ) : (
            <>
              <div style={{ textAlign: 'center' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block' }}>Vehicle Models</span>
                <strong style={{ fontSize: '1rem' }}>{entity.modelsCount} Active</strong>
              </div>
              <div style={{ textAlign: 'center' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block' }}>Showrooms</span>
                <strong style={{ fontSize: '1rem' }}>{entity.dealershipsCount}+</strong>
              </div>
              <div style={{ textAlign: 'center' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block' }}>Bulk Pools</span>
                <strong style={{ fontSize: '1rem', color: 'var(--primary-blue)' }}>{entity.activeBulkPools} Live</strong>
              </div>
              <div style={{ textAlign: 'center' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block' }}>Rider Club</span>
                <strong style={{ fontSize: '1rem', color: '#16a34a' }}>19k+</strong>
              </div>
            </>
          )}
        </div>

      </div>

      {/* Tabs Switcher */}
      <div className="project-tabs" style={{ background: 'var(--bg-surface)' }}>
        {tabs.map(tab => (
          <div 
            key={tab.id}
            className={`project-tab ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </div>
        ))}
      </div>

      {/* 1. DEALER: INVENTORY TAB / BRAND: MODELS TAB */}
      {(activeTab === 'inventory' || activeTab === 'models') && (
        <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ margin: 0, fontSize: '1.1rem' }}>
              {isDealer ? 'Showroom Floor & Immediate Inventory' : 'Official Vehicle Model Lineup'}
            </h3>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
              {isDealer ? `${entity.inventory?.length || 2} Display Models` : `${entity.models?.length || 3} Models Available`}
            </span>
          </div>

          {(isDealer ? entity.inventory : entity.models)?.map(model => (
            <div 
              key={model.id}
              style={{
                background: 'var(--bg-surface)', border: '1px solid var(--border-medium)',
                borderRadius: 'var(--radius-lg)', overflow: 'hidden', display: 'flex',
                boxShadow: 'var(--shadow-sm)'
              }}
            >
              <img 
                src={model.img} 
                alt={model.name} 
                style={{ width: '130px', height: '110px', objectFit: 'cover' }} 
              />
              <div style={{ padding: '12px 14px', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <h4 style={{ margin: 0, fontSize: '1rem' }}>{model.name}</h4>
                  </div>
                  <div style={{ fontSize: '0.9rem', fontWeight: 800, color: 'var(--primary-blue)', margin: '2px 0 4px' }}>
                    {model.price}
                  </div>
                  {model.readyStock && (
                    <span style={{ fontSize: '0.75rem', color: '#16a34a', fontWeight: 600 }}>
                      ✓ {model.readyStock}
                    </span>
                  )}
                  {model.tag && (
                    <span style={{ fontSize: '0.7rem', background: '#eff6ff', color: '#1e40af', padding: '2px 6px', borderRadius: 4, fontWeight: 700 }}>
                      {model.tag}
                    </span>
                  )}
                </div>

                <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                  <button 
                    className="btn-secondary" 
                    style={{ flex: 1, padding: '6px', fontSize: '0.75rem', borderRadius: 'var(--radius-sm)' }}
                    onClick={() => navigate(`/vehicle/${model.id}`)}
                  >
                    View Specs
                  </button>
                  <button 
                    className="btn-primary" 
                    style={{ flex: 1.2, padding: '6px', fontSize: '0.75rem', borderRadius: 'var(--radius-sm)' }}
                    onClick={() => handleTestDriveForModel(model.id)}
                  >
                    Test Drive
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 2. BULK BUY DEALS TAB */}
      {activeTab === 'deals' && (
        <div style={{ padding: '16px' }}>
          <div style={{
            background: 'linear-gradient(135deg, #1e293b, #0f172a)', color: 'white',
            borderRadius: 'var(--radius-lg)', padding: '20px', marginBottom: 16
          }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 800, background: '#2563eb', padding: '3px 8px', borderRadius: 4 }}>
              AUTHORIZED BULK BUY DESK
            </span>
            <h3 style={{ fontSize: '1.25rem', margin: '8px 0 4px' }}>
              {isDealer ? `${entity.name} Volume Deals` : `${entity.name} Factory Bulk Pools`}
            </h3>
            <p style={{ fontSize: '0.85rem', color: '#94a3b8', margin: '0 0 16px' }}>
              Direct allocation with verified corporate & collective discounts. Zero waiting list.
            </p>
            <button 
              className="btn-primary" 
              style={{ background: 'white', color: '#0f172a', fontWeight: 700, padding: '10px 16px' }}
              onClick={() => navigate('/bulk-buy')}
            >
              Explore All Bulk Deals →
            </button>
          </div>

          {/* Active deals list */}
          {entity.activeDeals?.map(deal => (
            <div 
              key={deal.id}
              style={{
                background: 'var(--bg-surface)', border: '1px solid var(--border-medium)',
                borderRadius: 'var(--radius-md)', padding: 16, marginBottom: 12
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                <h4 style={{ margin: 0, fontSize: '1.05rem' }}>{deal.title}</h4>
                <span style={{ color: '#16a34a', fontWeight: 700, fontSize: '0.9rem' }}>{deal.savings}</span>
              </div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: 12 }}>
                {deal.buyersJoined} of {deal.buyersNeeded} Buyers Joined • {deal.daysLeft} Days Remaining
              </div>
              <button 
                className="btn-primary" 
                style={{ width: '100%', padding: '10px' }}
                onClick={() => navigate('/bulk-buy')}
              >
                Join This Dealer Pool
              </button>
            </div>
          ))}
        </div>
      )}

      {/* 3. SHOWROOM / WORKSHOP / HERITAGE TAB */}
      {activeTab === 'about' && (
        <div style={{ padding: '20px 16px', background: 'var(--bg-surface)', display: 'flex', flexDirection: 'column', gap: 20 }}>
          
          <div>
            <h3 style={{ fontSize: '1.1rem', marginBottom: 8 }}>About {entity.name}</h3>
            <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)', lineHeight: 1.6, margin: 0 }}>
              {entity.description}
            </p>
          </div>

          {isDealer && (
            <>
              {/* Showroom Details */}
              <div style={{ background: 'var(--bg-main)', padding: 16, borderRadius: 'var(--radius-md)', border: '1px solid var(--border-light)' }}>
                <h4 style={{ margin: '0 0 12px', fontSize: '0.95rem' }}>Showroom Information & Timing</h4>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: '0.88rem' }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                    <MapPin size={16} color="var(--primary-blue)" style={{ flexShrink: 0, marginTop: 2 }} />
                    <span>{entity.address}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Clock size={16} color="var(--primary-blue)" style={{ flexShrink: 0 }} />
                    <span>{entity.timings}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Phone size={16} color="var(--primary-blue)" style={{ flexShrink: 0 }} />
                    <a href={`tel:${entity.phone}`} style={{ color: 'var(--primary-blue)', textDecoration: 'none' }}>{entity.phone}</a>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Mail size={16} color="var(--primary-blue)" style={{ flexShrink: 0 }} />
                    <span>{entity.email}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4 }}>
                    <Award size={16} color="#16a34a" style={{ flexShrink: 0 }} />
                    <span style={{ color: '#16a34a', fontWeight: 600 }}>OEM Dealer Certificate: {entity.reraOrLicense}</span>
                  </div>
                </div>
              </div>

              {/* Facilities & Amenities */}
              <div>
                <h4 style={{ margin: '0 0 10px', fontSize: '0.95rem' }}>Customer Amenities & Workshop Highlights</h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {entity.facilities?.map((f, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.85rem' }}>
                      <CheckCircle2 size={16} color="#16a34a" />
                      <span>{f}</span>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* If Brand: show community club card */}
          {!isDealer && entity.communityClub && (
            <div style={{
              background: '#f8fafc', border: '1px solid #bfdbfe',
              borderRadius: 'var(--radius-md)', padding: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center'
            }}>
              <div>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--primary-blue)' }}>OFFICIAL OWNER CLUB</span>
                <h4 style={{ margin: '2px 0 4px', fontSize: '1rem' }}>{entity.communityClub.name}</h4>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{entity.communityClub.members} • Trail rides & discussions</span>
              </div>
              <button className="btn-primary" style={{ padding: '8px 14px', fontSize: '0.8rem' }} onClick={() => navigate('/')}>
                Join Club
              </button>
            </div>
          )}

        </div>
      )}

      {/* 4. BRAND: AUTHORIZED SHOWROOMS TAB */}
      {!isDealer && activeTab === 'dealers' && (
        <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: 12 }}>
          <h3 style={{ margin: 0, fontSize: '1.1rem' }}>Certified Showrooms & 3S Centers</h3>
          {entity.dealers?.map(d => (
            <div 
              key={d.id}
              onClick={() => navigate(`/dealer/${d.id}`)}
              style={{
                background: 'var(--bg-surface)', border: '1px solid var(--border-medium)',
                borderRadius: 'var(--radius-md)', padding: 16, cursor: 'pointer',
                display: 'flex', justifyContent: 'space-between', alignItems: 'center'
              }}
            >
              <div>
                <h4 style={{ margin: 0, fontSize: '1rem' }}>{d.name}</h4>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 6, margin: '4px 0' }}>
                  <MapPin size={13} /> {d.city}
                  <span>•</span>
                  <Star size={12} fill="#eab308" color="#eab308" /> {d.rating}
                </div>
                <span style={{ fontSize: '0.75rem', color: '#16a34a', fontWeight: 600 }}>
                  ✓ {d.openDeals} Active Bulk Buy Pools
                </span>
              </div>
              <ChevronRight size={18} color="var(--text-secondary)" />
            </div>
          ))}
        </div>
      )}

      {/* 5. DEALER: CUSTOMER REVIEWS TAB */}
      {isDealer && activeTab === 'reviews' && (
        <div style={{ padding: '20px 16px', background: 'var(--bg-surface)' }}>
          <h3 style={{ marginBottom: 16 }}>Verified Handover & Service Reviews</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {entity.recentReviews?.map((r, i) => (
              <div key={i} style={{ borderBottom: '1px solid var(--border-light)', paddingBottom: 14 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <div>
                    <h5 style={{ margin: 0, fontSize: '0.95rem' }}>{r.author}</h5>
                    <span style={{ fontSize: '0.75rem', color: '#16a34a' }}>✓ Verified Buyer • {r.date}</span>
                  </div>
                  <div style={{ display: 'flex', color: '#eab308' }}>
                    {[...Array(r.rating)].map((_, idx) => (
                      <Star key={idx} size={14} fill="currentColor" />
                    ))}
                  </div>
                </div>
                <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                  "{r.comment}"
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
};

export default DealerBrandProfile;
