"use client";

import React, { useState } from 'react';
import { X, Calendar, MapPin, CheckCircle2, Car, FileText } from 'lucide-react';
import { API_BASE_URL } from '@/config/api';
import { useAuth } from '@/contexts/AuthContext';

interface TestDriveModalProps {
  isOpen: boolean;
  onClose: () => void;
  vehicle: any;
}

export const TestDriveModal = ({ isOpen, onClose, vehicle }: TestDriveModalProps) => {
  const { currentUser } = useAuth();
  const [driveType, setDriveType] = useState<'doorstep' | 'showroom'>('doorstep');
  const [timeSlot, setTimeSlot] = useState('11:00 AM - 12:30 PM');
  const [licenseNumber, setLicenseNumber] = useState('');
  const [address, setAddress] = useState('Plot 42, Hinjewadi Phase 1, Pune');
  const [isBooked, setIsBooked] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bookingError, setBookingError] = useState('');

  if (!isOpen || !vehicle) return null;

  const timeSlots = [
    '09:30 AM - 11:00 AM',
    '11:00 AM - 12:30 PM',
    '02:30 PM - 04:00 PM',
    '04:30 PM - 06:00 PM',
    '06:00 PM - 07:30 PM'
  ];

  const handleBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setBookingError('');
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/dealers/test-drives`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: currentUser?.id,
          vehicleId: vehicle.id,
          vehicleName: vehicle.name,
          dealerName: vehicle.dealer || 'Authorized Dealership',
          bookingType: driveType === 'doorstep' ? 'home' : 'showroom',
          deliveryAddress: driveType === 'doorstep' ? address : undefined,
          timeSlot,
          driverLicense: licenseNumber || undefined
        })
      });
      const json = await res.json();
      if (res.ok && json.status === 'success') {
        setIsBooked(true);
      } else {
        setBookingError(json.message || 'Unable to save booking. Please try again.');
      }
    } catch {
      setBookingError('Network error while confirming booking.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetAndClose = () => {
    setIsBooked(false);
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
              <Car size={22} color="var(--primary-blue, #2563eb)" /> Book a Test Drive
            </h3>
            <p style={{ margin: '4px 0 0', fontSize: '0.85rem', color: 'var(--text-secondary, #64748b)' }}>
              Experience the {vehicle.name} with authorized dealer support
            </p>
          </div>
          <button onClick={resetAndClose} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4 }}>
            <X size={20} color="var(--text-secondary, #64748b)" />
          </button>
        </div>

        {/* Content */}
        {isBooked ? (
          <div style={{ padding: '36px 24px', textAlign: 'center' }}>
            <div style={{
              width: 64, height: 64, borderRadius: '50%', background: '#dcfce7',
              display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px'
            }}>
              <CheckCircle2 size={36} color="#16a34a" />
            </div>
            <h2 style={{ fontSize: '1.35rem', marginBottom: '8px', fontWeight: 800 }}>Test Drive Confirmed! 🚗</h2>
            <p style={{ color: 'var(--text-secondary, #64748b)', fontSize: '0.9rem', lineHeight: 1.5, marginBottom: '20px' }}>
              Your appointment for <strong>{vehicle.name}</strong> is scheduled with <strong>{vehicle.dealer}</strong>.
            </p>

            <div style={{
              background: '#f8fafc', padding: '16px', borderRadius: '12px',
              textAlign: 'left', marginBottom: '24px', border: '1px solid #e2e8f0'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: '0.85rem' }}>
                <span style={{ color: '#64748b' }}>Drive Format:</span>
                <strong style={{ textTransform: 'capitalize' }}>{driveType} Test Drive</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: '0.85rem' }}>
                <span style={{ color: '#64748b' }}>Time Slot:</span>
                <strong>{timeSlot}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                <span style={{ color: '#64748b' }}>Location:</span>
                <span style={{ fontWeight: 600, maxWidth: '240px', textAlign: 'right' }}>
                  {driveType === 'doorstep' ? address : vehicle.dealer}
                </span>
              </div>
            </div>

            <button
              onClick={resetAndClose}
              style={{
                width: '100%', background: 'var(--primary-blue, #2563eb)', color: 'white',
                border: 'none', padding: '12px', borderRadius: '10px', fontWeight: 600,
                cursor: 'pointer', fontSize: '0.95rem'
              }}
            >
              Done & Close
            </button>
          </div>
        ) : (
          <form onSubmit={handleBooking} style={{ padding: '24px' }}>
            
            {/* Vehicle Summary */}
            <div style={{
              display: 'flex', gap: 14, background: '#f8fafc',
              padding: '12px', borderRadius: '12px', marginBottom: '20px',
              border: '1px solid #f1f5f9'
            }}>
              <img
                src={vehicle.coverImg}
                alt={vehicle.name}
                style={{ width: 84, height: 60, objectFit: 'cover', borderRadius: '8px' }}
              />
              <div style={{ flex: 1 }}>
                <h4 style={{ margin: '0 0 2px', fontSize: '0.95rem', fontWeight: 700 }}>{vehicle.name}</h4>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary, #64748b)' }}>{vehicle.dealer}</div>
                <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--primary-blue, #2563eb)', marginTop: 2 }}>
                  {vehicle.price}
                </div>
              </div>
            </div>

            {/* Test Drive Type Selector */}
            <div style={{ marginBottom: '18px' }}>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 8 }}>
                Select Test Drive Preference
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <button
                  type="button"
                  onClick={() => setDriveType('doorstep')}
                  style={{
                    padding: '12px', borderRadius: '10px',
                    border: driveType === 'doorstep' ? '2px solid var(--primary-blue, #2563eb)' : '1px solid #e2e8f0',
                    background: driveType === 'doorstep' ? '#eff6ff' : 'white',
                    fontWeight: 600, cursor: 'pointer', textAlign: 'center'
                  }}
                >
                  <div style={{ fontSize: '0.9rem', color: driveType === 'doorstep' ? 'var(--primary-blue, #2563eb)' : '#1e293b' }}>
                    🏠 Doorstep
                  </div>
                  <div style={{ fontSize: '0.72rem', color: '#64748b', marginTop: 2 }}>Vehicle brought to your home/office</div>
                </button>

                <button
                  type="button"
                  onClick={() => setDriveType('showroom')}
                  style={{
                    padding: '12px', borderRadius: '10px',
                    border: driveType === 'showroom' ? '2px solid var(--primary-blue, #2563eb)' : '1px solid #e2e8f0',
                    background: driveType === 'showroom' ? '#eff6ff' : 'white',
                    fontWeight: 600, cursor: 'pointer', textAlign: 'center'
                  }}
                >
                  <div style={{ fontSize: '0.9rem', color: driveType === 'showroom' ? 'var(--primary-blue, #2563eb)' : '#1e293b' }}>
                    🏢 Showroom
                  </div>
                  <div style={{ fontSize: '0.72rem', color: '#64748b', marginTop: 2 }}>Visit authorized dealership</div>
                </button>
              </div>
            </div>

            {/* Address if Doorstep */}
            {driveType === 'doorstep' && (
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 6 }}>
                  Doorstep Address *
                </label>
                <div style={{ position: 'relative' }}>
                  <MapPin size={16} color="#94a3b8" style={{ position: 'absolute', left: 12, top: 13 }} />
                  <input
                    type="text"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    style={{
                      width: '100%', padding: '10px 12px 10px 36px', borderRadius: '8px',
                      border: '1px solid var(--border-medium, #cbd5e1)', fontSize: '0.88rem'
                    }}
                  />
                </div>
              </div>
            )}

            {/* Time Slot */}
            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 6 }}>
                Preferred Time Slot
              </label>
              <select
                value={timeSlot}
                onChange={(e) => setTimeSlot(e.target.value)}
                style={{
                  width: '100%', padding: '10px 12px', borderRadius: '8px',
                  border: '1px solid var(--border-medium, #cbd5e1)', fontSize: '0.88rem', background: 'white'
                }}
              >
                {timeSlots.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>

            {/* Driving License Input */}
            <div style={{ marginBottom: '24px' }}>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 6 }}>
                Driving License Number (Optional verification)
              </label>
              <div style={{ position: 'relative' }}>
                <FileText size={16} color="#94a3b8" style={{ position: 'absolute', left: 12, top: 13 }} />
                <input
                  type="text"
                  placeholder="e.g. MH12 20180012345"
                  value={licenseNumber}
                  onChange={(e) => setLicenseNumber(e.target.value)}
                  style={{
                    width: '100%', padding: '10px 12px 10px 36px', borderRadius: '8px',
                    border: '1px solid var(--border-medium, #cbd5e1)', fontSize: '0.88rem'
                  }}
                />
              </div>
            </div>

            {bookingError && (
              <div style={{ marginBottom: 14, padding: '10px 12px', borderRadius: 8, background: '#fef2f2', color: '#dc2626', fontSize: '0.84rem', fontWeight: 600 }}>
                {bookingError}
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
              {isSubmitting ? 'Confirming Appointment...' : 'Confirm Test Drive Appointment'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

