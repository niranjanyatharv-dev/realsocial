import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ChevronLeft, Search, MapPin, Star, ShieldCheck, 
  Building2, Users, ArrowRight, Car, Bike, Zap 
} from 'lucide-react';
import { mockBrands, mockDealers } from '../../data/dealerBrandData';

const DealersDirectory = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('all'); // 'all' | 'brands' | 'dealers'
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCity, setSelectedCity] = useState('All');

  const filteredBrands = mockBrands.filter(b => 
    b.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    b.tagline.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredDealers = mockDealers.filter(d => {
    const matchesQuery = d.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         d.brandName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCity = selectedCity === 'All' || d.city === selectedCity;
    return matchesQuery && matchesCity;
  });

  return (
    <div className="feed-column" style={{ background: 'var(--bg-main)', minHeight: '100vh', paddingBottom: '70px' }}>
      
      {/* Header */}
      <div style={{ padding: '20px 16px', background: 'var(--bg-surface)', borderBottom: '1px solid var(--border-light)', position: 'sticky', top: 0, zIndex: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
          <button onClick={() => navigate(-1)} style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex' }}>
            <ChevronLeft size={24} />
          </button>
          <h1 style={{ fontSize: '1.35rem', margin: 0, fontWeight: 800 }}>Brands & Authorized Dealerships</h1>
        </div>

        {/* Search */}
        <div style={{ position: 'relative', marginBottom: 12 }}>
          <Search size={16} color="var(--text-secondary)" style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)' }} />
          <input 
            type="text" 
            placeholder="Search brand (e.g. Mahindra, Tata) or dealer..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              width: '100%', padding: '10px 14px 10px 38px', borderRadius: 'var(--radius-full)',
              border: '1px solid var(--border-medium)', background: 'var(--bg-main)', fontSize: '0.9rem', outline: 'none'
            }}
          />
        </div>

        {/* Tabs & City Pill */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', gap: 6 }}>
            {[
              { id: 'all', label: 'All' },
              { id: 'brands', label: 'OEM Brands' },
              { id: 'dealers', label: 'Dealerships' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  padding: '6px 12px', borderRadius: 'var(--radius-full)', fontSize: '0.8rem', fontWeight: 600,
                  border: activeTab === tab.id ? '1px solid transparent' : '1px solid var(--border-medium)',
                  background: activeTab === tab.id ? 'var(--text-primary)' : 'var(--bg-surface)',
                  color: activeTab === tab.id ? 'white' : 'var(--text-secondary)',
                  cursor: 'pointer'
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <select 
            value={selectedCity} 
            onChange={(e) => setSelectedCity(e.target.value)}
            style={{ padding: '6px 10px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-medium)', background: 'var(--bg-main)', fontSize: '0.8rem', outline: 'none' }}
          >
            <option value="All">All Cities</option>
            <option value="Pune">Pune</option>
            <option value="Mumbai">Mumbai</option>
            <option value="Bangalore">Bangalore</option>
          </select>
        </div>
      </div>

      <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: 20 }}>
        
        {/* BRANDS SECTION */}
        {(activeTab === 'all' || activeTab === 'brands') && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h3 style={{ margin: 0, fontSize: '1.1rem' }}>Featured Automobile Brands</h3>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{filteredBrands.length} Brands</span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {filteredBrands.map(brand => (
                <div 
                  key={brand.id}
                  onClick={() => navigate(`/brand/${brand.id}`)}
                  style={{
                    background: 'var(--bg-surface)', border: '1px solid var(--border-medium)',
                    borderRadius: 'var(--radius-lg)', padding: 16, cursor: 'pointer',
                    boxShadow: 'var(--shadow-sm)', display: 'flex', gap: 14, alignItems: 'center'
                  }}
                >
                  <img 
                    src={brand.logo} 
                    alt={brand.name} 
                    style={{ width: 56, height: 56, borderRadius: 'var(--radius-md)', objectFit: 'cover', border: '1px solid var(--border-light)' }} 
                  />
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <h4 style={{ margin: 0, fontSize: '1.05rem' }}>{brand.name}</h4>
                      <ShieldCheck size={16} color="var(--primary-blue)" />
                    </div>
                    <p style={{ margin: '2px 0 6px', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                      {brand.tagline}
                    </p>
                    <div style={{ display: 'flex', gap: 10, fontSize: '0.78rem' }}>
                      <span style={{ color: 'var(--primary-blue)', fontWeight: 600 }}>{brand.modelsCount} Models</span>
                      <span>•</span>
                      <span style={{ color: '#16a34a', fontWeight: 600 }}>{brand.activeBulkPools} Active Bulk Pools</span>
                    </div>
                  </div>
                  <ArrowRight size={18} color="var(--text-secondary)" />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* DEALERSHIPS SECTION */}
        {(activeTab === 'all' || activeTab === 'dealers') && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h3 style={{ margin: 0, fontSize: '1.1rem' }}>Certified Showrooms & 3S Hubs</h3>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{filteredDealers.length} Dealerships</span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {filteredDealers.map(dealer => (
                <div 
                  key={dealer.id}
                  onClick={() => navigate(`/dealer/${dealer.id}`)}
                  style={{
                    background: 'var(--bg-surface)', border: '1px solid var(--border-medium)',
                    borderRadius: 'var(--radius-lg)', padding: 16, cursor: 'pointer',
                    boxShadow: 'var(--shadow-sm)'
                  }}
                >
                  <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 10 }}>
                    <img 
                      src={dealer.logo} 
                      alt={dealer.name} 
                      style={{ width: 48, height: 48, borderRadius: 'var(--radius-md)', objectFit: 'cover' }} 
                    />
                    <div>
                      <h4 style={{ margin: 0, fontSize: '1rem' }}>{dealer.name}</h4>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 6 }}>
                        <MapPin size={13} /> {dealer.city}
                        <span>•</span>
                        <Star size={12} fill="#eab308" color="#eab308" /> {dealer.rating} ({dealer.reviewsCount})
                      </div>
                    </div>
                  </div>

                  <p style={{ margin: '0 0 10px', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                    {dealer.tagline}
                  </p>

                  <div style={{
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    borderTop: '1px solid var(--border-light)', paddingTop: 10, fontSize: '0.8rem'
                  }}>
                    <span style={{ color: '#16a34a', fontWeight: 600 }}>
                      ✓ Doorstep Test Drives Available
                    </span>
                    <span style={{ color: 'var(--primary-blue)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4 }}>
                      View Showroom <ArrowRight size={14} />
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
