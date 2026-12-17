'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search, Filter, Phone, Mail, Calendar, User, Tag, Edit, MoreHorizontal, ChevronRight, Plus, Users, BarChart, Flame, Thermometer, ThermometerSnowflake, Sparkles, LayoutDashboard } from 'lucide-react';

const mockLeads = [
  {
    id: 1, name: 'Aditi Desai', phone: '+91 9876543210', email: 'aditi@example.com',
    budget: '₹1 - 1.2 Cr', requirement: '3 BHK', location: 'Baner',
    source: 'Instagram Ad', status: 'Site Visit', assigned: 'Rahul K.',
    lastContact: 'Today, 10:30 AM', nextFollowUp: 'Tomorrow, 2:00 PM', tags: ['High Intent', 'Immediate'],
    score: 'HOT', scoreReason: 'Saved project 4 times. Requested site visit. Viewed 7 properties in similar budget.'
  },
  {
    id: 2, name: 'Vikram Singh', phone: '+91 9123456789', email: 'vikram@example.com',
    budget: '₹80 - 95 Lakh', requirement: '2 BHK', location: 'Wakad',
    source: 'Website', status: 'New', assigned: 'Unassigned',
    lastContact: '-', nextFollowUp: '-', tags: [],
    score: 'COLD', scoreReason: 'Only viewed 1 property. No engagement since sign up 2 weeks ago.'
  },
  {
    id: 3, name: 'Neha Sharma', phone: '+91 9988776655', email: 'neha@example.com',
    budget: '₹1.5 - 2 Cr', requirement: '4 BHK', location: 'Hinjewadi',
    source: 'Referral', status: 'Negotiation', assigned: 'Priya M.',
    lastContact: 'Yesterday', nextFollowUp: '12 Oct, 11:00 AM', tags: ['NRI', 'Investment'],
    score: 'WARM', scoreReason: 'Opened email brochure and replied. Searching consistently for 1 month.'
  }
];

const statusColors = {
  'New': { bg: '#fee2e2', text: '#991b1b' },
  'Contacted': { bg: '#fef3c7', text: '#92400e' },
  'Qualified': { bg: '#e0e7ff', text: '#3730a3' },
  'Site Visit': { bg: '#dcfce7', text: '#166534' },
  'Negotiation': { bg: '#fce7f3', text: '#9d174d' },
  'Booked': { bg: '#ecfdf5', text: '#065f46' },
  'Lost': { bg: '#f3f4f6', text: '#374151' }
};

const scoreColors = {
  'HOT': { bg: '#fef2f2', text: '#ef4444', icon: <Flame size={14} /> },
  'WARM': { bg: '#fff7ed', text: '#f97316', icon: <Thermometer size={14} /> },
  'COLD': { bg: '#f0fdfa', text: '#0d9488', icon: <ThermometerSnowflake size={14} /> }
};

