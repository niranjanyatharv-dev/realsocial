import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { RoleSwitcher } from './components/RoleSwitcher';
import AIAssistant from './features/assistant/AIAssistant';
import ProjectProfile from './features/project/ProjectProfile';
import BuilderDashboard from './features/builder/BuilderDashboard';
import NotificationCenter from './features/notifications/NotificationCenter';
import BuyerDashboard from './features/buyer/BuyerDashboard';
import ServicesMarketplace from './features/services/ServicesMarketplace';
import ServiceProviderDashboard from './features/services/ServiceProviderDashboard';
import HomeLoanCalculator from './features/services/HomeLoanCalculator';
import AdminDashboard from './features/admin/AdminDashboard';
import BuyerProfile from './features/buyer/BuyerProfile';

// Vehicles, Bulk Buy, Dealers & Brands Feature Imports
import VehicleProfile from './features/vehicles/VehicleProfile';
import VehicleBulkBuyHub from './features/vehicles/VehicleBulkBuyHub';
import VehicleLoanCalculator from './features/services/VehicleLoanCalculator';
import DealerBrandProfile from './features/dealers/DealerBrandProfile';
import DealersDirectory from './features/dealers/DealersDirectory';
import { mockVehicles } from './data/vehicleData';

import { 
  Home, Search, MapPin, 
  MessageCircle, Compass, Bell, 
  Settings, Users, Sparkles, 
  CheckCircle, Building2, Plus 
} from 'lucide-react';
import './index.css';

const BrokerDashboard = () => (
  <div className="feed-column" style={{ padding: '24px' }}>
    <h2>Broker & Dealer Portal</h2>
    <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>Track commissions, scheduled site visits and test drive leads.</p>
    <div className="sidebar-card">
      <h4>My Assigned Leads</h4>
      <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginTop: '8px' }}>Alex Johnson (Site visit pending)</p>
      <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginTop: '4px' }}>Aditya Kulkarni (Thar Roxx Test Drive confirmed)</p>
    </div>
  </div>
);

// --- UNIFIED ASSET & VEHICLE DISCOVERY SEARCH ---

