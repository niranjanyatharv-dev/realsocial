'use client';

import React, { useState } from 'react';
import { 
  ThumbsUp, MessageSquare, Share2, ShieldCheck, Search, 
  ArrowRight, Users, Sparkles, Building, Car, MapPin, 
  ChevronRight, Bookmark, CheckCircle, Tag, TrendingUp
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { initialMockFeed } from '@/data/mockFeed';

export const LandingPage = () => {
  const router = useRouter();
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [savedPosts, setSavedPosts] = useState<Set<string>>(new Set());

  const categories = [
    { id: 'all', icon: '✨', label: 'All Highlights' },
    { id: 'bulk_buy', icon: '🤝', label: 'Car & Bike Bulk Buy' },
    { id: 'properties', icon: '🏗️', label: 'New Properties & Villas' },
    { id: 'cars', icon: '🚗', label: 'Cars & SUVs' },
    { id: 'bikes', icon: '🏍️', label: 'Bikes & EV' },
  ];

  const handleLike = () => {
    router.push('/login');
  };

  const toggleSave = (id: string) => {
    setSavedPosts(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const filteredPosts = initialMockFeed.filter(post => {
    if (activeCategory === 'all') return true;
    if (activeCategory === 'bulk_buy') return Boolean(post.bulkDeal);
    return post.category === activeCategory;
  });

  return (
    <div style={{
      background: 'var(--bg-main, #f8fafc)',
      minHeight: '100vh',
      paddingBottom: '90px',
      width: '100%',
      maxWidth: '100%',
      minWidth: 0,
      overflowX: 'hidden',
      boxSizing: 'border-box'
    }}>
      
      {/* Premium Hero Section */}
      <div style={{
        background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
        color: '#ffffff',
        padding: '28px 16px 28px',
        borderBottom: '1px solid #334155',
        position: 'relative',
        overflow: 'hidden',
        width: '100%',
        boxSizing: 'border-box'
      }}>
        {/* Subtle decorative background glow */}
        <div style={{
          position: 'absolute',
          top: '-20%',
          right: '5%',
          width: '280px',
          height: '280px',
          background: 'radial-gradient(circle, rgba(37,99,235,0.25) 0%, rgba(37,99,235,0) 70%)',
          borderRadius: '50%',
          pointerEvents: 'none'
        }} />

        <div style={{ width: '100%', maxWidth: '860px', margin: '0 auto', position: 'relative', zIndex: 1, boxSizing: 'border-box' }}>
          
          {/* Badge */}
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            background: 'rgba(59, 130, 246, 0.2)',
            border: '1px solid rgba(59, 130, 246, 0.4)',
            padding: '5px 12px',
            borderRadius: '999px',
            marginBottom: '14px',
            maxWidth: '100%',
            boxSizing: 'border-box'
          }}>
            <Sparkles size={13} color="#60a5fa" style={{ flexShrink: 0 }} />
            <span style={{ fontSize: '0.7rem', fontWeight: 700, color: '#93c5fd', letterSpacing: '0.4px', lineHeight: 1.3 }}>
              REAL ESTATE & AUTOMOTIVE SOCIAL MARKETPLACE
            </span>
          </div>

          <h1 style={{
            fontSize: 'clamp(1.45rem, 5.2vw, 2.5rem)',
            fontWeight: 800,
            lineHeight: 1.2,
            margin: '0 0 12px',
            letterSpacing: '-0.4px',
            overflowWrap: 'break-word'
          }}>
            Discover homes, luxury cars & exclusive group discounts.
          </h1>

          <p style={{
            fontSize: 'clamp(0.88rem, 3vw, 1rem)',
            color: '#94a3b8',
            maxWidth: '640px',
            lineHeight: 1.5,
            margin: '0 0 22px'
          }}>
            Connect directly with verified builders and authorized dealers. Pool purchasing demand with local buyers to unlock volume pricing.
          </p>

          {/* Action Button Row */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center', width: '100%' }}>
            <button
              onClick={() => router.push('/login')}
              style={{
                background: 'var(--primary-blue, #2563eb)',
                color: '#ffffff',
                border: 'none',
                padding: '11px 18px',
                borderRadius: '12px',
                fontWeight: 700,
                fontSize: '0.86rem',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                boxShadow: '0 4px 16px rgba(37, 99, 235, 0.4)',
                transition: 'all 0.15s ease',
                whiteSpace: 'nowrap'
              }}
            >
              Log In to Account <ArrowRight size={15} />
            </button>

            <button
              onClick={() => router.push('/register')}
              style={{
                background: 'rgba(255, 255, 255, 0.08)',
                color: '#ffffff',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                padding: '11px 18px',
                borderRadius: '12px',
                fontWeight: 600,
                fontSize: '0.86rem',
                cursor: 'pointer',
                transition: 'all 0.15s ease',
                whiteSpace: 'nowrap'
              }}
            >
              Create Free Account
            </button>

            <button
              onClick={() => router.push('/bulk-buy')}
              style={{
                background: '#16a34a',
                color: '#ffffff',
                border: 'none',
                padding: '11px 16px',
                borderRadius: '12px',
                fontWeight: 700,
                fontSize: '0.86rem',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                whiteSpace: 'nowrap'
              }}
            >
              🚗 Explore Bulk Buys
            </button>
          </div>

          {/* Quick Metrics */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(105px, 1fr))',
            gap: '12px',
            marginTop: '24px',
            borderTop: '1px solid rgba(255, 255, 255, 0.1)',
            paddingTop: '18px',
            width: '100%'
          }}>
            <div>
              <div style={{ fontSize: 'clamp(1.1rem, 3vw, 1.4rem)', fontWeight: 800, color: '#ffffff' }}>₹1.64 Lakh</div>
              <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Max Bulk Pool Savings</div>
            </div>
            <div>
              <div style={{ fontSize: 'clamp(1.1rem, 3vw, 1.4rem)', fontWeight: 800, color: '#ffffff' }}>100% Verified</div>
              <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Authorized Dealers & Builders</div>
            </div>
            <div>
              <div style={{ fontSize: 'clamp(1.1rem, 3vw, 1.4rem)', fontWeight: 800, color: '#ffffff' }}>Zero Markup</div>
              <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Direct OEM Allocations</div>
            </div>
          </div>

        </div>
      </div>

      {/* Main Feed Container */}
      <div style={{ maxWidth: '680px', margin: '0 auto', padding: '20px 14px', width: '100%', minWidth: 0, boxSizing: 'border-box' }}>
        
        {/* Category Pills Navigation */}
        <div style={{
          display: 'flex',
          gap: '8px',
          overflowX: 'auto',
          width: '100%',
          maxWidth: '100%',
          paddingBottom: '8px',
          marginBottom: '20px',
          scrollbarWidth: 'none',
          WebkitOverflowScrolling: 'touch'
        }}>
          {categories.map((cat) => {
            const isSelected = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '9px 16px',
                  borderRadius: '999px',
                  fontSize: '0.86rem',
                  fontWeight: isSelected ? 700 : 500,
                  border: isSelected ? '1px solid var(--primary-blue, #2563eb)' : '1px solid #e2e8f0',
                  background: isSelected ? '#eff6ff' : '#ffffff',
                  color: isSelected ? 'var(--primary-blue, #2563eb)' : '#475569',
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
                  transition: 'all 0.15s ease'
                }}
              >
                <span>{cat.icon}</span>
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>

        {/* Feed Cards */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {filteredPosts.map((post) => {
            const currentLikes = post.likes;
            const isSaved = savedPosts.has(post.id);

            return (
              <div 
                key={post.id}
                style={{
                  background: '#ffffff',
                  borderRadius: '16px',
                  border: '1px solid #e2e8f0',
                  overflow: 'hidden',
                  boxShadow: '0 2px 10px rgba(0,0,0,0.03)'
                }}
              >
                {/* Post Header */}
                <div style={{ padding: '14px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                  <div
                    onClick={() => router.push(post.vehicleId ? `/vehicle/${post.vehicleId}` : '/login')}
                    style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', minWidth: 0, flex: '1 1 auto' }}
                    title="View Profile"
                  >
                    <img 
                      src={post.authorImg} 
                      alt={post.author} 
                      style={{ width: '42px', height: '42px', borderRadius: '50%', objectFit: 'cover', border: '1px solid #e2e8f0' }} 
                    />
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span style={{ fontWeight: 700, fontSize: '0.95rem', color: '#0f172a' }}>
                          {post.builder || post.author}
                        </span>
                        {post.isVerified && <ShieldCheck size={16} color="var(--primary-blue, #2563eb)" />}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.78rem', color: '#64748b' }}>
                        <span>{post.time}</span>
                        {post.location && (
                          <>
                            <span>•</span>
                            <span style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
                              <MapPin size={12} /> {post.location}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <span style={{
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    background: post.bulkDeal ? '#dcfce7' : '#f1f5f9',
                    color: post.bulkDeal ? '#166534' : '#475569',
                    padding: '4px 10px',
                    borderRadius: '999px'
                  }}>
                    {post.tag}
                  </span>
                </div>

                {/* Post Text Description */}
                <div style={{ padding: '0 16px 14px' }}>
                  <h3 style={{ margin: '0 0 6px', fontSize: '1.05rem', fontWeight: 800, color: '#0f172a' }}>
                    {post.title}
                  </h3>
                  <p style={{ margin: 0, fontSize: '0.9rem', color: '#475569', lineHeight: 1.5 }}>
                    {post.text}
                  </p>
                </div>

                {/* Post Media Container */}
                <div style={{
                  position: 'relative',
                  width: '100%',
                  aspectRatio: '16/9',
                  background: '#0f172a',
                  overflow: 'hidden'
                }}>
                  <img 
                    src={post.img} 
                    alt={post.title} 
                    style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} 
                  />

                  {post.price && (
                    <div style={{
                      position: 'absolute',
                      bottom: 0,
                      left: 0,
                      right: 0,
                      padding: '28px 16px 12px',
                      background: 'linear-gradient(to top, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0) 100%)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'baseline',
                      color: '#ffffff'
                    }}>
                      <div style={{ fontSize: '1.15rem', fontWeight: 800 }}>
                        {post.price}
                      </div>
                      {post.bulkDeal && (
                        <div style={{ fontSize: '0.8rem', background: '#16a34a', padding: '3px 8px', borderRadius: '6px', fontWeight: 700 }}>
                          Save {post.bulkDeal.savings}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Bulk Deal Snapshot Strip */}
                {post.bulkDeal && (
                  <div style={{
                    background: '#f0fdf4',
                    borderTop: '1px solid #bbf7d0',
                    borderBottom: '1px solid #bbf7d0',
                    padding: '10px 16px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}>
                    <div style={{ fontSize: '0.82rem', color: '#166534', fontWeight: 600 }}>
                      🔥 <strong>{post.bulkDeal.buyersJoined}</strong> of {post.bulkDeal.buyersNeeded} buyers joined
                    </div>
                    <button
                      onClick={() => router.push('/bulk-buy')}
                      style={{
                        background: '#16a34a',
                        color: 'white',
                        border: 'none',
                        padding: '5px 12px',
                        borderRadius: '6px',
                        fontSize: '0.78rem',
                        fontWeight: 700,
                        cursor: 'pointer'
                      }}
                    >
                      Join Deal →
                    </button>
                  </div>
                )}

                {/* Post Actions Toolbar */}
                <div style={{
                  padding: '12px 16px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  borderTop: '1px solid #f1f5f9'
                }}>
                  <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
                    <button
                      onClick={handleLike}
                      title="Log in to like this post"
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        background: 'none',
                        border: 'none',
                        color: '#64748b',
                        fontSize: '0.88rem',
                        fontWeight: 600,
                        cursor: 'pointer'
                      }}
                    >
                      <ThumbsUp size={18} />
                      <span>{currentLikes.toLocaleString()}</span>
                    </button>

                    <button
                      onClick={() => router.push('/login')}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        background: 'none',
                        border: 'none',
                        color: '#64748b',
                        fontSize: '0.88rem',
                        fontWeight: 600,
                        cursor: 'pointer'
                      }}
                    >
                      <MessageSquare size={18} />
                      <span>{post.comments}</span>
                    </button>

                    <button
                      onClick={() => {
                        if (navigator.share) {
                          navigator.share({ title: post.title, url: window.location.href });
                        } else {
                          navigator.clipboard.writeText(window.location.href);
                          alert('Link copied to clipboard!');
                        }
                      }}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        background: 'none',
                        border: 'none',
                        color: '#64748b',
                        fontSize: '0.88rem',
                        fontWeight: 600,
                        cursor: 'pointer'
                      }}
                    >
                      <Share2 size={18} />
                      <span>Share</span>
                    </button>
                  </div>

                  <button
                    onClick={() => toggleSave(post.id)}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: isSaved ? 'var(--primary-blue, #2563eb)' : '#64748b',
                      cursor: 'pointer'
                    }}
                  >
                    <Bookmark size={20} fill={isSaved ? 'currentColor' : 'none'} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom Sticky Guest Prompt Banner */}
        <div style={{
          background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
          border: '1px solid #e2e8f0',
          borderRadius: '20px',
          padding: '28px 24px',
          marginTop: '32px',
          boxShadow: '0 10px 25px -5px rgba(0,0,0,0.05)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          gap: '16px'
        }}>
          <div style={{
            width: '48px',
            height: '48px',
            borderRadius: '14px',
            background: '#eff6ff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <Sparkles size={24} color="var(--primary-blue, #2563eb)" />
          </div>

          <div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, margin: '0 0 6px', color: '#0f172a' }}>
              Unlock the Full RealSocial Experience
            </h3>
            <p style={{ fontSize: '0.88rem', color: '#64748b', margin: 0, maxWidth: '440px', lineHeight: 1.5 }}>
              Sign in to contact verified builders, schedule doorstep test drives, and join volume discount pools.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '12px', width: '100%', maxWidth: '360px' }}>
            <button
              onClick={() => router.push('/login')}
              style={{
                flex: 1,
                background: 'var(--primary-blue, #2563eb)',
                color: '#ffffff',
                border: 'none',
                padding: '12px',
                borderRadius: '10px',
                fontWeight: 700,
                fontSize: '0.9rem',
                cursor: 'pointer'
              }}
            >
              Sign In
            </button>

            <button
              onClick={() => router.push('/register')}
              style={{
                flex: 1,
                background: '#ffffff',
                color: '#1e293b',
                border: '1px solid #cbd5e1',
                padding: '12px',
                borderRadius: '10px',
                fontWeight: 600,
                fontSize: '0.9rem',
                cursor: 'pointer'
              }}
            >
              Register
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};

export default LandingPage;
