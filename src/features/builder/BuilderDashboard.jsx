import React, { useState } from 'react';
import { 
  Search, Filter, Phone, Mail, Calendar, User, Tag, Edit, 
  MoreHorizontal, ChevronRight, Plus, Users, BarChart, Flame, 
  Thermometer, ThermometerSnowflake, Sparkles, Building2, 
  Share2, Heart, MessageCircle, CheckCircle2 
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import CreateGroupDealModal from './CreateGroupDealModal';
import CreatePostModal from './CreatePostModal';

const initialMockLeads = [
  {
    id: 1, name: 'Aditi Desai', phone: '+91 9876543210', email: 'aditi@example.com',
    budget: '₹1 - 1.2 Cr', requirement: '3 BHK', location: 'Baner',
    source: 'Instagram Ad', status: 'Site Visit', assigned: 'Rahul K.',
    lastContact: 'Today, 10:30 AM', nextFollowUp: 'Tomorrow, 2:00 PM', tags: ['High Intent', 'Immediate'],
    score: 'HOT', scoreReason: 'Saved project 4 times. Requested site visit. Viewed 7 properties in similar budget.'
  },
  {
    id: 2, name: 'Vikram Singh', phone: '+91 9123456789', email: 'vikram@example.com',
    budget: '₹80 - 95 Lakh', requirement: '2 BHK', location: 'Wakad',
    source: 'Website', status: 'New', assigned: 'Unassigned',
    lastContact: '-', nextFollowUp: '-', tags: [],
    score: 'COLD', scoreReason: 'Only viewed 1 property. No engagement since sign up 2 weeks ago.'
  },
  {
    id: 3, name: 'Neha Sharma', phone: '+91 9988776655', email: 'neha@example.com',
    budget: '₹1.5 - 2 Cr', requirement: '4 BHK', location: 'Hinjewadi',
    source: 'Referral', status: 'Negotiation', assigned: 'Priya M.',
    lastContact: 'Yesterday', nextFollowUp: '12 Oct, 11:00 AM', tags: ['NRI', 'Investment'],
    score: 'WARM', scoreReason: 'Opened email brochure and replied. Searching consistently for 1 month.'
  }
];

const initialBuilderDeals = [
  {
    id: 'deal-builder-1',
    title: 'Skyline Heights Phase 2 - 3BHK Group Booking',
    config: '3 BHK (1520 sqft)',
    location: 'Baner / Pune',
    regularPrice: 1.25,
    groupPrice: 1.09,
    savings: '₹16,00,000 Off',
    buyersJoined: 8,
    buyersNeeded: 12,
    daysLeft: 14,
    tierBenefit: 'Free Modular Kitchen & 1-Year Zero Maintenance Charges',
    status: 'ACTIVE'
  },
  {
    id: 'deal-builder-2',
    title: 'Eco Spaces Tower B - Festive 2BHK Collective',
    config: '2 BHK (1050 sqft)',
    location: 'Wakad Tech Corridor',
    regularPrice: 0.88,
    groupPrice: 0.79,
    savings: '₹9,00,000 Off',
    buyersJoined: 15,
    buyersNeeded: 15,
    daysLeft: 2,
    tierBenefit: 'Free Club Membership + Home Automation Kit',
    status: 'QUORUM REACHED'
  }
];

const initialBuilderPosts = [
  {
    id: 'b-post-1',
    title: 'Tower B slab 12 casting completed successfully!',
    text: 'Construction milestone achieved ahead of schedule at Eco Spaces. Verified site visit slots open this weekend for buyers.',
    time: '2h ago',
    tag: 'CONSTRUCTION UPDATE',
    likes: 890,
    comments: 42,
    img: 'https://images.unsplash.com/photo-1541888946425-d0fbb186156f?q=80&w=1200&auto=format&fit=crop'
  },
  {
    id: 'b-post-2',
    title: 'New Luxury Penthouse Collection Launch',
    text: 'Exclusive 4BHK Sky Penthouses with private lap pool now available for booking in Skyline Heights.',
    time: '3d ago',
    tag: 'NEW TOWER LAUNCH',
    likes: 1245,
    comments: 84,
    img: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?q=80&w=1200&auto=format&fit=crop'
  }
];

const statusColors = {
  'New': { bg: '#fee2e2', text: '#991b1b' },
  'Contacted': { bg: '#fef3c7', text: '#92400e' },
  'Qualified': { bg: '#e0e7ff', text: '#3730a3' },
  'Site Visit': { bg: '#dcfce7', text: '#166534' },
  'Negotiation': { bg: '#fce7f3', text: '#9d174d' },
  'Booked': { bg: '#ecfdf5', text: '#065f46' },
  'Lost': { bg: '#f3f4f6', text: '#374151' }
};

const scoreColors = {
  'HOT': { bg: '#fef2f2', text: '#ef4444', icon: <Flame size={14} /> },
  'WARM': { bg: '#fff7ed', text: '#f97316', icon: <Thermometer size={14} /> },
  'COLD': { bg: '#f0fdfa', text: '#0d9488', icon: <ThermometerSnowflake size={14} /> }
};

const BuilderDashboard = ({ initialTab = 'crm', autoOpenCreateDeal = false }) => {
  const { currentUser } = useAuth();
  
  // Dashboard Section Tabs
  const [activeTab, setActiveTab] = useState(initialTab); // 'crm' | 'deals' | 'posts'
  
  // Leads Filter State
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  
  // Data State
  const [builderDeals, setBuilderDeals] = useState(initialBuilderDeals);
  const [builderPosts, setBuilderPosts] = useState(initialBuilderPosts);

  // Modals State
  const [isCreateDealOpen, setIsCreateDealOpen] = useState(autoOpenCreateDeal);
  const [isCreatePostOpen, setIsCreatePostOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleDealCreated = (newDeal) => {
    setBuilderDeals([newDeal, ...builderDeals]);
    showToast('Group Deal published live! 🔥');
  };

  const handlePostCreated = (newPost) => {
    setBuilderPosts([newPost, ...builderPosts]);
    showToast('Project update published to feed! ✨');
  };

  const filteredLeads = initialMockLeads.filter(lead => 
    (statusFilter === 'All' || lead.status === statusFilter) &&
    (lead.name.toLowerCase().includes(searchTerm.toLowerCase()) || lead.phone.includes(searchTerm))
  );

  return (
    <div className="feed-column" style={{ background: 'var(--bg-main)', minHeight: '100vh', paddingBottom: '70px' }}>
      
      {/* Toast Feedback */}
      {toastMessage && (
        <div style={{
          position: 'fixed', bottom: 80, left: '50%', transform: 'translateX(-50%)',
          background: 'rgba(15, 23, 42, 0.95)', backdropFilter: 'blur(8px)',
          color: 'white', padding: '10px 22px', borderRadius: 'var(--radius-full)',
          fontSize: '0.85rem', fontWeight: 600, zIndex: 9999, boxShadow: '0 10px 25px rgba(0,0,0,0.2)'
        }}>
          {toastMessage}
        </div>
      )}

      {/* Modals */}
      <CreateGroupDealModal
        isOpen={isCreateDealOpen}
        onClose={() => setIsCreateDealOpen(false)}
        onDealCreated={handleDealCreated}
      />

      <CreatePostModal
        isOpen={isCreatePostOpen}
        onClose={() => setIsCreatePostOpen(false)}
        onPostCreated={handlePostCreated}
        currentUser={currentUser}
      />

      {/* Header Banner */}
      <div style={{ padding: '24px 16px', background: 'var(--bg-surface)', borderBottom: '1px solid var(--border-light)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <h1 style={{ fontSize: '1.5rem', margin: 0, letterSpacing: '-0.5px' }}>Builder & Developer Portal</h1>
            <p style={{ margin: '4px 0 0', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              Manage incoming buyer leads, launch volume group buy pools, and post project updates.
            </p>
          </div>

          {/* Creation Action Buttons */}
          <div style={{ display: 'flex', gap: 10 }}>
            <button 
              className="btn-primary" 
              onClick={() => setIsCreatePostOpen(true)}
              style={{ padding: '8px 14px', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: 6 }}
            >
              <Sparkles size={16} /> + Create Post
            </button>
            <button 
              className="btn-primary" 
              onClick={() => setIsCreateDealOpen(true)}
              style={{ padding: '8px 14px', fontSize: '0.85rem', background: '#16a34a', border: 'none', display: 'flex', alignItems: 'center', gap: 6 }}
            >
              <Users size={16} /> + Create Group Deal
            </button>
          </div>
        </div>
        
        {/* Top Metric Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '12px', marginBottom: '16px' }}>
          <div className="sidebar-card" style={{ marginBottom: 0, padding: '14px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--text-secondary)', fontSize: '0.8rem', marginBottom: 6 }}>
              <Users size={14} /> Total Leads
            </div>
            <div style={{ fontSize: '1.4rem', fontWeight: 800 }}>1,284</div>
          </div>

          <div className="sidebar-card" style={{ marginBottom: 0, padding: '14px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--text-secondary)', fontSize: '0.8rem', marginBottom: 6 }}>
              <Calendar size={14} /> Site Visits
            </div>
            <div style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--primary-blue)' }}>12 Today</div>
          </div>

          <div className="sidebar-card" style={{ marginBottom: 0, padding: '14px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--text-secondary)', fontSize: '0.8rem', marginBottom: 6 }}>
              <Users size={14} color="#16a34a" /> Group Pools
            </div>
            <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#16a34a' }}>{builderDeals.length} Active</div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div style={{ display: 'flex', gap: 8, borderTop: '1px solid var(--border-light)', paddingTop: 14 }}>
          {[
            { id: 'crm', label: '👥 Lead Management (CRM)' },
            { id: 'deals', label: `🔥 Group Deals (${builderDeals.length})` },
            { id: 'posts', label: `✨ Project Posts (${builderPosts.length})` }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                padding: '8px 16px', borderRadius: 'var(--radius-full)', fontSize: '0.85rem',
                fontWeight: activeTab === tab.id ? 700 : 500,
                background: activeTab === tab.id ? 'var(--primary-blue)' : 'var(--bg-main)',
                color: activeTab === tab.id ? 'white' : 'var(--text-secondary)',
                border: activeTab === tab.id ? 'none' : '1px solid var(--border-medium)',
                cursor: 'pointer'
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* TAB 1: LEAD CRM */}
      {activeTab === 'crm' && (
        <div style={{ padding: '16px' }}>
          {/* Search & Filter */}
          <div style={{ display: 'flex', gap: '12px', marginBottom: 16 }}>
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', background: 'var(--bg-surface)', border: '1px solid var(--border-medium)', borderRadius: 'var(--radius-md)', padding: '8px 12px' }}>
              <Search size={18} color="var(--text-secondary)" />
              <input 
                type="text" 
                placeholder="Search leads by name or phone..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{ border: 'none', background: 'transparent', outline: 'none', marginLeft: '8px', width: '100%', fontSize: '0.9rem' }}
              />
            </div>
            <button className="btn-secondary" style={{ padding: '8px 14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Filter size={16} /> Filter
            </button>
          </div>

          {/* Status Pills */}
          <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '14px', scrollbarWidth: 'none' }}>
            {['All', 'New', 'Contacted', 'Site Visit', 'Negotiation', 'Booked'].map(status => (
              <button 
                key={status}
                onClick={() => setStatusFilter(status)}
                className="tag" 
                style={{ 
                  background: statusFilter === status ? 'var(--text-primary)' : 'var(--bg-surface)', 
                  color: statusFilter === status ? 'white' : 'var(--text-primary)',
                  border: statusFilter === status ? 'none' : '1px solid var(--border-medium)',
                  cursor: 'pointer'
                }}
              >
                {status}
              </button>
            ))}
          </div>

          {/* Leads Cards */}
          {filteredLeads.map(lead => (
            <div key={lead.id} style={{ background: 'var(--bg-surface)', borderRadius: 'var(--radius-md)', padding: '16px', marginBottom: '14px', border: '1px solid var(--border-light)', boxShadow: 'var(--shadow-sm)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', margin: '0 0 4px' }}>
                    <h3 style={{ fontSize: '1.1rem', margin: 0 }}>{lead.name}</h3>
                    <span style={{ 
                      display: 'flex', alignItems: 'center', gap: 4,
                      background: scoreColors[lead.score].bg, 
                      color: scoreColors[lead.score].text, 
                      padding: '2px 6px', borderRadius: '4px', fontSize: '0.65rem', fontWeight: 700
                    }}>
                      {scoreColors[lead.score].icon} {lead.score} INTENT
                    </span>
                  </div>
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Source: {lead.source}</span>
                </div>
                <span style={{ 
                  background: statusColors[lead.status]?.bg || '#f3f4f6', 
                  color: statusColors[lead.status]?.text || '#374151', 
                  padding: '4px 10px', borderRadius: 'var(--radius-full)', fontSize: '0.75rem', fontWeight: 600 
                }}>
                  {lead.status}
                </span>
              </div>

              {/* AI Score Reason Callout */}
              <div style={{ 
                background: '#f8fafc', borderLeft: `3px solid ${scoreColors[lead.score].text}`, 
                padding: '8px 12px', borderRadius: '0 4px 4px 0', marginBottom: '14px',
                display: 'flex', gap: '8px', alignItems: 'flex-start'
              }}>
                <Sparkles size={14} color="var(--primary-blue)" style={{ marginTop: 2, flexShrink: 0 }} />
                <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                  <strong>AI Match Insight:</strong> {lead.scoreReason}
                </p>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', fontSize: '0.85rem', marginBottom: '14px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--text-secondary)' }}><Phone size={14}/> {lead.phone}</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--text-secondary)' }}><User size={14}/> {lead.assigned}</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--text-secondary)' }}><Tag size={14}/> {lead.budget} • {lead.requirement}</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--text-secondary)' }}><Calendar size={14}/> FUP: {lead.nextFollowUp}</div>
              </div>

              <div style={{ display: 'flex', gap: '10px', borderTop: '1px solid var(--border-light)', paddingTop: '12px' }}>
                <a href={`tel:${lead.phone}`} className="btn-secondary" style={{ flex: 1, padding: '8px', fontSize: '0.85rem', textAlign: 'center', textDecoration: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                  <Phone size={14} /> Call
                </a>
                <button className="btn-secondary" style={{ flex: 1, padding: '8px', fontSize: '0.85rem' }}><Calendar size={14} /> Schedule</button>
                <button className="btn-secondary" style={{ flex: 1, padding: '8px', fontSize: '0.85rem' }}><Edit size={14} /> Update</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 2: ACTIVE GROUP DEALS (Bulk Buy Management) */}
      {activeTab === 'deals' && (
        <div style={{ padding: '16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <div>
              <h3 style={{ margin: 0, fontSize: '1.1rem' }}>Active Group Buy Deals</h3>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Developer volume discounts currently open for collective bookings</span>
            </div>
            <button 
              className="btn-primary" 
              onClick={() => setIsCreateDealOpen(true)}
              style={{ padding: '8px 14px', fontSize: '0.85rem', background: '#16a34a', border: 'none', display: 'flex', alignItems: 'center', gap: 6 }}
            >
              <Plus size={16} /> Launch Deal
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {builderDeals.map(deal => {
              const progressPct = Math.min(100, Math.round(((deal.buyersJoined || 0) / deal.buyersNeeded) * 100));
              return (
                <div key={deal.id} style={{
                  background: 'var(--bg-surface)', border: '1px solid var(--border-medium)',
                  borderRadius: 'var(--radius-md)', padding: 16, boxShadow: 'var(--shadow-sm)'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                    <div>
                      <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#16a34a', background: '#dcfce7', padding: '2px 8px', borderRadius: 4 }}>
                        {deal.status || 'ACTIVE POOL'}
                      </span>
                      <h4 style={{ margin: '6px 0 2px', fontSize: '1.05rem' }}>{deal.title}</h4>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{deal.config} • {deal.location}</span>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--primary-blue)' }}>₹{deal.groupPrice} Cr</div>
                      <span style={{ fontSize: '0.75rem', color: '#16a34a', fontWeight: 700 }}>Save {deal.savings}</span>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div style={{ margin: '12px 0 6px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', fontWeight: 600, marginBottom: 4 }}>
                      <span>Quorum Progress: {deal.buyersJoined}/{deal.buyersNeeded} Buyers</span>
                      <span style={{ color: '#dc2626' }}>{deal.daysLeft} Days Left</span>
                    </div>
                    <div style={{ width: '100%', height: 8, background: '#e2e8f0', borderRadius: 999, overflow: 'hidden' }}>
                      <div style={{ width: `${progressPct}%`, height: '100%', background: '#16a34a', transition: 'width 0.3s ease' }} />
                    </div>
                  </div>

                  {/* Tier Perk */}
                  {deal.tierBenefit && (
                    <div style={{ fontSize: '0.8rem', color: '#166534', background: '#f0fdf4', padding: '6px 10px', borderRadius: 6, margin: '8px 0', border: '1px solid #bbf7d0' }}>
                      🎁 <strong>Quorum Perk:</strong> {deal.tierBenefit}
                    </div>
                  )}

                  <div style={{ display: 'flex', gap: 10, marginTop: 12, borderTop: '1px solid var(--border-light)', paddingTop: 10 }}>
                    <button className="btn-secondary" style={{ flex: 1, padding: '6px 10px', fontSize: '0.8rem' }}>View Buyers ({deal.buyersJoined})</button>
                    <button className="btn-secondary" style={{ flex: 1, padding: '6px 10px', fontSize: '0.8rem' }}>Share Deal</button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: PROJECT POSTS & FEED UPDATES */}
      {activeTab === 'posts' && (
        <div style={{ padding: '16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <div>
              <h3 style={{ margin: 0, fontSize: '1.1rem' }}>Published Posts & Launches</h3>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Social timeline updates visible to registered buyers</span>
            </div>
            <button 
              className="btn-primary" 
              onClick={() => setIsCreatePostOpen(true)}
              style={{ padding: '8px 14px', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: 6 }}
            >
              <Plus size={16} /> New Post
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {builderPosts.map(post => (
              <div key={post.id} style={{
                background: 'var(--bg-surface)', border: '1px solid var(--border-medium)',
                borderRadius: 'var(--radius-md)', padding: 16, boxShadow: 'var(--shadow-sm)'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <span style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--primary-blue)', background: '#e0f2fe', padding: '2px 8px', borderRadius: 4 }}>
                    {post.tag}
                  </span>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{post.time}</span>
                </div>

                <h4 style={{ margin: '0 0 6px', fontSize: '1.05rem' }}>{post.title}</h4>
                <p style={{ margin: '0 0 12px', fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>{post.text}</p>

                {post.img && (
                  <img 
                    src={post.img} 
                    alt={post.title} 
                    style={{ width: '100%', height: 180, objectFit: 'cover', borderRadius: 'var(--radius-md)', marginBottom: 12 }} 
                  />
                )}

                <div style={{ display: 'flex', gap: 16, borderTop: '1px solid var(--border-light)', paddingTop: 10, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <Heart size={16} color="#ef4444" fill="#ef4444" /> {post.likes} Likes
                  </span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <MessageCircle size={16} color="var(--primary-blue)" /> {post.comments} Comments
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Floating Action Button */}
      <button 
        onClick={() => {
          if (activeTab === 'deals') setIsCreateDealOpen(true);
          else setIsCreatePostOpen(true);
        }}
        title="Create Post or Deal"
        style={{
          position: 'fixed', bottom: 80, right: 24, width: 56, height: 56, borderRadius: '50%',
          background: 'var(--primary-blue)', color: 'white', border: 'none', boxShadow: 'var(--shadow-md)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', zIndex: 100
        }}
      >
        <Plus size={28} />
      </button>

    </div>
  );
};

export default BuilderDashboard;
