"use client";
import { API_BASE_URL } from '@/config/api';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Building, Plus, Grid, Search, Filter, MoreVertical, Eye, Image as ImageIcon, MapPin, Activity, LayoutDashboard } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

export default function BusinessDashboard() {
  const params = useParams();
  const router = useRouter();
  const { currentUser } = useAuth();
  const [business, setBusiness] = useState<any>(null);
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('published'); // published, draft, archived

  useEffect(() => {
    // Fetch business and projects
    const fetchData = async () => {
      try {
        const busRes = await fetch(`${API_BASE_URL}/api/v1/businesses/${params.id}`);
        const busData = await busRes.json();
        if (busData.status === 'success') {
          setBusiness(busData.data);
        }

        const projRes = await fetch(`${API_BASE_URL}/api/v1/projects?businessId=${params.id}`);
        const projData = await projRes.json();
        if (projData.status === 'success') {
          setProjects(projData.data);
        }
      } catch (err) {
        console.error('Failed to fetch data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [params.id]);

  if (loading) {
    return <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Loading dashboard...</div>;
  }

  const filteredProjects = projects.filter(p => p.publishStatus === activeTab);

  return (
    <div style={{ background: 'var(--bg-main)', minHeight: '100vh', fontFamily: 'Inter, sans-serif' }}>
      
      {/* Header */}
      <div style={{ background: 'white', borderBottom: '1px solid var(--border-light)', padding: '16px 20px', position: 'sticky', top: 0, zIndex: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px', marginBottom: '16px', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <button onClick={() => router.push('/profile/businesses')} style={{ background: 'transparent', border: 'none', cursor: 'pointer', display: 'flex' }}>
              <ArrowLeft size={24} color="var(--text-primary)" />
            </button>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              {business?.logoUrl ? (
                <img src={business.logoUrl} alt="Logo" style={{ width: 32, height: 32, borderRadius: '8px', objectFit: 'cover' }} />
              ) : (
                <Building size={24} color="var(--primary-blue)" />
              )}
              <h1 style={{ fontSize: '1.25rem', fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>{business?.name} Dashboard</h1>
            </div>
          </div>

          {(currentUser?.role === 'builder' || business?.category === 'builder') && (
            <button
              onClick={() => router.push('/builder/dashboard')}
              style={{
                background: '#0f172a',
                color: 'white',
                border: 'none',
                padding: '8px 16px',
                borderRadius: '10px',
                fontSize: '0.84rem',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px'
              }}
            >
              <LayoutDashboard size={15} /> Go to Builder Dashboard
            </button>
          )}
        </div>

        <div style={{ display: 'flex', gap: '24px', overflowX: 'auto', scrollbarWidth: 'none', borderBottom: '1px solid var(--border-light)' }}>
          {['published', 'draft', 'archived'].map(tab => (
            <div 
              key={tab}
              onClick={() => setActiveTab(tab)}
              style={{ 
                padding: '12px 0', 
                color: activeTab === tab ? 'var(--primary-blue)' : 'var(--text-secondary)',
                fontWeight: activeTab === tab ? 700 : 600,
                borderBottom: activeTab === tab ? '2px solid var(--primary-blue)' : '2px solid transparent',
                cursor: 'pointer',
                textTransform: 'capitalize'
              }}
            >
              {tab} Projects
            </div>
          ))}
        </div>
      </div>

      <div style={{ padding: '24px 20px' }}>
        
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <h2 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 700 }}>{activeTab.charAt(0).toUpperCase() + activeTab.slice(1)} Projects</h2>
          <button 
            onClick={() => router.push(`/profile/businesses/${params.id}/projects/new`)}
            style={{ 
              background: 'var(--primary-blue)', color: 'white', border: 'none', 
              padding: '10px 16px', borderRadius: 'var(--radius-full)', fontSize: '0.9rem', 
              fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6,
              boxShadow: '0 4px 10px rgba(2, 132, 199, 0.2)'
            }}
          >
            <Plus size={18} /> Create Project
          </button>
        </div>

        {filteredProjects.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 20px', background: 'var(--bg-surface)', borderRadius: 'var(--radius-lg)', border: '1px dashed var(--border-light)' }}>
            <Grid size={48} color="var(--border-light)" style={{ marginBottom: 16 }} />
            <h3 style={{ margin: '0 0 8px', color: 'var(--text-primary)' }}>No {activeTab} projects</h3>
            <p style={{ color: 'var(--text-secondary)', margin: '0 0 24px', fontSize: '0.9rem' }}>
              Create your first project to start generating leads.
            </p>
            <button 
              onClick={() => router.push(`/profile/businesses/${params.id}/projects/new`)}
              style={{ background: 'var(--primary-blue)', color: 'white', border: 'none', padding: '10px 24px', borderRadius: 'var(--radius-full)', fontWeight: 600, cursor: 'pointer' }}
            >
              Create New Project
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {filteredProjects.map(project => (
              <div key={project.id} style={{ background: 'white', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-light)', overflow: 'hidden', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>
                <div style={{ height: 120, position: 'relative' }}>
                  {project.media?.[0]?.url ? (
                    <img src={project.media[0].url} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    <div style={{ width: '100%', height: '100%', background: '#e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <ImageIcon size={32} color="#94a3b8" />
                    </div>
                  )}
                  <div style={{ position: 'absolute', top: 12, right: 12, background: 'white', padding: '4px 10px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                    {project.status || 'Upcoming'}
                  </div>
                </div>
                
                <div style={{ padding: '16px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                      <h3 style={{ margin: '0 0 4px', fontSize: '1.1rem', fontWeight: 700 }}>{project.name}</h3>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                        <MapPin size={14} /> {project.locality}, {project.city}
                      </div>
                    </div>
                    <button style={{ background: 'transparent', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}>
                      <MoreVertical size={20} />
                    </button>
                  </div>
                  
                  <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginTop: '16px', paddingTop: '16px', borderTop: '1px solid var(--border-light)' }}>
                    <div style={{ flex: 1, textAlign: 'center' }}>
                      <div style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)' }}>{project._count?.followers || 0}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Followers</div>
                    </div>
                    <div style={{ width: 1, height: 24, background: 'var(--border-light)' }}></div>
                    <div style={{ flex: 1, textAlign: 'center' }}>
                      <div style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)' }}>{project._count?.leads || 0}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Enquiries</div>
                    </div>
                  </div>
                </div>
                
                <div style={{ display: 'flex', borderTop: '1px solid var(--border-light)' }}>
                  <button onClick={() => window.open(`/projects/${project.slug}`, '_blank')} style={{ flex: 1, padding: '12px', background: '#f8fafc', border: 'none', borderRight: '1px solid var(--border-light)', color: 'var(--text-primary)', fontWeight: 600, fontSize: '0.85rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                    <Eye size={16} /> View
                  </button>
                  <button onClick={() => router.push(`/profile/businesses/${params.id}/projects/${project.id}/edit`)} style={{ flex: 1, padding: '12px', background: '#f8fafc', border: 'none', color: 'var(--text-primary)', fontWeight: 600, fontSize: '0.85rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                    <Activity size={16} /> Manage
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
