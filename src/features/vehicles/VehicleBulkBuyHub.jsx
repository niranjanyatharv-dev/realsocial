import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Users, PlusCircle, Search, Timer, MapPin, 
  CheckCircle2, ShieldCheck, ArrowRight, Calculator 
} from 'lucide-react';
import { 
  mockVehicles, 
  mockVehicleBulkDeals, 
  mockVehicleDemandPools, 
  vehicleCategories 
} from '../../data/vehicleData';
import JoinGroupDealModal from './JoinGroupDealModal';
import CreateDemandPoolModal from './CreateDemandPoolModal';

const VehicleBulkBuyHub = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('dealer_deals'); // 'dealer_deals' | 'buyer_pools' | 'catalog'
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  
  const [dealsList, setDealsList] = useState(mockVehicleBulkDeals);
  const [demandPoolsList, setDemandPoolsList] = useState(mockVehicleDemandPools);
  
  const [selectedDealForJoin, setSelectedDealForJoin] = useState(null);
  const [isJoinModalOpen, setIsJoinModalOpen] = useState(false);
  const [isCreatePoolOpen, setIsCreatePoolOpen] = useState(false);

  // Filter deals
  const filteredDeals = dealsList.filter(deal => {
    const matchesCategory = selectedCategory === 'all' || deal.category === selectedCategory || (selectedCategory === 'ev' && deal.id.includes('curvv') || deal.id.includes('ola'));
    const matchesSearch = deal.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          deal.dealer.toLowerCase().includes(searchQuery.toLowerCase());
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

  const handleOpenJoin = (deal) => {
    setSelectedDealForJoin(deal);
    setIsJoinModalOpen(true);
  };

  const handlePoolCreated = (newPool) => {
    setDemandPoolsList([newPool, ...demandPoolsList]);
  };

  const handleJoinedSuccess = (dealId) => {
    setDealsList(prev => prev.map(d => d.id === dealId ? { ...d, buyersJoined: d.buyersJoined + 1 } : d));
  };

  return (
    <div className="feed-column" style={{ background: 'var(--bg-main)', minHeight: '100vh', paddingBottom: '70px' }}>
      
      {/* Join Modal */}
      <JoinGroupDealModal
        isOpen={isJoinModalOpen}
        onClose={() => setIsJoinModalOpen(false)}
        deal={selectedDealForJoin}
        onJoinedSuccess={handleJoinedSuccess}
      />

      {/* Create Pool Modal */}
      <CreateDemandPoolModal
        isOpen={isCreatePoolOpen}
        onClose={() => setIsCreatePoolOpen(false)}
        onPoolCreated={handlePoolCreated}
      />

      {/* Top Header */}
      <div style={{ background: 'var(--bg-surface)', borderBottom: '1px solid var(--border-light)', padding: '24px 20px', position: 'sticky', top: 0, zIndex: 10 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
              <span style={{ fontSize: '0.75rem', fontWeight: 800, background: '#eff6ff', color: 'var(--primary-blue)', padding: '2px 8px', borderRadius: 999 }}>
                AUTOMOTIVE SOCIAL MARKETPLACE
              </span>
            </div>
            <h1 style={{ fontSize: '1.75rem', fontWeight: 800, margin: '0 0 4px', letterSpacing: '-0.5px', display: 'flex', alignItems: 'center', gap: 8 }}>
              <Users size={24} color="var(--primary-blue)" /> Vehicle Bulk Buy
            </h1>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', margin: 0 }}>
              Group buying power for Cars, Bikes & EVs. Unlock verified dealer volume discounts.
            </p>
          </div>

          <button
            onClick={() => setIsCreatePoolOpen(true)}
            style={{
              background: 'var(--primary-blue)', color: 'white', border: 'none',
              padding: '10px 16px', borderRadius: 'var(--radius-full)', fontWeight: 600,
              display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer', fontSize: '0.85rem',
              boxShadow: '0 4px 12px rgba(37, 99, 235, 0.25)', whiteSpace: 'nowrap'
            }}
          >
            <PlusCircle size={16} /> Start Pool
          </button>
        </div>

        {/* Search Bar */}
        <div style={{ position: 'relative', marginTop: 16 }}>
          <Search size={16} color="var(--text-secondary)" style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)' }} />
          <input
            type="text"
            placeholder="Search car/bike model, dealer, or city..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              width: '100%', padding: '12px 16px 12px 42px', borderRadius: 'var(--radius-full)',
              border: '1px solid var(--border-medium)', background: 'var(--bg-main)', fontSize: '0.9rem', outline: 'none'
            }}
          />
        </div>

        {/* Category Pills */}
        <div style={{ display: 'flex', gap: 8, marginTop: 14, overflowX: 'auto', paddingBottom: 2, scrollbarWidth: 'none' }}>
          {vehicleCategories.map(cat => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              style={{
                padding: '6px 14px', borderRadius: 'var(--radius-full)', fontSize: '0.8rem', fontWeight: 600,
                border: selectedCategory === cat.id ? '1px solid transparent' : '1px solid var(--border-medium)',
                background: selectedCategory === cat.id ? 'var(--text-primary)' : 'var(--bg-surface)',
                color: selectedCategory === cat.id ? 'white' : 'var(--text-secondary)',
                cursor: 'pointer', whiteSpace: 'nowrap', transition: 'all 0.15s ease'
              }}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* View Switcher Tabs */}
        <div style={{ display: 'flex', borderBottom: '1px solid var(--border-light)', marginTop: 16 }}>
          <div
            onClick={() => setActiveTab('dealer_deals')}
            style={{
              flex: 1, textAlign: 'center', padding: '10px', cursor: 'pointer',
              fontWeight: activeTab === 'dealer_deals' ? 700 : 500,
              color: activeTab === 'dealer_deals' ? 'var(--primary-blue)' : 'var(--text-secondary)',
              borderBottom: activeTab === 'dealer_deals' ? '2px solid var(--primary-blue)' : '2px solid transparent',
              fontSize: '0.9rem'
            }}
          >
            Active Dealer Deals ({filteredDeals.length})
          </div>

          <div
            onClick={() => setActiveTab('buyer_pools')}
            style={{
              flex: 1, textAlign: 'center', padding: '10px', cursor: 'pointer',
              fontWeight: activeTab === 'buyer_pools' ? 700 : 500,
              color: activeTab === 'buyer_pools' ? 'var(--primary-blue)' : 'var(--text-secondary)',
              borderBottom: activeTab === 'buyer_pools' ? '2px solid var(--primary-blue)' : '2px solid transparent',
              fontSize: '0.9rem'
            }}
          >
            Buyer Pools ({filteredPools.length})
          </div>

          <div
            onClick={() => setActiveTab('catalog')}
            style={{
              flex: 1, textAlign: 'center', padding: '10px', cursor: 'pointer',
              fontWeight: activeTab === 'catalog' ? 700 : 500,
              color: activeTab === 'catalog' ? 'var(--primary-blue)' : 'var(--text-secondary)',
              borderBottom: activeTab === 'catalog' ? '2px solid var(--primary-blue)' : '2px solid transparent',
              fontSize: '0.9rem'
            }}
          >
            All Vehicles ({mockVehicles.length})
          </div>
        </div>
      </div>

      {/* Auto Loan / Calculator Promo Banner */}
      <div style={{ padding: '16px 16px 8px' }}>
        <div
          onClick={() => navigate('/vehicle-calculator')}
          style={{
            background: 'linear-gradient(135deg, #1e3a8a, #0369a1)', color: 'white',
            borderRadius: 'var(--radius-md)', padding: '14px 18px', display: 'flex',
            justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer',
            boxShadow: '0 4px 12px rgba(3, 105, 161, 0.25)'
          }}
        >
          <div>
            <div style={{ fontSize: '0.95rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}>
              <Calculator size={18} /> Auto Loan & EV Subsidy Calculator
            </div>
            <div style={{ fontSize: '0.8rem', opacity: 0.9, marginTop: 2 }}>
              Estimate group loan EMI starting @ 7.9% interest with state EV rebates
            </div>
          </div>
          <ArrowRight size={20} />
        </div>
      </div>

      {/* 1. DEALER DEALS TAB */}
      {activeTab === 'dealer_deals' && (
        <div style={{ padding: '8px 16px', display: 'flex', flexDirection: 'column', gap: 16 }}>
          {filteredDeals.map(deal => {
            const progress = (deal.buyersJoined / deal.buyersNeeded) * 100;
            return (
              <div
                key={deal.id}
                style={{
                  background: 'var(--bg-surface)', border: '1px solid var(--border-medium)',
                  borderRadius: 'var(--radius-lg)', overflow: 'hidden', boxShadow: 'var(--shadow-sm)'
                }}
              >
                {/* Media with badges */}
                <div style={{ position: 'relative', height: 180, cursor: 'pointer' }} onClick={() => navigate(`/vehicle/${deal.vehicleId}`)}>
                  <img src={deal.img} alt={deal.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  <div style={{
                    position: 'absolute', top: 12, left: 12,
                    background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)',
                    color: 'white', padding: '4px 10px', borderRadius: 'var(--radius-full)',
                    fontSize: '0.75rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6
                  }}>
                    <Timer size={14} color="#f87171" /> Ends in {deal.daysLeft} Days
                  </div>

                  <div style={{
                    position: 'absolute', top: 12, right: 12,
                    background: '#16a34a', color: 'white',
                    padding: '4px 10px', borderRadius: 'var(--radius-full)',
                    fontSize: '0.75rem', fontWeight: 700
                  }}>
                    Save {deal.savings}
                  </div>
                </div>

                {/* Content */}
                <div style={{ padding: '16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--text-secondary)', fontSize: '0.8rem', marginBottom: 6 }}>
                    <MapPin size={14} /> {deal.dealerCity}
                    <span>•</span>
                    <ShieldCheck size={14} color="var(--primary-blue)" /> {deal.dealer}
                  </div>

                  <h3
                    onClick={() => navigate(`/vehicle/${deal.vehicleId}`)}
                    style={{ fontSize: '1.15rem', margin: '0 0 10px', cursor: 'pointer' }}
                  >
                    {deal.title}
                  </h3>

                  {/* Pricing info */}
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, marginBottom: 14 }}>
                    <span style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--primary-blue)' }}>
                      {deal.groupPrice}
                    </span>
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', textDecoration: 'line-through' }}>
                      {deal.regularPrice}
                    </span>
                  </div>

                  {/* Quorum Progress Bar */}
                  <div style={{ marginBottom: 14 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', fontWeight: 600, marginBottom: 6 }}>
                      <span>Quorum: {deal.buyersJoined}/{deal.buyersNeeded} Buyers</span>
                      <span style={{ color: 'var(--primary-blue)' }}>{deal.buyersNeeded - deal.buyersJoined} more to lock</span>
                    </div>
                    <div style={{ width: '100%', height: 8, background: '#f1f5f9', borderRadius: 999, overflow: 'hidden' }}>
                      <div style={{
                        width: `${progress}%`, height: '100%',
                        background: 'linear-gradient(90deg, #3b82f6, #10b981)', borderRadius: 999
                      }} />
                    </div>
                  </div>

                  {/* Key Perks */}
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 16 }}>
                    {deal.perks?.map((perk, i) => (
                      <span key={i} style={{
                        fontSize: '0.75rem', background: '#f8fafc', border: '1px solid var(--border-light)',
                        padding: '3px 8px', borderRadius: 4, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 4
                      }}>
                        <CheckCircle2 size={12} color="#16a34a" /> {perk}
                      </span>
                    ))}
                  </div>

                  {/* Action buttons */}
                  <div style={{ display: 'flex', gap: 10 }}>
                    <button
                      className="btn-secondary"
                      style={{ flex: 1, padding: '10px', borderRadius: 'var(--radius-md)' }}
                      onClick={() => navigate(`/vehicle/${deal.vehicleId}`)}
                    >
                      View Details
                    </button>
                    <button
                      className="btn-primary"
                      style={{ flex: 1.2, padding: '10px', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}
                      onClick={() => handleOpenJoin(deal)}
                    >
                      <Users size={16} /> Join Pool
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 2. BUYER DEMAND POOLS TAB */}
      {activeTab === 'buyer_pools' && (
        <div style={{ padding: '8px 16px', display: 'flex', flexDirection: 'column', gap: 14 }}>
          {filteredPools.map(pool => (
            <div
              key={pool.id}
              style={{
                background: 'var(--bg-surface)', border: '1px solid var(--border-medium)',
                borderRadius: 'var(--radius-lg)', padding: '18px', boxShadow: 'var(--shadow-sm)'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                  <img src={pool.creatorAvatar} alt={pool.creator} style={{ width: 40, height: 40, borderRadius: '50%', objectFit: 'cover' }} />
                  <div>
                    <h4 style={{ margin: 0, fontSize: '0.95rem' }}>{pool.creator}</h4>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Pool Creator</span>
                  </div>
                </div>
                <span style={{
                  fontSize: '0.75rem', fontWeight: 700, background: '#eff6ff',
                  color: 'var(--primary-blue)', padding: '3px 8px', borderRadius: 4
                }}>
                  {pool.bidsReceived} Dealer Bids
                </span>
              </div>

              <h3 style={{ fontSize: '1.1rem', margin: '0 0 6px' }}>{pool.title}</h3>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: 12 }}>
                <MapPin size={14} /> {pool.location}
              </div>

              <div style={{
                background: 'var(--bg-main)', border: '1px solid var(--border-light)',
                borderRadius: 'var(--radius-md)', padding: 12, marginBottom: 14
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: 4 }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Target Budget:</span>
                  <span style={{ fontWeight: 700 }}>{pool.budgetTarget}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Best Dealership Bid:</span>
                  <span style={{ color: '#16a34a', fontWeight: 600 }}>{pool.bestBid}</span>
                </div>
              </div>

              {/* Progress */}
              <div style={{ marginBottom: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: 4 }}>
                  <span>{pool.buyersJoined} of {pool.buyersNeeded} Buyers Joined</span>
                  <span style={{ color: 'var(--text-secondary)' }}>{pool.daysLeft} Days Remaining</span>
                </div>
                <div style={{ width: '100%', height: 6, background: '#e2e8f0', borderRadius: 999, overflow: 'hidden' }}>
                  <div style={{
                    width: `${(pool.buyersJoined / pool.buyersNeeded) * 100}%`,
                    height: '100%', background: 'var(--primary-blue)'
                  }} />
                </div>
              </div>

              <div style={{ display: 'flex', gap: 10 }}>
                <button
                  className="btn-primary"
                  style={{ width: '100%', padding: '10px', borderRadius: 'var(--radius-md)' }}
                  onClick={() => alert(`Joined ${pool.title}! You will receive dealer quotes via notification.`)}
                >
                  Join This Buyer Collective
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 3. ALL VEHICLES CATALOG TAB */}
      {activeTab === 'catalog' && (
        <div style={{ padding: '8px 16px', display: 'flex', flexDirection: 'column', gap: 16 }}>
          {mockVehicles.map(v => (
            <div
              key={v.id}
              onClick={() => navigate(`/vehicle/${v.id}`)}
              style={{
                background: 'var(--bg-surface)', border: '1px solid var(--border-medium)',
                borderRadius: 'var(--radius-lg)', overflow: 'hidden', cursor: 'pointer',
                boxShadow: 'var(--shadow-sm)'
              }}
            >
              <img src={v.coverImg} alt={v.name} style={{ width: '100%', height: 190, objectFit: 'cover' }} />
              
              <div style={{ padding: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                  <div>
                    <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#0284c7' }}>{v.tag}</span>
                    <h3 style={{ fontSize: '1.2rem', margin: '2px 0 4px' }}>{v.name}</h3>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{v.dealer}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--primary-blue)' }}>{v.price}</div>
                    <span style={{ fontSize: '0.7rem', color: '#16a34a', fontWeight: 700 }}>Bulk Deal Ready</span>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, background: 'var(--bg-main)', padding: 10, borderRadius: 'var(--radius-md)', margin: '12px 0' }}>
                  <div style={{ fontSize: '0.75rem', textAlign: 'center' }}>
                    <span style={{ color: 'var(--text-secondary)', display: 'block' }}>Power</span>
                    <strong>{v.specs.power}</strong>
                  </div>
                  <div style={{ fontSize: '0.75rem', textAlign: 'center' }}>
                    <span style={{ color: 'var(--text-secondary)', display: 'block' }}>Range/Mileage</span>
                    <strong>{v.specs.range || v.specs.mileage || '16 kmpl'}</strong>
                  </div>
                  <div style={{ fontSize: '0.75rem', textAlign: 'center' }}>
                    <span style={{ color: 'var(--text-secondary)', display: 'block' }}>Safety</span>
                    <strong style={{ color: '#16a34a' }}>5-Star NCAP</strong>
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.85rem', color: 'var(--primary-blue)', fontWeight: 600 }}>
                    View Full Specs & Bulk Tiers →
                  </span>
                  <button className="btn-secondary" style={{ padding: '6px 12px', fontSize: '0.8rem' }}>
                    Book Test Drive
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  );
};

export default VehicleBulkBuyHub;
