"use client";
import { API_BASE_URL } from '@/config/api';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Building, ChevronLeft, ArrowRight, CheckCircle2, TrendingUp, DollarSign } from 'lucide-react';
import { useAuth } from '../../../../contexts/AuthContext';

export default function CreateDealPage() {
  const router = useRouter();
  const { currentUser } = useAuth();
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [businessId, setBusinessId] = useState<string>('');

  useEffect(() => {
    if (!currentUser?.id || currentUser.id === 'guest') return;
    fetch(`${API_BASE_URL}/api/v1/businesses/user/${currentUser.id}`)
      .then(res => res.json())
      .then(data => {
        if (data.status === 'success' && Array.isArray(data.data) && data.data.length > 0) {
          setBusinessId(data.data[0].id);
        }
      })
      .catch(() => {});
  }, [currentUser?.id]);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    config: '',
    location: '',
    regularPrice: '',
    groupPrice: '',
    buyersNeeded: '10',
    expiryDays: '30',
    tierBenefit: 'Free Modular Kitchen',
    imageUrl: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/groups/deals`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          businessId: businessId || 'mock-business-id',
          title: formData.title,
          description: formData.description,
          config: formData.config,
          location: formData.location,
          imageUrl: formData.imageUrl,
          regularPrice: formData.regularPrice.replace(/[^0-9.]/g, ''),
          groupPrice: formData.groupPrice.replace(/[^0-9.]/g, ''),
          buyersNeeded: formData.buyersNeeded,
          expiresAt: new Date(Date.now() + parseInt(formData.expiryDays) * 24 * 60 * 60 * 1000),
          tiers: [
            {
              buyersRequired: parseInt(formData.buyersNeeded),
              benefit: formData.tierBenefit
            }
          ]
        })
      });
      
      if (res.ok) {
        setSubmitted(true);
        setTimeout(() => {
          router.push('/builder/dashboard');
        }, 2000);
      } else {
        const errorData = await res.json();
        console.error('Failed to create deal:', errorData);
      }
    } catch (error) {
      console.error('Error creating deal:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div style={{ width: '100%', minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: '#f8fafc' }}>
        <CheckCircle2 size={64} color="#16a34a" style={{ marginBottom: 16 }} />
        <h1 style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: 8 }}>Deal Created Successfully!</h1>
        <p style={{ color: 'var(--text-secondary)' }}>Your Group Deal is now live for buyers to join.</p>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: 12 }}>Redirecting to dashboard...</p>
      </div>
    );
  }

  return (
    <div style={{ width: '100%', minHeight: '100vh', display: 'flex', background: '#f8fafc' }}>
      
      {/* Sidebar - simplified */}
      <div style={{ width: '250px', background: 'white', borderRight: '1px solid var(--border-light)', display: 'flex', flexDirection: 'column' }} className="hidden md:flex">
        <div style={{ padding: '24px 20px', borderBottom: '1px solid var(--border-light)' }}>
          <div style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--primary-blue)', display: 'flex', alignItems: 'center', gap: 8 }}>
            <Building size={24} /> Builder Pro
          </div>
        </div>
        <div style={{ padding: '20px 16px' }}>
          <button 
            onClick={() => router.push('/builder/dashboard')}
            style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'transparent', border: 'none', color: 'var(--text-secondary)', fontWeight: 600, cursor: 'pointer', fontSize: '0.9rem' }}
          >
            <ChevronLeft size={16} /> Back to Dashboard
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div style={{ flex: 1, padding: '32px', overflowY: 'auto' }}>
        <div style={{ maxWidth: 800, margin: '0 auto' }}>
          
          <h1 style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--text-primary)', margin: '0 0 24px' }}>Create New Group Deal</h1>

          <form onSubmit={handleSubmit} style={{ background: 'white', borderRadius: 'var(--radius-lg)', padding: 32, border: '1px solid var(--border-light)', boxShadow: 'var(--shadow-sm)' }}>
            
            <h2 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: 24, borderBottom: '1px solid var(--border-light)', paddingBottom: 12 }}>Deal Information</h2>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
              
              <div>
                <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: 8 }}>Catchy Title</label>
                <input 
                  type="text" 
                  required
                  placeholder="e.g. Exclusive Early Bird Group Offer at Skyline" 
                  value={formData.title}
                  onChange={e => setFormData({...formData, title: e.target.value})}
                  style={{ width: '100%', padding: '12px 16px', borderRadius: 8, border: '1px solid var(--border-medium)', background: '#f8fafc', fontSize: '0.95rem', outline: 'none' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: 8 }}>Configuration</label>
                  <input 
                    type="text" 
                    required
                    placeholder="e.g. 3 BHK Premium" 
                    value={formData.config}
                    onChange={e => setFormData({...formData, config: e.target.value})}
                    style={{ width: '100%', padding: '12px 16px', borderRadius: 8, border: '1px solid var(--border-medium)', background: '#f8fafc', fontSize: '0.95rem', outline: 'none' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: 8 }}>Location</label>
                  <input 
                    type="text" 
                    required
                    placeholder="e.g. Whitefield, Bangalore" 
                    value={formData.location}
                    onChange={e => setFormData({...formData, location: e.target.value})}
                    style={{ width: '100%', padding: '12px 16px', borderRadius: 8, border: '1px solid var(--border-medium)', background: '#f8fafc', fontSize: '0.95rem', outline: 'none' }}
                  />
                </div>
              </div>
              
              <div>
                <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: 8 }}>Cover Image URL (Optional)</label>
                <input 
                  type="url"
                  placeholder="https://example.com/image.jpg" 
                  value={formData.imageUrl}
                  onChange={e => setFormData({...formData, imageUrl: e.target.value})}
                  style={{ width: '100%', padding: '12px 16px', borderRadius: 8, border: '1px solid var(--border-medium)', background: '#f8fafc', fontSize: '0.95rem', outline: 'none' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: 8 }}>Regular Price (₹ Lakhs)</label>
                  <div style={{ position: 'relative' }}>
                    <DollarSign size={16} color="var(--text-secondary)" style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)' }} />
                    <input 
                      type="text" 
                      required
                      placeholder="e.g. 85" 
                      value={formData.regularPrice}
                      onChange={e => setFormData({...formData, regularPrice: e.target.value})}
                      style={{ width: '100%', padding: '12px 16px 12px 42px', borderRadius: 8, border: '1px solid var(--border-medium)', background: '#f8fafc', fontSize: '0.95rem', outline: 'none' }}
                    />
                  </div>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: 8 }}>Group Price (₹ Lakhs)</label>
                  <div style={{ position: 'relative' }}>
                    <TrendingUp size={16} color="var(--primary-blue)" style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)' }} />
                    <input 
                      type="text" 
                      required
                      placeholder="e.g. 75" 
                      value={formData.groupPrice}
                      onChange={e => setFormData({...formData, groupPrice: e.target.value})}
                      style={{ width: '100%', padding: '12px 16px 12px 42px', borderRadius: 8, border: '1px solid var(--primary-blue)', background: '#eff6ff', fontSize: '0.95rem', outline: 'none' }}
                    />
                  </div>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: 8 }}>Buyers Needed to Unlock</label>
                  <input 
                    type="number" 
                    required
                    min="2"
                    value={formData.buyersNeeded}
                    onChange={e => setFormData({...formData, buyersNeeded: e.target.value})}
                    style={{ width: '100%', padding: '12px 16px', borderRadius: 8, border: '1px solid var(--border-medium)', background: '#f8fafc', fontSize: '0.95rem', outline: 'none' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: 8 }}>Additional Benefit</label>
                  <input 
                    type="text" 
                    required
                    placeholder="e.g. Free Modular Kitchen" 
                    value={formData.tierBenefit}
                    onChange={e => setFormData({...formData, tierBenefit: e.target.value})}
                    style={{ width: '100%', padding: '12px 16px', borderRadius: 8, border: '1px solid var(--border-medium)', background: '#f8fafc', fontSize: '0.95rem', outline: 'none' }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: 8 }}>Short Description</label>
                <textarea 
                  placeholder="Tell buyers why this is a great deal..." 
                  value={formData.description}
                  onChange={e => setFormData({...formData, description: e.target.value})}
                  style={{ width: '100%', padding: '12px 16px', borderRadius: 8, border: '1px solid var(--border-medium)', background: '#f8fafc', fontSize: '0.95rem', outline: 'none', minHeight: 100, resize: 'vertical' }}
                />
              </div>

            </div>

            <div style={{ marginTop: 32, display: 'flex', justifyContent: 'flex-end', gap: 16 }}>
              <button 
                type="button" 
                onClick={() => router.back()}
                style={{ padding: '12px 24px', borderRadius: 'var(--radius-full)', border: '1px solid var(--border-medium)', background: 'white', fontWeight: 700, cursor: 'pointer' }}
              >
                Cancel
              </button>
              <button 
                type="submit" 
                disabled={isSubmitting || !formData.title || !formData.groupPrice}
                style={{ 
                  padding: '12px 32px', borderRadius: 'var(--radius-full)', border: 'none', 
                  background: 'var(--primary-blue)', color: 'white', fontWeight: 700, cursor: 'pointer', 
                  display: 'flex', alignItems: 'center', gap: 8,
                  opacity: (isSubmitting || !formData.title || !formData.groupPrice) ? 0.7 : 1
                }}
              >
                {isSubmitting ? 'Creating...' : 'Publish Group Deal'} <ArrowRight size={16} />
              </button>
            </div>
          </form>

        </div>
      </div>
    </div>
  );
}