const AssetSearch = () => {
  const navigate = useNavigate();
  const [activeAssetType, setActiveAssetType] = useState('all'); // 'all' | 'properties' | 'cars' | 'bikes'
  const [nlQuery, setNlQuery] = useState('');

  return (
    <div className="feed-column" style={{ background: 'var(--bg-main)', minHeight: '100vh', paddingBottom: '60px' }}>
      <div style={{ padding: '24px 16px', background: 'var(--bg-surface)', borderBottom: '1px solid var(--border-light)' }}>
        <h1 style={{ fontSize: '1.5rem', marginBottom: '16px' }}>Discover Assets & Deals</h1>
        
        {/* Natural Language AI Search */}
        <div style={{ position: 'relative', marginBottom: '16px' }}>
          <div style={{
            display: 'flex', alignItems: 'center', background: 'var(--bg-main)', border: '1px solid var(--border-medium)', 
            borderRadius: 'var(--radius-lg)', padding: '4px'
          }}>
            <Sparkles size={24} color="var(--primary-blue)" style={{ marginLeft: '12px' }} />
            <input 
              type="text" 
              placeholder='Try "3 BHK in Pune under 1 Cr" or "EV bike under 1.5 Lakh with 120km range"'
              value={nlQuery}
              onChange={(e) => setNlQuery(e.target.value)}
              style={{
                flex: 1, border: 'none', background: 'transparent', padding: '12px', fontSize: '0.95rem',
                outline: 'none', color: 'var(--text-primary)'
              }}
            />
            <button className="btn-primary" style={{ padding: '8px 16px', borderRadius: 'var(--radius-md)' }}>AI Search</button>
          </div>
        </div>

        {/* Asset Category Selector */}
        <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '8px', scrollbarWidth: 'none' }}>
          {[
            { id: 'all', label: 'All Assets' },
            { id: 'cars', label: '🚗 Cars & SUVs' },
            { id: 'bikes', label: '🏍️ Bikes & Scooters' },
            { id: 'properties', label: '🏢 Properties' }
          ].map(type => (
            <button
              key={type.id}
              onClick={() => setActiveAssetType(type.id)}
              style={{
                padding: '6px 14px', borderRadius: 'var(--radius-full)', fontSize: '0.82rem',
                fontWeight: 600, border: activeAssetType === type.id ? '1px solid transparent' : '1px solid var(--border-medium)',
                background: activeAssetType === type.id ? 'var(--text-primary)' : 'var(--bg-surface)',
                color: activeAssetType === type.id ? 'white' : 'var(--text-secondary)',
                cursor: 'pointer', whiteSpace: 'nowrap'
              }}
            >
              {type.label}
            </button>
          ))}
          <button 
            className="btn-secondary" 
            style={{ padding: '6px 14px', borderRadius: 'var(--radius-full)', whiteSpace: 'nowrap', fontSize: '0.82rem', background: '#eff6ff', color: 'var(--primary-blue)', border: '1px solid #bfdbfe' }}
            onClick={() => navigate('/bulk-buy')}
          >
            <Users size={14} style={{ display: 'inline', marginRight: 4 }} /> Bulk Buy Hub
          </button>
        </div>

        {/* Structured Filters */}
        <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingTop: '8px', scrollbarWidth: 'none' }}>
          <select className="filter-select"><option>City: Pune</option></select>
          <select className="filter-select"><option>Locality / Region</option></select>
          <select className="filter-select"><option>Budget: Any</option></select>
          <select className="filter-select"><option>Fuel: EV / Petrol / Diesel</option></select>
          <button className="btn-secondary" style={{ padding: '6px 12px', whiteSpace: 'nowrap' }}><Settings size={14}/> Filters</button>
        </div>
      </div>

      <div style={{ padding: '20px 16px' }}>
        <h4 style={{ marginBottom: '16px', color: 'var(--text-secondary)' }}>Matching Assets & Launches</h4>
        
        {/* Vehicles Results */}
        {(activeAssetType === 'all' || activeAssetType === 'cars' || activeAssetType === 'bikes') && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginBottom: 20 }}>
            {mockVehicles
              .filter(v => activeAssetType === 'all' || v.category === activeAssetType)
              .map(v => (
                <article 
                  key={v.id} 
                  className="post" 
                  onClick={() => navigate(`/vehicle/${v.id}`)}
                  style={{ border: '1px solid var(--border-light)', borderRadius: 'var(--radius-md)', background: 'var(--bg-surface)', cursor: 'pointer' }}
                >
                  <div className="post-media-container" style={{ borderRadius: 'var(--radius-md) var(--radius-md) 0 0' }}>
                    <img src={v.coverImg} alt={v.name} className="post-img" style={{ aspectRatio: '16/9' }} />
                    <div className="post-overlay">
                      <div className="price-tag">{v.price}</div>
                      <div className="rera-badge" style={{ background: '#ecfdf5', color: '#065f46' }}>
                        <CheckCircle size={12} /> {v.verificationBadge}
                      </div>
                    </div>
                  </div>
                  <div style={{ padding: '16px' }}>
                    <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--primary-blue)' }}>{v.tag}</span>
                    <h3 style={{ fontSize: '1.25rem', margin: '4px 0 8px' }}>{v.name}</h3>
                    <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: 4, marginBottom: '12px' }}>
                      <MapPin size={14} /> {v.location} • {v.dealer}
                    </div>
                    <div style={{ display: 'flex', gap: '8px', marginBottom: '16px', flexWrap: 'wrap' }}>
                      <span className="tag">⚡ {v.specs.power}</span>
                      <span className="tag">{v.specs.range || v.specs.mileage || '16 kmpl'}</span>
                      <span className="tag" style={{ background: '#dcfce7', color: '#166534', border: 'none' }}>Bulk Buy Available</span>
                    </div>
                    <div className="post-primary-actions" style={{ padding: 0 }}>
                      <button className="btn-primary" style={{ width: '100%' }}>View Vehicle & Bulk Discount Tiers</button>
                    </div>
                  </div>
                </article>
              ))}
          </div>
        )}

        {/* Real Estate Result */}
        {(activeAssetType === 'all' || activeAssetType === 'properties') && (
          <article className="post" style={{ border: '1px solid var(--border-light)', borderRadius: 'var(--radius-md)', background: 'var(--bg-surface)' }}>
            <div className="post-media-container" style={{ borderRadius: 'var(--radius-md) var(--radius-md) 0 0' }}>
              <img src="/dummy/prop1.jpg" alt="Property" className="post-img" style={{ aspectRatio: '16/9' }} />
              <div className="post-overlay">
                <div className="price-tag">₹85 Lakh</div>
                <div className="rera-badge"><CheckCircle size={12} /> RERA Verified</div>
              </div>
            </div>
            <div style={{ padding: '16px' }}>
              <h3 style={{ fontSize: '1.25rem', marginBottom: '8px' }}>Skyline Heights</h3>
              <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: 4, marginBottom: '12px' }}>
                <MapPin size={14} /> Hinjewadi, Pune
              </div>
              <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
                <span className="tag">3 BHK</span>
                <span className="tag">Under Construction</span>
              </div>
              <div className="post-primary-actions" style={{ padding: 0 }}>
                <button className="btn-primary" style={{ width: '100%' }} onClick={() => navigate('/project/skyline')}>View Details</button>
              </div>
            </div>
          </article>
        )}
      </div>
    </div>
  );
};

