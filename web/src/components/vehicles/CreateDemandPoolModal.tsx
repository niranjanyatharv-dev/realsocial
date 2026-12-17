"use client";

import React, { useState } from 'react';
import { X, PlusCircle, Car, Bike, MapPin, CheckCircle2 } from 'lucide-react';

interface CreateDemandPoolModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPoolCreated?: (pool: any) => void;
}

export const CreateDemandPoolModal = ({ isOpen, onClose, onPoolCreated }: CreateDemandPoolModalProps) => {
  const [vehicleCategory, setVehicleCategory] = useState<'cars' | 'bikes'>('cars');
  const [modelName, setModelName] = useState('');
  const [location, setLocation] = useState('Pune & PCMC');
  const [targetBudget, setTargetBudget] = useState('₹15 Lakh - 20 Lakh');
  const [buyersNeeded, setBuyersNeeded] = useState(10);
  const [preferredTimeline, setPreferredTimeline] = useState('Within 30 Days (Festive Batch)');
  const [isCreated, setIsCreated] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newPool = {
      id: `pool-${Date.now()}`,
      creator: 'You (Current Buyer)',
      creatorAvatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=150&auto=format&fit=crop',
      title: `${buyersNeeded} Buyers for ${modelName || 'Vehicle Demand'} in ${location}`,
      category: vehicleCategory,
      targetModel: modelName || 'Custom Vehicle Model',
      location,
      budgetTarget: targetBudget,
      buyersNeeded: Number(buyersNeeded) || 10,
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
              <PlusCircle size={22} color="var(--primary-blue, #2563eb)" /> Start Buyer Demand Pool
            </h3>
            <p style={{ margin: '4px 0 0', fontSize: '0.85rem', color: 'var(--text-secondary, #64748b)' }}>
              Gather interested buyers & invite authorized dealers to bid with bulk discounts
            </p>
          </div>
          <button onClick={resetAndClose} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4 }}>
            <X size={20} color="var(--text-secondary, #64748b)" />
          </button>
        </div>

        {/* Content */}
        {isCreated ? (
          <div style={{ padding: '36px 24px', textAlign: 'center' }}>
            <div style={{
              width: 64, height: 64, borderRadius: '50%', background: '#dcfce7',
              display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px'
            }}>
              <CheckCircle2 size={36} color="#16a34a" />
            </div>
            <h2 style={{ fontSize: '1.35rem', marginBottom: '8px', fontWeight: 800 }}>Pool Created & Broadcasted! 🚀</h2>
            <p style={{ color: 'var(--text-secondary, #64748b)', fontSize: '0.9rem', lineHeight: 1.5, marginBottom: '20px' }}>
              Your buyer pool for <strong>{modelName}</strong> is now live on the automotive feed. RealSocial will notify regional certified dealers once 5+ buyers join.
            </p>
            <button
              onClick={resetAndClose}
              style={{
                width: '100%', background: 'var(--primary-blue, #2563eb)', color: 'white',
                border: 'none', padding: '12px', borderRadius: '10px', fontWeight: 600,
                cursor: 'pointer', fontSize: '0.95rem'
              }}
            >
              Back to Bulk Buy Hub
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} style={{ padding: '24px' }}>
            
            {/* Category Toggle */}
            <div style={{ marginBottom: '18px' }}>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 8 }}>
                Vehicle Type
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <button
                  type="button"
                  onClick={() => setVehicleCategory('cars')}
                  style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                    padding: '10px', borderRadius: '10px',
                    border: vehicleCategory === 'cars' ? '2px solid var(--primary-blue, #2563eb)' : '1px solid #e2e8f0',
                    background: vehicleCategory === 'cars' ? '#eff6ff' : 'white',
                    fontWeight: 600, cursor: 'pointer'
                  }}
                >
                  <Car size={18} color={vehicleCategory === 'cars' ? 'var(--primary-blue, #2563eb)' : '#64748b'} />
                  Cars & SUVs
                </button>

                <button
                  type="button"
                  onClick={() => setVehicleCategory('bikes')}
                  style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                    padding: '10px', borderRadius: '10px',
                    border: vehicleCategory === 'bikes' ? '2px solid var(--primary-blue, #2563eb)' : '1px solid #e2e8f0',
                    background: vehicleCategory === 'bikes' ? '#eff6ff' : 'white',
                    fontWeight: 600, cursor: 'pointer'
                  }}
                >
                  <Bike size={18} color={vehicleCategory === 'bikes' ? 'var(--primary-blue, #2563eb)' : '#64748b'} />
                  Bikes & EV
                </button>
              </div>
            </div>

            {/* Target Model */}
            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 6 }}>
                Target Car / Bike Model & Make *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Mahindra XUV700 AX7L or Royal Enfield Himalayan 450"
                value={modelName}
                onChange={(e) => setModelName(e.target.value)}
                style={{
                  width: '100%', padding: '10px 14px', borderRadius: '8px',
                  border: '1px solid var(--border-medium, #cbd5e1)', fontSize: '0.9rem'
                }}
              />
            </div>

            {/* Target Location */}
            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 6 }}>
                Region / City
              </label>
              <input
                type="text"
                placeholder="e.g. Pune, Mumbai, Bengaluru"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                style={{
                  width: '100%', padding: '10px 14px', borderRadius: '8px',
                  border: '1px solid var(--border-medium, #cbd5e1)', fontSize: '0.9rem'
                }}
              />
            </div>

            {/* Target Quorum */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 6 }}>
                  Target Buyer Quorum
                </label>
                <select
                  value={buyersNeeded}
                  onChange={(e) => setBuyersNeeded(Number(e.target.value))}
                  style={{
                    width: '100%', padding: '10px', borderRadius: '8px',
                    border: '1px solid var(--border-medium, #cbd5e1)', fontSize: '0.88rem', background: 'white'
                  }}
                >
                  <option value={5}>5 Buyers (Standard)</option>
                  <option value={10}>10 Buyers (Tier 2 Discount)</option>
                  <option value={20}>20 Buyers (Fleet Wholesale)</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 6 }}>
                  Estimated Price Range
                </label>
                <input
                  type="text"
                  placeholder="e.g. ₹15 - 20L"
                  value={targetBudget}
                  onChange={(e) => setTargetBudget(e.target.value)}
                  style={{
                    width: '100%', padding: '10px', borderRadius: '8px',
                    border: '1px solid var(--border-medium, #cbd5e1)', fontSize: '0.88rem'
                  }}
                />
              </div>
            </div>

            <button
              type="submit"
              style={{
                width: '100%', background: 'var(--primary-blue, #2563eb)', color: 'white',
                border: 'none', padding: '12px', borderRadius: '10px', fontWeight: 700,
                cursor: 'pointer', fontSize: '0.95rem', marginTop: '10px',
                boxShadow: '0 4px 12px rgba(37, 99, 235, 0.25)'
              }}
            >
              Publish Buyer Demand Pool
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

