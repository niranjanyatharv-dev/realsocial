"use client";
import { API_BASE_URL } from '@/config/api';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  LayoutDashboard, Users, Target, Building, MessageSquare, 
  TrendingUp, PlusCircle, ArrowRight, Activity, Zap, Sparkles, Home, Plus 
} from 'lucide-react';
import { useAuth } from '../../../contexts/AuthContext';
import { PostEngineManager } from '@/components/builder/PostEngineManager';
import { BuilderPropertyManager } from '@/components/builder/BuilderPropertyManager';

export default function BuilderDashboard() {
  const router = useRouter();
  const { currentUser } = useAuth();
  const [activeTab, setActiveTab] = useState('crm');

  const [demandPools, setDemandPools] = useState<any[]>([]);
  const [loadingPools, setLoadingPools] = useState(true);
  
  const [deals, setDeals] = useState<any[]>([]);
  const [loadingDeals, setLoadingDeals] = useState(true);
  const [builderBusiness, setBuilderBusiness] = useState<any>(null);
  const [projects, setProjects] = useState<any[]>([]);
  const [loadingProjects, setLoadingProjects] = useState(false);
  const [editingProject, setEditingProject] = useState<any | null>(null);
  
  const mockProspects = [
    {
      id: 'mock-1',
      user: { profile: { firstName: 'Ravi', lastName: 'Kumar' }, email: 'ravi.k@example.com' },
      dealTitle: 'Liked your post: "New 3BHK Launches"',
      joinedAt: new Date(Date.now() - 86400000).toISOString(),
      preferredUnit: 'Unknown',
      timeline: 'Exploring',
      source: 'Post Like',
      status: 'new'
    },
    {
      id: 'mock-2',
      user: { profile: { firstName: 'Priya', lastName: 'Singh' }, email: 'priya.s@example.com' },
      dealTitle: 'Viewed your Builder Profile',
      joinedAt: new Date(Date.now() - 172800000).toISOString(),
      preferredUnit: 'Unknown',
      timeline: 'Exploring',
      source: 'Profile Visit',
      status: 'new'
    }
  ];

  const loadBuilderProjects = async (bizId?: string) => {
    if (!bizId) {
      setProjects([]);
      return;
    }
    setLoadingProjects(true);
    try {
      const projRes = await fetch(`${API_BASE_URL}/api/v1/projects?businessId=${bizId}`);
      const projData = await projRes.json();
      if (projData.status === 'success') {
        setProjects(projData.data || []);
      }
    } catch (err) {
      console.error('Error fetching builder projects:', err);
    } finally {
      setLoadingProjects(false);
    }
  };

  useEffect(() => {
    if (!currentUser?.id || currentUser.id === 'guest') return;
    const fetchDashboardData = async () => {
      try {
        const [poolsRes, dealsRes, bizRes] = await Promise.all([
          fetch(`${API_BASE_URL}/api/v1/groups/demand-pools`),
          fetch(`${API_BASE_URL}/api/v1/groups/deals`),
          fetch(`${API_BASE_URL}/api/v1/businesses/user/${currentUser.id}`)
        ]);
        
        const poolsData = await poolsRes.json();
        const dealsData = await dealsRes.json();
        const bizData = await bizRes.json();
        
        if (poolsData.status === 'success') {
          setDemandPools(poolsData.data);
        }
        if (dealsData.status === 'success') {
          setDeals(dealsData.data);
        }
        if (bizData.status === 'success' && Array.isArray(bizData.data) && bizData.data.length > 0) {
          const preferredBiz = bizData.data.find((b: any) => b.category === 'builder') || bizData.data[0];
          setBuilderBusiness(preferredBiz);
          loadBuilderProjects(preferredBiz.id);
        }
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoadingPools(false);
        setLoadingDeals(false);
      }
    };
    fetchDashboardData();
  }, [currentUser?.id]);



  // If not a builder, maybe show a warning, but for now we mock it
  // if (currentUser?.role !== 'builder') return <div>Access Denied</div>

  return (
    <div style={{ width: '100%', minHeight: '100vh', display: 'flex', background: '#f8fafc' }}>
      
      {/* Sidebar */}
      <div style={{ width: '250px', background: 'white', borderRight: '1px solid var(--border-light)', display: 'flex', flexDirection: 'column' }} className="hidden md:flex">
        <div style={{ padding: '24px 20px', borderBottom: '1px solid var(--border-light)' }}>
          <div style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--primary-blue)', display: 'flex', alignItems: 'center', gap: 8 }}>
            <Building size={24} /> Builder Pro
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: 4 }}>
            {builderBusiness?.name || currentUser?.full_name || 'Builder Account'}
          </div>
        </div>

        <div style={{ padding: '20px 12px', display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div 
            onClick={() => setActiveTab('crm')}
            style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px', borderRadius: 12, background: activeTab === 'crm' ? 'var(--primary-blue)' : 'transparent', color: activeTab === 'crm' ? 'white' : 'var(--text-secondary)', fontWeight: 600, cursor: 'pointer' }}
          >
            <Users size={20} /> Builder CRM
          </div>
          <div 
            onClick={() => setActiveTab('demand_pools')}
            style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px', borderRadius: 12, background: activeTab === 'demand_pools' ? 'var(--primary-blue)' : 'transparent', color: activeTab === 'demand_pools' ? 'white' : 'var(--text-secondary)', fontWeight: 600, cursor: 'pointer' }}
          >
            <LayoutDashboard size={20} /> Dashboard Overview
          </div>
          <div 
            onClick={() => setActiveTab('active_deals')}
            style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px', borderRadius: 12, background: activeTab === 'active_deals' ? 'var(--primary-blue)' : 'transparent', color: activeTab === 'active_deals' ? 'white' : 'var(--text-secondary)', fontWeight: 600, cursor: 'pointer' }}
          >
            <Target size={20} /> My Active Deals
          </div>
          <div 
            onClick={() => {
              setEditingProject(null);
              setActiveTab('properties');
            }}
            style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px', borderRadius: 12, background: activeTab === 'properties' ? 'var(--primary-blue)' : 'transparent', color: activeTab === 'properties' ? 'white' : 'var(--text-secondary)', fontWeight: 600, cursor: 'pointer' }}
          >
            <Home size={20} /> My Properties
          </div>
          <div 
            onClick={() => {
              setEditingProject(null);
              setActiveTab('add_property');
            }}
            style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px', borderRadius: 12, background: activeTab === 'add_property' ? 'var(--primary-blue)' : 'transparent', color: activeTab === 'add_property' ? 'white' : 'var(--text-secondary)', fontWeight: 600, cursor: 'pointer' }}
          >
            <Plus size={20} /> Add Property
          </div>
          <div 
            onClick={() => setActiveTab('post_engine')}
            style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: 12, 
              padding: '12px 16px', 
              borderRadius: 12, 
              background: activeTab === 'post_engine' ? 'linear-gradient(135deg, #6366f1, #4f46e5)' : 'transparent', 
              color: activeTab === 'post_engine' ? 'white' : 'var(--text-secondary)', 
              fontWeight: 600, 
              cursor: 'pointer' 
            }}
          >
            <Sparkles size={20} color={activeTab === 'post_engine' ? 'white' : '#6366f1'} /> Auto Post Engine
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px', borderRadius: 12, color: 'var(--text-secondary)', fontWeight: 600, cursor: 'not-allowed', opacity: 0.5 }}>
            <MessageSquare size={20} /> Messages
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div style={{ flex: 1, padding: '24px 20px', overflowY: 'auto', minWidth: 0 }}>
        
        {/* Mobile Tab Navigation */}
        <div className="flex md:hidden" style={{ gap: '8px', overflowX: 'auto', paddingBottom: '12px', marginBottom: '16px', scrollbarWidth: 'none' }}>
          {[
            { id: 'crm', label: 'Builder CRM' },
            { id: 'properties', label: 'My Properties' },
            { id: 'add_property', label: '+ Add Property' },
            { id: 'demand_pools', label: 'Demand Pools' },
            { id: 'active_deals', label: 'Active Deals' },
            { id: 'post_engine', label: 'Auto Post Engine' }
          ].map(t => (
            <button
              key={t.id}
              onClick={() => {
                if (t.id === 'properties' || t.id === 'add_property') setEditingProject(null);
                setActiveTab(t.id);
              }}
              style={{
                padding: '8px 14px',
                borderRadius: '999px',
                border: activeTab === t.id ? 'none' : '1px solid var(--border-medium)',
                background: activeTab === t.id ? 'var(--primary-blue)' : 'white',
                color: activeTab === t.id ? 'white' : 'var(--text-secondary)',
                fontWeight: 600,
                fontSize: '0.82rem',
                whiteSpace: 'nowrap',
                cursor: 'pointer'
              }}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Top Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32, flexWrap: 'wrap', gap: 12 }}>
          <div>
            <h1 style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--text-primary)', margin: '0 0 8px' }}>Dashboard Overview</h1>
            <p style={{ color: 'var(--text-secondary)', margin: 0 }}>Welcome back, {currentUser?.full_name || 'Builder'}! Here&apos;s what&apos;s happening with your projects.</p>
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button 
              onClick={() => {
                setEditingProject(null);
                setActiveTab('add_property');
              }}
              style={{ background: 'var(--primary-blue)', color: 'white', border: 'none', padding: '10px 18px', borderRadius: 'var(--radius-full)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}
            >
              <Plus size={18} /> Add Property
            </button>
            <button 
              onClick={() => router.push('/builder/dashboard/create-deal')}
              style={{ background: 'var(--text-primary)', color: 'white', border: 'none', padding: '10px 20px', borderRadius: 'var(--radius-full)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}
            >
              <PlusCircle size={18} /> Create Group Deal
            </button>
          </div>
        </div>

        {/* Stats Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 20, marginBottom: 32 }}>
          <div style={{ background: 'white', padding: 24, borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-light)', boxShadow: 'var(--shadow-sm)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, color: 'var(--text-secondary)', marginBottom: 12, fontWeight: 600, fontSize: '0.9rem' }}>
              <Home size={18} /> Listed Properties
            </div>
            <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-primary)' }}>{projects.length}</div>
          </div>
          <div style={{ background: 'white', padding: 24, borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-light)', boxShadow: 'var(--shadow-sm)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, color: 'var(--text-secondary)', marginBottom: 12, fontWeight: 600, fontSize: '0.9rem' }}>
              <Activity size={18} /> Active Group Deals
            </div>
            <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-primary)' }}>{deals.length}</div>
          </div>
          <div style={{ background: 'white', padding: 24, borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-light)', boxShadow: 'var(--shadow-sm)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, color: 'var(--text-secondary)', marginBottom: 12, fontWeight: 600, fontSize: '0.9rem' }}>
              <Users size={18} /> Total Interested Buyers
            </div>
            <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-primary)' }}>
              {deals.reduce((acc, d) => acc + (d.members?.length || 0), 0)}
            </div>
          </div>
          <div style={{ background: 'white', padding: 24, borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-light)', boxShadow: 'var(--shadow-sm)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, color: 'var(--text-secondary)', marginBottom: 12, fontWeight: 600, fontSize: '0.9rem' }}>
              <Zap size={18} /> Demand Pools
            </div>
            <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-primary)' }}>{demandPools.length}</div>
          </div>
        </div>

        {/* Dynamic Content based on activeTab */}
        {activeTab === 'demand_pools' && (
          <div style={{ background: 'white', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-light)', overflow: 'hidden' }}>
            <div style={{ padding: '24px', borderBottom: '1px solid var(--border-light)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 800, margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
                <Target size={20} color="var(--primary-blue)" /> Market Demand Pools
              </h2>
            </div>
            
            <div style={{ padding: 0 }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead style={{ background: '#f8fafc', fontSize: '0.85rem', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>
                  <tr>
                    <th style={{ padding: '16px 24px', fontWeight: 600 }}>Location & Type</th>
                    <th style={{ padding: '16px 24px', fontWeight: 600 }}>Budget Range</th>
                    <th style={{ padding: '16px 24px', fontWeight: 600 }}>Pool Progress</th>
                    <th style={{ padding: '16px 24px', fontWeight: 600 }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {loadingPools ? (
                    <tr><td colSpan={4} style={{ padding: 24, textAlign: 'center', color: 'var(--text-secondary)' }}>Loading demand pools...</td></tr>
                  ) : demandPools.length === 0 ? (
                    <tr><td colSpan={4} style={{ padding: 24, textAlign: 'center', color: 'var(--text-secondary)' }}>No active demand pools found.</td></tr>
                  ) : demandPools.map((pool, idx) => (
                    <tr key={pool.id} style={{ borderBottom: '1px solid var(--border-light)' }}>
                      <td style={{ padding: '16px 24px' }}>
                        <div style={{ fontWeight: 700, color: 'var(--text-primary)', marginBottom: 4 }}>{pool.location}</div>
                        <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{pool.bhk} • {pool.propertyType}</div>
                      </td>
                      <td style={{ padding: '16px 24px', fontWeight: 600, color: 'var(--text-primary)' }}>
                        ₹{pool.budgetMin}L - ₹{pool.budgetMax}L
                      </td>
                      <td style={{ padding: '16px 24px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 6 }}>
                          <div style={{ height: 6, flex: 1, background: '#e2e8f0', borderRadius: 3, overflow: 'hidden' }}>
                            <div style={{ width: `${(pool.members.length / pool.buyersNeeded) * 100}%`, height: '100%', background: 'var(--primary-blue)' }} />
                          </div>
                          <span style={{ fontSize: '0.85rem', fontWeight: 700 }}>{pool.members.length}/{pool.buyersNeeded}</span>
                        </div>
                        <div style={{ fontSize: '0.75rem', color: '#f59e0b', fontWeight: 600 }}>Expires in {Math.ceil((new Date(pool.expiresAt).getTime() - Date.now()) / (1000 * 3600 * 24))} Days</div>
                      </td>
                      <td style={{ padding: '16px 24px' }}>
                        <button 
                          onClick={() => router.push(`/builder/dashboard/offer/${pool.id}`)}
                          style={{ background: 'var(--primary-blue)', color: 'white', border: 'none', padding: '8px 16px', borderRadius: 'var(--radius-full)', fontWeight: 600, fontSize: '0.85rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6 }}
                        >
                          Submit Offer <ArrowRight size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'active_deals' && (
          <div style={{ background: 'white', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-light)', overflow: 'hidden' }}>
            <div style={{ padding: '24px', borderBottom: '1px solid var(--border-light)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 800, margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
                <Activity size={20} color="#16a34a" /> My Active Group Deals
              </h2>
            </div>
            
            <div style={{ padding: 0 }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead style={{ background: '#f8fafc', fontSize: '0.85rem', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>
                  <tr>
                    <th style={{ padding: '16px 24px', fontWeight: 600 }}>Deal Title & Location</th>
                    <th style={{ padding: '16px 24px', fontWeight: 600 }}>Group Price</th>
                    <th style={{ padding: '16px 24px', fontWeight: 600 }}>Buyers Joined</th>
                    <th style={{ padding: '16px 24px', fontWeight: 600 }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {loadingDeals ? (
                    <tr><td colSpan={4} style={{ padding: 24, textAlign: 'center', color: 'var(--text-secondary)' }}>Loading active deals...</td></tr>
                  ) : deals.length === 0 ? (
                    <tr><td colSpan={4} style={{ padding: 24, textAlign: 'center', color: 'var(--text-secondary)' }}>You have no active deals. Create one!</td></tr>
                  ) : deals.map((deal) => (
                    <tr key={deal.id} style={{ borderBottom: '1px solid var(--border-light)', cursor: 'pointer' }} onClick={() => router.push(`/groups/${deal.id}`)}>
                      <td style={{ padding: '16px 24px' }}>
                        <div style={{ fontWeight: 700, color: 'var(--text-primary)', marginBottom: 4 }}>{deal.title}</div>
                        <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{deal.location}</div>
                      </td>
                      <td style={{ padding: '16px 24px', fontWeight: 600, color: '#16a34a' }}>
                        ₹{deal.groupPrice}L
                      </td>
                      <td style={{ padding: '16px 24px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 6 }}>
                          <div style={{ height: 6, flex: 1, background: '#e2e8f0', borderRadius: 3, overflow: 'hidden' }}>
                            <div style={{ width: `${((deal.members?.length || 0) / deal.buyersNeeded) * 100}%`, height: '100%', background: '#16a34a' }} />
                          </div>
                          <span style={{ fontSize: '0.85rem', fontWeight: 700 }}>{deal.members?.length || 0}/{deal.buyersNeeded}</span>
                        </div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Target: {deal.buyersNeeded}</div>
                      </td>
                      <td style={{ padding: '16px 24px' }}>
                        <span style={{ padding: '4px 8px', background: '#dcfce7', color: '#16a34a', borderRadius: 6, fontSize: '0.75rem', fontWeight: 800 }}>ACTIVE</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'crm' && (
          <div style={{ background: 'white', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-light)', overflow: 'hidden' }}>
            <div style={{ padding: '24px', borderBottom: '1px solid var(--border-light)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 800, margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
                <Users size={20} color="var(--primary-blue)" /> Lead Management (CRM)
              </h2>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Interested Buyers from Active Deals</div>
            </div>
            
            <div style={{ padding: 0 }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead style={{ background: '#f8fafc', fontSize: '0.85rem', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>
                  <tr>
                    <th style={{ padding: '16px 24px', fontWeight: 600 }}>Buyer Name</th>
                    <th style={{ padding: '16px 24px', fontWeight: 600 }}>Interest Source</th>
                    <th style={{ padding: '16px 24px', fontWeight: 600 }}>Preferences</th>
                    <th style={{ padding: '16px 24px', fontWeight: 600 }}>Status</th>
                    <th style={{ padding: '16px 24px', fontWeight: 600 }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {loadingDeals ? (
                    <tr><td colSpan={5} style={{ padding: 24, textAlign: 'center', color: 'var(--text-secondary)' }}>Loading leads...</td></tr>
                  ) : [...deals.flatMap(d => d.members.map((m: any) => ({ ...m, dealTitle: d.title, source: 'Group Deal' }))), ...mockProspects].length === 0 ? (
                    <tr><td colSpan={5} style={{ padding: 24, textAlign: 'center', color: 'var(--text-secondary)' }}>No leads found. Promote your deals!</td></tr>
                  ) : [...deals.flatMap(d => d.members.map((m: any) => ({ ...m, dealTitle: d.title, source: 'Group Deal' }))), ...mockProspects].map((lead, idx) => (
                    <tr key={lead.id || idx} style={{ borderBottom: '1px solid var(--border-light)' }}>
                      <td style={{ padding: '16px 24px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                          <div style={{ width: 36, height: 36, borderRadius: '50%', background: '#e0f2fe', color: '#0369a1', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700 }}>
                            {lead.user?.profile?.firstName?.[0] || 'B'}
                          </div>
                          <div>
                            <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{lead.user?.profile?.firstName ? `${lead.user.profile.firstName} ${lead.user.profile.lastName}` : 'Anonymous Buyer'}</div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{lead.user?.email || 'No email provided'}</div>
                          </div>
                        </div>
                      </td>
                      <td style={{ padding: '16px 24px' }}>
                        <div style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: 4, display: 'flex', alignItems: 'center', gap: 6 }}>
                          {lead.dealTitle}
                        </div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 6 }}>
                          <span style={{ 
                            padding: '2px 6px', borderRadius: 4, fontWeight: 700, fontSize: '0.65rem',
                            background: lead.source === 'Group Deal' ? '#dcfce7' : '#fef9c3',
                            color: lead.source === 'Group Deal' ? '#16a34a' : '#ca8a04'
                          }}>
                            {lead.source}
                          </span>
                          • {new Date(lead.joinedAt).toLocaleDateString()}
                        </div>
                      </td>
                      <td style={{ padding: '16px 24px' }}>
                        <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: 4 }}>Unit: <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{lead.preferredUnit || 'Any'}</span></div>
                        <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Timeline: <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{lead.timeline || 'Flexible'}</span></div>
                      </td>
                      <td style={{ padding: '16px 24px' }}>
                        <select style={{ padding: '6px 12px', borderRadius: 8, border: '1px solid var(--border-medium)', background: '#f8fafc', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)', outline: 'none' }}>
                          <option value="new">New Lead</option>
                          <option value="contacted">Contacted</option>
                          <option value="negotiating">Negotiating</option>
                          <option value="closed">Closed Won</option>
                        </select>
                      </td>
                      <td style={{ padding: '16px 24px' }}>
                        <button style={{ background: 'white', color: 'var(--primary-blue)', border: '1px solid var(--primary-blue)', padding: '6px 16px', borderRadius: 'var(--radius-full)', fontWeight: 600, fontSize: '0.8rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6 }}>
                          <MessageSquare size={14} /> Chat
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 4: Automated Post Engine */}
        {activeTab === 'post_engine' && (
          <PostEngineManager />
        )}

        {/* Properties List & Add Property Form */}
        {(activeTab === 'properties' || activeTab === 'add_property') && (
          <BuilderPropertyManager
            mode={activeTab === 'add_property' ? 'form' : 'list'}
            currentUser={currentUser}
            builderBusiness={builderBusiness}
            projects={projects}
            loadingProjects={loadingProjects}
            editingProject={editingProject}
            onSelectMode={(nextTab, projToEdit = null) => {
              setEditingProject(projToEdit || null);
              setActiveTab(nextTab);
            }}
            onSaved={(newBiz) => {
              if (newBiz) {
                setBuilderBusiness(newBiz);
                loadBuilderProjects(newBiz.id);
              } else {
                loadBuilderProjects(builderBusiness?.id);
              }
            }}
          />
        )}

      </div>
    </div>
  );
}
