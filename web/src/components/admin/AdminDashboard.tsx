'use client';

import React, { useState } from 'react';
import { Shield, ShieldAlert, CheckCircle, AlertTriangle, Users, Building, FileText, Search, CreditCard, LayoutTemplate, MessageSquare, Trash2, Check, Clock, Edit2, BarChart2, ShieldCheck } from 'lucide-react';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('verification');

  // Mock data for Verification Queue
  const verificationQueue = [
    { id: 1, type: 'project', name: 'Skyline Heights', builder: 'Aura Developers', submittedAt: '2h ago', status: 'pending' },
    { id: 2, type: 'builder', name: 'Toll Brothers India', submittedAt: '5h ago', status: 'pending' },
    { id: 3, type: 'project', name: 'Eco Spaces Tower B', builder: 'Eco Spaces', submittedAt: '1d ago', status: 'pending' }
  ];

  // Mock data for Moderation Reports
  const reports = [
    { id: 1, type: 'review', content: 'Fake review spam by bot...', reportedBy: 4, item: 'Skyline Heights Review' },
    { id: 2, type: 'post', content: 'Buy cheap land crypto scheme click here...', reportedBy: 12, item: 'Locality Feed Post' }
  ];

  // Mock data for Users
  const usersList = [
    { id: 1, name: 'Rahul Deshmukh', role: 'Buyer', status: 'Active', joined: '12 Jan 2024' },
    { id: 2, name: 'Aura Developers', role: 'Builder', status: 'Verified', joined: '05 Feb 2024' },
    { id: 3, name: 'Vikram Singh', role: 'Broker', status: 'Pending Verification', joined: '10 Mar 2024' }
  ];

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', width: '100%', padding: '24px', minHeight: '100vh' }}>
      <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-lg)', overflow: 'hidden', boxShadow: 'var(--shadow-sm)' }}>
      <div style={{ padding: '24px 16px', background: 'var(--bg-surface)', borderBottom: '1px solid var(--border-light)' }}>
        <h1 style={{ fontSize: '1.5rem', margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
          <Shield color="var(--primary-blue)" /> Admin Control Center
        </h1>
        <p style={{ color: 'var(--text-secondary)', marginTop: 8, fontSize: '0.9rem' }}>
          Manage verifications, content moderation, and platform users.
        </p>

        {/* Dashboard Tabs */}
        <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', marginTop: '24px', paddingBottom: '8px', scrollbarWidth: 'none' }}>
          <button onClick={() => setActiveTab('verification')} className={`tag ${activeTab === 'verification' ? 'active' : ''}`} style={activeTab === 'verification' ? {background: 'var(--primary-blue)', color: 'white'} : {}}>
            <CheckCircle size={16} /> Verification Queue
          </button>
          <button onClick={() => setActiveTab('moderation')} className={`tag ${activeTab === 'moderation' ? 'active' : ''}`} style={activeTab === 'moderation' ? {background: 'var(--primary-blue)', color: 'white'} : {}}>
            <ShieldAlert size={16} /> Content Moderation
          </button>
          <button onClick={() => setActiveTab('users')} className={`tag ${activeTab === 'users' ? 'active' : ''}`} style={activeTab === 'users' ? {background: 'var(--primary-blue)', color: 'white'} : {}}>
            <Users size={16} /> Manage Users
          </button>
          <button onClick={() => setActiveTab('ads')} className={`tag ${activeTab === 'ads' ? 'active' : ''}`} style={activeTab === 'ads' ? {background: 'var(--primary-blue)', color: 'white'} : {}}>
            <LayoutTemplate size={16} /> Ads & Subscriptions
          </button>
          <button onClick={() => setActiveTab('analytics')} className={`tag ${activeTab === 'analytics' ? 'active' : ''}`} style={activeTab === 'analytics' ? {background: 'var(--primary-blue)', color: 'white'} : {}}>
            <BarChart2 size={16} /> Platform Analytics
          </button>
        </div>
      </div>

      <div style={{ padding: '16px' }}>
        
        {/* VERIFICATION QUEUE TAB */}
        {activeTab === 'verification' && (
          <div>
            <h3 style={{ marginBottom: '16px', fontSize: '1.1rem' }}>Pending Verifications</h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {verificationQueue.map(item => (
                <div key={item.id} style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-md)', padding: '16px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
                    <div>
                      <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--primary-blue)', letterSpacing: '0.5px', textTransform: 'uppercase', marginBottom: 4 }}>
                        {item.type} Verification
                      </div>
                      <h4 style={{ margin: '0 0 4px', fontSize: '1.1rem' }}>{item.name}</h4>
                      {item.builder && <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>By: {item.builder}</div>}
                    </div>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 4 }}><Clock size={12}/> {item.submittedAt}</span>
                  </div>
                  
                  <div style={{ background: 'var(--bg-main)', padding: '12px', borderRadius: 'var(--radius-md)', marginBottom: 16 }}>
                    <div style={{ fontSize: '0.85rem', fontWeight: 600, marginBottom: 8 }}>Missing Badges (Requires Review):</div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                      {item.type === 'project' ? (
                        <>
                          <span className="rera-badge" style={{ background: 'var(--bg-surface)' }}><ShieldCheck size={12}/> RERA Verified</span>
                          <span className="rera-badge" style={{ background: 'var(--bg-surface)' }}><ShieldCheck size={12}/> Project Verified</span>
                          <span className="rera-badge" style={{ background: 'var(--bg-surface)' }}><CheckCircle size={12}/> Price Verified</span>
                        </>
                      ) : (
                        <span className="rera-badge" style={{ background: 'var(--bg-surface)' }}><ShieldCheck size={12}/> Builder Verified</span>
                      )}
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: 12 }}>
                    <button className="btn-primary" style={{ flex: 1, padding: '8px', fontSize: '0.9rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}><Check size={16}/> Approve All</button>
                    <button className="btn-secondary" style={{ flex: 1, padding: '8px', fontSize: '0.9rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}><Edit2 size={16}/> Review Documents</button>
                  </div>
                </div>
              ))}
            </div>

            <div style={{ marginTop: 24, padding: 16, border: '1px solid var(--border-medium)', borderRadius: 'var(--radius-md)', background: '#f0fdf4', color: '#166534', fontSize: '0.9rem' }}>
              <strong><CheckCircle size={16} style={{ display: 'inline', verticalAlign: 'text-bottom' }} /> System Note:</strong> Verified entities will display a badge and a timestamp (e.g., "Last verified: 12 Oct 2024").
            </div>
          </div>
        )}

        {/* CONTENT MODERATION TAB */}
        {activeTab === 'moderation' && (
          <div>
            <h3 style={{ marginBottom: '16px', fontSize: '1.1rem', display: 'flex', justifyContent: 'space-between' }}>
              Reported Content <span style={{ background: '#fee2e2', color: '#b91c1c', padding: '2px 8px', borderRadius: 12, fontSize: '0.8rem' }}>{reports.length} pending</span>
            </h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {reports.map(report => (
                <div key={report.id} style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-md)', padding: '16px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                    <div>
                      <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#dc2626', letterSpacing: '0.5px', textTransform: 'uppercase', marginBottom: 4 }}>
                        <AlertTriangle size={12} style={{display:'inline'}}/> Reported {report.type}
                      </div>
                      <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Item: {report.item}</div>
                    </div>
                    <span style={{ fontSize: '0.8rem', background: 'var(--bg-main)', padding: '4px 8px', borderRadius: 4 }}>
                      <strong>{report.reportedBy}</strong> users reported this
                    </span>
                  </div>
                  
                  <div style={{ background: '#fef2f2', borderLeft: '3px solid #dc2626', padding: '12px', fontSize: '0.95rem', color: '#7f1d1d', marginBottom: 16 }}>
                    "{report.content}"
                  </div>

                  <div style={{ display: 'flex', gap: 12 }}>
                    <button className="btn-primary" style={{ flex: 1, padding: '8px', fontSize: '0.9rem', background: '#dc2626', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }} onClick={() => window.confirm('Are you sure you want to permanently delete this content?')}>
                      <Trash2 size={16}/> Remove Spam
                    </button>
                    <button className="btn-secondary" style={{ flex: 1, padding: '8px', fontSize: '0.9rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}><Check size={16}/> Keep (Ignore)</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* MANAGE USERS TAB */}
        {activeTab === 'users' && (
          <div>
            <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
              <div style={{ flex: 1, position: 'relative' }}>
                <Search size={16} color="var(--text-secondary)" style={{ position: 'absolute', left: 12, top: 10 }} />
                <input type="text" placeholder="Search users, builders..." style={{ width: '100%', padding: '8px 12px 8px 36px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-medium)', background: 'var(--bg-surface)' }} />
              </div>
            </div>

            <div style={{ background: 'var(--bg-surface)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-light)', overflow: 'hidden' }}>
              {usersList.map((user, i) => (
                <div key={user.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px', borderBottom: i !== usersList.length - 1 ? '1px solid var(--border-light)' : 'none' }}>
                  <div>
                    <h4 style={{ margin: '0 0 4px', fontSize: '1rem' }}>{user.name}</h4>
                    <div style={{ display: 'flex', gap: 8, fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                      <span style={{ fontWeight: 600, color: 'var(--primary-blue)' }}>{user.role}</span> • {user.joined}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '0.8rem', marginBottom: 4, color: user.status === 'Active' || user.status === 'Verified' ? '#16a34a' : '#d97706' }}>
                      {user.status}
                    </div>
                    <button style={{ background: 'none', border: 'none', color: 'var(--primary-blue)', fontSize: '0.85rem', cursor: 'pointer', padding: 0 }}>Manage</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ADS & SUBSCRIPTIONS TAB */}
        {activeTab === 'ads' && (
          <div>
            <h3 style={{ marginBottom: '16px', fontSize: '1.1rem' }}>Platform Revenue & Ads</h3>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 24 }}>
              <div style={{ background: 'var(--bg-surface)', padding: 16, borderRadius: 'var(--radius-md)', border: '1px solid var(--border-light)' }}>
                <CreditCard size={20} color="var(--primary-blue)" style={{ marginBottom: 8 }} />
                <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Active Subscriptions</div>
                <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>142</div>
              </div>
              <div style={{ background: 'var(--bg-surface)', padding: 16, borderRadius: 'var(--radius-md)', border: '1px solid var(--border-light)' }}>
                <LayoutTemplate size={20} color="#8b5cf6" style={{ marginBottom: 8 }} />
                <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Running Ad Campaigns</div>
                <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>28</div>
              </div>
            </div>

            <h4 style={{ marginBottom: 12 }}>Pending Ad Approvals</h4>
            <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-md)', padding: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h4 style={{ margin: '0 0 4px', fontSize: '0.95rem' }}>Premium Banner: Diwali Offer</h4>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>By Aura Developers</div>
              </div>
              <button className="btn-primary" style={{ padding: '6px 12px', fontSize: '0.85rem' }}>Review Ad</button>
            </div>
          </div>
        )}

      </div>
      {activeTab === 'analytics' && (
        <div style={{ padding: '24px 16px' }}>
          <h3 style={{ marginBottom: '16px' }}>Platform Analytics (Last 30 Days)</h3>
          
          <div className="project-stats-grid">
            <div className="stat-box" style={{ background: '#f0fdf4', border: '1px solid #bbf7d0' }}>
              <span className="stat-label">Total Active Users</span>
              <span className="stat-value text-2xl text-green-700">14,500</span>
            </div>
            <div className="stat-box" style={{ background: '#eff6ff', border: '1px solid #bfdbfe' }}>
              <span className="stat-label">AI Searches Performed</span>
              <span className="stat-value text-2xl text-blue-700">45,000</span>
            </div>
            <div className="stat-box" style={{ background: '#fef08a', border: '1px solid #fde047' }}>
              <span className="stat-label">Site Visits Booked</span>
              <span className="stat-value text-2xl text-yellow-700">3,240</span>
            </div>
            <div className="stat-box" style={{ background: '#f3e8ff', border: '1px solid #e9d5ff' }}>
              <span className="stat-label">Subscription Revenue</span>
              <span className="stat-value text-2xl text-purple-700">₹14.5L</span>
            </div>
          </div>
          
          <div style={{ marginTop: '32px', padding: '16px', background: 'var(--bg-surface)', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-md)' }}>
            <h4 style={{ marginBottom: '16px' }}>Traffic by Source</h4>
            <div style={{ height: '200px', display: 'flex', alignItems: 'flex-end', gap: '16px', paddingBottom: '20px', borderBottom: '1px solid var(--border-light)' }}>
              <div style={{ flex: 1, height: '80%', background: 'var(--primary-blue)', borderRadius: '4px 4px 0 0', position: 'relative' }}><span style={{position: 'absolute', bottom: '-20px', left: '50%', transform: 'translateX(-50%)', fontSize: '12px'}}>Direct</span></div>
              <div style={{ flex: 1, height: '100%', background: '#3b82f6', borderRadius: '4px 4px 0 0', position: 'relative' }}><span style={{position: 'absolute', bottom: '-20px', left: '50%', transform: 'translateX(-50%)', fontSize: '12px'}}>Organic Search</span></div>
              <div style={{ flex: 1, height: '40%', background: '#60a5fa', borderRadius: '4px 4px 0 0', position: 'relative' }}><span style={{position: 'absolute', bottom: '-20px', left: '50%', transform: 'translateX(-50%)', fontSize: '12px'}}>Social</span></div>
              <div style={{ flex: 1, height: '20%', background: '#93c5fd', borderRadius: '4px 4px 0 0', position: 'relative' }}><span style={{position: 'absolute', bottom: '-20px', left: '50%', transform: 'translateX(-50%)', fontSize: '12px'}}>Referral</span></div>
            </div>
          </div>
        </div>
      )}

      </div>
    </div>
  );
};

export default AdminDashboard;
