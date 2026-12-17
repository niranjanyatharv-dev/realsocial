import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { 
  User, Mail, Phone, MapPin, Calendar, 
  Bookmark, Heart, Users, Car, Building2, 
  Shield, CheckCircle, ChevronRight, Plus, 
  ExternalLink, Trash2, Settings, Share2, 
  Sparkles, X, Clock, MessageSquare, Edit3,
  Award, Eye, Bell, ArrowRight, Tag, Check
} from 'lucide-react';
import { mockVehicles, mockVehicleBulkDeals } from '../../data/vehicleData';

const BuyerProfile = () => {
  const navigate = useNavigate();
  const { currentUser, switchRole } = useAuth();

  const [activeTab, setActiveTab] = useState('saved'); // 'saved' | 'deals' | 'visits' | 'posts' | 'settings'
  const [toastMessage, setToastMessage] = useState(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  // Editable Profile State
  const [profileData, setProfileData] = useState(() => {
    const saved = localStorage.getItem('realsocial_buyer_profile');
    if (saved) {
      try { return JSON.parse(saved); } catch {}
    }
    return {
      fullName: currentUser?.full_name || 'Alex Johnson',
      email: currentUser?.email || 'alex.j@example.com',
      phone: '+91 98234 56789',
      city: 'Pune, Maharashtra',
      bio: 'Automotive & real estate enthusiast. Currently tracking Thar Roxx 4x4 group deals and premium 3BHKs in West Pune.',
      avatarUrl: currentUser?.avatar_url || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=300&auto=format&fit=crop',
      budgetRange: '₹15 Lakh - ₹1.2 Cr',
      interestedCategories: ['Cars & SUVs', 'Electric Vehicles', '3 BHK Apartments', 'Group Buys']
    };
  });

  const [editForm, setEditForm] = useState({ ...profileData });

  // Saved Bookmarks state
  const [savedItems, setSavedItems] = useState(() => {
    return [
      {
        id: 'save_1',
        type: 'vehicle',
        title: 'Mahindra Thar Roxx 4x4 (AX7L)',
        subtitle: 'Sireesh Auto Authorized Dealer • Pune',
        price: '₹20.49 Lakh',
        tag: 'NEW LAUNCH • 4x4',
        img: 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?q=80&w=600&auto=format&fit=crop',
        path: '/vehicle/thar-roxx',
        addedOn: '2 days ago'
      },
      {
        id: 'save_2',
        type: 'property',
        title: 'Minimalist Beverly Hills Luxury Villa',
        subtitle: 'Aura Villas & Estates • Hinjewadi Phase 1',
        price: '₹1.45 Cr',
        tag: 'RERA APPROVED',
        img: 'https://images.unsplash.com/photo-1613490908578-1a523a60a701?q=80&w=600&auto=format&fit=crop',
        path: '/project/1',
        addedOn: '5 days ago'
      },
      {
        id: 'save_3',
        type: 'vehicle',
        title: 'Royal Enfield Hunter 350',
        subtitle: 'Kings Auto Brand Store • Baner',
        price: '₹1.75 Lakh',
        tag: 'ROADSTER • 349cc',
        img: 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?q=80&w=600&auto=format&fit=crop',
        path: '/vehicle/hunter-350',
        addedOn: '1 week ago'
      }
    ];
  });

  // Active Group Deals Joined state
  const [joinedDeals, setJoinedDeals] = useState(() => {
    return [
      {
        id: 'deal-thar-roxx',
        title: 'Mahindra Thar Roxx 4x4 - Festive Fleet & Group Pool',
        dealer: 'Sireesh Auto Authorized Dealer',
        regularPrice: '₹20.49 Lakh',
        groupPrice: '₹18.85 Lakh',
        savings: '₹1,64,000 off on-road',
        currentTier: 'Tier 2 Unlocked (₹90k Off + Free Insurance)',
        progressPercent: 74,
        buyersJoined: 11,
        buyersNeeded: 15,
        status: 'Active • 4 days left',
        img: 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?q=80&w=600&auto=format&fit=crop'
      },
      {
        id: 'deal-hunter-350',
        title: 'Royal Enfield Hunter 350 - Pune Riders Collective',
        dealer: 'Kings Auto RE Brand Store',
        regularPrice: '₹1,75,000',
        groupPrice: '₹1,56,500',
        savings: '₹18,500 off on-road',
        currentTier: 'Tier 2 Unlocked (Touring Seat + ₹12k Cashback)',
        progressPercent: 85,
        buyersJoined: 17,
        buyersNeeded: 20,
        status: 'Urgent • 2 days left',
        img: 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?q=80&w=600&auto=format&fit=crop'
      }
    ];
  });

  // Booked Site Visits & Test Drives
  const [scheduledVisits, setScheduledVisits] = useState(() => {
    return [
      {
        id: 'vis_1',
        title: 'Mahindra Thar Roxx 4x4 (AX7L Diesel AT)',
        type: 'Showroom Test Drive',
        dealer: 'Sireesh Auto Mahindra Hub, Baner Road, Pune',
        date: 'Thursday, Nov 6, 2026',
        time: '04:30 PM',
        status: 'Confirmed ✅',
        statusColor: '#16a34a',
        executive: 'Rahul Deshmukh (+91 98901 23456)',
        img: 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?q=80&w=600&auto=format&fit=crop'
      },
      {
        id: 'vis_2',
        title: 'Godrej Green Woods 3BHK Luxury Sample Flat',
        type: 'On-Site Property Tour',
        dealer: 'Godrej Properties Sales Pavilion, Hinjewadi',
        date: 'Sunday, Nov 9, 2026',
        time: '11:00 AM',
        status: 'Executive Assigned ✅',
        statusColor: '#2563eb',
        executive: 'Priya Sharma (Relationship Manager)',
        img: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?q=80&w=600&auto=format&fit=crop'
      }
    ];
  });

  // User's Own Created Posts
  const [userPosts, setUserPosts] = useState(() => {
    try {
      const saved = localStorage.getItem('realsocial_user_posts');
      if (saved) return JSON.parse(saved);
    } catch {}
    return [
      {
        id: 'post_user_1',
        category: 'cars',
        author: 'Alex Johnson',
        time: 'Yesterday',
        title: 'Took test drive of Thar Roxx AX7L at Sireesh Auto Baner',
        text: 'The panoramic Skyroof and Level 2 ADAS are mindblowing. NVH levels on the mHawk diesel are super quiet compared to previous gen. Definitely joining the group deal pool!',
        likes: 18,
        comments: 6,
        tag: 'TEST DRIVE REVIEW',
        img: 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?q=80&w=600&auto=format&fit=crop'
      },
      {
        id: 'post_user_2',
        category: 'properties',
        author: 'Alex Johnson',
        time: '4 days ago',
        title: 'Looking for 3BHK under 1.4 Cr near Hinjewadi Phase 1 & 2',
        text: 'Has anyone checked Godrej Green Woods vs Kolte Patil Life Republic? Looking for feedback on maintenance and clubhouse handover timeline.',
        likes: 24,
        comments: 11,
        tag: 'BUYER QUERY',
        img: null
      }
    ];
  });

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2500);
  };

  const handleSaveProfile = (e) => {
    e.preventDefault();
    setProfileData({ ...editForm });
    localStorage.setItem('realsocial_buyer_profile', JSON.stringify(editForm));
    setIsEditModalOpen(false);
    showToast('Profile updated successfully! ✨');
  };

  const handleRemoveSaved = (id, title) => {
    setSavedItems(prev => prev.filter(item => item.id !== id));
    showToast(`Removed "${title}" from bookmarks`);
  };

  const handleCancelVisit = (id) => {
    setScheduledVisits(prev => prev.filter(item => item.id !== id));
    showToast('Visit appointment cancelled');
  };

  const handleDeletePost = (id) => {
    setUserPosts(prev => {
      const updated = prev.filter(p => p.id !== id);
      try { localStorage.setItem('realsocial_user_posts', JSON.stringify(updated)); } catch {}
      return updated;
    });
    showToast('Post deleted');
  };

  return (
    <div className="feed-column" style={{ background: 'var(--bg-main)', minHeight: '100vh', paddingBottom: '90px' }}>
      
      {/* Toast Notification */}
      {toastMessage && (
        <div style={{
          position: 'fixed', bottom: 80, left: '50%', transform: 'translateX(-50%)',
          background: 'rgba(15, 23, 42, 0.95)', backdropFilter: 'blur(8px)',
          color: 'white', padding: '10px 20px', borderRadius: 'var(--radius-full)',
          fontSize: '0.85rem', fontWeight: 600, zIndex: 9999, boxShadow: '0 10px 25px rgba(0,0,0,0.25)',
          display: 'flex', alignItems: 'center', gap: 8
        }}>
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Profile Header Hero Banner */}
      <div style={{
        background: 'linear-gradient(135deg, #0f172a 0%, #1e3a8a 60%, #2563eb 100%)',
        padding: '28px 20px 48px', color: 'white', position: 'relative'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <span style={{ 
              display: 'inline-flex', alignItems: 'center', gap: 6, 
              background: 'rgba(255,255,255,0.18)', backdropFilter: 'blur(6px)',
              padding: '4px 10px', borderRadius: 'var(--radius-full)', fontSize: '0.75rem', fontWeight: 700,
              letterSpacing: 0.5, marginBottom: 8
            }}>
              <CheckCircle size={14} color="#38bdf8" /> VERIFIED ASSET BUYER
            </span>
            <h1 style={{ margin: '4px 0 0', fontSize: '1.65rem', fontWeight: 800 }}>My Buyer Profile</h1>
          </div>
          
          <button 
            onClick={() => setIsEditModalOpen(true)}
            style={{
              display: 'flex', alignItems: 'center', gap: 6,
              background: 'rgba(255,255,255,0.2)', border: '1px solid rgba(255,255,255,0.3)',
              color: 'white', padding: '8px 14px', borderRadius: 'var(--radius-full)',
              fontSize: '0.82rem', fontWeight: 700, cursor: 'pointer', transition: 'all 0.2s ease'
            }}
          >
            <Edit3 size={15} /> Edit Profile
          </button>
        </div>
      </div>

      {/* Overlapping Profile Info Card */}
      <div style={{ padding: '0 16px', marginTop: '-36px', position: 'relative', zIndex: 5 }}>
        <div style={{
          background: 'var(--bg-surface)', borderRadius: 'var(--radius-lg)', padding: '20px',
          boxShadow: '0 10px 25px -5px rgba(0,0,0,0.08)', border: '1px solid var(--border-light)'
        }}>
          <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
            <div style={{ position: 'relative' }}>
              <img 
                src={profileData.avatarUrl} 
                alt={profileData.fullName} 
                style={{ width: 76, height: 76, borderRadius: '50%', objectFit: 'cover', border: '3px solid white', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
              />
              <span 
                onClick={() => setIsEditModalOpen(true)}
                style={{
                  position: 'absolute', bottom: 0, right: 0, background: 'var(--primary-blue)',
                  color: 'white', width: 26, height: 26, borderRadius: '50%', display: 'flex',
                  alignItems: 'center', justifyContent: 'center', cursor: 'pointer', border: '2px solid white'
                }}
              >
                <Edit3 size={13} />
              </span>
            </div>

            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                  {profileData.fullName}
                </h2>
                <CheckCircle size={17} color="#2563eb" />
              </div>
              
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--text-secondary)', fontSize: '0.82rem', marginTop: 4 }}>
                <MapPin size={14} color="#64748b" />
                <span>{profileData.city}</span>
                <span>•</span>
                <Phone size={14} color="#64748b" />
                <span>{profileData.phone}</span>
              </div>

              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: 4 }}>
                {profileData.email}
              </div>
            </div>
          </div>

          {/* User Bio */}
          {profileData.bio && (
            <p style={{ margin: '14px 0 0', fontSize: '0.85rem', color: 'var(--text-primary)', lineHeight: 1.45, background: 'var(--bg-main)', padding: '10px 12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-medium)' }}>
              {profileData.bio}
            </p>
          )}

          {/* Quick Stats Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8, marginTop: 16, borderTop: '1px solid var(--border-light)', paddingTop: 14 }}>
            <div 
              onClick={() => setActiveTab('saved')}
              style={{ textAlign: 'center', cursor: 'pointer', padding: '6px 2px', borderRadius: 8, background: activeTab === 'saved' ? '#eff6ff' : 'transparent' }}
            >
              <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#2563eb' }}>{savedItems.length}</div>
              <div style={{ fontSize: '0.68rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Saved</div>
            </div>

            <div 
              onClick={() => setActiveTab('deals')}
              style={{ textAlign: 'center', cursor: 'pointer', padding: '6px 2px', borderRadius: 8, background: activeTab === 'deals' ? '#eff6ff' : 'transparent' }}
            >
              <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#059669' }}>{joinedDeals.length}</div>
              <div style={{ fontSize: '0.68rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Group Buys</div>
            </div>

            <div 
              onClick={() => setActiveTab('visits')}
              style={{ textAlign: 'center', cursor: 'pointer', padding: '6px 2px', borderRadius: 8, background: activeTab === 'visits' ? '#eff6ff' : 'transparent' }}
            >
              <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#d97706' }}>{scheduledVisits.length}</div>
              <div style={{ fontSize: '0.68rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Visits</div>
            </div>

            <div 
              onClick={() => setActiveTab('posts')}
              style={{ textAlign: 'center', cursor: 'pointer', padding: '6px 2px', borderRadius: 8, background: activeTab === 'posts' ? '#eff6ff' : 'transparent' }}
            >
              <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#7c3aed' }}>{userPosts.length}</div>
              <div style={{ fontSize: '0.68rem', fontWeight: 600, color: 'var(--text-secondary)' }}>My Posts</div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs Bar */}
      <div style={{
        marginTop: 14, background: 'var(--bg-surface)', borderBottom: '1px solid var(--border-light)',
        display: 'flex', overflowX: 'auto', scrollbarWidth: 'none', position: 'sticky', top: 0, zIndex: 10
      }}>
        {[
          { id: 'saved', label: '🔖 Saved Assets', count: savedItems.length },
          { id: 'deals', label: '🤝 Group Deals', count: joinedDeals.length },
          { id: 'visits', label: '📅 Visits & Drives', count: scheduledVisits.length },
          { id: 'posts', label: '✍️ My Posts', count: userPosts.length },
          { id: 'settings', label: '⚙️ Preferences' }
        ].map(tab => (
          <div
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              padding: '12px 14px', fontSize: '0.85rem', fontWeight: activeTab === tab.id ? 700 : 500,
              color: activeTab === tab.id ? 'var(--primary-blue)' : 'var(--text-secondary)',
              borderBottom: activeTab === tab.id ? '3px solid var(--primary-blue)' : '3px solid transparent',
              cursor: 'pointer', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 6
            }}
          >
            <span>{tab.label}</span>
            {tab.count !== undefined && (
              <span style={{
                fontSize: '0.7rem', padding: '2px 6px', borderRadius: 999,
                background: activeTab === tab.id ? 'var(--primary-blue)' : 'var(--bg-main)',
                color: activeTab === tab.id ? 'white' : 'var(--text-secondary)', fontWeight: 700
              }}>
                {tab.count}
              </span>
            )}
          </div>
        ))}
      </div>

      {/* TAB 1: SAVED ASSETS */}
      {activeTab === 'saved' && (
        <div style={{ padding: '16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 800 }}>Bookmarked Properties & Vehicles</h3>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{savedItems.length} items saved</span>
          </div>

          {savedItems.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 20px', background: 'var(--bg-surface)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-light)' }}>
              <Bookmark size={40} color="#94a3b8" style={{ marginBottom: 12 }} />
              <h4 style={{ margin: '0 0 6px', fontSize: '1rem' }}>No saved items yet</h4>
              <p style={{ margin: '0 0 16px', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                Bookmark cars, bikes, and properties from the home feed to compare them here.
              </p>
              <button onClick={() => navigate('/')} className="btn-primary" style={{ padding: '8px 18px', borderRadius: 'var(--radius-full)' }}>
                Browse Feed
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {savedItems.map(item => (
                <div 
                  key={item.id}
                  style={{
                    background: 'var(--bg-surface)', border: '1px solid var(--border-light)',
                    borderRadius: 'var(--radius-lg)', overflow: 'hidden', display: 'flex',
                    boxShadow: 'var(--shadow-sm)'
                  }}
                >
                  <img 
                    src={item.img} 
                    alt={item.title} 
                    style={{ width: 110, height: 110, objectFit: 'cover' }} 
                  />
                  <div style={{ flex: 1, padding: '12px 14px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <span style={{ fontSize: '0.68rem', fontWeight: 700, color: 'var(--primary-blue)', background: '#eff6ff', padding: '2px 6px', borderRadius: 4 }}>
                          {item.tag}
                        </span>
                        <button 
                          onClick={() => handleRemoveSaved(item.id, item.title)}
                          title="Remove bookmark"
                          style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: 2 }}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                      <h4 style={{ margin: '4px 0 2px', fontSize: '0.92rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                        {item.title}
                      </h4>
                      <p style={{ margin: 0, fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                        {item.subtitle}
                      </p>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 }}>
                      <span style={{ fontSize: '0.95rem', fontWeight: 800, color: '#16a34a' }}>
                        {item.price}
                      </span>
                      <button 
                        onClick={() => navigate(item.path)}
                        style={{
                          background: 'var(--primary-blue)', color: 'white', border: 'none',
                          padding: '4px 12px', borderRadius: 'var(--radius-full)', fontSize: '0.75rem',
                          fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4
                        }}
                      >
                        View <ExternalLink size={12} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: ACTIVE GROUP DEALS */}
      {activeTab === 'deals' && (
        <div style={{ padding: '16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <div>
              <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 800 }}>Joined Group Deals & Bulk Buys</h3>
              <p style={{ margin: '2px 0 0', fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                You are currently part of {joinedDeals.length} active vehicle & property buyer pools
              </p>
            </div>
            <button 
              onClick={() => navigate('/bulk-buy')} 
              className="btn-secondary" 
              style={{ fontSize: '0.78rem', padding: '6px 12px', borderRadius: 'var(--radius-full)', background: '#eff6ff', color: '#2563eb' }}
            >
              + Join More Pools
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {joinedDeals.map(deal => (
              <div 
                key={deal.id}
                style={{
                  background: 'var(--bg-surface)', border: '1px solid var(--border-light)',
                  borderRadius: 'var(--radius-lg)', padding: '16px', boxShadow: 'var(--shadow-sm)'
                }}
              >
                <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                  <img src={deal.img} alt={deal.title} style={{ width: 68, height: 68, borderRadius: 10, objectFit: 'cover' }} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ fontSize: '0.7rem', color: '#059669', background: '#ecfdf5', padding: '2px 8px', borderRadius: 999, fontWeight: 700 }}>
                        {deal.status}
                      </span>
                    </div>
                    <h4 style={{ margin: '4px 0 2px', fontSize: '0.92rem', fontWeight: 800, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {deal.title}
                    </h4>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{deal.dealer}</span>
                  </div>
                </div>

                {/* Savings Pill */}
                <div style={{
                  background: '#f0fdf4', border: '1px solid #bbf7d0',
                  borderRadius: 'var(--radius-md)', padding: '8px 12px', marginTop: 12,
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center'
                }}>
                  <div>
                    <div style={{ fontSize: '0.72rem', color: '#166534', fontWeight: 600 }}>Unlocked Group Benefit</div>
                    <div style={{ fontSize: '0.85rem', fontWeight: 800, color: '#15803d' }}>{deal.currentTier}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', textDecoration: 'line-through' }}>{deal.regularPrice}</div>
                    <div style={{ fontSize: '0.95rem', fontWeight: 800, color: '#16a34a' }}>{deal.groupPrice}</div>
                  </div>
                </div>

                {/* Progress Bar */}
                <div style={{ marginTop: 12 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', marginBottom: 4 }}>
                    <span style={{ fontWeight: 600 }}>Pool Progress</span>
                    <span style={{ fontWeight: 700, color: 'var(--primary-blue)' }}>{deal.buyersJoined} / {deal.buyersNeeded} Buyers Committed ({deal.progressPercent}%)</span>
                  </div>
                  <div style={{ width: '100%', height: 8, background: '#f1f5f9', borderRadius: 999, overflow: 'hidden' }}>
                    <div style={{ width: `${deal.progressPercent}%`, height: '100%', background: 'linear-gradient(90deg, #2563eb, #10b981)', borderRadius: 999 }} />
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 10, marginTop: 14 }}>
                  <button 
                    onClick={() => navigate('/bulk-buy')}
                    className="btn-primary"
                    style={{ flex: 1, padding: '8px 14px', borderRadius: 'var(--radius-full)', fontSize: '0.8rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}
                  >
                    View Pool Details <ArrowRight size={14} />
                  </button>
                  <button 
                    onClick={() => {
                      if (navigator.clipboard) {
                        navigator.clipboard.writeText(window.location.origin + '/bulk-buy');
                        showToast('Deal invite link copied! 📋');
                      }
                    }}
                    className="btn-secondary"
                    style={{ padding: '8px 14px', borderRadius: 'var(--radius-full)', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: 4 }}
                  >
                    <Share2 size={14} /> Invite Friends
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: VISITS & TEST DRIVES */}
      {activeTab === 'visits' && (
        <div style={{ padding: '16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <div>
              <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 800 }}>Appointments & Site Tours</h3>
              <p style={{ margin: '2px 0 0', fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                Confirmed test drives and property walkthroughs with authorized representatives
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {scheduledVisits.map(visit => (
              <div 
                key={visit.id}
                style={{
                  background: 'var(--bg-surface)', border: '1px solid var(--border-light)',
                  borderRadius: 'var(--radius-lg)', padding: '16px', boxShadow: 'var(--shadow-sm)'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <span style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--primary-blue)', background: '#eff6ff', padding: '3px 8px', borderRadius: 4 }}>
                    {visit.type}
                  </span>
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, color: visit.statusColor }}>
                    {visit.status}
                  </span>
                </div>

                <h4 style={{ margin: '8px 0 4px', fontSize: '1rem', fontWeight: 800 }}>
                  {visit.title}
                </h4>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, margin: '8px 0', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <MapPin size={15} color="#64748b" />
                    <span>{visit.dealer}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Calendar size={15} color="#64748b" />
                    <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{visit.date} at {visit.time}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <User size={15} color="#64748b" />
                    <span>Executive: <strong>{visit.executive}</strong></span>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 8, marginTop: 12, borderTop: '1px solid var(--border-light)', paddingTop: 10 }}>
                  <button 
                    onClick={() => showToast('Directions link sent via SMS & WhatsApp! 🗺️')}
                    className="btn-secondary"
                    style={{ flex: 1, padding: '6px 12px', borderRadius: 'var(--radius-full)', fontSize: '0.78rem' }}
                  >
                    Get Directions
                  </button>
                  <button 
                    onClick={() => handleCancelVisit(visit.id)}
                    style={{
                      background: 'transparent', border: '1px solid #fecaca', color: '#ef4444',
                      padding: '6px 12px', borderRadius: 'var(--radius-full)', fontSize: '0.78rem',
                      fontWeight: 600, cursor: 'pointer'
                    }}
                  >
                    Cancel Booking
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: USER'S OWN POSTS & QUERIES */}
      {activeTab === 'posts' && (
        <div style={{ padding: '16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <div>
              <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 800 }}>Your Feed Activity & Questions</h3>
              <p style={{ margin: '2px 0 0', fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                Posts, reviews and locality questions created by you
              </p>
            </div>
            <button 
              onClick={() => navigate('/')}
              className="btn-primary"
              style={{ padding: '6px 14px', borderRadius: 'var(--radius-full)', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: 4 }}
            >
              <Plus size={14} /> New Post
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {userPosts.map(post => (
              <div 
                key={post.id}
                style={{
                  background: 'var(--bg-surface)', border: '1px solid var(--border-light)',
                  borderRadius: 'var(--radius-lg)', padding: '16px', boxShadow: 'var(--shadow-sm)'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <img src={profileData.avatarUrl} alt="You" style={{ width: 34, height: 34, borderRadius: '50%', objectFit: 'cover' }} />
                    <div>
                      <div style={{ fontSize: '0.85rem', fontWeight: 700 }}>{post.author}</div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>{post.time}</div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span style={{ fontSize: '0.68rem', fontWeight: 700, color: 'var(--primary-blue)', background: '#eff6ff', padding: '2px 8px', borderRadius: 4 }}>
                      {post.tag}
                    </span>
                    <button 
                      onClick={() => handleDeletePost(post.id)}
                      title="Delete post"
                      style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: 2 }}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>

                <h4 style={{ margin: '10px 0 6px', fontSize: '0.95rem', fontWeight: 800 }}>{post.title}</h4>
                <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-primary)', lineHeight: 1.45 }}>{post.text}</p>

                {post.img && (
                  <img 
                    src={post.img} 
                    alt="Post media" 
                    style={{ width: '100%', height: 160, objectFit: 'cover', borderRadius: 'var(--radius-md)', marginTop: 10 }} 
                  />
                )}

                <div style={{ display: 'flex', gap: 16, marginTop: 12, borderTop: '1px solid var(--border-light)', paddingTop: 10, fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <Heart size={16} color="#ef4444" fill="#ef4444" /> {post.likes} Likes
                  </span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <MessageSquare size={16} /> {post.comments} Comments
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: PREFERENCES & SETTINGS */}
      {activeTab === 'settings' && (
        <div style={{ padding: '16px' }}>
          <h3 style={{ margin: '0 0 14px', fontSize: '1rem', fontWeight: 800 }}>Buyer Preferences & Switch Role</h3>

          <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-lg)', padding: '16px', marginBottom: 16 }}>
            <h4 style={{ margin: '0 0 10px', fontSize: '0.9rem', fontWeight: 700 }}>Asset Interests</h4>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {['Cars & SUVs', 'Electric Vehicles', 'Two-Wheelers', '2 & 3 BHK Flats', 'Villas', 'Plots & Land'].map(cat => (
                <span 
                  key={cat} 
                  style={{
                    fontSize: '0.78rem', fontWeight: 600, padding: '6px 12px',
                    borderRadius: 'var(--radius-full)', background: '#eff6ff', color: '#2563eb',
                    border: '1px solid #bfdbfe'
                  }}
                >
                  ✓ {cat}
                </span>
              ))}
            </div>
          </div>

          <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-lg)', padding: '16px', marginBottom: 16 }}>
            <h4 style={{ margin: '0 0 8px', fontSize: '0.9rem', fontWeight: 700 }}>Active Role: Buyer</h4>
            <p style={{ margin: '0 0 12px', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
              Looking to showcase projects or register as a partner dealership? Switch your active portal below:
            </p>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button 
                onClick={() => navigate('/builder/dashboard')}
                className="btn-secondary"
                style={{ fontSize: '0.8rem', padding: '8px 14px', borderRadius: 'var(--radius-md)' }}
              >
                <Building2 size={15} /> Builder Portal
              </button>
              <button 
                onClick={() => navigate('/services/dashboard')}
                className="btn-secondary"
                style={{ fontSize: '0.8rem', padding: '8px 14px', borderRadius: 'var(--radius-md)' }}
              >
                <Shield size={15} /> Service Provider Portal
              </button>
            </div>
          </div>
        </div>
      )}

      {/* EDIT PROFILE MODAL */}
      {isEditModalOpen && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999, padding: 16
        }}>
          <div style={{
            background: 'var(--bg-surface)', width: '100%', maxWidth: 460, borderRadius: 'var(--radius-lg)',
            boxShadow: '0 20px 40px rgba(0,0,0,0.2)', border: '1px solid var(--border-light)', overflow: 'hidden'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 20px', borderBottom: '1px solid var(--border-light)' }}>
              <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 800 }}>Edit Buyer Profile</h3>
              <button onClick={() => setIsEditModalOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)' }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveProfile} style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div>
                <label style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-secondary)' }}>Full Name</label>
                <input 
                  type="text" 
                  value={editForm.fullName}
                  onChange={(e) => setEditForm({ ...editForm, fullName: e.target.value })}
                  style={{ width: '100%', padding: '10px 12px', marginTop: 4, borderRadius: 'var(--radius-md)', border: '1px solid var(--border-medium)', fontSize: '0.9rem', outline: 'none' }}
                  required
                />
              </div>

              <div>
                <label style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-secondary)' }}>Phone Number</label>
                <input 
                  type="text" 
                  value={editForm.phone}
                  onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                  style={{ width: '100%', padding: '10px 12px', marginTop: 4, borderRadius: 'var(--radius-md)', border: '1px solid var(--border-medium)', fontSize: '0.9rem', outline: 'none' }}
                  required
                />
              </div>

              <div>
                <label style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-secondary)' }}>City / Region</label>
                <input 
                  type="text" 
                  value={editForm.city}
                  onChange={(e) => setEditForm({ ...editForm, city: e.target.value })}
                  style={{ width: '100%', padding: '10px 12px', marginTop: 4, borderRadius: 'var(--radius-md)', border: '1px solid var(--border-medium)', fontSize: '0.9rem', outline: 'none' }}
                  required
                />
              </div>

              <div>
                <label style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-secondary)' }}>Bio & Buying Goal</label>
                <textarea 
                  value={editForm.bio}
                  onChange={(e) => setEditForm({ ...editForm, bio: e.target.value })}
                  rows={3}
                  style={{ width: '100%', padding: '10px 12px', marginTop: 4, borderRadius: 'var(--radius-md)', border: '1px solid var(--border-medium)', fontSize: '0.88rem', outline: 'none' }}
                />
              </div>

              <div>
                <label style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-secondary)' }}>Profile Photo URL</label>
                <input 
                  type="text" 
                  value={editForm.avatarUrl}
                  onChange={(e) => setEditForm({ ...editForm, avatarUrl: e.target.value })}
                  style={{ width: '100%', padding: '10px 12px', marginTop: 4, borderRadius: 'var(--radius-md)', border: '1px solid var(--border-medium)', fontSize: '0.85rem', outline: 'none' }}
                />
              </div>

              <div style={{ display: 'flex', gap: 10, marginTop: 10 }}>
                <button 
                  type="button" 
                  onClick={() => setIsEditModalOpen(false)}
                  className="btn-secondary"
                  style={{ flex: 1, padding: '10px', borderRadius: 'var(--radius-md)' }}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="btn-primary"
                  style={{ flex: 1, padding: '10px', borderRadius: 'var(--radius-md)' }}
                >
                  Save Profile
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default BuyerProfile;
