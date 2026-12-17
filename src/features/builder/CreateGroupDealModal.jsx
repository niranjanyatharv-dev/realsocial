import React, { useState } from 'react';
import { X, Sparkles, Users, DollarSign, Calendar, MapPin, Tag, CheckCircle2, Building2 } from 'lucide-react';
import { API_BASE_URL } from '../../services/api';

const CreateGroupDealModal = ({ isOpen, onClose, onDealCreated }) => {
  const [formData, setFormData] = useState({
    category: 'properties',
    title: '',
    config: '3 BHK Luxury Apartment',
    location: 'Pune',
    regularPrice: '1.20',
    groupPrice: '1.05',
    buyersNeeded: '10',
    expiryDays: '30',
    tierBenefit: 'Free Modular Kitchen & 1-Year Zero Maintenance',
    imageUrl: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=1200&auto=format&fit=crop',
    description: 'Special developer volume discount for pre-registered buyers collective.'
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    const regularP = parseFloat(formData.regularPrice) || 0;
    const groupP = parseFloat(formData.groupPrice) || 0;
    const savings = regularP > groupP ? `₹${((regularP - groupP) * 100).toFixed(0)}L Off` : 'Special Group Savings';

    const newDealPayload = {
      title: formData.title || `${formData.config} Volume Deal`,
      description: formData.description,
      config: formData.config,
      location: formData.location,
      imageUrl: formData.imageUrl,
      regularPrice: regularP,
      groupPrice: groupP,
      buyersNeeded: parseInt(formData.buyersNeeded, 10),
      expiresAt: new Date(Date.now() + parseInt(formData.expiryDays, 10) * 86400000).toISOString(),
      tiers: [
        {
          buyersRequired: parseInt(formData.buyersNeeded, 10),
          benefit: formData.tierBenefit
        }
      ]
    };

    try {
      await fetch(`${API_BASE_URL}/groups/deals`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newDealPayload)
      }).catch(() => {});
    } catch {
      // offline fallback
    }

    setIsSubmitting(false);
    setSuccess(true);

    if (onDealCreated) {
      onDealCreated({
        id: `deal_${Date.now()}`,
        ...newDealPayload,
        savings,
        buyersJoined: 1,
        daysLeft: parseInt(formData.expiryDays, 10)
      });
    }

    setTimeout(() => {
      setSuccess(false);
      onClose();
    }, 1200);
  };

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 9999,
      background: 'rgba(15, 23, 42, 0.75)', backdropFilter: 'blur(6px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px'
    }}>
      <div style={{
        background: 'var(--bg-surface)', width: '100%', maxWidth: '560px',
        borderRadius: 'var(--radius-lg)', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
        overflow: 'hidden', border: '1px solid var(--border-medium)',
        maxHeight: '90vh', display: 'flex', flexDirection: 'column'
      }}>
        {/* Header */}
        <div style={{
          padding: '20px 24px', borderBottom: '1px solid var(--border-light)',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          background: 'linear-gradient(135deg, #f8fafc, #eff6ff)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 40, height: 40, borderRadius: '10px',
              background: '#2563eb', color: 'white',
              display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}>
              <Users size={22} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 800 }}>Create Bulk Buy Deal</h3>
              <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Launch developer volume discount pool for buyers</p>
            </div>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)' }}>
            <X size={22} />
          </button>
        </div>

        {/* Content */}
        {success ? (
          <div style={{ padding: '48px 24px', textAlign: 'center' }}>
            <CheckCircle2 size={56} color="#16a34a" style={{ margin: '0 auto 16px' }} />
            <h3 style={{ fontSize: '1.3rem', fontWeight: 800, margin: '0 0 8px' }}>Group Deal Published! 🔥</h3>
            <p style={{ color: 'var(--text-secondary)', margin: 0 }}>Now live on the Bulk Buy Hub and Feed for interested buyers to join.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} style={{ padding: '24px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 16 }}>
            {/* Category */}
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: 6, color: 'var(--text-secondary)' }}>CATEGORY</label>
              <div style={{ display: 'flex', gap: 10 }}>
                {['properties', 'cars', 'bikes'].map(cat => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setFormData({ ...formData, category: cat })}
                    style={{
                      flex: 1, padding: '8px 12px', borderRadius: 'var(--radius-md)',
                      border: formData.category === cat ? '2px solid var(--primary-blue)' : '1px solid var(--border-medium)',
                      background: formData.category === cat ? '#eff6ff' : 'var(--bg-main)',
                      fontWeight: 600, fontSize: '0.85rem', cursor: 'pointer', textTransform: 'capitalize'
                    }}
                  >
                    {cat === 'properties' ? '🏢 Real Estate' : cat === 'cars' ? '🚗 Automobile' : '🏍️ Two-Wheeler'}
                  </button>
                ))}
              </div>
            </div>

            {/* Deal Title */}
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: 6, color: 'var(--text-secondary)' }}>DEAL TITLE *</label>
              <input
                type="text"
                required
                placeholder="e.g. Skyline Heights Phase 2 - 3BHK Group Deal"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                style={{
                  width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--border-medium)', background: 'var(--bg-main)',
                  fontSize: '0.9rem', outline: 'none'
                }}
              />
            </div>

            {/* Config & Location */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: 6, color: 'var(--text-secondary)' }}>SPEC / CONFIG</label>
                <input
                  type="text"
                  placeholder="3 BHK (1450 sqft)"
                  value={formData.config}
                  onChange={(e) => setFormData({ ...formData, config: e.target.value })}
                  style={{ width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-medium)', background: 'var(--bg-main)', fontSize: '0.9rem', outline: 'none' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: 6, color: 'var(--text-secondary)' }}>LOCATION</label>
                <input
                  type="text"
                  placeholder="Wakad, Pune"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  style={{ width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-medium)', background: 'var(--bg-main)', fontSize: '0.9rem', outline: 'none' }}
                />
              </div>
            </div>

            {/* Pricing (Regular vs Group) */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: 6, color: 'var(--text-secondary)' }}>STANDARD PRICE (₹ Lakh/Cr)</label>
                <input
                  type="text"
                  placeholder="₹1.20 Cr"
                  value={formData.regularPrice}
                  onChange={(e) => setFormData({ ...formData, regularPrice: e.target.value })}
                  style={{ width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-medium)', background: 'var(--bg-main)', fontSize: '0.9rem', outline: 'none' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: 6, color: '#16a34a' }}>GROUP DISCOUNT PRICE (₹)</label>
                <input
                  type="text"
                  placeholder="₹1.05 Cr"
                  value={formData.groupPrice}
                  onChange={(e) => setFormData({ ...formData, groupPrice: e.target.value })}
                  style={{ width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-md)', border: '2px solid #16a34a', background: '#f0fdf4', fontSize: '0.9rem', fontWeight: 700, outline: 'none', color: '#166534' }}
                />
              </div>
            </div>

            {/* Quorum Target & Expiry */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: 6, color: 'var(--text-secondary)' }}>MIN BUYERS NEEDED</label>
                <input
                  type="number"
                  min="2"
                  max="100"
                  value={formData.buyersNeeded}
                  onChange={(e) => setFormData({ ...formData, buyersNeeded: e.target.value })}
                  style={{ width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-medium)', background: 'var(--bg-main)', fontSize: '0.9rem', outline: 'none' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: 6, color: 'var(--text-secondary)' }}>POOL DURATION (Days)</label>
                <input
                  type="number"
                  min="3"
                  max="90"
                  value={formData.expiryDays}
                  onChange={(e) => setFormData({ ...formData, expiryDays: e.target.value })}
                  style={{ width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-medium)', background: 'var(--bg-main)', fontSize: '0.9rem', outline: 'none' }}
                />
              </div>
            </div>

            {/* Tier Perk Benefit */}
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: 6, color: 'var(--text-secondary)' }}>TIER BENEFIT / FREEBIE</label>
              <input
                type="text"
                placeholder="e.g. Free Modular Kitchen + 1-Year Maintenance"
                value={formData.tierBenefit}
                onChange={(e) => setFormData({ ...formData, tierBenefit: e.target.value })}
                style={{ width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-medium)', background: 'var(--bg-main)', fontSize: '0.9rem', outline: 'none' }}
              />
            </div>

            {/* Submit CTA */}
            <div style={{ display: 'flex', gap: 12, marginTop: 12, borderTop: '1px solid var(--border-light)', paddingTop: 16 }}>
              <button
                type="button"
                onClick={onClose}
                className="btn-secondary"
                style={{ flex: 1, padding: '12px' }}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="btn-primary"
                style={{ flex: 1.5, padding: '12px', background: '#16a34a', border: 'none', fontWeight: 700 }}
              >
                {isSubmitting ? 'Publishing Deal...' : 'Publish Group Deal 🚀'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default CreateGroupDealModal;
