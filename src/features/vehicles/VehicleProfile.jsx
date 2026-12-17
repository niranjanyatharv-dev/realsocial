import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ChevronLeft, MapPin, Star, ShieldCheck, Calendar, Download, 
  CheckCircle, Users, Sparkles, Gauge, Shield, Building 
} from 'lucide-react';
import { mockVehicles, mockVehicleBulkDeals } from '../../data/vehicleData';
import TestDriveModal from './TestDriveModal';
import JoinGroupDealModal from './JoinGroupDealModal';

const VehicleProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  // Find vehicle by param ID or default to Thar Roxx
  const vehicle = mockVehicles.find(v => v.id === id) || mockVehicles[0];
  const relatedDeal = mockVehicleBulkDeals.find(d => d.vehicleId === vehicle.id) || mockVehicleBulkDeals[0];

  const [activeTab, setActiveTab] = useState('Overview');
  const [selectedColor, setSelectedColor] = useState(vehicle.colors ? vehicle.colors[0] : null);
  const [isTestDriveOpen, setIsTestDriveOpen] = useState(false);
  const [isJoinDealOpen, setIsJoinDealOpen] = useState(false);

  const tabs = ['Overview', 'Specifications', 'Variants & Pricing', 'Bulk Buy Deal', 'Owner Reviews', 'Q&A'];

  return (
    <div className="feed-column" style={{ background: 'var(--bg-main)', minHeight: '100vh', paddingBottom: '60px' }}>
      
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

      {/* Back button */}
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

      {/* Hero Media Container */}
      <div style={{ position: 'relative', height: '320px', background: '#0f172a', overflow: 'hidden' }}>
        <img 
          src={vehicle.coverImg} 
          alt={vehicle.name} 
          style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
        />
        <div style={{
          position: 'absolute', bottom: 16, right: 16,
          background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)',
          color: 'white', padding: '6px 12px', borderRadius: 'var(--radius-full)',
          fontSize: '0.8rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6
        }}>
          <Sparkles size={14} color="#38bdf8" /> 360° Walkaround Available
        </div>
      </div>

      {/* Vehicle Header Info */}
      <div className="project-title-container" style={{ background: 'var(--bg-surface)', padding: '24px 20px', borderBottom: '1px solid var(--border-light)' }}>
        
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
              <span style={{ fontSize: '0.75rem', fontWeight: 700, background: '#e0f2fe', color: '#0369a1', padding: '2px 8px', borderRadius: 4 }}>
                {vehicle.tag}
              </span>
              <span 
                onClick={() => {
                  if (vehicle.id === 'thar-roxx') navigate('/brand/mahindra-auto');
                  else if (vehicle.id === 'hunter-350') navigate('/brand/royal-enfield');
                  else if (vehicle.id === 'curvv-ev') navigate('/brand/tata-ev');
                  else navigate('/dealers');
                }}
                style={{ fontSize: '0.75rem', color: 'var(--primary-blue)', fontWeight: 700, cursor: 'pointer' }}
              >
                {vehicle.brand} →
              </span>
            </div>
            <h1 style={{ fontSize: '1.75rem', margin: '4px 0', letterSpacing: '-0.5px' }}>{vehicle.name}</h1>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
              <MapPin size={15} /> {vehicle.location}
              <span>•</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 4, color: '#eab308' }}>
                <Star size={14} fill="currentColor" /> {vehicle.dealerRating} (380+ Owner Reviews)
              </span>
            </div>
          </div>

          <div 
            onClick={() => {
              if (vehicle.id === 'thar-roxx') navigate('/dealer/sireesh-auto');
              else if (vehicle.id === 'hunter-350') navigate('/dealer/kings-auto');
              else if (vehicle.id === 'curvv-ev') navigate('/dealer/garve-tata');
              else navigate('/dealers');
            }}
            className="rera-badge" 
            style={{ background: '#ecfdf5', color: '#065f46', border: '1px solid #a7f3d0', padding: '6px 12px', cursor: 'pointer' }}
          >
            <ShieldCheck size={14} color="#059669" /> {vehicle.verificationBadge}
          </div>
        </div>

        {/* Pricing */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', margin: '16px 0 12px' }}>
          <div>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block' }}>Ex-Showroom Price</span>
            <div style={{ fontSize: '1.45rem', fontWeight: 800, color: 'var(--primary-blue)' }}>
              {vehicle.price}
            </div>
          </div>
          <div style={{ fontSize: '0.85rem', color: '#16a34a', fontWeight: 600, background: '#f0fdf4', padding: '4px 10px', borderRadius: 'var(--radius-sm)' }}>
            EMI from ₹18,450/mo
          </div>
        </div>

        {/* Interactive Color Chips */}
        {vehicle.colors && (
          <div style={{ marginBottom: 16 }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: 6 }}>
              Color: <strong>{selectedColor?.name}</strong>
            </span>
            <div style={{ display: 'flex', gap: 8 }}>
              {vehicle.colors.map(c => (
                <div
                  key={c.name}
                  onClick={() => setSelectedColor(c)}
                  style={{
                    width: 28, height: 28, borderRadius: '50%', background: c.hex,
                    cursor: 'pointer', border: selectedColor?.name === c.name ? '3px solid var(--primary-blue)' : '2px solid white',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.3)', transition: 'transform 0.15s ease',
                    transform: selectedColor?.name === c.name ? 'scale(1.15)' : 'scale(1)'
                  }}
                  title={c.name}
                />
              ))}
            </div>
          </div>
        )}

        {/* Primary Action Buttons */}
        <div className="post-primary-actions" style={{ padding: '8px 0 0', gap: '12px', display: 'flex' }}>
          <button 
            className="btn-primary" 
            style={{ flex: 1, padding: '12px 16px', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}
            onClick={() => setIsTestDriveOpen(true)}
          >
            <Calendar size={18} /> Book Test Drive
          </button>
          
          <button 
            className="btn-secondary" 
            style={{ 
              flex: 1, padding: '12px 16px', borderRadius: 'var(--radius-md)', 
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
              background: '#eff6ff', color: 'var(--primary-blue)', border: '1px solid #bfdbfe'
            }}
            onClick={() => setIsJoinDealOpen(true)}
          >
            <Users size={18} /> Join Bulk Buy Deal
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="project-tabs" style={{ background: 'var(--bg-surface)' }}>
        {tabs.map(tab => (
          <div 
            key={tab} 
            className={`project-tab ${activeTab === tab ? 'active' : ''}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab}
          </div>
        ))}
      </div>

      {/* TAB CONTENT: Overview */}
      {activeTab === 'Overview' && (
        <div style={{ padding: '24px 0', background: 'var(--bg-surface)' }}>
          <div style={{ padding: '0 16px 16px' }}>
            <h3 style={{ fontSize: '1.1rem', marginBottom: '8px' }}>About {vehicle.name}</h3>
            <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
              {vehicle.summary}
            </p>
          </div>

          <h3 style={{ padding: '0 16px', margin: '16px 0 12px', fontSize: '1.1rem' }}>Technical Quick Facts</h3>
          
          {/* Quick Specs Grid */}
          <div className="project-stats-grid">
            <div className="stat-box">
              <span className="stat-label">Power Output</span>
              <span className="stat-value" style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <Gauge size={16} /> {vehicle.specs.power}
              </span>
            </div>

            <div className="stat-box">
              <span className="stat-label">Torque</span>
              <span className="stat-value">{vehicle.specs.torque}</span>
            </div>

            <div className="stat-box">
              <span className="stat-label">Range / Mileage</span>
              <span className="stat-value" style={{ color: 'var(--primary-blue)', fontWeight: 700 }}>
                {vehicle.specs.range || vehicle.specs.mileage || '15.2 kmpl'}
              </span>
            </div>

            <div className="stat-box">
              <span className="stat-label">Safety Rating</span>
              <span className="stat-value" style={{ display: 'flex', alignItems: 'center', gap: 4, color: '#16a34a' }}>
                <Shield size={16} /> {vehicle.specs.safetyRating || '5-Star NCAP'}
              </span>
            </div>

            <div 
              className="stat-box" 
              style={{ gridColumn: '1 / -1', cursor: 'pointer' }}
              onClick={() => {
                if (vehicle.id === 'thar-roxx') navigate('/dealer/sireesh-auto');
                else if (vehicle.id === 'hunter-350') navigate('/dealer/kings-auto');
                else if (vehicle.id === 'curvv-ev') navigate('/dealer/garve-tata');
                else navigate('/dealers');
              }}
            >
              <span className="stat-label">Authorized Dealership (Click to view showroom & inventory)</span>
              <span className="stat-value" style={{ color: 'var(--primary-blue)', display: 'flex', alignItems: 'center', gap: 4 }}>
                <Building size={16} /> {vehicle.dealer} →
              </span>
            </div>
          </div>

          {/* Bulk Buy Banner inside Overview */}
          <div style={{ padding: '16px' }}>
            <div style={{
              background: 'linear-gradient(135deg, #1e293b, #0f172a)', color: 'white',
              borderRadius: 'var(--radius-lg)', padding: '20px', position: 'relative', overflow: 'hidden'
            }}>
              <div style={{ position: 'relative', zIndex: 2 }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 800, background: '#3b82f6', color: 'white', padding: '3px 8px', borderRadius: 4 }}>
                  EXCLUSIVE BULK BUY POOL
                </span>
                <h4 style={{ fontSize: '1.25rem', margin: '8px 0 4px' }}>Save up to {relatedDeal.savings}</h4>
                <p style={{ fontSize: '0.85rem', color: '#94a3b8', margin: '0 0 16px' }}>
                  {relatedDeal.buyersJoined} buyers already joined. Next milestone unlocks in 3 days!
                </p>
                <button 
                  className="btn-primary" 
                  style={{ background: 'white', color: '#0f172a', fontWeight: 700, padding: '10px 18px' }}
                  onClick={() => setIsJoinDealOpen(true)}
                >
                  Join Pool & Lock Price
                </button>
              </div>
            </div>
          </div>

          {/* Download Brochure */}
          <div style={{ padding: '0 16px' }}>
            <button className="btn-secondary" style={{ width: '100%', justifyContent: 'center' }}>
              <Download size={18} /> Download Official Brochure & Spec Sheet
            </button>
          </div>
        </div>
      )}

      {/* TAB CONTENT: Specifications */}
      {activeTab === 'Specifications' && (
        <div style={{ padding: '20px 16px', background: 'var(--bg-surface)' }}>
          <h3 style={{ marginBottom: 16 }}>Detailed Specifications</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {Object.entries(vehicle.specs).map(([key, val]) => (
              <div key={key} style={{
                display: 'flex', justifyContent: 'space-between', padding: '12px 14px',
                background: 'var(--bg-main)', borderRadius: 'var(--radius-sm)', fontSize: '0.9rem'
              }}>
                <span style={{ color: 'var(--text-secondary)', textTransform: 'capitalize' }}>
                  {key.replace(/([A-Z])/g, ' $1')}
                </span>
                <span style={{ fontWeight: 600 }}>{val}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB CONTENT: Variants & Pricing */}
      {activeTab === 'Variants & Pricing' && (
        <div style={{ padding: '20px 16px', background: 'var(--bg-surface)' }}>
          <h3 style={{ marginBottom: 16 }}>Available Trims & Variants</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {vehicle.variants?.map((v, i) => (
              <div key={v.name} style={{
                border: '1px solid var(--border-medium)', borderRadius: 'var(--radius-md)',
                padding: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center'
              }}>
                <div>
                  <h4 style={{ margin: '0 0 4px', fontSize: '1rem' }}>{v.name}</h4>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                    {i === 0 ? 'Standard Features' : i === 1 ? 'Popular Choice' : 'Fully Loaded with ADAS'}
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--primary-blue)' }}>{v.price}</div>
                  <button 
                    onClick={() => setIsTestDriveOpen(true)}
                    style={{ background: 'none', border: 'none', color: 'var(--primary-blue)', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer', padding: 0 }}
                  >
                    Test Drive Variant →
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB CONTENT: Bulk Buy Deal */}
      {activeTab === 'Bulk Buy Deal' && (
        <div style={{ padding: '20px 16px', background: 'var(--bg-surface)' }}>
          <div style={{ border: '1px solid #bfdbfe', background: '#f8fafc', borderRadius: 'var(--radius-lg)', padding: '20px', marginBottom: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#1e40af', background: '#dbeafe', padding: '2px 8px', borderRadius: 4 }}>
                VERIFIED DEALER POOL
              </span>
              <span style={{ fontSize: '0.8rem', color: '#dc2626', fontWeight: 700 }}>
                Ends in {relatedDeal.daysLeft} Days
              </span>
            </div>

            <h3 style={{ fontSize: '1.2rem', margin: '0 0 6px' }}>{relatedDeal.title}</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', margin: '0 0 16px' }}>
              Organized by {relatedDeal.dealer}
            </p>

            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 14 }}>
              <div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', textDecoration: 'line-through' }}>{relatedDeal.regularPrice}</span>
                <div style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--primary-blue)' }}>{relatedDeal.groupPrice}</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Savings per buyer</span>
                <div style={{ fontSize: '1.1rem', fontWeight: 700, color: '#16a34a' }}>{relatedDeal.savings}</div>
              </div>
            </div>

            {/* Quorum Progress */}
            <div style={{ marginBottom: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: 6 }}>
                <span>Quorum Progress</span>
                <span style={{ fontWeight: 700 }}>{relatedDeal.buyersJoined} / {relatedDeal.buyersNeeded} Members</span>
              </div>
              <div style={{ width: '100%', height: 8, background: '#e2e8f0', borderRadius: 999, overflow: 'hidden' }}>
                <div style={{
                  width: `${(relatedDeal.buyersJoined / relatedDeal.buyersNeeded) * 100}%`,
                  height: '100%', background: '#2563eb', borderRadius: 999
                }} />
              </div>
            </div>

            {/* Tiers List */}
            <h4 style={{ fontSize: '0.9rem', marginBottom: 8 }}>Tier Discount Progression</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 20 }}>
              {relatedDeal.tiers?.map(t => (
                <div key={t.buyers} style={{
                  display: 'flex', alignItems: 'center', gap: 10, padding: '8px 12px',
                  background: 'white', borderRadius: 6, border: '1px solid var(--border-light)', fontSize: '0.85rem'
                }}>
                  <CheckCircle size={16} color={relatedDeal.buyersJoined >= t.buyers ? '#16a34a' : '#94a3b8'} />
                  <span><strong>{t.buyers} Buyers:</strong> {t.benefit}</span>
                </div>
              ))}
            </div>

            <button 
              className="btn-primary" 
              style={{ width: '100%', padding: '12px', justifyContent: 'center' }}
              onClick={() => setIsJoinDealOpen(true)}
            >
              Join Group Deal Now
            </button>
          </div>
        </div>
      )}

      {/* TAB CONTENT: Owner Reviews */}
      {activeTab === 'Owner Reviews' && (
        <div style={{ padding: '20px 16px', background: 'var(--bg-surface)' }}>
          <h3 style={{ marginBottom: 16 }}>Verified Owner Reviews</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ borderBottom: '1px solid var(--border-light)', paddingBottom: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                  <img src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=150&auto=format&fit=crop" style={{ width: 36, height: 36, borderRadius: '50%' }} alt="User" />
                  <div>
                    <h5 style={{ margin: 0 }}>Anand Kulkarni</h5>
                    <span style={{ fontSize: '0.75rem', color: '#16a34a' }}>✓ Verified Buyer via RealSocial Pool</span>
                  </div>
                </div>
                <div style={{ color: '#eab308', display: 'flex' }}>
                  <Star size={14} fill="currentColor" /><Star size={14} fill="currentColor" /><Star size={14} fill="currentColor" /><Star size={14} fill="currentColor" /><Star size={14} fill="currentColor" />
                </div>
              </div>
              <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                "Joined the 15-buyer pool last month. The dealer honored the exact group discount without hidden handling charges. Saved ₹1.2 Lakh on the on-road price. Incredible experience!"
              </p>
            </div>
          </div>
        </div>
      )}

      {/* TAB CONTENT: Q&A */}
      {activeTab === 'Q&A' && (
        <div style={{ padding: '20px 16px', background: 'var(--bg-surface)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h3 style={{ margin: 0 }}>Community Q&A</h3>
            <button className="btn-secondary" style={{ padding: '6px 12px', fontSize: '0.85rem' }}>Ask Question</button>
          </div>
          <div style={{ borderBottom: '1px solid var(--border-light)', paddingBottom: 16 }}>
            <h5 style={{ margin: '0 0 6px', fontSize: '0.95rem' }}>Is the real-world mileage close to ARAI claim?</h5>
            <p style={{ margin: '0 0 8px', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              In city stop-and-go Pune traffic, you get around 13-14 kmpl on petrol MT, and on Mumbai-Pune expressway it easily gives 17+ kmpl.
            </p>
            <div style={{ fontSize: '0.75rem', color: 'var(--primary-blue)', fontWeight: 600 }}>Answered by Sireesh Auto Expert Advisor</div>
          </div>
        </div>
      )}

    </div>
  );
};

export default VehicleProfile;
