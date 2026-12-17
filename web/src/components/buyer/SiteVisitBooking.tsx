'use client';

import React, { useState } from 'react';
import { Calendar, Clock, Users, Car, CheckCircle, X, AlertTriangle, MessageSquare } from 'lucide-react';

const SiteVisitBooking = ({ isOpen, onClose, projectName }: { isOpen: boolean, onClose: () => void, projectName: string }) => {
  const [step, setStep] = useState(1); // 1: Form, 2: Confirmed, 3: Completed/Feedback

  const [formData, setFormData] = useState({
    date: '',
    time: '',
    visitors: 1,
    pickup: false
  });

  if (!isOpen) return null;

  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, 
      background: 'rgba(0,0,0,0.5)', zIndex: 1000, 
      display: 'flex', alignItems: 'flex-end', justifyContent: 'center'
    }}>
      <div style={{
        background: 'var(--bg-surface)', width: '100%', maxWidth: '500px', 
        borderTopLeftRadius: 'var(--radius-lg)', borderTopRightRadius: 'var(--radius-lg)',
        padding: '24px', position: 'relative',
        boxShadow: '0 -4px 20px rgba(0,0,0,0.1)'
      }}>
        
        <button onClick={onClose} style={{ position: 'absolute', top: 16, right: 16, background: 'none', border: 'none', cursor: 'pointer' }}>
          <X size={24} color="var(--text-secondary)" />
        </button>

        {step === 1 && (
          <div>
            <h2 style={{ fontSize: '1.25rem', marginBottom: '8px' }}>Schedule Site Visit</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '24px' }}>{projectName}</p>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.85rem', fontWeight: 600, marginBottom: 8 }}><Calendar size={16}/> Date</label>
                <input type="date" value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} style={{ width: '100%', padding: '12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-medium)', background: 'var(--bg-main)' }} />
              </div>
              
              <div>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.85rem', fontWeight: 600, marginBottom: 8 }}><Clock size={16}/> Time</label>
                <input type="time" value={formData.time} onChange={e => setFormData({...formData, time: e.target.value})} style={{ width: '100%', padding: '12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-medium)', background: 'var(--bg-main)' }} />
              </div>
              
              <div>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.85rem', fontWeight: 600, marginBottom: 8 }}><Users size={16}/> Number of Visitors</label>
                <select value={formData.visitors} onChange={e => setFormData({...formData, visitors: e.target.value})} style={{ width: '100%', padding: '12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-medium)', background: 'var(--bg-main)' }}>
                  <option value={1}>1 Person</option>
                  <option value={2}>2 People</option>
                  <option value={3}>3 People</option>
                  <option value={4}>4+ People</option>
                </select>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '16px', background: 'var(--bg-main)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-medium)' }}>
                <input type="checkbox" id="pickup" checked={formData.pickup} onChange={e => setFormData({...formData, pickup: e.target.checked})} style={{ width: 18, height: 18 }} />
                <label htmlFor="pickup" style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 1, cursor: 'pointer' }}><Car size={18} color="var(--primary-blue)" /> Require Cab Pickup?</label>
              </div>

              <button className="btn-primary" style={{ width: '100%', marginTop: '8px' }} onClick={() => setStep(2)}>
                Confirm Booking
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div style={{ textAlign: 'center', padding: '24px 0' }}>
            <CheckCircle size={64} color="#16a34a" style={{ marginBottom: '16px' }} />
            <h2 style={{ fontSize: '1.5rem', marginBottom: '8px' }}>Booking Confirmed!</h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '24px', lineHeight: 1.5 }}>
              Your visit to <strong>{projectName}</strong> is scheduled for<br/>
              <strong>{formData.date || 'Tomorrow'}</strong> at <strong>{formData.time || '10:00 AM'}</strong>.<br/>
              The builder has been notified.
            </p>
            
            <div style={{ background: '#fef9c3', borderLeft: '4px solid #eab308', padding: '12px', borderRadius: '0 4px 4px 0', display: 'flex', alignItems: 'flex-start', gap: 12, marginBottom: '32px', textAlign: 'left' }}>
              <AlertTriangle size={20} color="#a16207" style={{ flexShrink: 0 }} />
              <span style={{ fontSize: '0.85rem', color: '#854d0e' }}><strong>Reminder:</strong> You will receive a notification 2 hours prior to your visit. Please carry a valid ID.</span>
            </div>

            <div style={{ display: 'flex', gap: '12px' }}>
              <button className="btn-secondary" style={{ flex: 1 }} onClick={() => setStep(1)}>Reschedule</button>
              <button className="btn-secondary" style={{ flex: 1, color: '#dc2626' }} onClick={onClose}>Cancel</button>
            </div>
            
            <button style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', textDecoration: 'underline', marginTop: '24px', cursor: 'pointer', fontSize: '0.85rem' }} onClick={() => setStep(3)}>
              (Dev: Simulate Visit Completion)
            </button>
          </div>
        )}

        {step === 3 && (
          <div style={{ textAlign: 'center', padding: '16px 0' }}>
            <h2 style={{ fontSize: '1.25rem', marginBottom: '8px' }}>How was your visit?</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '24px' }}>Please provide feedback on your site visit to {projectName}.</p>
            
            <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginBottom: '24px' }}>
              {[1,2,3,4,5].map(star => (
                <button key={star} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>
                  <StarIcon filled={star <= 4} />
                </button>
              ))}
            </div>

            <textarea 
              placeholder="What did you like or dislike about the property and the builder's presentation?"
              style={{ width: '100%', height: '100px', padding: '12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-medium)', background: 'var(--bg-main)', resize: 'none', outline: 'none', marginBottom: '16px', fontSize: '0.9rem' }}
            ></textarea>

            <button className="btn-primary" style={{ width: '100%' }} onClick={onClose}>
              Submit Feedback
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

const StarIcon = ({ filled }) => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill={filled ? "#eab308" : "none"} stroke={filled ? "#eab308" : "var(--text-secondary)"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
  </svg>
);

export default SiteVisitBooking;
