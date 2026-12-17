import React, { useState } from 'react';
import { X, PlusCircle, Car, Bike, MapPin, CheckCircle2 } from 'lucide-react';

const CreateDemandPoolModal = ({ isOpen, onClose, onPoolCreated }) => {
  const [vehicleCategory, setVehicleCategory] = useState('cars'); // 'cars' | 'bikes'
  const [modelName, setModelName] = useState('');
  const [location, setLocation] = useState('Pune & PCMC');
  const [targetBudget, setTargetBudget] = useState('₹15 Lakh - 20 Lakh');
  const [buyersNeeded, setBuyersNeeded] = useState(10);
  const [preferredTimeline, setPreferredTimeline] = useState('Within 30 Days (Diwali Festive)');
  const [isCreated, setIsCreated] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    const newPool = {
      id: `pool-${Date.now()}`,
      creator: 'You (Current Buyer)',
      creatorAvatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=150&auto=format&fit=crop',
      title: `${buyersNeeded} Buyers for ${modelName} in ${location}`,
      category: vehicleCategory,
      targetModel: modelName,
      location,
      budgetTarget: targetBudget,
      buyersNeeded: parseInt(buyersNeeded, 10),
      buyersJoined: 1,
      bidsReceived: 0,
      bestBid: 'Pending dealer bids once quorum grows',
      daysLeft: 14
    };
    if (onPoolCreated) onPoolCreated(newPool);
    setIsCreated(true);
  };

  const resetAndClose = () => {
    setIsCreated(false);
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
              <PlusCircle size={22} color="var(--primary-blue)" /> Start a Buyer Demand Pool
            </h3>
            <p style={{ margin: '4px 0 0', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              Gather interested buyers & invite authorized dealers to bid with bulk discounts
            </p>
          </div>
          <button onClick={resetAndClose} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4 }}>
            <X size={20} color="var(--text-secondary)" />
          </button>
        </div>

        {isCreated ? (
          <div style={{ padding: '32px 24px', textAlign: 'center' }}>
            <div style={{
              width: 64, height: 64, borderRadius: '50%', background: '#dcfce7',
              display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px'
            }}>
              <CheckCircle2 size={36} color="#16a34a" />
            </div>
            <h2 style={{ fontSize: '1.35rem', marginBottom: '8px' }}>Demand Pool Published! 🚀</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', margin: '0 0 20px', lineHeight: 1.5 }}>
              Your buyer collective for <strong>{modelName}</strong> is live. We've notified local community riders/drivers and registered dealerships in {location}.
            </p>

            <button className="btn-primary" style={{ width: '100%', padding: '12px' }} onClick={resetAndClose}>
              View Your Pool
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} style={{ padding: '24px' }}>
            
            {/* Category Toggle */}
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 8 }}>
              Vehicle Type
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 16 }}>
              <button
                type="button"
                onClick={() => setVehicleCategory('cars')}
                style={{
                  padding: '10px', borderRadius: 'var(--radius-md)', cursor: 'pointer',
                  border: `2px solid ${vehicleCategory === 'cars' ? 'var(--primary-blue)' : 'var(--border-medium)'}`,
                  background: vehicleCategory === 'cars' ? '#eff6ff' : 'var(--bg-surface)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                  fontWeight: 600, color: vehicleCategory === 'cars' ? 'var(--primary-blue)' : 'var(--text-primary)'
                }}
              >
                <Car size={18} /> Car / SUV / EV
              </button>

              <button
                type="button"
                onClick={() => setVehicleCategory('bikes')}
                style={{
                  padding: '10px', borderRadius: 'var(--radius-md)', cursor: 'pointer',
                  border: `2px solid ${vehicleCategory === 'bikes' ? 'var(--primary-blue)' : 'var(--border-medium)'}`,
                  background: vehicleCategory === 'bikes' ? '#eff6ff' : 'var(--bg-surface)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                  fontWeight: 600, color: vehicleCategory === 'bikes' ? 'var(--primary-blue)' : 'var(--text-primary)'
                }}
              >
                <Bike size={18} /> Bike / Scooter / EV
              </button>
            </div>

            {/* Target Model Name */}
            <div style={{ marginBottom: 16 }}>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 6 }}>
                Target Vehicle Model & Preferred Trim
              </label>
              <input
                type="text"
                required
                placeholder={vehicleCategory === 'cars' ? 'e.g. Mahindra Thar Roxx AX7L or Tata Nexon EV' : 'e.g. Royal Enfield Himalayan 450 or Ola S1 Pro'}
                value={modelName}
                onChange={(e) => setModelName(e.target.value)}
                style={{
                  width: '100%', padding: '10px 12px', borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--border-medium)', background: 'var(--bg-main)', fontSize: '0.9rem', outline: 'none'
                }}
              />
            </div>

            {/* Location */}
            <div style={{ marginBottom: 16 }}>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 6 }}>
                City / Delivery Locality
              </label>
              <div style={{
                display: 'flex', alignItems: 'center', background: 'var(--bg-main)',
                border: '1px solid var(--border-medium)', borderRadius: 'var(--radius-md)', padding: '10px 12px'
              }}>
                <MapPin size={18} color="var(--text-secondary)" style={{ marginRight: 8 }} />
                <input
                  type="text"
                  required
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  style={{ border: 'none', background: 'transparent', outline: 'none', width: '100%', fontSize: '0.9rem' }}
                />
              </div>
            </div>

            {/* Target Budget & Quorum Size */}
            <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: 12, marginBottom: 16 }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 6 }}>
                  Target Budget / On-Road
                </label>
                <input
                  type="text"
                  required
                  value={targetBudget}
                  onChange={(e) => setTargetBudget(e.target.value)}
                  style={{
                    width: '100%', padding: '10px 12px', borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border-medium)', background: 'var(--bg-main)', fontSize: '0.9rem', outline: 'none'
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 6 }}>
                  Buyers Quorum
                </label>
                <select
                  value={buyersNeeded}
                  onChange={(e) => setBuyersNeeded(e.target.value)}
                  style={{
                    width: '100%', padding: '10px 12px', borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border-medium)', background: 'var(--bg-main)', fontSize: '0.9rem', outline: 'none'
                  }}
                >
                  <option value={5}>5 Buyers (Quick Pool)</option>
                  <option value={10}>10 Buyers (Standard)</option>
                  <option value={15}>15 Buyers (Max Discount)</option>
                  <option value={25}>25+ Buyers (Mega Fleet)</option>
                </select>
              </div>
            </div>

            {/* Timeline */}
            <div style={{ marginBottom: 20 }}>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 6 }}>
                Target Delivery Window
              </label>
              <select
                value={preferredTimeline}
                onChange={(e) => setPreferredTimeline(e.target.value)}
                style={{
                  width: '100%', padding: '10px 12px', borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--border-medium)', background: 'var(--bg-main)', fontSize: '0.9rem', outline: 'none'
                }}
              >
                <option value="Immediate (Ready Stock)">Immediate (Within 7-10 Days)</option>
                <option value="Within 30 Days (Festive Month)">Within 30 Days (Festive Month)</option>
                <option value="Next Quarter Delivery">Next Quarter Delivery</option>
              </select>
            </div>

            <button type="submit" className="btn-primary" style={{ width: '100%', padding: '12px', borderRadius: 'var(--radius-md)', fontSize: '1rem', fontWeight: 600 }}>
              Launch Demand Pool
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default CreateDemandPoolModal;
