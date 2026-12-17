"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { X, Users, CheckCircle2, Sparkles } from 'lucide-react';
import { API_BASE_URL } from '@/config/api';
import { useAuth } from '@/contexts/AuthContext';

interface JoinGroupDealModalProps {
  isOpen: boolean;
  onClose: () => void;
  deal: any;
  onJoinedSuccess?: (dealId: string, alreadyJoined?: boolean) => void;
}

export const JoinGroupDealModal = ({ isOpen, onClose, deal, onJoinedSuccess }: JoinGroupDealModalProps) => {
  const router = useRouter();
  const { currentUser } = useAuth();
  const isBikeDeal = deal?.category === 'bikes';
  const variantOptions = isBikeDeal
    ? ['Top / Long Range Edition', 'Standard Variant', 'Pro Connect Trim']
    : ['Top Spec / Fully Loaded', 'Mid-tier / Value Variant', 'Base / Standard Variant'];

  const [selectedVariant, setSelectedVariant] = useState(variantOptions[0]);
  const [selectedColor, setSelectedColor] = useState('Pearl White');
  const [needFinancing, setNeedFinancing] = useState(true);
  const [needExchange, setNeedExchange] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [alreadyJoinedNote, setAlreadyJoinedNote] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [joinError, setJoinError] = useState('');

  useEffect(() => {
    if (isOpen && deal) {
      setIsSuccess(false);
      setAlreadyJoinedNote(false);
      setJoinError('');
      setSelectedVariant(deal?.variants?.[0]?.name || (deal?.category === 'bikes' ? 'Top / Long Range Edition' : 'Top Spec / Fully Loaded'));
    }
  }, [isOpen, deal?.id]);

  if (!isOpen || !deal) return null;

  const isLiveDbDeal = Boolean(deal.isLive || /^[0-9a-f-]{36}$/i.test(String(deal.id)));

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser?.id || currentUser.role === 'guest') {
      router.push('/login?redirect=/bulk-buy');
      return;
    }

    setJoinError('');
    setIsSubmitting(true);
    try {
      if (isLiveDbDeal) {
        const res = await fetch(`${API_BASE_URL}/api/v1/groups/deals/${deal.id}/join`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId: currentUser.id,
            preferredUnit: `${selectedVariant} • ${selectedColor}`,
            purpose: needFinancing ? 'Financing Requested' : 'Self Purchase',
            timeline: needExchange ? 'With Vehicle Exchange' : 'Standard Delivery'
          })
        });
        const json = await res.json();
        if (!res.ok || json.status !== 'success') {
          setJoinError(json.message || 'Could not join this bulk buy pool.');
          return;
        }
        const wasAlreadyJoined = Boolean(json.alreadyJoined);
        setAlreadyJoinedNote(wasAlreadyJoined);
        setIsSuccess(true);
        if (onJoinedSuccess) onJoinedSuccess(deal.id, wasAlreadyJoined);
      } else {
        setIsSuccess(true);
        if (onJoinedSuccess) onJoinedSuccess(deal.id, false);
      }
    } catch {
      setJoinError('Network error while joining bulk buy pool.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetAndClose = () => {
    setIsSuccess(false);
    setAlreadyJoinedNote(false);
    setJoinError('');
    onClose();
  };

  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
      background: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(6px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      zIndex: 9999, padding: '16px'
    }}>
      <div style={{
        background: 'var(--bg-surface, #ffffff)', borderRadius: '16px',
        width: '100%', maxWidth: '520px', maxHeight: '90vh', overflowY: 'auto',
        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)', border: '1px solid var(--border-light, #e2e8f0)'
      }}>
        
        {/* Header */}
        <div style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          padding: '20px 24px', borderBottom: '1px solid var(--border-light, #e2e8f0)'
        }}>
          <div>
            <h3 style={{ fontSize: '1.25rem', margin: 0, display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700 }}>
              <Users size={22} color="var(--primary-blue, #2563eb)" /> Join Vehicle Bulk Buy Pool
            </h3>
            <p style={{ margin: '4px 0 0', fontSize: '0.85rem', color: 'var(--text-secondary, #64748b)' }}>
              Lock in verified group tier savings with zero commitment risk
            </p>
          </div>
          <button onClick={resetAndClose} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4 }}>
            <X size={20} color="var(--text-secondary, #64748b)" />
          </button>
        </div>

        {/* Content */}
        {isSuccess ? (
          <div style={{ padding: '36px 24px', textAlign: 'center' }}>
            <div style={{
              width: 64, height: 64, borderRadius: '50%', background: '#dcfce7',
              display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px'
            }}>
              <CheckCircle2 size={36} color="#16a34a" />
            </div>
            <h2 style={{ fontSize: '1.35rem', marginBottom: '8px', fontWeight: 800 }}>
              {alreadyJoinedNote ? 'Already Joined This Pool ✓' : 'You’re In the Bulk Buy Pool! 🎉'}
            </h2>
            <p style={{ color: 'var(--text-secondary, #64748b)', fontSize: '0.9rem', lineHeight: 1.5, marginBottom: '20px' }}>
              Your interest is registered for <strong>{deal.title}</strong>. As soon as quorum reaches target, the authorized dealer will dispatch exclusive booking vouchers directly to you.
            </p>

            <div style={{ background: '#f8fafc', padding: '14px', borderRadius: '12px', textAlign: 'left', marginBottom: '24px', border: '1px dashed #cbd5e1' }}>
              <div style={{ fontSize: '0.85rem', fontWeight: 600, color: '#334155', marginBottom: 4 }}>Locked Tier Perks:</div>
              <ul style={{ margin: 0, paddingLeft: 18, fontSize: '0.8rem', color: '#64748b', lineHeight: 1.6 }}>
                <li>{deal.savings} locked discount</li>
                {deal.perks && deal.perks.map((p: string, idx: number) => <li key={idx}>{p}</li>)}
              </ul>
            </div>

            <button
              onClick={resetAndClose}
              style={{
                width: '100%', background: 'var(--primary-blue, #2563eb)', color: 'white',
                border: 'none', padding: '12px', borderRadius: '10px', fontWeight: 600,
                cursor: 'pointer', fontSize: '0.95rem'
              }}
            >
              Done & Return to Bulk Hub
            </button>
          </div>
        ) : (
          <form onSubmit={handleJoin} style={{ padding: '24px' }}>
            {/* Deal Snapshot */}
            <div style={{
              display: 'flex', gap: 14, background: '#f8fafc',
              padding: '12px', borderRadius: '12px', marginBottom: '20px',
              border: '1px solid #f1f5f9'
            }}>
              <img
                src={deal.img || 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?q=80&w=1200&auto=format&fit=crop'}
                alt={deal.title}
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = isBikeDeal
                    ? 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?q=80&w=1200&auto=format&fit=crop'
                    : 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?q=80&w=1200&auto=format&fit=crop';
                }}
                style={{ width: 84, height: 64, objectFit: 'cover', borderRadius: '8px' }}
              />
              <div style={{ flex: 1 }}>
                <h4 style={{ margin: '0 0 4px', fontSize: '0.92rem', fontWeight: 700 }}>{deal.title}</h4>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary, #64748b)' }}>{deal.dealer}</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4 }}>
                  <span style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--primary-blue, #2563eb)' }}>{deal.groupPrice}</span>
                  <span style={{ fontSize: '0.75rem', background: '#dcfce7', color: '#166534', padding: '1px 6px', borderRadius: 4, fontWeight: 700 }}>
                    Save {deal.savings}
                  </span>
                </div>
              </div>
            </div>

            {/* Select Variant */}
            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 6 }}>
                Select Preferred Variant
              </label>
              <select
                value={selectedVariant}
                onChange={(e) => setSelectedVariant(e.target.value)}
                style={{
                  width: '100%', padding: '10px 12px', borderRadius: '8px',
                  border: '1px solid var(--border-medium, #cbd5e1)', fontSize: '0.88rem', background: 'white'
                }}
              >
                {variantOptions.map(opt => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>

            {/* Color Preference */}
            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 6 }}>
                Preferred Color Family
              </label>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {['Stealth Black', 'Everest White', 'Deep Red / Blue', 'Battleship Grey'].map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setSelectedColor(c)}
                    style={{
                      padding: '6px 12px', borderRadius: '8px', fontSize: '0.8rem',
                      border: selectedColor === c ? '2px solid var(--primary-blue, #2563eb)' : '1px solid #e2e8f0',
                      background: selectedColor === c ? '#eff6ff' : 'white',
                      fontWeight: selectedColor === c ? 700 : 500, cursor: 'pointer'
                    }}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            {/* Financing & Exchange Checkboxes */}
            <div style={{ marginBottom: '20px', display: 'flex', flexDirection: 'column', gap: 10 }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.85rem', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={needFinancing}
                  onChange={(e) => setNeedFinancing(e.target.checked)}
                />
                <span>Request pre-approved bulk loan interest rates (7.99% p.a.)</span>
              </label>

              <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.85rem', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={needExchange}
                  onChange={(e) => setNeedExchange(e.target.checked)}
                />
                <span>Include old vehicle exchange bonus (Additional ₹30,000 corporate top-up)</span>
              </label>
            </div>

            <div style={{ background: '#f0fdf4', padding: '12px', borderRadius: '8px', border: '1px solid #bbf7d0', marginBottom: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.8rem', fontWeight: 700, color: '#166534' }}>
                <Sparkles size={15} /> 100% Refundable & Zero Obligation
              </div>
              <p style={{ margin: '4px 0 0', fontSize: '0.75rem', color: '#166534' }}>
                Joining the pool adds to collective buyer leverage. Deal is finalized at showroom upon physical delivery inspection.
              </p>
            </div>

            {joinError && (
              <div style={{ marginBottom: 14, padding: '10px 12px', borderRadius: 8, background: '#fef2f2', color: '#dc2626', fontSize: '0.84rem', fontWeight: 600 }}>
                {joinError}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              style={{
                width: '100%', background: 'var(--primary-blue, #2563eb)', color: 'white',
                border: 'none', padding: '12px', borderRadius: '10px', fontWeight: 700,
                cursor: isSubmitting ? 'wait' : 'pointer', fontSize: '0.95rem', boxShadow: '0 4px 12px rgba(37, 99, 235, 0.25)',
                opacity: isSubmitting ? 0.75 : 1
              }}
            >
              {isSubmitting ? 'Joining Bulk Pool...' : `Confirm & Join Bulk Pool (${deal.buyersJoined + 1} of ${deal.buyersNeeded})`}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

