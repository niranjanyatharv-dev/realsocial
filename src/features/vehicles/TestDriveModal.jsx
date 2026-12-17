import React, { useState } from 'react';
import { X, Calendar, MapPin, CheckCircle2, Car, FileText } from 'lucide-react';

const TestDriveModal = ({ isOpen, onClose, vehicle }) => {
  const [driveType, setDriveType] = useState('doorstep'); // 'doorstep' | 'showroom'
  const [timeSlot, setTimeSlot] = useState('11:00 AM - 12:30 PM');
  const [licenseNumber, setLicenseNumber] = useState('');
  const [address, setAddress] = useState('Plot 42, Hinjewadi Phase 1, Pune');
  const [isBooked, setIsBooked] = useState(false);

  if (!isOpen || !vehicle) return null;

  const timeSlots = [
    '09:30 AM - 11:00 AM',
    '11:00 AM - 12:30 PM',
    '02:30 PM - 04:00 PM',
    '04:30 PM - 06:00 PM',
    '06:00 PM - 07:30 PM'
  ];

  const handleBooking = (e) => {
    e.preventDefault();
    setIsBooked(true);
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
              <Car size={22} color="var(--primary-blue)" /> Book a Test Drive
            </h3>
            <p style={{ margin: '4px 0 0', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              Experience the {vehicle.name} with authorized dealer support
            </p>
          </div>
          <button onClick={resetAndClose} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4 }}>
            <X size={20} color="var(--text-secondary)" />
          </button>
        </div>

        {isBooked ? (
          <div style={{ padding: '32px 24px', textAlign: 'center' }}>
            <div style={{
              width: 64, height: 64, borderRadius: '50%', background: '#dcfce7',
              display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px'
            }}>
              <CheckCircle2 size={36} color="#16a34a" />
            </div>
            <h2 style={{ fontSize: '1.4rem', marginBottom: '8px' }}>Test Drive Confirmed!</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', margin: '0 0 24px' }}>
              Your appointment for <strong>{vehicle.name}</strong> is scheduled. The dealer advisor will bring the sanitized vehicle right on time.
            </p>

            <div style={{
              background: 'var(--bg-main)', border: '1px solid var(--border-medium)',
              borderRadius: 'var(--radius-md)', padding: '16px', textAlign: 'left', marginBottom: '24px'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10, fontSize: '0.85rem' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Booking ID:</span>
                <span style={{ fontWeight: 600 }}>TD-{Math.floor(100000 + Math.random() * 900000)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10, fontSize: '0.85rem' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Type:</span>
                <span style={{ fontWeight: 600 }}>{driveType === 'doorstep' ? 'Doorstep Test Drive' : 'Showroom Experience'}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10, fontSize: '0.85rem' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Time Slot:</span>
                <span style={{ fontWeight: 600 }}>{timeSlot}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Assigned Dealer:</span>
                <span style={{ fontWeight: 600 }}>{vehicle.dealer}</span>
              </div>
            </div>

            <button className="btn-primary" style={{ width: '100%', padding: '12px' }} onClick={resetAndClose}>
              Back to Vehicle
            </button>
          </div>
        ) : (
          <form onSubmit={handleBooking} style={{ padding: '24px' }}>
            
            {/* Vehicle preview snapshot */}
            <div style={{
              display: 'flex', gap: 14, background: 'var(--bg-main)',
              borderRadius: 'var(--radius-md)', padding: 12, marginBottom: 20, alignItems: 'center'
            }}>
              <img src={vehicle.coverImg} alt={vehicle.name} style={{ width: 72, height: 50, borderRadius: 8, objectFit: 'cover' }} />
              <div>
                <h4 style={{ margin: 0, fontSize: '0.95rem' }}>{vehicle.name}</h4>
                <div style={{ fontSize: '0.8rem', color: 'var(--primary-blue)', fontWeight: 600 }}>{vehicle.price}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{vehicle.dealer}</div>
              </div>
            </div>

            {/* Test Drive Type Selector */}
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 8 }}>
              Where would you like your test drive?
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 20 }}>
              <div
                onClick={() => setDriveType('doorstep')}
                style={{
                  padding: '12px', borderRadius: 'var(--radius-md)', cursor: 'pointer',
                  border: `2px solid ${driveType === 'doorstep' ? 'var(--primary-blue)' : 'var(--border-medium)'}`,
                  background: driveType === 'doorstep' ? '#eff6ff' : 'var(--bg-surface)',
                  textAlign: 'center', transition: 'all 0.2s'
                }}
              >
                <div style={{ fontWeight: 600, fontSize: '0.9rem', color: driveType === 'doorstep' ? 'var(--primary-blue)' : 'var(--text-primary)' }}>
                  Doorstep Delivery
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: 2 }}>
                  Brought directly to your home
                </div>
              </div>

              <div
                onClick={() => setDriveType('showroom')}
                style={{
                  padding: '12px', borderRadius: 'var(--radius-md)', cursor: 'pointer',
                  border: `2px solid ${driveType === 'showroom' ? 'var(--primary-blue)' : 'var(--border-medium)'}`,
                  background: driveType === 'showroom' ? '#eff6ff' : 'var(--bg-surface)',
                  textAlign: 'center', transition: 'all 0.2s'
                }}
              >
                <div style={{ fontWeight: 600, fontSize: '0.9rem', color: driveType === 'showroom' ? 'var(--primary-blue)' : 'var(--text-primary)' }}>
                  Dealer Showroom
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: 2 }}>
                  Full showroom tour & expert talk
                </div>
              </div>
            </div>

            {/* Location / Address */}
            {driveType === 'doorstep' ? (
              <div style={{ marginBottom: 16 }}>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 6 }}>
                  Delivery Address for Test Vehicle
                </label>
                <div style={{
                  display: 'flex', alignItems: 'center', background: 'var(--bg-main)',
                  border: '1px solid var(--border-medium)', borderRadius: 'var(--radius-md)', padding: '10px 14px'
                }}>
                  <MapPin size={18} color="var(--text-secondary)" style={{ marginRight: 8, flexShrink: 0 }} />
                  <input
                    type="text"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    style={{ border: 'none', background: 'transparent', outline: 'none', width: '100%', fontSize: '0.9rem' }}
                  />
                </div>
              </div>
            ) : (
              <div style={{
                background: '#f8fafc', border: '1px solid var(--border-medium)',
                borderRadius: 'var(--radius-md)', padding: 12, marginBottom: 16, fontSize: '0.85rem'
              }}>
                <span style={{ fontWeight: 600 }}>Showroom Address:</span>
                <p style={{ margin: '4px 0 0', color: 'var(--text-secondary)' }}>
                  {vehicle.dealer}, Senapati Bapat Road, Shivajinagar, Pune
                </p>
              </div>
            )}

            {/* Date Selection */}
            <div style={{ marginBottom: 16 }}>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 6 }}>
                Preferred Date
              </label>
              <div style={{
                display: 'flex', alignItems: 'center', background: 'var(--bg-main)',
                border: '1px solid var(--border-medium)', borderRadius: 'var(--radius-md)', padding: '10px 14px'
              }}>
                <Calendar size={18} color="var(--text-secondary)" style={{ marginRight: 8 }} />
                <input
                  type="date"
                  required
                  defaultValue={new Date().toISOString().split('T')[0]}
                  style={{ border: 'none', background: 'transparent', outline: 'none', width: '100%', fontSize: '0.9rem' }}
                />
              </div>
            </div>

            {/* Time Slot Selection */}
            <div style={{ marginBottom: 16 }}>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 8 }}>
                Select Preferred Time Slot
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 8 }}>
                {timeSlots.map(slot => (
                  <div
                    key={slot}
                    onClick={() => setTimeSlot(slot)}
                    style={{
                      padding: '8px 12px', borderRadius: 'var(--radius-sm)', cursor: 'pointer',
                      border: `1px solid ${timeSlot === slot ? 'var(--primary-blue)' : 'var(--border-light)'}`,
                      background: timeSlot === slot ? '#eff6ff' : 'var(--bg-surface)',
                      fontSize: '0.85rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between'
                    }}
                  >
                    <span>{slot}</span>
                    {timeSlot === slot && <CheckCircle2 size={16} color="var(--primary-blue)" />}
                  </div>
                ))}
              </div>
            </div>

            {/* Driving License */}
            <div style={{ marginBottom: 20 }}>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 6 }}>
                Driver’s License Number (for test vehicle insurance)
              </label>
              <div style={{
                display: 'flex', alignItems: 'center', background: 'var(--bg-main)',
                border: '1px solid var(--border-medium)', borderRadius: 'var(--radius-md)', padding: '10px 14px'
              }}>
                <FileText size={18} color="var(--text-secondary)" style={{ marginRight: 8 }} />
                <input
                  type="text"
                  placeholder="e.g. MH12 2021004928"
                  value={licenseNumber}
                  onChange={(e) => setLicenseNumber(e.target.value)}
                  style={{ border: 'none', background: 'transparent', outline: 'none', width: '100%', fontSize: '0.9rem' }}
                />
              </div>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: 4, display: 'block' }}>
                Required under RTO motor test regulations. Kept private and encrypted.
              </span>
            </div>

            <button type="submit" className="btn-primary" style={{ width: '100%', padding: '12px', borderRadius: 'var(--radius-md)', fontSize: '1rem', fontWeight: 600 }}>
              Confirm Test Drive Appointment
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default TestDriveModal;
