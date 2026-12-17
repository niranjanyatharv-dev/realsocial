"use client";
import { API_BASE_URL } from '@/config/api';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { MapPin, Building, Phone, Mail, Share2, Heart, ArrowLeft, Building2, CheckCircle2 } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

export default function PublicProjectProfile() {
  const params = useParams();
  const router = useRouter();
  const { currentUser } = useAuth();
  
  const [project, setProject] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isFollowing, setIsFollowing] = useState(false);

  useEffect(() => {
    if (params.slug) {
      fetch(`${API_BASE_URL}/api/v1/projects/slug/${params.slug}`)
        .then(res => res.json())
        .then(data => {
          if (data.status === 'success') {
            setProject(data.data);
          }
        })
        .catch(err => console.error(err))
        .finally(() => setLoading(false));
    }
  }, [params.slug]);

  useEffect(() => {
    if (currentUser?.id && project?.id) {
      fetch(`${API_BASE_URL}/api/v1/users/${currentUser.id}/following`)
        .then(res => res.json())
        .then(data => {
          if (data.status === 'success') {
            const isFollowed = data.data.some((f: any) => f.targetType === 'project' && f.targetId === project.id);
            setIsFollowing(isFollowed);
          }
        });
    }
  }, [currentUser, project]);

  const toggleFollow = async () => {
    if (!currentUser) return alert('Please login to follow projects');
    
    // Optimistic UI update
    setIsFollowing(!isFollowing);
    
    try {
      await fetch(`${API_BASE_URL}/api/v1/users/${currentUser.id}/follow`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ targetType: 'project', targetId: project.id })
      });
    } catch (err) {
      setIsFollowing(isFollowing); // revert on error
      console.error(err);
    }
  };

  if (loading) return <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Loading project...</div>;
  if (!project) return <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Project not found</div>;

  const coverImage = project.media?.find((m: any) => m.isCover)?.url || 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1000&q=80';

  return (
    <div style={{ background: 'var(--bg-main)', minHeight: '100vh', fontFamily: 'Inter, sans-serif' }}>
      
      {/* Header with Cover */}
      <div style={{ position: 'relative', height: '35vh', minHeight: 250, width: '100%' }}>
        <img src={coverImage} alt="Cover" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', background: 'linear-gradient(to bottom, rgba(0,0,0,0.2), rgba(0,0,0,0.8))' }}></div>
        
        {/* Nav */}
        <div style={{ position: 'absolute', top: 16, left: 16, right: 16, display: 'flex', justifyContent: 'space-between' }}>
          <button onClick={() => router.back()} style={{ background: 'rgba(255,255,255,0.2)', backdropFilter: 'blur(10px)', border: 'none', borderRadius: '50%', width: 40, height: 40, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'white' }}>
            <ArrowLeft size={24} />
          </button>
          <div style={{ display: 'flex', gap: 12 }}>
            <button 
              onClick={() => {
                if (navigator.share) {
                  navigator.share({
                    title: project.name,
                    text: `Check out ${project.name} on RealSocial`,
                    url: window.location.href,
                  }).catch(console.error);
                } else {
                  navigator.clipboard.writeText(window.location.href);
                  alert('Link copied to clipboard!');
                }
              }}
              style={{ background: 'rgba(255,255,255,0.2)', backdropFilter: 'blur(10px)', border: 'none', borderRadius: '50%', width: 40, height: 40, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'white' }}>
              <Share2 size={20} />
            </button>
            <button onClick={toggleFollow} style={{ background: 'rgba(255,255,255,0.2)', backdropFilter: 'blur(10px)', border: 'none', borderRadius: '50%', width: 40, height: 40, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: isFollowing ? '#ef4444' : 'white' }}>
              <Heart size={20} fill={isFollowing ? '#ef4444' : 'none'} />
            </button>
          </div>
        </div>

        {/* Title Overlay */}
        <div style={{ position: 'absolute', bottom: 20, left: 20, right: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
            <span style={{ background: 'var(--primary-blue)', color: 'white', padding: '4px 10px', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase' }}>
              {project.status || 'Upcoming'}
            </span>
            <span style={{ background: 'rgba(255,255,255,0.2)', backdropFilter: 'blur(4px)', color: 'white', padding: '4px 10px', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 600 }}>
              {project.category}
            </span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <h1 style={{ color: 'white', fontSize: '1.8rem', fontWeight: 800, margin: 0, textShadow: '0 2px 4px rgba(0,0,0,0.5)' }}>
              {project.name}
            </h1>
            <button 
              onClick={toggleFollow}
              style={{
                background: isFollowing ? 'rgba(255,255,255,0.2)' : 'var(--primary-blue)',
                color: 'white',
                border: 'none',
                padding: '6px 16px',
                borderRadius: '20px',
                fontWeight: 700,
                fontSize: '0.85rem',
                cursor: 'pointer',
                backdropFilter: isFollowing ? 'blur(10px)' : 'none',
                boxShadow: isFollowing ? 'none' : '0 2px 8px rgba(2, 132, 199, 0.4)'
              }}
            >
              {isFollowing ? 'Following' : '+ Follow'}
            </button>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'rgba(255,255,255,0.9)', fontSize: '0.95rem' }}>
            <MapPin size={16} /> {project.locality}, {project.city}
          </div>
        </div>
      </div>

      <div style={{ padding: '24px 20px', paddingBottom: 100 }}>
        
        {/* Pricing Summary */}
        <div style={{ background: 'white', borderRadius: 'var(--radius-lg)', padding: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)', marginBottom: 24 }}>
          <div>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase', marginBottom: 4 }}>Starting From</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)' }}>
              {project.startingPrice ? `₹${(project.startingPrice / 100000).toFixed(2)} Lakhs` : 'Price on Request'}
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase', marginBottom: 4 }}>Config</div>
            <div style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)' }}>2, 3, 4 BHK</div>
          </div>
        </div>

        {/* Business Profile Link */}
        <div 
          onClick={() => router.push(`/business/${project.business.id}`)}
          style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-lg)', padding: '16px', display: 'flex', alignItems: 'center', gap: 16, marginBottom: 24, cursor: 'pointer' }}
        >
          {project.business.logoUrl ? (
             <img src={project.business.logoUrl} style={{ width: 48, height: 48, borderRadius: '8px', objectFit: 'cover' }} />
          ) : (
            <div style={{ width: 48, height: 48, borderRadius: '8px', background: '#e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Building2 size={24} color="#64748b" />
            </div>
          )}
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 700 }}>{project.business.name}</h3>
              {project.business.verificationStatus === 'verified' && <CheckCircle2 size={16} color="#16a34a" />}
            </div>
            <p style={{ margin: '4px 0 0', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Marketed By</p>
          </div>
        </div>

        {/* Overview */}
        <h3 style={{ fontSize: '1.2rem', fontWeight: 800, margin: '0 0 12px' }}>Overview</h3>
        <p style={{ fontSize: '0.95rem', color: 'var(--text-secondary)', lineHeight: 1.6, margin: '0 0 24px' }}>
          {project.description || project.shortDescription || 'No description available for this project.'}
        </p>

        {/* Project Details Grid */}
        <h3 style={{ fontSize: '1.2rem', fontWeight: 800, margin: '0 0 16px' }}>Project Details</h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: 32 }}>
          <DetailBox label="Total Area" value={project.totalLandArea || 'N/A'} />
          <DetailBox label="Total Units" value={project.totalUnits || 'N/A'} />
          <DetailBox label="Status" value={project.status || 'N/A'} />
          <DetailBox label="Possession" value={project.possessionDate ? new Date(project.possessionDate).toLocaleDateString() : 'N/A'} />
        </div>

      </div>

      {/* Floating Action Buttons */}
      <div style={{ position: 'fixed', bottom: 0, left: 0, width: '100%', background: 'white', padding: '16px 20px', borderTop: '1px solid var(--border-light)', display: 'flex', gap: 16, zIndex: 50 }}>
        <button style={{ flex: 1, padding: '14px', background: '#f1f5f9', color: 'var(--text-primary)', border: 'none', borderRadius: 'var(--radius-full)', fontWeight: 700, fontSize: '1rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
          <Phone size={18} /> Call
        </button>
        <button style={{ flex: 2, padding: '14px', background: 'var(--primary-blue)', color: 'white', border: 'none', borderRadius: 'var(--radius-full)', fontWeight: 700, fontSize: '1rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, boxShadow: '0 4px 10px rgba(2, 132, 199, 0.3)' }}>
           Enquire Now
        </button>
      </div>

    </div>
  );
}

const DetailBox = ({ label, value }: { label: string, value: string }) => (
  <div style={{ background: '#f8fafc', padding: '12px 16px', borderRadius: '8px', border: '1px solid var(--border-light)' }}>
    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: 4 }}>{label}</div>
    <div style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-primary)' }}>{value}</div>
  </div>
);
