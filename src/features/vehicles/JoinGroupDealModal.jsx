import React, { useState } from 'react';
import { X, Users, CheckCircle2, Sparkles } from 'lucide-react';

const JoinGroupDealModal = ({ isOpen, onClose, deal, onJoinedSuccess }) => {
  const [selectedVariant, setSelectedVariant] = useState(deal?.variants ? deal.variants[0]?.name : 'Standard Top Spec');
  const [selectedColor, setSelectedColor] = useState('Stealth Black');
  const [needFinancing, setNeedFinancing] = useState(true);
  const [needExchange, setNeedExchange] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  if (!isOpen || !deal) return null;

  const handleJoin = (e) => {
    e.preventDefault();
    setIsSuccess(true);
    if (onJoinedSuccess) onJoinedSuccess(deal.id);
  };

  const resetAndClose = () => {
    setIsSuccess(false);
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
        background: 'var(--bg-surface)', borderRadius: 'var(--radius-lg)',
        width: '100%', maxWidth: '520px', maxHeight: '90vh', overflowY: 'auto',
        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)', border: '1px solid var(--border-light)'
      }}>
        
        {/* Header */}
        <div style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          padding: '20px 24px', borderBottom: '1px solid var(--border-light)'
        }}>
          <div>
            <h3 style={{ fontSize: '1.25rem', margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Users size={22} color="var(--primary-blue)" /> Join Vehicle Bulk Buy Pool
            </h3>
            <p style={{ margin: '4px 0 0', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              Lock in verified group tier savings with zero commitment risk
            </p>
          </div>
          <button onClick={resetAndClose} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4 }}>
            <X size={20} color="var(--text-secondary)" />
          </button>
        </div>

        {isSuccess ? (
          <div style={{ padding: '32px 24px', textAlign: 'center' }}>
            <div style={{
              width: 64, height: 64, borderRadius: '50%', background: '#dcfce7',
              display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px'
            }}>
              <CheckCircle2 size={36} color="#16a34a" />
            </div>
            <h2 style={{ fontSize: '1.35rem', marginBottom: '8px' }}>You’re In the Bulk Buy Pool! 🎉</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', margin: '0 0 20px', lineHeight: 1.5 }}>
              Your spot in the <strong>{deal.title}</strong> is reserved. When the remaining members join or the timer ends, you receive an authorized dealer allocation token.
            </p>

            <div style={{
              background: 'linear-gradient(135deg, #eff6ff, #f0fdf4)', border: '1px solid #bfdbfe',
              borderRadius: 'var(--radius-md)', padding: '16px', textAlign: 'left', marginBottom: '24px'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#1d4ed8', fontWeight: 700, fontSize: '0.95rem', marginBottom: 12 }}>
                <Sparkles size={18} /> Group Deal Unlocked Benefits
              </div>
              <ul style={{ margin: 0, paddingLeft: 20, fontSize: '0.85rem', color: '#1e293b', display: 'flex', flexDirection: 'column', gap: 6 }}>
                <li><strong>{deal.savings}</strong> off dealer on-road price</li>
                <li>Zero waiting list VIP allocation queue</li>
                <li>Free door-to-door test drive & final handover ceremony</li>
                {needFinancing && <li>Special 7.9% Group Interest Rate pre-approved</li>}
              </ul>
            </div>

            <button className="btn-primary" style={{ width: '100%', padding: '12px' }} onClick={resetAndClose}>
              View Pool Status
            </button>
          </div>
        ) : (
          <form onSubmit={handleJoin} style={{ padding: '24px' }}>
            
            {/* Deal Snapshot Card */}
            <div style={{
              background: 'var(--bg-main)', border: '1px solid var(--border-medium)',
              borderRadius: 'var(--radius-md)', padding: '14px', marginBottom: 20
            }}>
              <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 10 }}>
                <img src={deal.img} alt={deal.title} style={{ width: 80, height: 55, borderRadius: 8, objectFit: 'cover' }} />
                <div>
                  <h4 style={{ margin: 0, fontSize: '0.95rem' }}>{deal.title}</h4>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>By {deal.dealer}</div>
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border-light)', paddingTop: 10 }}>
                <div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', textDecoration: 'line-through' }}>{deal.regularPrice}</span>
                  <div style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--primary-blue)' }}>{deal.groupPrice}</div>
                </div>
                <div style={{ background: '#dcfce7', color: '#166534', padding: '4px 10px', borderRadius: 999, fontSize: '0.75rem', fontWeight: 700 }}>
                  Save {deal.savings}
                </div>
              </div>
            </div>

            {/* Current Quorum Tracker */}
            <div style={{ marginBottom: 20 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: 6 }}>
                <span style={{ fontWeight: 600 }}>Pool Progress</span>
                <span style={{ color: 'var(--primary-blue)', fontWeight: 700 }}>
                  {deal.buyersJoined} / {deal.buyersNeeded} Buyers Joined
                </span>
              </div>
              <div style={{ width: '100%', height: 8, background: '#e2e8f0', borderRadius: 999, overflow: 'hidden' }}>
                <div style={{
                  width: `${(deal.buyersJoined / deal.buyersNeeded) * 100}%`,
                  height: '100%', background: 'linear-gradient(90deg, #3b82f6, #10b981)', borderRadius: 999
                }} />
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: 4 }}>
                Only {deal.buyersNeeded - deal.buyersJoined} more buyers needed to unlock maximum tier!
              </div>
            </div>

            {/* Variant / Trim Selector */}
            <div style={{ marginBottom: 16 }}>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 6 }}>
                Preferred Trim / Variant
              </label>
              <select
                value={selectedVariant}
                onChange={(e) => setSelectedVariant(e.target.value)}
                style={{
                  width: '100%', padding: '10px 12px', borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--border-medium)', background: 'var(--bg-main)', fontSize: '0.9rem', outline: 'none'
                }}
              >
                <option value="Top-spec Automatic with Sunroof">Top-spec Automatic with Sunroof / Skyroof</option>
                <option value="Mid-spec Manual">Mid-spec Manual (Value for Money)</option>
                <option value="Base Edition">Base Edition</option>
              </select>
            </div>

            {/* Color Preference */}
            <div style={{ marginBottom: 20 }}>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 8 }}>
                Preferred Exterior Color
              </label>
              <div style={{ display: 'flex', gap: 10 }}>
                {['Stealth Black', 'Everest White', 'Deep Green', 'Sunrise Blue'].map(col => (
                  <button
                    type="button"
                    key={col}
                    onClick={() => setSelectedColor(col)}
                    style={{
                      flex: 1, padding: '8px 4px', borderRadius: 'var(--radius-sm)',
                      fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer',
                      border: `1px solid ${selectedColor === col ? 'var(--primary-blue)' : 'var(--border-medium)'}`,
                      background: selectedColor === col ? '#eff6ff' : 'var(--bg-surface)',
                      color: selectedColor === col ? 'var(--primary-blue)' : 'var(--text-primary)'
                    }}
                  >
                    {col}
                  </button>
                ))}
              </div>
            </div>

            {/* Value-Add Checkboxes */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 24 }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: '0.85rem', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={needFinancing}
                  onChange={(e) => setNeedFinancing(e.target.checked)}
                  style={{ width: 16, height: 16, accentColor: 'var(--primary-blue)' }}
                />
                <span>Include pre-approved <strong>Group Vehicle Loan</strong> (Lower ROI & Zero Processing Fee)</span>
              </label>

              <label style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: '0.85rem', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={needExchange}
                  onChange={(e) => setNeedExchange(e.target.checked)}
                  style={{ width: 16, height: 16, accentColor: 'var(--primary-blue)' }}
                />
                <span>I have an existing car/bike to exchange for bonus exchange loyalty bonus</span>
              </label>
            </div>

            <button type="submit" className="btn-primary" style={{ width: '100%', padding: '12px', borderRadius: 'var(--radius-md)', fontSize: '1rem', fontWeight: 600 }}>
              Join Group Deal (Zero Obligation)
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default JoinGroupDealModal;