// --- MAIN APP LAYOUT ---

const AppContent = ({ children }) => {
  const { currentUser, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  if (loading) return <div style={{ padding: 40 }}>Loading RealSocial...</div>;
  if (!currentUser) return <div>Please log in</div>;

  const isFullWidthPortal = location.pathname.startsWith('/builder') || 
                            location.pathname.startsWith('/provider') || 
                            location.pathname.startsWith('/services/dashboard') || 
                            (location.pathname === '/' && (currentUser.role === 'builder' || currentUser.role === 'service_provider'));

  const renderDashboard = () => {
    if (children) return children;

    switch (currentUser.role) {
      case 'builder': return <BuilderDashboard />;
      case 'broker': return <BrokerDashboard />;
      case 'admin': return <AdminDashboard />;
      case 'service_provider': return <ServiceProviderDashboard />;
      case 'buyer': 
      default: return <BuyerDashboard />;
    }
  };

  return (
    <div className="app-layout">
      {/* Desktop Navigation */}
      <nav className="desktop-nav">
        <div className="desktop-nav-content">
          <div className="logo" onClick={() => navigate('/')} style={{ cursor: 'pointer' }}>
            <Compass size={28} />
            <span>RealSocial</span>
          </div>
          
          <div className="nav-center-links">
            <span className="nav-text-link" onClick={() => navigate('/')}>Feed</span>
            <span className="nav-text-link" onClick={() => navigate('/search')}>Discover</span>
            <span className="nav-text-link" onClick={() => navigate('/vehicle/thar-roxx')}>Vehicles</span>
            <span 
              className="nav-text-link" 
              onClick={() => navigate('/bulk-buy')}
              style={{
                display: 'flex', alignItems: 'center', gap: 4, 
                color: '#2563eb', fontWeight: 700, background: '#eff6ff', 
                padding: '4px 10px', borderRadius: 'var(--radius-full)'
              }}
            >
              <Users size={15} /> Bulk Buy
            </span>
            <span className="nav-text-link" onClick={() => navigate('/dealers')}>Brands & Dealers</span>
            <span className="nav-text-link" style={{ display: 'flex', alignItems: 'center', gap: 4, color: 'var(--primary-blue)', fontWeight: 600 }} onClick={() => navigate('/assistant')}>
              <Sparkles size={14} color="var(--primary-blue)" /> AI Assistant
            </span>
            <span className="nav-text-link" onClick={() => navigate('/services')} style={{ cursor: 'pointer' }}>Services</span>
          </div>

          <div className="nav-right-actions">
            <button 
              className="btn-primary" 
              onClick={() => navigate('/?action=create-post')} 
              style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 14px', borderRadius: 'var(--radius-full)', fontSize: '0.82rem', fontWeight: 700, marginRight: 6 }}
              title="Create new post"
            >
              <Plus size={15} /> Post
            </button>
            <span className="nav-icon-link" onClick={() => navigate('/search')} title="Discover"><Search size={22} /></span>
            <span className="nav-icon-link" onClick={() => navigate('/notifications')} title="Notifications"><Bell size={22} /></span>
            <span className="nav-icon-link" onClick={() => navigate('/assistant')} title="AI Assistant"><Sparkles size={20} color="var(--primary-blue)" /></span>
            <span 
              className="nav-icon-link" 
              onClick={() => navigate('/profile')} 
              title="My Buyer Profile" 
              style={{ cursor: 'pointer', padding: 2 }}
            >
              <img 
                src={currentUser.avatar_url} 
                style={{ 
                  width: 32, height: 32, borderRadius: '50%', 
                  border: location.pathname === '/profile' ? '2.5px solid var(--primary-blue)' : '1px solid var(--border-light)',
                  boxShadow: location.pathname === '/profile' ? '0 0 0 2px rgba(37,99,235,0.2)' : 'none'
                }} 
                alt="Profile" 
              />
            </span>
          </div>
        </div>
      </nav>

      {/* Mobile Header */}
      <header className="mobile-header">
        <div className="logo" onClick={() => navigate('/')} style={{ cursor: 'pointer' }}>
          <Compass size={24} />
          <span>RealSocial</span>
        </div>
        <div className="actions-left" style={{ gap: '12px' }}>
          <button className="icon-btn" onClick={() => navigate('/bulk-buy')} title="Bulk Buy Deals">
            <Users size={22} color="var(--primary-blue)" />
          </button>
          <button className="icon-btn" onClick={() => navigate('/search')}><Search size={22} /></button>
          <button className="icon-btn" onClick={() => navigate('/notifications')}><Bell size={22} /></button>
        </div>
      </header>

      <main className={isFullWidthPortal ? "builder-main-content" : "main-content"}>
        {renderDashboard()}
        
        {/* Desktop Sidebar */}
        {!isFullWidthPortal && currentUser.role === 'buyer' && (
          <aside className="desktop-sidebar">
            {/* Featured Deals & Brands */}
            <div className="sidebar-card">
              <h3 className="sidebar-title">Trending Bulk Buy Pools</h3>
              
              <div 
                className="suggestion-item" 
                onClick={() => navigate('/bulk-buy')}
                style={{ cursor: 'pointer', paddingBottom: 10, borderBottom: '1px solid var(--border-light)' }}
              >
                <div className="suggestion-info">
                  <img src="https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?q=80&w=150&auto=format&fit=crop" className="suggestion-img" alt="Thar" />
                  <div className="suggestion-text">
                    <h5>Thar Roxx 4x4 Pool</h5>
                    <span style={{ color: '#16a34a', fontWeight: 600 }}>Save ₹1.64 Lakh (11/15)</span>
                  </div>
                </div>
                <button className="btn-follow" style={{ background: 'none', color: 'var(--primary-blue)', border: 'none', fontWeight: 700 }}>Join</button>
              </div>

              <div 
                className="suggestion-item" 
                onClick={() => navigate('/bulk-buy')}
                style={{ cursor: 'pointer', paddingTop: 10 }}
              >
                <div className="suggestion-info">
                  <img src="https://images.unsplash.com/photo-1558981403-c5f9899a28bc?q=80&w=150&auto=format&fit=crop" className="suggestion-img" alt="RE" />
                  <div className="suggestion-text">
                    <h5>Hunter 350 Riders</h5>
                    <span style={{ color: '#16a34a', fontWeight: 600 }}>Save ₹18,500 (17/20)</span>
                  </div>
                </div>
                <button className="btn-follow" style={{ background: 'none', color: 'var(--primary-blue)', border: 'none', fontWeight: 700 }}>Join</button>
              </div>
            </div>

            <div className="sidebar-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <h3 className="sidebar-title" style={{ margin: 0 }}>Featured Dealers & Brands</h3>
                <span onClick={() => navigate('/dealers')} style={{ fontSize: '0.75rem', color: 'var(--primary-blue)', fontWeight: 600, cursor: 'pointer' }}>View All</span>
              </div>

              {/* Dealer 1 */}
              <div 
                className="suggestion-item" 
                onClick={() => navigate('/dealer/sireesh-auto')}
                style={{ cursor: 'pointer', paddingBottom: 10, borderBottom: '1px solid var(--border-light)' }}
              >
                <div className="suggestion-info">
                  <img src="https://images.unsplash.com/photo-1560250097-0b93528c311a?q=80&w=150&auto=format&fit=crop" className="suggestion-img" alt="Sireesh Auto" />
                  <div className="suggestion-text">
                    <h5>Sireesh Auto</h5>
                    <span>Mahindra Authorized • Pune</span>
                  </div>
                </div>
                <button className="btn-follow" style={{ background: 'none', color: 'var(--primary-blue)', border: 'none', fontWeight: 600 }}>Visit</button>
              </div>

              {/* Dealer 2 */}
              <div 
                className="suggestion-item" 
                onClick={() => navigate('/dealer/kings-auto')}
                style={{ cursor: 'pointer', paddingTop: 10 }}
              >
                <div className="suggestion-info">
                  <img src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=150&auto=format&fit=crop" className="suggestion-img" alt="Kings Auto" />
                  <div className="suggestion-text">
                    <h5>Kings Auto Store</h5>
                    <span>Royal Enfield • Baner</span>
                  </div>
                </div>
                <button className="btn-follow" style={{ background: 'none', color: 'var(--primary-blue)', border: 'none', fontWeight: 600 }}>Visit</button>
              </div>
            </div>
          </aside>
        )}
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="mobile-nav">
        <div 
          className={`nav-item ${location.pathname === '/' ? 'active' : ''}`} 
          onClick={() => navigate('/')}
          style={{ cursor: 'pointer' }}
        >
          <Home size={24} />
          <span style={{ fontSize: '0.65rem', marginTop: 2 }}>Home</span>
        </div>
        <div 
          className={`nav-item ${location.pathname === '/search' ? 'active' : ''}`} 
          onClick={() => navigate('/search')}
          style={{ cursor: 'pointer' }}
        >
          <Compass size={24} />
          <span style={{ fontSize: '0.65rem', marginTop: 2 }}>Discover</span>
        </div>
        <div 
          className={`nav-item ${location.pathname === '/bulk-buy' ? 'active' : ''}`} 
          onClick={() => navigate('/bulk-buy')} 
          style={{ color: 'var(--primary-blue)', cursor: 'pointer' }}
        >
          <Users size={24} />
          <span style={{ fontSize: '0.65rem', marginTop: 2, fontWeight: 700 }}>Bulk Buy</span>
        </div>
        <div 
          className={`nav-item ${location.pathname.startsWith('/dealer') ? 'active' : ''}`} 
          onClick={() => navigate('/dealers')}
          style={{ cursor: 'pointer' }}
        >
          <Building2 size={24} />
          <span style={{ fontSize: '0.65rem', marginTop: 2 }}>Dealers</span>
        </div>
        <div 
          className={`nav-item ${location.pathname === '/profile' ? 'active' : ''}`}
          onClick={() => navigate('/profile')}
          style={{ cursor: 'pointer' }}
        >
          <img 
            src={currentUser.avatar_url} 
            style={{ 
              width: 24, height: 24, borderRadius: '50%', objectFit: 'cover',
              border: location.pathname === '/profile' ? '2px solid var(--primary-blue)' : '1px solid var(--border-light)' 
            }} 
            alt="Profile" 
          />
          <span style={{ fontSize: '0.65rem', marginTop: 2, fontWeight: location.pathname === '/profile' ? 700 : 500 }}>Profile</span>
        </div>
      </nav>

      <RoleSwitcher />
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<AppContent />} />
          <Route path="/search" element={<AppContent><AssetSearch /></AppContent>} />
          <Route path="/project/:id" element={<AppContent><ProjectProfile /></AppContent>} />
          <Route path="/vehicle/:id" element={<AppContent><VehicleProfile /></AppContent>} />
          <Route path="/bulk-buy" element={<AppContent><VehicleBulkBuyHub /></AppContent>} />
          <Route path="/dealers" element={<AppContent><DealersDirectory /></AppContent>} />
          <Route path="/brand/:id" element={<AppContent><DealerBrandProfile mode="brand" /></AppContent>} />
          <Route path="/dealer/:id" element={<AppContent><DealerBrandProfile mode="dealer" /></AppContent>} />
          <Route path="/vehicle-calculator" element={<AppContent><VehicleLoanCalculator /></AppContent>} />
          <Route path="/assistant" element={<AppContent><AIAssistant /></AppContent>} />
          <Route path="/notifications" element={<AppContent><NotificationCenter /></AppContent>} />
          <Route path="/services" element={<AppContent><ServicesMarketplace /></AppContent>} />
          <Route path="/calculator" element={<AppContent><HomeLoanCalculator /></AppContent>} />
          <Route path="/profile" element={<AppContent><BuyerProfile /></AppContent>} />

          {/* Direct Portal & Dashboard Routes */}
          <Route path="/builder" element={<AppContent><BuilderDashboard /></AppContent>} />
          <Route path="/builder/dashboard" element={<AppContent><BuilderDashboard /></AppContent>} />
          <Route path="/builder/create-deal" element={<AppContent><BuilderDashboard initialTab="deals" autoOpenCreateDeal={true} /></AppContent>} />
          <Route path="/builder/dashboard/create-deal" element={<AppContent><BuilderDashboard initialTab="deals" autoOpenCreateDeal={true} /></AppContent>} />
          <Route path="/admin" element={<AppContent><AdminDashboard /></AppContent>} />
          <Route path="/admin/dashboard" element={<AppContent><AdminDashboard /></AppContent>} />
          <Route path="/broker" element={<AppContent><BrokerDashboard /></AppContent>} />
          <Route path="/broker/dashboard" element={<AppContent><BrokerDashboard /></AppContent>} />

          {/* Service Provider Portal Routes */}
          <Route path="/services/dashboard" element={<AppContent><ServiceProviderDashboard /></AppContent>} />
          <Route path="/provider" element={<AppContent><ServiceProviderDashboard /></AppContent>} />
          <Route path="/provider/dashboard" element={<AppContent><ServiceProviderDashboard /></AppContent>} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
