'use client';

import React, { useState, useEffect } from 'react';
import { X, CheckCircle2, FileText } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

interface ServiceQuoteModalProps {
  isOpen: boolean;
  onClose: () => void;
  providerName: string;
  providerCategory?: string;
}

export const ServiceQuoteModal = ({
  isOpen,
  onClose,
  providerName,
  providerCategory
}: ServiceQuoteModalProps) => {
  const { currentUser } = useAuth();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [requirement, setRequirement] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setSubmitted(false);
      setName(currentUser && currentUser.role !== 'guest' ? currentUser.full_name || '' : '');
      setRequirement('');
    }
  }, [isOpen, currentUser]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      zIndex: 9999,
      background: 'rgba(15, 23, 42, 0.6)',
      backdropFilter: 'blur(4px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 16
    }}>
      <div style={{
        background: 'white',
        borderRadius: 18,
        width: '100%',
        maxWidth: 460,
        overflow: 'hidden',
        boxShadow: '0 20px 30px -10px rgba(0,0,0,0.22)',
        border: '1px solid #e2e8f0'
      }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <FileText size={18} color="#2563eb" />
            <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 800, color: '#0f172a' }}>Request Service Quote</h3>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}>
            <X size={20} />
          </button>
        </div>

        {submitted ? (
          <div style={{ padding: 28, textAlign: 'center' }}>
            <div style={{ width: 56, height: 56, borderRadius: '50%', background: '#dcfce7', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 14px' }}>
              <CheckCircle2 size={30} color="#16a34a" />
            </div>
            <h4 style={{ margin: '0 0 8px', fontSize: '1.15rem', fontWeight: 800, color: '#0f172a' }}>Quote Request Sent!</h4>
            <p style={{ margin: '0 0 20px', fontSize: '0.88rem', color: '#64748b', lineHeight: 1.5 }}>
              <strong>{providerName}</strong> has received your request and will contact you shortly with an estimate.
            </p>
            <button
              onClick={onClose}
              style={{ width: '100%', background: '#2563eb', color: 'white', border: 'none', padding: '11px', borderRadius: 10, fontWeight: 700, cursor: 'pointer' }}
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ background: '#f8fafc', padding: '10px 12px', borderRadius: 10, border: '1px solid #e2e8f0', fontSize: '0.84rem' }}>
              <strong style={{ color: '#0f172a' }}>{providerName}</strong>
              {providerCategory && <span style={{ color: '#64748b' }}> • {providerCategory}</span>}
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#334155', marginBottom: 4 }}>Your Name *</label>
              <input
                type="text"
                required
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="Enter your full name"
                style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid #cbd5e1', fontSize: '0.9rem' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#334155', marginBottom: 4 }}>Phone Number *</label>
              <input
                type="tel"
                required
                value={phone}
                onChange={e => setPhone(e.target.value)}
                placeholder="+91 98000 00000"
                style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid #cbd5e1', fontSize: '0.9rem' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#334155', marginBottom: 4 }}>Requirement Details *</label>
              <textarea
                rows={3}
                required
                value={requirement}
                onChange={e => setRequirement(e.target.value)}
                placeholder="Briefly describe what you need (e.g., 3 BHK interior package, home loan pre-approval, legal RERA review)..."
                style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid #cbd5e1', fontSize: '0.9rem', fontFamily: 'inherit' }}
              />
            </div>

            <button
              type="submit"
              style={{ width: '100%', background: '#2563eb', color: 'white', border: 'none', padding: '12px', borderRadius: 10, fontWeight: 700, fontSize: '0.92rem', cursor: 'pointer' }}
            >
              Send Quote Request
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
