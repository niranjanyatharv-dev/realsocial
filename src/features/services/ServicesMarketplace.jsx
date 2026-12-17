import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ChevronLeft, Search, Filter, Home, Briefcase, Paintbrush, 
  Scale, Shield, Truck, Settings, Users, Star, CheckCircle, 
  MessageCircle, FileText, ArrowRight, Calculator, Car, Zap, Wrench 
} from 'lucide-react';

const categories = [
  { id: 'loans', name: 'Home Loans', icon: <Home size={24} /> },
  { id: 'autoloan', name: 'Auto Loans', icon: <Car size={24} /> },
  { id: 'evcharge', name: 'EV Charging', icon: <Zap size={24} /> },
  { id: 'legal', name: 'Legal / RTO', icon: <Scale size={24} /> },
  { id: 'interior', name: 'Interior Design', icon: <Paintbrush size={24} /> },
  { id: 'insure', name: 'Insurance', icon: <Shield size={24} /> },
  { id: 'detail', name: 'Auto Detailing', icon: <Wrench size={24} /> },
  { id: 'move', name: 'Packers & Movers', icon: <Truck size={24} /> }
];

const providers = [
  {
    id: 1, name: 'HDFC Auto & 2-Wheeler Finance', category: 'Auto Loans',
    rating: 4.8, reviews: 1420, isVerified: true,
    desc: 'Instant approvals with exclusive 7.9% RealSocial Group Buying ROI. Zero foreclosure charges.',
    img: 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?q=80&w=1973&auto=format&fit=crop'
  },
  {
    id: 2, name: 'Tata Power EZ Charge Solutions', category: 'EV Charging',
    rating: 4.9, reviews: 310, isVerified: true,
    desc: 'Certified 7.2 kW & 11 kW AC home wallbox installation with dedicated metering and warranty.',
    img: 'https://images.unsplash.com/photo-1593941707882-a5bba14938c7?q=80&w=2000&auto=format&fit=crop'
  },
  {
    id: 3, name: 'Studio De-Panache', category: 'Interior Design',
    rating: 4.9, reviews: 124, isVerified: true,
    desc: 'Award-winning interior design studio specializing in modern minimalist homes.',
    img: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?q=80&w=2000&auto=format&fit=crop'
  },
  {
    id: 4, name: '3M Auto Care & Detailing Studio', category: 'Auto Detailing',
    rating: 4.8, reviews: 460, isVerified: true,
    desc: 'Official 3M Paint Protection Film (PPF), ceramic coating, underbody anti-rust protection.',
    img: 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?q=80&w=2000&auto=format&fit=crop'
  },
  {
    id: 5, name: 'Acko Comprehensive Auto Insurance', category: 'Insurance',
    rating: 4.7, reviews: 920, isVerified: true,
    desc: 'Zero-depreciation bumper-to-bumper vehicle insurance with instant 1-hour cashless claim settlement.',
    img: 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?q=80&w=2000&auto=format&fit=crop'
  },
  {
    id: 6, name: 'LegalEdge & RTO Consultants', category: 'Legal / RTO',
    rating: 4.8, reviews: 56, isVerified: true,
    desc: 'RERA verification, title search, vehicle registration, and inter-state NOC transfer.',
    img: 'https://images.unsplash.com/photo-1589829085413-56de8ae18c73?q=80&w=2112&auto=format&fit=crop'
  }
];

