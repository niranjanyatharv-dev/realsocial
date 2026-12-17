"use client";
import { API_BASE_URL } from '@/config/api';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowLeft, Building, Briefcase, Users, Shield, MapPin,
  Mail, Phone, ExternalLink, BadgeCheck, Check
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

export default function PublicUserProfilePage() {
  const params = useParams();
  const router = useRouter();
  const { currentUser } = useAuth();
  const userId = params?.id as string;

  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isFollowing, setIsFollowing] = useState(false);
  const [togglingFollow, setTogglingFollow] = useState(false);

  useEffect(() => {
    if (!userId) return;
    fetch(`${API_BASE_URL}/api/v1/users/${userId}`)
      .then(res => res.json())
      .then(data => {
        if (data.status === 'success') {
          setUser(data.data);
        } else {
          setError(data.message || 'User not found');
        }
      })
      .catch(() => setError('Could not load user profile'))
      .finally(() => setLoading(false));
  }, [userId]);

  useEffect(() => {
    if (!currentUser?.id || currentUser.id === 'guest' || !userId || currentUser.id === userId) return;
    fetch(`${API_BASE_URL}/api/v1/users/${currentUser.id}/following`)
      .then(res => res.json())
      .then(data => {
        if (data.status === 'success' && Array.isArray(data.data)) {
          const followed = data.data.some((f: any) => f.targetType === 'user' && f.targetId === userId);
          setIsFollowing(followed);
        }
      })
      .catch(err => console.error('Error checking follow status:', err));
  }, [currentUser?.id, userId]);

  const handleToggleFollow = async () => {
    if (!currentUser || currentUser.id === 'guest' || currentUser.role === 'guest') {
      router.push('/login');
      return;
    }
    if (!userId || togglingFollow) return;
    const prev = isFollowing;
    setIsFollowing(!prev);
    setTogglingFollow(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/users/${currentUser.id}/follow`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ targetType: 'user', targetId: userId })
      });
      const data = await res.json();
      if (!res.ok || data.status !== 'success') {
        setIsFollowing(prev);
      } else {
        setIsFollowing(data.data?.status === 'followed');
      }
    } catch {
      setIsFollowing(prev);
    } finally {
      setTogglingFollow(false);
    }
  };

  if (loading) {
    return (
      <div style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)' }}>
        Loading profile...
      </div>
    );
  }

  if (error || !user) {
    return (
      <div style={{ minHeight: '60vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '12px', padding: '24px' }}>
        <p style={{ color: 'var(--text-secondary)', margin: 0 }}>{error || 'User profile not found.'}</p>
        <button
          onClick={() => router.back()}
          style={{
            background: 'var(--primary-blue)',
            color: 'white',
            border: 'none',
            padding: '10px 18px',
            borderRadius: '10px',
            fontWeight: 600,
            cursor: 'pointer'
          }}
        >
          Go Back
        </button>
      </div>
    );
  }

  const fullName = user.profile
    ? `${user.profile.firstName || ''} ${user.profile.lastName || ''}`.trim() || 'RealSocial Member'
    : 'RealSocial Member';
  const avatarUrl =
    user.profile?.avatarUrl ||
    'https://images.unsplash.com/photo-1560250097-0b93528c311a?q=80&w=250&auto=format&fit=crop';
  const businesses = (user.businesses || []).map((m: any) => m.business).filter(Boolean);

  const getRoleIcon = () => {
    switch (user.role) {
      case 'builder': return <Building size={15} />;
      case 'service_provider': return <Briefcase size={15} />;
      case 'broker': return <Users size={15} />;
      default: return <Shield size={15} />;
    }
  };

  return (
    <div style={{ background: 'var(--bg-main)', minHeight: '100vh', width: '100%', maxWidth: '720px', paddingBottom: '80px', fontFamily: 'Inter, sans-serif' }}>
      
      {/* Top Header */}
      <div style={{
        background: 'linear-gradient(135deg, #1e293b, var(--primary-blue))',
        padding: '24px 20px 64px',
        color: 'white'
      }}>
        <button
          onClick={() => router.back()}
          style={{
            background: 'rgba(255,255,255,0.18)',
            border: 'none',
            borderRadius: '50%',
            width: 38,
            height: 38,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            cursor: 'pointer'
          }}
        >
          <ArrowLeft size={20} />
        </button>
      </div>

      {/* Overlapping Card */}
      <div style={{ padding: '0 20px', marginTop: '-48px' }}>
        <div style={{
          background: 'white',
          borderRadius: '18px',
          padding: '24px',
          border: '1px solid var(--border-light)',
          boxShadow: '0 10px 30px -10px rgba(0,0,0,0.08)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center'
        }}>
          <img
            src={avatarUrl}
            alt={fullName}
            style={{
              width: 92,
              height: 92,
              borderRadius: '50%',
              objectFit: 'cover',
              border: '4px solid white',
              boxShadow: '0 4px 12px rgba(0,0,0,0.12)',
              marginBottom: '12px'
            }}
          />

          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <h1 style={{ fontSize: '1.35rem', fontWeight: 800, margin: 0, color: 'var(--text-primary)' }}>
              {fullName}
            </h1>
            {user.role !== 'buyer' && <BadgeCheck size={18} color="var(--primary-blue)" />}
          </div>

          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            color: 'var(--primary-blue)',
            fontSize: '0.8rem',
            fontWeight: 700,
            background: '#eff6ff',
            padding: '4px 12px',
            borderRadius: '999px',
            marginTop: '8px'
          }}>
            {getRoleIcon()}
            {(user.role || 'member').replace('_', ' ').toUpperCase()}
          </div>

          {user.profile?.location && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 5, color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: '10px' }}>
              <MapPin size={14} /> {user.profile.location}
            </div>
          )}

          {user.profile?.bio && (
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', margin: '12px 0 0', lineHeight: 1.5, maxWidth: '480px' }}>
              {user.profile.bio}
            </p>
          )}

          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '16px', marginTop: '16px', paddingTop: '16px', borderTop: '1px solid var(--border-light)', width: '100%', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
            {user.email && (
              <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                <Mail size={14} color="var(--primary-blue)" /> {user.email}
              </span>
            )}
            {user.phone && (
              <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                <Phone size={14} color="var(--primary-blue)" /> {user.phone}
              </span>
            )}
          </div>

          {currentUser?.id !== userId && (
            <button
              onClick={handleToggleFollow}
              disabled={togglingFollow}
              style={{
                marginTop: '16px',
                background: isFollowing ? '#eff6ff' : 'var(--primary-blue)',
                color: isFollowing ? 'var(--primary-blue)' : 'white',
                border: isFollowing ? '1px solid var(--primary-blue)' : 'none',
                padding: '9px 22px',
                borderRadius: '999px',
                fontSize: '0.88rem',
                fontWeight: 700,
                cursor: togglingFollow ? 'wait' : 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px'
              }}
            >
              {isFollowing ? <><Check size={15} /> Following</> : '+ Follow'}
            </button>
          )}
        </div>
      </div>

      {/* Associated Businesses */}
      {businesses.length > 0 && (
        <div style={{ padding: '24px 20px' }}>
          <h2 style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: '12px' }}>
            Associated Business / Agency
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {businesses.map((biz: any) => (
              <div
                key={biz.id}
                onClick={() => router.push(`/business/${biz.id}`)}
                style={{
                  background: 'white',
                  border: '1px solid var(--border-light)',
                  borderRadius: '14px',
                  padding: '16px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '12px',
                  cursor: 'pointer',
                  boxShadow: '0 2px 6px rgba(0,0,0,0.03)'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{ width: 44, height: 44, borderRadius: '10px', background: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                    {biz.logoUrl ? (
                      <img src={biz.logoUrl} alt={biz.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : (
                      <Building size={20} color="var(--primary-blue)" />
                    )}
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.98rem', color: 'var(--text-primary)' }}>{biz.name}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', textTransform: 'capitalize' }}>
                      {biz.category?.replace('_', ' ')} {biz.city ? `• ${biz.city}` : ''}
                    </div>
                  </div>
                </div>
                <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.82rem', fontWeight: 700, color: 'var(--primary-blue)' }}>
                  View <ExternalLink size={14} />
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
