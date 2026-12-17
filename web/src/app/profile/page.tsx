"use client";
import { API_BASE_URL } from '@/config/api';

import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { compressImageFile } from '@/utils/imageUpload';
import {
  Settings, Bookmark, Users, CreditCard, Bell, Shield, LogOut,
  ChevronRight, Edit3, Building, Briefcase, MapPin, X, Save, ExternalLink, LayoutDashboard, Car, Upload
} from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function ProfilePage() {
  const { currentUser, logout, updateCurrentUser } = useAuth();
  const router = useRouter();
  
  const [stats, setStats] = useState({
    savedProperties: 0,
    communities: 0,
    siteVisits: 0
  });
  const [profileDetails, setProfileDetails] = useState<{
    firstName: string;
    lastName: string;
    bio: string;
    location: string;
    avatarUrl: string;
  }>({
    firstName: '',
    lastName: '',
    bio: '',
    location: '',
    avatarUrl: ''
  });
  const [businesses, setBusinesses] = useState<any[]>([]);
  const [showEditModal, setShowEditModal] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileNotice, setProfileNotice] = useState('');

  useEffect(() => {
    if (!currentUser?.id || currentUser.id === 'guest') return;

    fetch(`${API_BASE_URL}/api/v1/users/${currentUser.id}/stats`)
      .then(res => res.json())
      .then(data => {
        if (data.status === 'success') {
          setStats(data.data);
        }
      })
      .catch(err => console.error("Failed to fetch profile stats:", err));

    fetch(`${API_BASE_URL}/api/v1/users/${currentUser.id}`)
      .then(res => res.json())
      .then(data => {
        if (data.status === 'success' && data.data?.profile) {
          const p = data.data.profile;
          const parts = (currentUser.full_name || '').split(' ');
          setProfileDetails({
            firstName: p.firstName || parts[0] || '',
            lastName: p.lastName || parts.slice(1).join(' ') || '',
            bio: p.bio || '',
            location: p.location || '',
            avatarUrl: p.avatarUrl || currentUser.avatar_url || ''
          });
        }
      })
      .catch(() => {
        const parts = (currentUser.full_name || '').split(' ');
        setProfileDetails({
          firstName: parts[0] || '',
          lastName: parts.slice(1).join(' ') || '',
          bio: '',
          location: '',
          avatarUrl: currentUser.avatar_url || ''
        });
      });

    if (currentUser.role !== 'buyer') {
      fetch(`${API_BASE_URL}/api/v1/businesses/user/${currentUser.id}`)
        .then(res => res.json())
        .then(data => {
          if (data.status === 'success') {
            setBusinesses(data.data || []);
          }
        })
        .catch(err => console.error("Failed to fetch businesses:", err));
    }
  }, [currentUser?.id, currentUser?.role]);

  if (!currentUser || currentUser.role === 'guest') {
    return (
      <div style={{ padding: '48px 20px', textAlign: 'center', marginTop: '40px' }}>
        <p style={{ marginBottom: '16px', color: 'var(--text-secondary)' }}>Please log in to view your profile.</p>
        <button
          onClick={() => router.push('/login')}
          style={{
            background: 'var(--primary-blue)',
            color: 'white',
            border: 'none',
            padding: '10px 24px',
            borderRadius: '10px',
            fontWeight: 700,
            cursor: 'pointer'
          }}
        >
          Go to Login
        </button>
      </div>
    );
  }

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file, 512, 0.82);
      setProfileDetails(prev => ({ ...prev, avatarUrl: dataUrl }));
    } catch (err) {
      console.error('Failed to process profile image:', err);
    }
  };

  const handleSavePersonalProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileNotice('');

    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/users/${currentUser.id}/profile`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profileDetails)
      });
      const data = await res.json();
      if (res.ok && data.status === 'success') {
        const fullName = `${profileDetails.firstName} ${profileDetails.lastName}`.trim() || currentUser.full_name;
        updateCurrentUser({
          full_name: fullName,
          avatar_url: profileDetails.avatarUrl || currentUser.avatar_url
        });
        setShowEditModal(false);
        setProfileNotice('Profile updated successfully.');
      } else {
        setProfileNotice(data.message || 'Could not update profile.');
      }
    } catch (err) {
      console.error('Failed to update profile:', err);
      setProfileNotice('Network error while saving profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  const getRoleIcon = () => {
    switch (currentUser.role) {
      case 'builder': return <Building size={16} />;
      case 'dealer': return <Car size={16} />;
      case 'service_provider': return <Briefcase size={16} />;
      case 'broker': return <Users size={16} />;
      default: return <Shield size={16} />;
    }
  };

  return (
    <div style={{ background: 'var(--bg-main)', minHeight: '100vh', width: '100%', maxWidth: '720px', paddingBottom: '80px', fontFamily: 'Inter, sans-serif' }}>
      
      {/* Profile Header */}
      <div style={{ 
        background: 'linear-gradient(135deg, var(--primary-blue), #1e3a8a)', 
        padding: '32px 20px 64px', position: 'relative'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', color: 'white', marginBottom: '24px' }}>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800, margin: 0 }}>My Profile</h1>
          <button
            onClick={() => setShowEditModal(true)}
            title="Edit Profile Settings"
            style={{ background: 'rgba(255,255,255,0.2)', border: 'none', borderRadius: '50%', width: 40, height: 40, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', cursor: 'pointer' }}
          >
            <Settings size={20} />
          </button>
        </div>
      </div>

      {/* Profile Info Card (Overlapping) */}
      <div style={{ padding: '0 20px', marginTop: '-48px', position: 'relative', zIndex: 10 }}>
        <div style={{ 
          background: 'var(--bg-surface)', borderRadius: 'var(--radius-lg)', padding: '24px',
          boxShadow: '0 10px 30px -10px rgba(0,0,0,0.1)', display: 'flex', flexDirection: 'column', alignItems: 'center',
          border: '1px solid var(--border-light)'
        }}>
          <div style={{ position: 'relative', marginBottom: '16px' }}>
            <img 
              src={profileDetails.avatarUrl || currentUser.avatar_url || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=150'} 
              alt="Profile" 
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=150';
              }}
              style={{ width: 96, height: 96, borderRadius: '50%', objectFit: 'cover', border: '4px solid white', boxShadow: '0 4px 10px rgba(0,0,0,0.1)' }} 
            />
            <button
              onClick={() => setShowEditModal(true)}
              title="Edit Profile"
              style={{ position: 'absolute', bottom: 0, right: 0, background: 'var(--primary-blue)', color: 'white', borderRadius: '50%', width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', border: '2px solid white' }}
            >
              <Edit3 size={14} />
            </button>
          </div>
          
          <h2 style={{ fontSize: '1.4rem', fontWeight: 800, margin: '0 0 4px', color: 'var(--text-primary)' }}>
            {currentUser.full_name}
          </h2>
          {currentUser.email && (
            <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginBottom: '8px' }}>
              {currentUser.email}
            </div>
          )}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--primary-blue)', fontSize: '0.85rem', fontWeight: 600, background: '#e0f2fe', padding: '4px 12px', borderRadius: 'var(--radius-full)' }}>
            {getRoleIcon()}
            {currentUser.role.replace('_', ' ').toUpperCase()}
          </div>

          {profileDetails.location && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: 'var(--text-secondary)', fontSize: '0.82rem', marginTop: '8px' }}>
              <MapPin size={13} /> {profileDetails.location}
            </div>
          )}
          {profileDetails.bio && (
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', textAlign: 'center', margin: '8px 0 0', maxWidth: '460px' }}>
              {profileDetails.bio}
            </p>
          )}
          
          {/* Quick Stats */}
          <div style={{ display: 'flex', width: '100%', marginTop: '24px', borderTop: '1px solid var(--border-light)', paddingTop: '16px' }}>
            <div style={{ flex: 1, textAlign: 'center', borderRight: '1px solid var(--border-light)' }}>
              <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-primary)' }}>{stats.savedProperties}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 500 }}>Saved</div>
            </div>
            <div style={{ flex: 1, textAlign: 'center', borderRight: '1px solid var(--border-light)' }}>
              <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-primary)' }}>{stats.communities}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 500 }}>Communities</div>
            </div>
            <div style={{ flex: 1, textAlign: 'center' }}>
              <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-primary)' }}>{stats.siteVisits}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 500 }}>Visits</div>
            </div>
          </div>
        </div>
      </div>

      {/* Menu Options */}
      <div style={{ padding: '24px 20px' }}>
        {profileNotice && (
          <div style={{
            background: '#eff6ff',
            border: '1px solid #bfdbfe',
            color: '#1e40af',
            padding: '10px 14px',
            borderRadius: '10px',
            marginBottom: '16px',
            fontSize: '0.85rem',
            fontWeight: 600
          }}>
            {profileNotice}
          </div>
        )}

        {currentUser.role !== 'buyer' && (
          <>
            <h3 style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: '16px' }}>
              {currentUser.role === 'broker' ? 'Brokerage & Businesses' : 'My Businesses'}
            </h3>

            {businesses.length > 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '12px' }}>
                {businesses.map(biz => (
                  <div
                    key={biz.id}
                    style={{
                      background: 'white',
                      border: '1px solid var(--border-light)',
                      borderRadius: '14px',
                      padding: '14px 16px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '12px'
                    }}
                  >
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--text-primary)' }}>{biz.name}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', textTransform: 'capitalize' }}>
                        {biz.category?.replace('_', ' ')} • {biz.verificationStatus}
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: '8px', flexShrink: 0, flexWrap: 'wrap' }}>
                      {(biz.category === 'dealer' || biz.category === 'auto_dealer') && (
                        <button
                          onClick={() => router.push('/dealers/dashboard')}
                          style={{
                            background: '#0f172a',
                            color: 'white',
                            border: 'none',
                            padding: '6px 12px',
                            borderRadius: '8px',
                            fontSize: '0.8rem',
                            fontWeight: 700,
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 4
                          }}
                        >
                          <LayoutDashboard size={12} /> Dashboard
                        </button>
                      )}
                      <button
                        onClick={() => router.push(`/profile/businesses/${biz.id}/edit`)}
                        style={{
                          background: '#eff6ff',
                          color: 'var(--primary-blue)',
                          border: 'none',
                          padding: '6px 12px',
                          borderRadius: '8px',
                          fontSize: '0.8rem',
                          fontWeight: 600,
                          cursor: 'pointer'
                        }}
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => router.push((biz.category === 'dealer' || biz.category === 'auto_dealer') ? `/dealer/${biz.id}` : `/business/${biz.id}`)}
                        style={{
                          background: '#f8fafc',
                          color: 'var(--text-primary)',
                          border: '1px solid var(--border-medium)',
                          padding: '6px 10px',
                          borderRadius: '8px',
                          fontSize: '0.8rem',
                          fontWeight: 600,
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 4
                        }}
                      >
                        Public <ExternalLink size={12} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
            
            <div style={{ background: 'var(--bg-surface)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-light)', overflow: 'hidden' }}>
              {(currentUser.role === 'builder' || currentUser.role === 'admin' || currentUser.role === 'super_admin') && (
                <MenuRow icon={<LayoutDashboard size={20} color="#2563eb" />} label="Go to Builder Dashboard" onClick={() => router.push('/builder/dashboard')} />
              )}
              {(currentUser.role === 'dealer' || currentUser.role === 'broker' || currentUser.role === 'admin' || currentUser.role === 'super_admin') && (
                <MenuRow icon={<Car size={20} color="#16a34a" />} label="Go to Dealer Dashboard (Add Vehicle)" onClick={() => router.push('/dealers/dashboard')} />
              )}
              <MenuRow icon={<Building size={20} color="#0284c7" />} label="Manage My Businesses" onClick={() => router.push('/profile/businesses')} />
              <MenuRow icon={<Briefcase size={20} color="#059669" />} label="+ Create Business Profile" onClick={() => router.push('/profile/businesses/new')} />
            </div>
          </>
        )}

        <h3 style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: 1, margin: '32px 0 16px' }}>
          Account
        </h3>
        
        <div style={{ background: 'var(--bg-surface)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-light)', overflow: 'hidden' }}>
          <MenuRow icon={<Bookmark size={20} color="#3b82f6" />} label="Saved Properties" onClick={() => router.push('/property/saved')} />
          <MenuRow icon={<Users size={20} color="#10b981" />} label="My Communities" onClick={() => router.push('/communities')} />
          <MenuRow icon={<CreditCard size={20} color="#f59e0b" />} label="Edit Personal Profile" onClick={() => setShowEditModal(true)} />
        </div>

        <h3 style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: 1, margin: '32px 0 16px' }}>
          Preferences
        </h3>

        <div style={{ background: 'var(--bg-surface)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-light)', overflow: 'hidden' }}>
          <MenuRow icon={<Bell size={20} color="#6366f1" />} label="Notification Preferences" onClick={() => setProfileNotice('Email & in-app notifications are active for leads and group deals.')} />
          <MenuRow icon={<Shield size={20} color="#8b5cf6" />} label="Account Security" onClick={() => setShowEditModal(true)} />
        </div>

        <button 
          onClick={logout}
          style={{ 
            width: '100%', marginTop: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
            padding: '16px', background: 'transparent', border: '1px solid #ef4444', color: '#ef4444',
            borderRadius: 'var(--radius-lg)', fontSize: '1rem', fontWeight: 600, cursor: 'pointer'
          }}
        >
          <LogOut size={18} /> Log Out
        </button>
      </div>

      {/* Personal Profile Edit Modal */}
      {showEditModal && (
        <div style={{
          position: 'fixed',
          inset: 0,
          zIndex: 9999,
          background: 'rgba(15, 23, 42, 0.6)',
          backdropFilter: 'blur(4px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '16px'
        }}>
          <div style={{
            background: 'white',
            borderRadius: '18px',
            width: '100%',
            maxWidth: '460px',
            maxHeight: '90vh',
            overflowY: 'auto',
            boxShadow: '0 20px 30px -10px rgba(0,0,0,0.2)',
            border: '1px solid var(--border-light)'
          }}>
            <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border-light)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 800, color: 'var(--text-primary)' }}>Edit Personal Profile</h3>
              <button onClick={() => setShowEditModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)' }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSavePersonalProfile} style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {/* Profile Avatar Picker */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px', background: '#f8fafc', padding: '12px', borderRadius: '12px', border: '1px solid var(--border-light)' }}>
                <img
                  src={profileDetails.avatarUrl || currentUser.avatar_url || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=150'}
                  alt="Avatar preview"
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=150';
                  }}
                  style={{ width: 64, height: 64, borderRadius: '50%', objectFit: 'cover', border: '2px solid white', boxShadow: '0 2px 6px rgba(0,0,0,0.1)', flexShrink: 0 }}
                />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '6px' }}>Profile Photo</div>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '6px' }}>
                    <label style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '5px',
                      padding: '6px 12px',
                      borderRadius: '8px',
                      background: '#eff6ff',
                      color: 'var(--primary-blue)',
                      fontSize: '0.78rem',
                      fontWeight: 700,
                      cursor: 'pointer'
                    }}>
                      <Upload size={13} /> Upload Photo
                      <input type="file" accept="image/*" onChange={handleAvatarUpload} style={{ display: 'none' }} />
                    </label>
                    {profileDetails.avatarUrl && (
                      <button
                        type="button"
                        onClick={() => setProfileDetails(prev => ({ ...prev, avatarUrl: '' }))}
                        style={{ background: '#f1f5f9', border: 'none', padding: '6px 10px', borderRadius: '8px', fontSize: '0.76rem', fontWeight: 600, color: '#475569', cursor: 'pointer' }}
                      >
                        Reset
                      </button>
                    )}
                  </div>
                  <input
                    type="text"
                    placeholder="Or paste direct image URL..."
                    value={profileDetails.avatarUrl.startsWith('data:') ? '' : profileDetails.avatarUrl}
                    onChange={e => setProfileDetails(prev => ({ ...prev, avatarUrl: e.target.value }))}
                    style={{ ...modalInputStyle, padding: '6px 10px', fontSize: '0.78rem', background: 'white' }}
                  />
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '4px' }}>First Name</label>
                  <input
                    type="text"
                    required
                    value={profileDetails.firstName}
                    onChange={e => setProfileDetails({ ...profileDetails, firstName: e.target.value })}
                    style={modalInputStyle}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '4px' }}>Last Name</label>
                  <input
                    type="text"
                    value={profileDetails.lastName}
                    onChange={e => setProfileDetails({ ...profileDetails, lastName: e.target.value })}
                    style={modalInputStyle}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '4px' }}>City / Operating Area</label>
                <input
                  type="text"
                  placeholder="e.g. Pune, Maharashtra"
                  value={profileDetails.location}
                  onChange={e => setProfileDetails({ ...profileDetails, location: e.target.value })}
                  style={modalInputStyle}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '4px' }}>Bio / Experience</label>
                <textarea
                  rows={3}
                  placeholder="Tell clients about your specialization..."
                  value={profileDetails.bio}
                  onChange={e => setProfileDetails({ ...profileDetails, bio: e.target.value })}
                  style={{ ...modalInputStyle, resize: 'vertical', fontFamily: 'inherit' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '6px' }}>
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  style={{ background: '#f1f5f9', border: 'none', padding: '10px 16px', borderRadius: '10px', fontWeight: 600, cursor: 'pointer', color: '#334155' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingProfile}
                  style={{ background: 'var(--primary-blue)', color: 'white', border: 'none', padding: '10px 18px', borderRadius: '10px', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6 }}
                >
                  <Save size={15} /> {savingProfile ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}

const modalInputStyle: React.CSSProperties = {
  width: '100%',
  padding: '10px 12px',
  borderRadius: '10px',
  border: '1px solid var(--border-medium)',
  fontSize: '0.9rem',
  outline: 'none'
};

const MenuRow = ({ icon, label, onClick }: any) => (
  <div 
    onClick={onClick}
    style={{ 
      display: 'flex', alignItems: 'center', justifyContent: 'space-between', 
      padding: '16px', borderBottom: '1px solid var(--border-light)', cursor: 'pointer',
      background: 'white'
    }}
  >
    <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
      <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'var(--bg-main)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {icon}
      </div>
      <span style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-primary)' }}>{label}</span>
    </div>
    <ChevronRight size={20} color="var(--text-secondary)" />
  </div>
);
