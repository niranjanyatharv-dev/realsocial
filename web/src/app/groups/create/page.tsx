"use client";
import { API_BASE_URL } from '@/config/api';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronLeft, Users, Target, Building, Sparkles } from 'lucide-react';
import { useAuth } from '../../../contexts/AuthContext';

export default function CreateBuyerGroupPage() {
  const router = useRouter();
  const { currentUser } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    location: '',
    propertyType: 'apartment',
    bhk: '3',
    budgetMin: '',
    budgetMax: '',
    possession: '2028',
    purpose: 'self',
    desiredBuyers: '10',
    expiryDays: '30'
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/groups/demand-pools`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          creatorId: currentUser?.id,
          location: formData.location,
          propertyType: formData.propertyType,
          bhk: formData.bhk,
          budgetMin: formData.budgetMin.replace(/[^0-9.]/g, ''),
          budgetMax: formData.budgetMax.replace(/[^0-9.]/g, ''),
          possessionYear: formData.possession,
          buyersNeeded: formData.desiredBuyers,
          purpose: formData.purpose,
          expiresAt: new Date(Date.now() + parseInt(formData.expiryDays) * 24 * 60 * 60 * 1000)
        })
      });
      
      if (res.ok) {
        router.push('/groups');
      } else {
        const errorData = await res.json();
        console.error('Failed to create demand pool:', errorData);
      }
    } catch (error) {
      console.error('Error creating demand pool:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!currentUser || currentUser.role === 'guest') {
    return (
      <div className="feed-column min-h-screen flex flex-col items-center justify-center p-8 text-center" style={{ background: 'var(--bg-main)' }}>
        <h2 className="text-xl font-bold mb-4">Sign In Required</h2>
        <p className="text-gray-500 mb-6">Only registered Builders and Dealers can create a Buyer Pool.</p>
        <button onClick={() => router.push('/login')} className="px-6 py-3 bg-[var(--primary-blue)] text-white rounded-full font-bold">
          Log In
        </button>
      </div>
    );
  }

  if (!['builder', 'dealer'].includes(currentUser.role)) {
    return (
      <div className="feed-column min-h-screen flex flex-col items-center justify-center p-8 text-center" style={{ background: 'var(--bg-main)' }}>
        <h2 className="text-xl font-bold mb-3" style={{ color: 'var(--text-primary)' }}>Builders & Dealers Only</h2>
        <p className="text-gray-500 mb-6" style={{ maxWidth: 420 }}>
          Only verified Builders and Auto Dealers can create new Buyer Pools. As a <strong>{currentUser.role}</strong>, you can browse and join any existing Group Deal.
        </p>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
          <button
            onClick={() => router.push('/groups')}
            style={{ background: 'var(--primary-blue)', color: 'white', border: 'none', padding: '10px 20px', borderRadius: 999, fontWeight: 700, cursor: 'pointer' }}
          >
            Browse Group Deals
          </button>
          <button
            onClick={() => router.push('/bulk-buy')}
            style={{ background: '#f1f5f9', color: '#334155', border: 'none', padding: '10px 20px', borderRadius: 999, fontWeight: 700, cursor: 'pointer' }}
          >
            Auto Bulk Buy
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="feed-column min-h-screen" style={{ background: 'var(--bg-main)', paddingBottom: 80 }}>
      {/* Header */}
      <div style={{ background: 'white', borderBottom: '1px solid var(--border-light)', padding: '16px 20px', position: 'sticky', top: 0, zIndex: 10, display: 'flex', alignItems: 'center', gap: 12 }}>
        <button onClick={() => router.back()} style={{ background: 'transparent', border: 'none', cursor: 'pointer', padding: 4 }}>
          <ChevronLeft size={24} color="var(--text-primary)" />
        </button>
        <h1 style={{ fontSize: '1.2rem', fontWeight: 800, margin: 0 }}>Start a Demand Pool</h1>
      </div>

      <div style={{ padding: '20px' }}>
        <div style={{ background: 'linear-gradient(135deg, #eff6ff, #e0e7ff)', padding: '20px', borderRadius: 'var(--radius-lg)', marginBottom: 24, border: '1px solid #bfdbfe' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
            <div style={{ background: 'var(--primary-blue)', color: 'white', padding: 8, borderRadius: '50%' }}>
              <Users size={20} />
            </div>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--primary-blue)' }}>Power in Numbers</h2>
          </div>
          <p style={{ fontSize: '0.9rem', color: '#1e3a8a', margin: 0, lineHeight: 1.5 }}>
            Create a group for your desired property. Once enough buyers join, builders will compete for your group with exclusive offers!
          </p>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          
          {/* Section 1: What are you looking for? */}
          <div style={{ background: 'white', padding: 20, borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-sm)', border: '1px solid var(--border-light)' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Building size={18} color="var(--primary-blue)" /> Property Details
            </h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 6 }}>Preferred Location</label>
                <input 
                  type="text" 
                  required
                  placeholder="e.g. New Town, Pune" 
                  value={formData.location}
                  onChange={e => setFormData({...formData, location: e.target.value})}
                  style={{ width: '100%', padding: '12px 16px', borderRadius: 12, border: '1px solid var(--border-medium)', background: '#f8fafc', fontSize: '0.95rem', outline: 'none' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 6 }}>Property Type</label>
                  <select 
                    value={formData.propertyType}
                    onChange={e => setFormData({...formData, propertyType: e.target.value})}
                    style={{ width: '100%', padding: '12px 16px', borderRadius: 12, border: '1px solid var(--border-medium)', background: '#f8fafc', fontSize: '0.95rem', outline: 'none' }}
                  >
                    <option value="apartment">Apartment</option>
                    <option value="villa">Villa</option>
                    <option value="plot">Plot</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 6 }}>Configuration</label>
                  <select 
                    value={formData.bhk}
                    onChange={e => setFormData({...formData, bhk: e.target.value})}
                    style={{ width: '100%', padding: '12px 16px', borderRadius: 12, border: '1px solid var(--border-medium)', background: '#f8fafc', fontSize: '0.95rem', outline: 'none' }}
                  >
                    <option value="1">1 BHK</option>
                    <option value="2">2 BHK</option>
                    <option value="3">3 BHK</option>
                    <option value="4+">4+ BHK</option>
                  </select>
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 6 }}>Expected Budget Range</label>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <input 
                    type="text" 
                    required
                    placeholder="Min (e.g. ₹70L)" 
                    value={formData.budgetMin}
                    onChange={e => setFormData({...formData, budgetMin: e.target.value})}
                    style={{ flex: 1, padding: '12px 16px', borderRadius: 12, border: '1px solid var(--border-medium)', background: '#f8fafc', fontSize: '0.95rem', outline: 'none' }}
                  />
                  <span style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>to</span>
                  <input 
                    type="text" 
                    required
                    placeholder="Max (e.g. ₹90L)" 
                    value={formData.budgetMax}
                    onChange={e => setFormData({...formData, budgetMax: e.target.value})}
                    style={{ flex: 1, padding: '12px 16px', borderRadius: 12, border: '1px solid var(--border-medium)', background: '#f8fafc', fontSize: '0.95rem', outline: 'none' }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: Group Targets */}
          <div style={{ background: 'white', padding: 20, borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-sm)', border: '1px solid var(--border-light)' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Target size={18} color="#eab308" /> Group Goals
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 6 }}>Number of buyers desired</label>
                <div style={{ display: 'flex', gap: 8 }}>
                  {['5', '10', '25', '50'].map(num => (
                    <div 
                      key={num}
                      onClick={() => setFormData({...formData, desiredBuyers: num})}
                      style={{ 
                        flex: 1, padding: '10px 0', textAlign: 'center', borderRadius: 12, cursor: 'pointer', fontWeight: 700,
                        border: `2px solid ${formData.desiredBuyers === num ? 'var(--primary-blue)' : 'var(--border-medium)'}`,
                        background: formData.desiredBuyers === num ? '#eff6ff' : 'white',
                        color: formData.desiredBuyers === num ? 'var(--primary-blue)' : 'var(--text-primary)'
                      }}
                    >
                      {num}
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 6 }}>Preferred Possession</label>
                  <select 
                    value={formData.possession}
                    onChange={e => setFormData({...formData, possession: e.target.value})}
                    style={{ width: '100%', padding: '12px 16px', borderRadius: 12, border: '1px solid var(--border-medium)', background: '#f8fafc', fontSize: '0.95rem', outline: 'none' }}
                  >
                    <option value="2025">2025</option>
                    <option value="2026">2026</option>
                    <option value="2027">2027</option>
                    <option value="2028">2028+</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 6 }}>Buying Purpose</label>
                  <select 
                    value={formData.purpose}
                    onChange={e => setFormData({...formData, purpose: e.target.value})}
                    style={{ width: '100%', padding: '12px 16px', borderRadius: 12, border: '1px solid var(--border-medium)', background: '#f8fafc', fontSize: '0.95rem', outline: 'none' }}
                  >
                    <option value="self">Self Use</option>
                    <option value="investment">Investment</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          <div style={{ background: '#fefce8', padding: '16px', borderRadius: 'var(--radius-lg)', border: '1px solid #fef08a', display: 'flex', gap: 12, alignItems: 'flex-start' }}>
            <Sparkles size={20} color="#ca8a04" style={{ flexShrink: 0, marginTop: 2 }} />
            <div>
              <div style={{ fontWeight: 700, color: '#854d0e', marginBottom: 4, fontSize: '0.9rem' }}>What happens next?</div>
              <div style={{ color: '#a16207', fontSize: '0.8rem', lineHeight: 1.4 }}>
                Your group will be published in the feed. Once {formData.desiredBuyers} buyers join, we will notify top builders in {formData.location || 'your area'} to submit exclusive offers.
              </div>
            </div>
          </div>

          <div style={{ marginTop: 12 }}>
            <button 
              type="submit" 
              disabled={isSubmitting || !formData.location || !formData.budgetMin}
              style={{ 
                width: '100%', padding: '16px', borderRadius: 'var(--radius-full)', 
                background: 'var(--primary-blue)', color: 'white', fontWeight: 800, fontSize: '1.1rem', 
                border: 'none', cursor: 'pointer', boxShadow: '0 4px 12px rgba(59, 130, 246, 0.3)',
                opacity: (isSubmitting || !formData.location || !formData.budgetMin) ? 0.7 : 1
              }}
            >
              {isSubmitting ? 'Creating Group...' : 'Create Demand Pool'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