const BuilderDashboard = () => {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const filteredLeads = mockLeads.filter(lead => 
    (statusFilter === 'All' || lead.status === statusFilter) &&
    (lead.name.toLowerCase().includes(searchTerm.toLowerCase()) || lead.phone.includes(searchTerm))
  );

  return (
    <div className="feed-column" style={{ background: 'var(--bg-main)', minHeight: '100vh', paddingBottom: '64px' }}>
      
      {/* Header */}
      <div style={{ padding: '24px 16px', background: 'var(--bg-surface)', borderBottom: '1px solid var(--border-light)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', marginBottom: '16px', flexWrap: 'wrap' }}>
          <h1 style={{ fontSize: '1.5rem', margin: 0 }}>Builder CRM</h1>
          <button
            onClick={() => router.push('/builder/dashboard')}
            style={{
              background: 'var(--primary-blue)',
              color: 'white',
              border: 'none',
              padding: '8px 16px',
              borderRadius: '10px',
              fontSize: '0.85rem',
              fontWeight: 700,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <LayoutDashboard size={15} /> Go to Dashboard
          </button>
        </div>
        
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '24px' }}>
          <div className="sidebar-card" style={{ marginBottom: 0, padding: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--text-secondary)', marginBottom: 8 }}><Users size={16}/> Total Leads</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>1,284</div>
          </div>
          <div className="sidebar-card" style={{ marginBottom: 0, padding: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--text-secondary)', marginBottom: 8 }}><Calendar size={16}/> Site Visits Today</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--primary-blue)' }}>12</div>
          </div>
        </div>

        {/* Search & Filter */}
        <div style={{ display: 'flex', gap: '12px' }}>
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', background: 'var(--bg-main)', border: '1px solid var(--border-medium)', borderRadius: 'var(--radius-md)', padding: '8px 12px' }}>
            <Search size={18} color="var(--text-secondary)" />
            <input 
              type="text" 
              placeholder="Search leads..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ border: 'none', background: 'transparent', outline: 'none', marginLeft: '8px', width: '100%' }}
            />
          </div>
          <button className="btn-secondary" style={{ padding: '8px 12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Filter size={18} /> Filters
          </button>
        </div>

        <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', padding: '16px 0 0', scrollbarWidth: 'none' }}>
          {['All', 'New', 'Contacted', 'Site Visit', 'Negotiation', 'Booked'].map(status => (
            <button 
              key={status}
              onClick={() => setStatusFilter(status)}
              className="tag" 
              style={{ 
                background: statusFilter === status ? 'var(--primary-blue)' : 'var(--bg-main)', 
                color: statusFilter === status ? 'white' : 'var(--text-primary)',
                border: statusFilter === status ? 'none' : '1px solid var(--border-medium)',
                cursor: 'pointer'
              }}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Lead List */}
      <div style={{ padding: '16px' }}>
        {filteredLeads.map(lead => (
          <div key={lead.id} style={{ background: 'var(--bg-surface)', borderRadius: 'var(--radius-md)', padding: '16px', marginBottom: '16px', border: '1px solid var(--border-light)', boxShadow: 'var(--shadow-sm)' }}>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', margin: '0 0 4px' }}>
                  <h3 style={{ fontSize: '1.1rem', margin: 0 }}>{lead.name}</h3>
                  <span style={{ 
                    display: 'flex', alignItems: 'center', gap: 4,
                    background: scoreColors[lead.score].bg, 
                    color: scoreColors[lead.score].text, 
                    padding: '2px 6px', borderRadius: '4px', fontSize: '0.65rem', fontWeight: 700, letterSpacing: '0.5px'
                  }}>
                    {scoreColors[lead.score].icon} {lead.score}
                  </span>
                </div>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{lead.source}</span>
              </div>
              <span style={{ 
                background: statusColors[lead.status]?.bg || '#f3f4f6', 
                color: statusColors[lead.status]?.text || '#374151', 
                padding: '4px 10px', borderRadius: 'var(--radius-full)', fontSize: '0.75rem', fontWeight: 600 
              }}>
                {lead.status}
              </span>
            </div>

            {/* AI Score Reason Callout */}
            <div style={{ 
              background: '#f8fafc', borderLeft: `3px solid ${scoreColors[lead.score].text}`, 
              padding: '8px 12px', borderRadius: '0 4px 4px 0', marginBottom: '16px',
              display: 'flex', gap: '8px', alignItems: 'flex-start'
            }}>
              <Sparkles size={14} color="var(--primary-blue)" style={{ marginTop: 2, flexShrink: 0 }} />
              <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                <strong>AI Analysis:</strong> {lead.scoreReason}
              </p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', fontSize: '0.85rem', marginBottom: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--text-secondary)' }}><Phone size={14}/> {lead.phone}</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--text-secondary)' }}><User size={14}/> {lead.assigned}</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--text-secondary)' }}><Tag size={14}/> {lead.budget} • {lead.requirement}</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--text-secondary)' }}><Calendar size={14}/> FUP: {lead.nextFollowUp}</div>
            </div>

            {lead.tags.length > 0 && (
              <div style={{ display: 'flex', gap: '6px', marginBottom: '16px' }}>
                {lead.tags.map(t => (
                  <span key={t} style={{ background: '#fef3c7', color: '#92400e', fontSize: '0.7rem', padding: '2px 8px', borderRadius: '4px', fontWeight: 600 }}>{t}</span>
                ))}
              </div>
            )}

            <div style={{ display: 'flex', gap: '12px', borderTop: '1px solid var(--border-light)', paddingTop: '16px' }}>
              <button className="btn-secondary" style={{ flex: 1, padding: '8px', fontSize: '0.85rem' }}><Phone size={14} /> Call</button>
              <button className="btn-secondary" style={{ flex: 1, padding: '8px', fontSize: '0.85rem' }}><Calendar size={14} /> Schedule</button>
              <button className="btn-secondary" style={{ flex: 1, padding: '8px', fontSize: '0.85rem' }}><Edit size={14} /> Update</button>
            </div>
          </div>
        ))}
      </div>

      {/* Floating Action Button */}
      <button style={{
        position: 'fixed', bottom: 80, right: 24, width: 56, height: 56, borderRadius: '50%',
        background: 'var(--primary-blue)', color: 'white', border: 'none', boxShadow: 'var(--shadow-md)',
        display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', zIndex: 100
      }}>
        <Plus size={28} />
      </button>

    </div>
  );
};

export default BuilderDashboard;