const ServicesMarketplace = () => {
  const navigate = useNavigate();
  const [selectedCat, setSelectedCat] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredProviders = providers.filter(p => {
    const matchesCat = selectedCat === 'All' || p.category === selectedCat;
    const matchesQuery = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         p.desc.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesQuery;
  });

  return (
    <div className="feed-column" style={{ background: 'var(--bg-main)', minHeight: '100vh', paddingBottom: '60px' }}>
      
      {/* Header */}
      <div style={{ padding: '16px', background: 'var(--bg-surface)', borderBottom: '1px solid var(--border-light)', position: 'sticky', top: 0, zIndex: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
          <button onClick={() => navigate(-1)} style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
            <ChevronLeft size={24} />
          </button>
          <h2 style={{ fontSize: '1.25rem', margin: 0 }}>Services & Finance Marketplace</h2>
        </div>

        {/* Search */}
        <div style={{ display: 'flex', gap: '12px' }}>
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', background: 'var(--bg-main)', border: '1px solid var(--border-medium)', borderRadius: 'var(--radius-md)', padding: '10px 12px' }}>
            <Search size={18} color="var(--text-secondary)" />
            <input 
              type="text" 
              placeholder="Search for auto loan, EV charger, home loan, detailing..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{ border: 'none', background: 'transparent', outline: 'none', marginLeft: '8px', width: '100%', fontSize: '0.9rem' }}
            />
          </div>
          <button className="btn-secondary" style={{ padding: '10px 12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Filter size={18} />
          </button>
        </div>
      </div>

      {/* Categories Grid */}
      <div style={{ padding: '24px 16px', background: 'var(--bg-surface)', marginBottom: '16px' }}>
        <h3 style={{ fontSize: '1.1rem', marginBottom: '16px' }}>Financial Calculators</h3>
        
        {/* Promos Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '24px' }}>
          <div 
            onClick={() => navigate('/vehicle-calculator')}
            style={{ 
              background: 'linear-gradient(135deg, #1e3a8a, #0369a1)', color: 'white',
              borderRadius: 'var(--radius-md)', padding: '14px', cursor: 'pointer',
              boxShadow: '0 4px 12px rgba(3, 105, 161, 0.25)'
            }}
          >
            <div style={{ fontSize: '0.95rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
              <Car size={16} /> Auto Loan & EV
            </div>
            <span style={{ fontSize: '0.75rem', opacity: 0.9 }}>Check group 7.9% ROI & EV subsidy</span>
          </div>

          <div 
            onClick={() => navigate('/calculator')}
            style={{ 
              background: 'linear-gradient(135deg, #0284c7, #0369a1)', color: 'white',
              borderRadius: 'var(--radius-md)', padding: '14px', cursor: 'pointer',
              boxShadow: '0 4px 12px rgba(2, 132, 199, 0.25)'
            }}
          >
            <div style={{ fontSize: '0.95rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
              <Home size={16} /> Home Loan EMI
            </div>
            <span style={{ fontSize: '0.75rem', opacity: 0.9 }}>Check property loan eligibility</span>
          </div>
        </div>

        <h3 style={{ fontSize: '1.1rem', marginBottom: '16px' }}>Explore Service Categories</h3>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px' }}>
          {categories.map(cat => (
            <div 
              key={cat.id} 
              onClick={() => setSelectedCat(cat.name)}
              style={{ 
                display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', cursor: 'pointer',
                opacity: selectedCat === 'All' || selectedCat === cat.name ? 1 : 0.4
              }}
            >
              <div style={{ 
                width: 56, height: 56, borderRadius: 'var(--radius-md)', 
                background: selectedCat === cat.name ? 'var(--primary-blue)' : '#f3f4f6',
                color: selectedCat === cat.name ? 'white' : 'var(--text-primary)',
                display: 'flex', alignItems: 'center', justifyContent: 'center' 
              }}>
                {cat.icon}
              </div>
              <span style={{ fontSize: '0.75rem', textAlign: 'center', fontWeight: 600 }}>{cat.name}</span>
            </div>
          ))}
        </div>
        {selectedCat !== 'All' && (
          <button 
            onClick={() => setSelectedCat('All')}
            style={{ marginTop: '16px', background: 'none', border: 'none', color: 'var(--primary-blue)', fontWeight: 600, cursor: 'pointer' }}
          >
            Clear Category Filter
          </button>
        )}
      </div>

      {/* Provider List */}
      <div style={{ padding: '0 16px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h3 style={{ fontSize: '1.1rem', margin: 0 }}>Verified Service Partners ({filteredProviders.length})</h3>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {filteredProviders.map(p => (
            <div 
              key={p.id}
              style={{ 
                background: 'var(--bg-surface)', border: '1px solid var(--border-medium)', 
                borderRadius: 'var(--radius-md)', overflow: 'hidden', display: 'flex', flexDirection: 'column'
              }}
            >
              <div style={{ height: '140px', width: '100%', position: 'relative' }}>
                <img src={p.img} alt={p.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                <div style={{ 
                  position: 'absolute', top: 12, right: 12, 
                  background: 'white', padding: '4px 8px', borderRadius: 'var(--radius-sm)',
                  fontSize: '0.75rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 4
                }}>
                  <Star size={12} fill="#eab308" color="#eab308" /> {p.rating} ({p.reviews})
                </div>
                <div style={{
                  position: 'absolute', bottom: 12, left: 12,
                  background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)', color: 'white',
                  padding: '3px 8px', borderRadius: 4, fontSize: '0.75rem', fontWeight: 600
                }}>
                  {p.category}
                </div>
              </div>

              <div style={{ padding: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: '6px' }}>
                  <h4 style={{ margin: 0, fontSize: '1.05rem' }}>{p.name}</h4>
                  {p.isVerified && <CheckCircle size={14} color="var(--primary-blue)" />}
                </div>

                <p style={{ margin: '0 0 16px', fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                  {p.desc}
                </p>

                <div style={{ display: 'flex', gap: '12px' }}>
                  <button className="btn-secondary" style={{ flex: 1, padding: '8px' }}>
                    <MessageCircle size={16} /> Chat
                  </button>
                  <button className="btn-primary" style={{ flex: 1, padding: '8px' }}>
                    Request Quote
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};

export default ServicesMarketplace;
