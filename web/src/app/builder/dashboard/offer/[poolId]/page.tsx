"use client";

import React, { useState, use } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Building, ChevronLeft, Target, Users, MapPin, Tag, ArrowRight, CheckCircle2 
} from 'lucide-react';

export default function SubmitOfferPage({ params }: { params: Promise<{ poolId: string }> }) {
  const unwrappedParams = use(params);
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const [offerData, setOfferData] = useState({
    project: 'green_valley',
    unitType: '3 BHK Premium (1450 sqft)',
    price: '',
    specialBenefit: '',
    validityDays: '7',
    message: ''
  });

  // Mock pool data based on poolId
  const poolInfo = {
    id: unwrappedParams.poolId,
    location: 'New Town, Pune',
    propertyType: 'Apartment',
    bhk: '3 BHK',
    budget: '₹70L - ₹90L',
    possession: '2028',
    buyersJoined: 12,
    buyersNeeded: 15
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    // Simulate API call to submit offer
    setTimeout(() => {
      setIsSubmitting(false);
      setSubmitted(true);
      setTimeout(() => {
        router.push('/builder/dashboard');
      }, 2000);
    }, 1200);
  };

  if (submitted) {
    return (
      <div style={{ width: '100%', minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: '#f8fafc' }}>
        <CheckCircle2 size={64} color="#16a34a" style={{ marginBottom: 16 }} />
        <h1 style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: 8 }}>Offer Submitted Successfully!</h1>
        <p style={{ color: 'var(--text-secondary)' }}>The buyer group has been notified of your exclusive offer.</p>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: 12 }}>Redirecting to dashboard...</p>
      </div>
    );
  }

  return (
    <div style={{ width: '100%', minHeight: '100vh', display: 'flex', background: '#f8fafc' }}>
      
      {/* Sidebar - simplified for this view */}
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
          
          <h1 style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--text-primary)', margin: '0 0 24px' }}>Submit Custom Offer</h1>

          {/* Target Audience Overview */}
          <div style={{ background: 'linear-gradient(135deg, #eff6ff, #e0e7ff)', borderRadius: 'var(--radius-lg)', padding: 24, border: '1px solid #bfdbfe', marginBottom: 32 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--primary-blue)', fontWeight: 700, marginBottom: 16 }}>
              <Target size={20} /> Target Demand Pool
            </div>
            
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 20 }}>
              <div>
                <div style={{ fontSize: '0.8rem', color: '#1e3a8a', fontWeight: 600, textTransform: 'uppercase', marginBottom: 4 }}>Requirements</div>
                <div style={{ fontWeight: 800, color: 'var(--text-primary)', fontSize: '1.1rem' }}>{poolInfo.bhk} {poolInfo.propertyType}</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: 4 }}>
                  <MapPin size={14} /> {poolInfo.location}
                </div>
              </div>
              <div>
                <div style={{ fontSize: '0.8rem', color: '#1e3a8a', fontWeight: 600, textTransform: 'uppercase', marginBottom: 4 }}>Target Budget</div>
                <div style={{ fontWeight: 800, color: 'var(--text-primary)', fontSize: '1.1rem' }}>{poolInfo.budget}</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: 4 }}>
                  Possession by {poolInfo.possession}
                </div>
              </div>
              <div>
                <div style={{ fontSize: '0.8rem', color: '#1e3a8a', fontWeight: 600, textTransform: 'uppercase', marginBottom: 4 }}>Pool Size</div>
                <div style={{ fontWeight: 800, color: 'var(--text-primary)', fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Users size={18} color="var(--primary-blue)" /> {poolInfo.buyersJoined} / {poolInfo.buyersNeeded} Buyers
                </div>
              </div>
            </div>
          </div>

          {/* Offer Form */}
          <form onSubmit={handleSubmit} style={{ background: 'white', borderRadius: 'var(--radius-lg)', padding: 32, border: '1px solid var(--border-light)', boxShadow: 'var(--shadow-sm)' }}>
            
            <h2 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: 24, borderBottom: '1px solid var(--border-light)', paddingBottom: 12 }}>Your Proposal Details</h2>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: 8 }}>Select Project</label>
                  <select 
                    value={offerData.project}
                    onChange={e => setOfferData({...offerData, project: e.target.value})}
                    style={{ width: '100%', padding: '12px 16px', borderRadius: 8, border: '1px solid var(--border-medium)', background: '#f8fafc', fontSize: '0.95rem', outline: 'none' }}
                  >
                    <option value="green_valley">Green Valley</option>
                    <option value="skyline">Skyline Residences</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: 8 }}>Unit Configuration</label>
                  <input 
                    type="text" 
                    required
                    placeholder="e.g. 3 BHK Premium (1450 sqft)" 
                    value={offerData.unitType}
                    onChange={e => setOfferData({...offerData, unitType: e.target.value})}
                    style={{ width: '100%', padding: '12px 16px', borderRadius: 8, border: '1px solid var(--border-medium)', background: '#f8fafc', fontSize: '0.95rem', outline: 'none' }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: 8 }}>Proposed Base Price (per unit)</label>
                  <div style={{ position: 'relative' }}>
                    <Tag size={16} color="var(--text-secondary)" style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)' }} />
                    <input 
                      type="text" 
                      required
                      placeholder="e.g. ₹75 Lakhs" 
                      value={offerData.price}
                      onChange={e => setOfferData({...offerData, price: e.target.value})}
                      style={{ width: '100%', padding: '12px 16px 12px 42px', borderRadius: 8, border: '1px solid var(--border-medium)', background: '#f8fafc', fontSize: '0.95rem', outline: 'none' }}
                    />
                  </div>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: 8 }}>Offer Validity</label>
                  <select 
                    value={offerData.validityDays}
                    onChange={e => setOfferData({...offerData, validityDays: e.target.value})}
                    style={{ width: '100%', padding: '12px 16px', borderRadius: 8, border: '1px solid var(--border-medium)', background: '#f8fafc', fontSize: '0.95rem', outline: 'none' }}
                  >
                    <option value="3">3 Days</option>
                    <option value="7">7 Days</option>
                    <option value="14">14 Days</option>
                  </select>
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: 8 }}>Special Group Benefit</label>
                <input 
                  type="text" 
                  required
                  placeholder="e.g. Free Modular Kitchen + Zero Stamp Duty" 
                  value={offerData.specialBenefit}
                  onChange={e => setOfferData({...offerData, specialBenefit: e.target.value})}
                  style={{ width: '100%', padding: '12px 16px', borderRadius: 8, border: '1px solid var(--border-medium)', background: '#f8fafc', fontSize: '0.95rem', outline: 'none' }}
                />
                <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: 6 }}>This is what incentivizes the group to choose your project over others.</p>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: 8 }}>Message to Buyers (Optional)</label>
                <textarea 
                  placeholder="Pitch why your project is the best fit for their requirements..." 
                  value={offerData.message}
                  onChange={e => setOfferData({...offerData, message: e.target.value})}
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
                disabled={isSubmitting || !offerData.price || !offerData.specialBenefit}
                style={{ 
                  padding: '12px 32px', borderRadius: 'var(--radius-full)', border: 'none', 
                  background: 'var(--primary-blue)', color: 'white', fontWeight: 700, cursor: 'pointer', 
                  display: 'flex', alignItems: 'center', gap: 8,
                  opacity: (isSubmitting || !offerData.price || !offerData.specialBenefit) ? 0.7 : 1
                }}
              >
                {isSubmitting ? 'Submitting...' : 'Submit Final Offer'} <ArrowRight size={16} />
              </button>
            </div>
          </form>

        </div>
      </div>
    </div>
  );
}
