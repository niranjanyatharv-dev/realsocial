"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  ChevronLeft, MapPin, Star, ShieldCheck, Calendar, Download, 
  CheckCircle, Users, Sparkles, Gauge, Shield, Building, Calculator
} from 'lucide-react';
import { mockVehicles, mockVehicleBulkDeals } from '@/data/vehicleData';
import { TestDriveModal } from './TestDriveModal';
import { JoinGroupDealModal } from './JoinGroupDealModal';
import { interestTracker } from '@/services/interestTracker';
import { API_BASE_URL } from '@/config/api';

interface VehicleProfileProps {
  vehicleId?: string;
}

export const VehicleProfile = ({ vehicleId }: VehicleProfileProps) => {
  const router = useRouter();

  const staticMatch = mockVehicles.find(v => v.id === vehicleId);
  const [liveVehicle, setLiveVehicle] = useState<any>(null);
  const [liveDeal, setLiveDeal] = useState<any>(null);

  useEffect(() => {
    if (!vehicleId || staticMatch) return;
    fetch(`${API_BASE_URL}/api/v1/dealers/vehicles/${vehicleId}`)
      .then(res => res.json())
      .then(json => {
        if (json.status === 'success' && json.data) {
          setLiveVehicle(json.data);
          if (Array.isArray(json.data.colors) && json.data.colors.length > 0) {
            setSelectedColor(json.data.colors[0]);
          }
          if (json.data.bulkBuyDealId) {
            fetch(`${API_BASE_URL}/api/v1/groups/deals/${json.data.bulkBuyDealId}`)
              .then(r => r.json())
              .then(dg => {
                if (dg.status === 'success' && dg.data) {
                  const d = dg.data;
                  setLiveDeal({
                    id: d.id,
                    title: d.title,
                    dealer: json.data.dealer,
                    regularPrice: `₹${Number(d.regularPrice || 0).toLocaleString()}`,
                    groupPrice: `₹${Number(d.groupPrice || 0).toLocaleString()}`,
                    buyersJoined: d.members?.length || 0,
                    buyersNeeded: d.buyersNeeded || 10,
                    tiers: (d.tiers || []).map((t: any) => ({ buyers: t.buyersRequired, benefit: t.benefit }))
                  });
                }
              })
              .catch(() => {});
          }
        }
      })
      .catch(err => console.error('Failed to load vehicle:', err));
  }, [vehicleId, staticMatch]);

  const vehicle = liveVehicle || staticMatch || mockVehicles[0];
  const relatedDeal = liveDeal || mockVehicleBulkDeals.find(d => d.vehicleId === vehicle.id) || mockVehicleBulkDeals[0];

  const [activeTab, setActiveTab] = useState('Overview');
  const [selectedColor, setSelectedColor] = useState(vehicle.colors ? vehicle.colors[0] : null);
  const [isTestDriveOpen, setIsTestDriveOpen] = useState(false);
  const [isJoinDealOpen, setIsJoinDealOpen] = useState(false);

  const tabs = ['Overview', 'Specifications', 'Variants & Pricing', 'Bulk Buy Deal', 'Owner Reviews'];

  // Track user dwell time and interest signals
  React.useEffect(() => {
    if (!vehicle?.id) return;
    interestTracker.track({
      eventType: 'VIEW_ITEM',
      category: vehicle.category === 'bike' || vehicle.category === 'bikes' ? 'bikes' : (vehicle.fuelType === 'Electric' || vehicle.subCategory === 'Electric' ? 'luxury_ev' : 'cars'),
      metadata: {
        vehicleId: vehicle.id,
        brand: vehicle.brand,
        model: vehicle.model || vehicle.name,
        price: vehicle.price
      }
    });

    // High dwell time (> 8 seconds) indicates strong evaluation intent
    const dwellTimer = setTimeout(() => {
      interestTracker.track({
        eventType: 'DWELL_TIME',
        category: vehicle.category === 'bike' || vehicle.category === 'bikes' ? 'bikes' : (vehicle.fuelType === 'Electric' || vehicle.subCategory === 'Electric' ? 'luxury_ev' : 'cars'),
        metadata: { vehicleId: vehicle.id, dwellSeconds: 8 }
      });
    }, 8000);

    return () => clearTimeout(dwellTimer);
  }, [vehicle?.id]);

  return (
    <div style={{ background: 'var(--bg-main, #f8fafc)', minHeight: '100vh', paddingBottom: '70px' }}>
      
      {/* Test Drive Modal */}
      <TestDriveModal
        isOpen={isTestDriveOpen}
        onClose={() => setIsTestDriveOpen(false)}
        vehicle={vehicle}
      />

      {/* Join Bulk Deal Modal */}
      <JoinGroupDealModal
        isOpen={isJoinDealOpen}
        onClose={() => setIsJoinDealOpen(false)}
        deal={relatedDeal}
      />

      {/* Hero Media Container */}
      <div style={{ position: 'relative', height: '340px', background: '#0f172a', overflow: 'hidden' }}>
        <img 
          src={vehicle.coverImg || 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?q=80&w=1200&auto=format&fit=crop'} 
          alt={vehicle.name} 
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = (vehicle.category === 'bike' || vehicle.category === 'bikes')
              ? 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?q=80&w=1200&auto=format&fit=crop'
              : 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?q=80&w=1200&auto=format&fit=crop';
          }}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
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

        <div style={{
          position: 'absolute', bottom: 16, right: 16,
          background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)',
          color: 'white', padding: '6px 12px', borderRadius: 999,
          fontSize: '0.8rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6
        }}>
          <Sparkles size={14} color="#38bdf8" /> 360° Walkaround Available
        </div>

        <div style={{
          position: 'absolute', bottom: 16, left: 16,
          background: '#16a34a', color: 'white',
          padding: '4px 10px', borderRadius: 999,
          fontSize: '0.75rem', fontWeight: 700
        }}>
          {vehicle.tag}
        </div>
      </div>

      <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '20px 16px' }}>
        
        {/* Title Header Card */}
        <div style={{
          background: 'white', padding: '24px', borderRadius: 16,
          border: '1px solid var(--border-light, #e2e8f0)', marginBottom: 20,
          boxShadow: '0 2px 8px rgba(0,0,0,0.02)'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>
                  {vehicle.brand}
                </span>
                <span style={{ fontSize: '0.75rem', background: '#f1f5f9', color: '#475569', padding: '2px 8px', borderRadius: 4, fontWeight: 600 }}>
                  {vehicle.subCategory}
                </span>
              </div>
              <h1 style={{ fontSize: '1.85rem', fontWeight: 800, margin: '0 0 6px', color: '#0f172a' }}>
                {vehicle.name}
              </h1>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', fontSize: '0.86rem', color: '#64748b' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <MapPin size={15} color="#94a3b8" />
                  <span>{vehicle.location}</span>
                </div>
                <span>•</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <Building size={15} color="var(--primary-blue, #2563eb)" />
                  <span style={{ fontWeight: 600, color: '#1e293b' }}>{vehicle.dealer}</span>
                </div>
                <span>•</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 3, color: '#f59e0b', fontWeight: 700 }}>
                  <Star size={14} fill="#f59e0b" />
                  <span>{vehicle.dealerRating}</span>
                </div>
              </div>
            </div>

            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 600 }}>Ex-Showroom Price</div>
              <div style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--primary-blue, #2563eb)' }}>
                {vehicle.price}
              </div>
            </div>
          </div>

          {/* Quick CTA Actions */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12, marginTop: 20 }}>
            <button
              onClick={() => setIsTestDriveOpen(true)}
              style={{
                background: 'var(--primary-blue, #2563eb)', color: 'white', border: 'none',
                padding: '12px 18px', borderRadius: 10, fontWeight: 700, fontSize: '0.9rem',
                cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                boxShadow: '0 4px 12px rgba(37, 99, 235, 0.25)'
              }}
            >
              <Calendar size={18} /> Book Test Drive
            </button>

            {vehicle.bulkBuyAvailable && (
              <button
                onClick={() => setIsJoinDealOpen(true)}
                style={{
                  background: '#16a34a', color: 'white', border: 'none',
                  padding: '12px 18px', borderRadius: 10, fontWeight: 700, fontSize: '0.9rem',
                  cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                  boxShadow: '0 4px 12px rgba(22, 163, 74, 0.25)'
                }}
              >
                <Users size={18} /> Join Bulk Buy Deal
              </button>
            )}

            <button
              onClick={() => router.push('/vehicle-calculator')}
              style={{
                background: '#f8fafc', color: '#1e293b', border: '1px solid #cbd5e1',
                padding: '12px 18px', borderRadius: 10, fontWeight: 600, fontSize: '0.9rem',
                cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8
              }}
            >
              <Calculator size={18} /> EMI Calculator
            </button>
          </div>
        </div>

        {/* Tab Selector */}
        <div style={{ display: 'flex', gap: 8, overflowX: 'auto', borderBottom: '2px solid #e2e8f0', marginBottom: 20 }}>
          {tabs.map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              style={{
                background: 'none', border: 'none', padding: '12px 16px',
                fontSize: '0.92rem', fontWeight: activeTab === tab ? 700 : 500,
                color: activeTab === tab ? 'var(--primary-blue, #2563eb)' : '#64748b',
                borderBottom: activeTab === tab ? '3px solid var(--primary-blue, #2563eb)' : '3px solid transparent',
                cursor: 'pointer', whiteSpace: 'nowrap', marginBottom: -2
              }}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* TAB: Overview */}
        {activeTab === 'Overview' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {/* Summary */}
            <div style={{ background: 'white', padding: '20px', borderRadius: 14, border: '1px solid #e2e8f0' }}>
              <h3 style={{ margin: '0 0 10px', fontSize: '1.1rem', fontWeight: 700 }}>About {vehicle.name}</h3>
              <p style={{ margin: 0, fontSize: '0.92rem', lineHeight: 1.6, color: '#475569' }}>
                {vehicle.summary}
              </p>
            </div>

            {/* Colors */}
            {vehicle.colors && (
              <div style={{ background: 'white', padding: '20px', borderRadius: 14, border: '1px solid #e2e8f0' }}>
                <h3 style={{ margin: '0 0 12px', fontSize: '1.1rem', fontWeight: 700 }}>Available Colors</h3>
                <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
                  {vehicle.colors.map((c: any) => (
                    <div
                      key={c.name}
                      onClick={() => setSelectedColor(c)}
                      style={{
                        display: 'flex', alignItems: 'center', gap: 8, padding: '8px 12px',
                        borderRadius: 10, border: selectedColor?.name === c.name ? '2px solid var(--primary-blue, #2563eb)' : '1px solid #e2e8f0',
                        cursor: 'pointer', background: selectedColor?.name === c.name ? '#eff6ff' : 'white'
                      }}
                    >
                      <div style={{ width: 22, height: 22, borderRadius: '50%', background: c.hex, border: '1px solid rgba(0,0,0,0.1)' }} />
                      <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>{c.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Key Specs Highlights Grid */}
            {vehicle.specs && (
              <div style={{ background: 'white', padding: '20px', borderRadius: 14, border: '1px solid #e2e8f0' }}>
                <h3 style={{ margin: '0 0 16px', fontSize: '1.1rem', fontWeight: 700 }}>Engine & Performance Highlights</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 14 }}>
                  {Object.entries(vehicle.specs).map(([key, value]) => (
                    <div key={key} style={{ background: '#f8fafc', padding: '12px 14px', borderRadius: 10, border: '1px solid #f1f5f9' }}>
                      <div style={{ fontSize: '0.75rem', color: '#64748b', textTransform: 'capitalize', marginBottom: 4 }}>
                        {key.replace(/([A-Z])/g, ' $1')}
                      </div>
                      <div style={{ fontSize: '0.92rem', fontWeight: 700, color: '#1e293b' }}>
                        {String(value)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB: Specifications */}
        {activeTab === 'Specifications' && vehicle.specs && (
          <div style={{ background: 'white', padding: '24px', borderRadius: 14, border: '1px solid #e2e8f0' }}>
            <h3 style={{ margin: '0 0 16px', fontSize: '1.15rem', fontWeight: 700 }}>Detailed Technical Specs</h3>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
              <tbody>
                {Object.entries(vehicle.specs).map(([key, value], idx) => (
                  <tr key={key} style={{ borderBottom: '1px solid #f1f5f9', background: idx % 2 === 0 ? '#f8fafc' : 'white' }}>
                    <td style={{ padding: '12px 16px', fontWeight: 600, color: '#475569', textTransform: 'capitalize' }}>
                      {key.replace(/([A-Z])/g, ' $1')}
                    </td>
                    <td style={{ padding: '12px 16px', fontWeight: 700, color: '#0f172a' }}>
                      {String(value)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* TAB: Variants & Pricing */}
        {activeTab === 'Variants & Pricing' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {vehicle.variants?.map((variant: any, i: number) => (
              <div
                key={i}
                style={{
                  background: 'white', padding: '18px 20px', borderRadius: 12,
                  border: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between',
                  alignItems: 'center', flexWrap: 'wrap', gap: 12
                }}
              >
                <div>
                  <h4 style={{ margin: '0 0 4px', fontSize: '1rem', fontWeight: 700 }}>{variant.name}</h4>
                  <div style={{ fontSize: '0.82rem', color: '#64748b' }}>Includes standard factory safety package</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--primary-blue, #2563eb)' }}>
                    {variant.price}
                  </div>
                  <button
                    onClick={() => setIsTestDriveOpen(true)}
                    style={{
                      background: 'none', border: 'none', color: 'var(--primary-blue, #2563eb)',
                      fontWeight: 600, fontSize: '0.82rem', cursor: 'pointer', padding: 0, marginTop: 4
                    }}
                  >
                    Book Test Drive for this Variant →
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* TAB: Bulk Buy Deal */}
        {activeTab === 'Bulk Buy Deal' && (
          <div style={{ background: 'white', padding: '24px', borderRadius: 16, border: '1px solid #e2e8f0' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <div>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#16a34a', background: '#dcfce7', padding: '3px 8px', borderRadius: 6 }}>
                  ACTIVE GROUP DEAL
                </span>
                <h3 style={{ margin: '8px 0 4px', fontSize: '1.2rem', fontWeight: 800 }}>{relatedDeal.title}</h3>
                <p style={{ margin: 0, fontSize: '0.85rem', color: '#64748b' }}>Organized by {relatedDeal.dealer}</p>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#16a34a' }}>{relatedDeal.groupPrice}</div>
                <div style={{ fontSize: '0.8rem', color: '#64748b', textDecoration: 'line-through' }}>{relatedDeal.regularPrice}</div>
              </div>
            </div>

            <div style={{ background: '#f8fafc', padding: '16px', borderRadius: 12, border: '1px solid #e2e8f0', marginBottom: 20 }}>
              <h4 style={{ margin: '0 0 10px', fontSize: '0.9rem', fontWeight: 700 }}>Discount Tiers:</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {relatedDeal.tiers?.map((t: any, idx: number) => (
                  <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                    <span style={{ fontWeight: 600 }}>At {t.buyers} Buyers:</span>
                    <span style={{ color: '#16a34a', fontWeight: 700 }}>{t.benefit}</span>
                  </div>
                ))}
              </div>
            </div>

            <button
              onClick={() => setIsJoinDealOpen(true)}
              style={{
                width: '100%', background: 'var(--primary-blue, #2563eb)', color: 'white',
                border: 'none', padding: '12px', borderRadius: 10, fontWeight: 700,
                fontSize: '0.95rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8
              }}
            >
              <Users size={18} /> Join This Deal ({relatedDeal.buyersJoined} of {relatedDeal.buyersNeeded} joined)
            </button>
          </div>
        )}

        {/* TAB: Owner Reviews */}
        {activeTab === 'Owner Reviews' && (
          <div style={{ background: 'white', padding: '24px', borderRadius: 14, border: '1px solid #e2e8f0' }}>
            <h3 style={{ margin: '0 0 16px', fontSize: '1.15rem', fontWeight: 700 }}>Verified Community Reviews</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {[
                { author: 'Vikram Joshi (Pune)', rating: 5, date: '2 days ago', text: 'Got delivery of the Thar Roxx through RealSocial group pool. The 4x4 capability is unmatched and saved nearly ₹1.6L off-road on on-road pricing!' },
                { author: 'Ananya Sharma (Mumbai)', rating: 5, date: '1 week ago', text: 'Doorstep test drive service was punctual and courteous. Level 2 ADAS works seamlessly on Mumbai-Pune expressway.' }
              ].map((rev, i) => (
                <div key={i} style={{ borderBottom: '1px solid #f1f5f9', paddingBottom: 14 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                    <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>{rev.author}</span>
                    <span style={{ fontSize: '0.78rem', color: '#94a3b8' }}>{rev.date}</span>
                  </div>
                  <div style={{ display: 'flex', gap: 2, marginBottom: 6 }}>
                    {Array.from({ length: rev.rating }).map((_, starI) => (
                      <Star key={starI} size={14} fill="#f59e0b" color="#f59e0b" />
                    ))}
                  </div>
                  <p style={{ margin: 0, fontSize: '0.85rem', color: '#475569', lineHeight: 1.5 }}>
                    {rev.text}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default VehicleProfile;

