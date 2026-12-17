import React, { useState } from 'react';
import { 
  Briefcase, Wrench, Star, Users, Phone, Mail, Calendar, 
  Plus, CheckCircle2, DollarSign, Clock, Filter, Search, 
  MessageCircle, ArrowUpRight, ShieldCheck, Sparkles, Image as ImageIcon,
  Check, ChevronRight, Eye
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

const initialInquiries = [
  {
    id: 'inq-1',
    clientName: 'Aditya Kulkarni',
    phone: '+91 98234 11223',
    email: 'aditya.k@gmail.com',
    service: 'Full 3BHK Modular Interior',
    asset: 'Skyline Heights (Baner, Pune)',
    budget: '₹12 - 15 Lakh',
    timeline: 'Immediate (Possession next month)',
    status: 'Site Visit Scheduled',
    date: 'Today, 11:30 AM',
    notes: 'Requested Italian marble finish for living room and modern handleless modular kitchen.'
  },
  {
    id: 'inq-2',
    clientName: 'Priya Sharma',
    phone: '+91 97112 34567',
    email: 'priya.s@yahoo.com',
    service: 'Luxury Living & Master Bedroom Styling',
    asset: 'Eco Spaces Tower B (Wakad)',
    budget: '₹6 - 8 Lakh',
    timeline: 'Within 2 months',
    status: 'Quote Sent',
    date: 'Yesterday',
    notes: 'Shared 2D layout. Quote sent for ₹7.2 Lakh with 3-year warranty.'
  },
  {
    id: 'inq-3',
    clientName: 'Rohan Mehra',
    phone: '+91 99220 88776',
    email: 'rohan.m@techcorp.com',
    service: 'Complete Home Automation & Lighting',
    asset: 'Eon Waterfront (Kharadi)',
    budget: '₹3.5 - 5 Lakh',
    timeline: 'Planning Stage',
    status: 'New Inquiry',
    date: '2 days ago',
    notes: 'Wants voice control lighting, motorized curtains, and smart door lock integration.'
  }
];

const initialPackages = [
  {
    id: 'pkg-1',
    name: '3BHK Comprehensive Turnkey Interior',
    category: 'Interior Design',
    startingPrice: '₹11.99 Lakh',
    turnaround: '45 Days Guaranteed',
    features: ['Modular Kitchen (Marine Ply)', '3 Wardrobes with Loft', 'Designer TV Unit & Foyer', 'False Ceiling with LED Profiles', 'Complete Asian Paints Royale Paint'],
    active: true,
    bookings: 24,
    img: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?q=80&w=1200&auto=format&fit=crop'
  },
  {
    id: 'pkg-2',
    name: 'Modular Kitchen Luxe Edition',
    category: 'Kitchen & Cabinetry',
    startingPrice: '₹2.85 Lakh',
    turnaround: '21 Days',
    features: ['Acrylic Anti-Scratch Shutters', 'Hettich Soft-Close Hardware', 'Quartz Countertop', 'Built-in Hob & Chimney Provision', '10-Year Warranty'],
    active: true,
    bookings: 38,
    img: 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?q=80&w=1200&auto=format&fit=crop'
  },
  {
    id: 'pkg-3',
    name: 'Living Room Makeover & TV Wall',
    category: 'Living & Decor',
    startingPrice: '₹1.75 Lakh',
    turnaround: '14 Days',
    features: ['Fluted Charcoal Louver Panel', 'Floating Console with Warm Backlit LED', 'Textured Accent Wall Painting', 'Concealed Cable Management'],
    active: true,
    bookings: 19,
    img: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=1200&auto=format&fit=crop'
  }
];

const initialShowcase = [
  {
    id: 'show-1',
    title: 'Scandinavian 3BHK Minimalist Penthouse',
    location: 'Baner, Pune',
    completedDate: 'October 2026',
    client: 'Aditya & Neha Kulkarni',
    testimonial: 'Modern Interiors delivered our dream home 5 days ahead of schedule! The quality of marine ply and lighting is top notch.',
    img: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?q=80&w=1200&auto=format&fit=crop'
  },
  {
    id: 'show-2',
    title: 'Contemporary 2BHK Urban Sanctuary',
    location: 'Hinjewadi Phase 1',
    completedDate: 'September 2026',
    client: 'Vikram & Pooja Rao',
    testimonial: 'Flawless execution. Space-saving wardrobe solutions and modular kitchen made a huge difference in our daily life.',
    img: 'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?q=80&w=1200&auto=format&fit=crop'
  }
];

export default function ServiceProviderDashboard() {
  const { currentUser } = useAuth();
  const [activeTab, setActiveTab] = useState('inquiries'); // 'inquiries' | 'packages' | 'showcase'
  const [inquiries, setInquiries] = useState(initialInquiries);
  const [packages, setPackages] = useState(initialPackages);
  const [showcase, setShowcase] = useState(initialShowcase);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  
  // Modals state
  const [isAddPackageOpen, setIsAddPackageOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState(null);

  const [newPkgData, setNewPkgData] = useState({
    name: '',
    category: 'Interior Design',
    startingPrice: '',
    turnaround: '30 Days',
    features: '',
    img: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?q=80&w=1200&auto=format&fit=crop'
  });

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const handleCreatePackage = (e) => {
    e.preventDefault();
    const pkg = {
      id: `pkg-${Date.now()}`,
      name: newPkgData.name || 'New Custom Service',
      category: newPkgData.category,
      startingPrice: newPkgData.startingPrice.startsWith('₹') ? newPkgData.startingPrice : `₹${newPkgData.startingPrice}`,
      turnaround: newPkgData.turnaround,
      features: newPkgData.features ? newPkgData.features.split(',').map(s => s.trim()) : ['Certified Execution', 'Dedicated Project Manager', '1-Year Service Warranty'],
      active: true,
      bookings: 0,
      img: newPkgData.img
    };
    setPackages([pkg, ...packages]);
    setIsAddPackageOpen(false);
    showToast('Service package published successfully! 🚀');
  };

  const handleStatusChange = (id, newStatus) => {
    setInquiries(inquiries.map(inq => inq.id === id ? { ...inq, status: newStatus } : inq));
    showToast(`Status updated to "${newStatus}"`);
  };

  const filteredInquiries = inquiries.filter(inq => {
    const matchesSearch = inq.clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          inq.service.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          inq.asset.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'All' || inq.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div style={{ width: '100%', minHeight: '100vh', display: 'flex', background: '#f8fafc' }}>
      
      {/* Toast Notification */}
      {toastMsg && (
        <div style={{
          position: 'fixed', bottom: 80, left: '50%', transform: 'translateX(-50%)',
          background: 'rgba(15, 23, 42, 0.95)', backdropFilter: 'blur(8px)',
          color: 'white', padding: '10px 22px', borderRadius: 'var(--radius-full)',
          fontSize: '0.85rem', fontWeight: 600, zIndex: 9999, boxShadow: '0 10px 25px rgba(0,0,0,0.2)'
        }}>
          {toastMsg}
        </div>
      )}

      {/* Left Menu Sidebar */}
      <div style={{
        width: 260, background: 'white', borderRight: '1px solid var(--border-light)',
        display: 'flex', flexDirection: 'column', flexShrink: 0
      }} className="hidden md:flex">
        
        {/* Brand Header */}
        <div style={{ padding: '24px 20px', borderBottom: '1px solid var(--border-light)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 40, height: 40, borderRadius: 10, background: '#fef3c7',
              color: '#d97706', display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}>
              <Briefcase size={22} />
            </div>
            <div>
              <div style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-primary)' }}>Service Pro</div>
              <div style={{ fontSize: '0.75rem', color: '#16a34a', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 4 }}>
                <ShieldCheck size={12} /> Verified Partner
              </div>
            </div>
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: 8, fontWeight: 500 }}>
            {currentUser?.company_name || 'Modern Interiors LLC'}
          </div>
        </div>

        {/* Navigation Items */}
        <div style={{ padding: '20px 12px', display: 'flex', flexDirection: 'column', gap: 6, flex: 1 }}>
          {[
            { id: 'inquiries', label: 'Client Inquiries', icon: <Users size={18} />, count: inquiries.length },
            { id: 'packages', label: 'My Services & Rates', icon: <Wrench size={18} />, count: packages.length },
            { id: 'showcase', label: 'Project Portfolio', icon: <Sparkles size={18} />, count: showcase.length }
          ].map(tab => (
            <div
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '12px 16px', borderRadius: 10, cursor: 'pointer',
                background: activeTab === tab.id ? 'var(--primary-blue)' : 'transparent',
                color: activeTab === tab.id ? 'white' : 'var(--text-secondary)',
                fontWeight: activeTab === tab.id ? 700 : 600,
                transition: 'all 0.15s ease'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                {tab.icon}
                <span style={{ fontSize: '0.9rem' }}>{tab.label}</span>
              </div>
              <span style={{
                fontSize: '0.75rem', padding: '2px 8px', borderRadius: 999,
                background: activeTab === tab.id ? 'rgba(255,255,255,0.25)' : '#f1f5f9',
                color: activeTab === tab.id ? 'white' : 'var(--text-secondary)',
                fontWeight: 700
              }}>
                {tab.count}
              </span>
            </div>
          ))}
        </div>

        {/* Provider Profile Summary */}
        <div style={{ padding: '16px', borderTop: '1px solid var(--border-light)', background: '#f8fafc' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <img 
              src={currentUser?.avatar_url || "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=150&auto=format&fit=crop"} 
              style={{ width: 36, height: 36, borderRadius: '50%', objectFit: 'cover' }} 
              alt="Avatar" 
            />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {currentUser?.full_name || 'Modern Interiors'}
              </div>
              <div style={{ fontSize: '0.72rem', color: '#f59e0b', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 2 }}>
                <Star size={11} fill="#f59e0b" /> 4.9 (124 reviews)
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* Main Content Workspace */}
      <div style={{ flex: 1, padding: '28px 32px', overflowY: 'auto' }}>
        
        {/* Top Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28, flexWrap: 'wrap', gap: 16 }}>
          <div>
            <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-primary)', margin: '0 0 6px', letterSpacing: '-0.5px' }}>
              Service Provider Portal
            </h1>
            <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: '0.9rem' }}>
              Manage inbound client quotes, service catalog, and verified project deliveries.
            </p>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button 
              onClick={() => setIsAddPackageOpen(true)}
              className="btn-primary" 
              style={{ padding: '10px 18px', display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.88rem' }}
            >
              <Plus size={18} /> + Add Service Package
            </button>
          </div>
        </div>

        {/* KPI Stats Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 16, marginBottom: 28 }}>
          <div style={{ background: 'white', padding: 20, borderRadius: 12, border: '1px solid var(--border-light)', boxShadow: 'var(--shadow-sm)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--text-secondary)', fontSize: '0.82rem', fontWeight: 600, marginBottom: 8 }}>
              <Users size={16} color="var(--primary-blue)" /> Active Inquiries
            </div>
            <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--text-primary)' }}>{inquiries.length}</div>
            <div style={{ fontSize: '0.75rem', color: '#16a34a', fontWeight: 600, marginTop: 4 }}>+4 new this week</div>
          </div>

          <div style={{ background: 'white', padding: 20, borderRadius: 12, border: '1px solid var(--border-light)', boxShadow: 'var(--shadow-sm)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--text-secondary)', fontSize: '0.82rem', fontWeight: 600, marginBottom: 8 }}>
              <Clock size={16} color="#f59e0b" /> In Progress Projects
            </div>
            <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--text-primary)' }}>18</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: 4 }}>Turnaround on schedule</div>
          </div>

          <div style={{ background: 'white', padding: 20, borderRadius: 12, border: '1px solid var(--border-light)', boxShadow: 'var(--shadow-sm)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--text-secondary)', fontSize: '0.82rem', fontWeight: 600, marginBottom: 8 }}>
              <DollarSign size={16} color="#16a34a" /> Closed Value
            </div>
            <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#16a34a' }}>₹14.2 L</div>
            <div style={{ fontSize: '0.75rem', color: '#16a34a', fontWeight: 600, marginTop: 4 }}>RealSocial Verified Bookings</div>
          </div>

          <div style={{ background: 'white', padding: 20, borderRadius: 12, border: '1px solid var(--border-light)', boxShadow: 'var(--shadow-sm)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--text-secondary)', fontSize: '0.82rem', fontWeight: 600, marginBottom: 8 }}>
              <Star size={16} color="#eab308" /> Client Rating
            </div>
            <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--text-primary)' }}>4.9 / 5.0</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: 4 }}>124 Verified Reviews</div>
          </div>
        </div>

        {/* TAB 1: CLIENT INQUIRIES & LEADS */}
        {activeTab === 'inquiries' && (
          <div style={{ background: 'white', borderRadius: 12, border: '1px solid var(--border-light)', overflow: 'hidden' }}>
            
            {/* Filter & Search Bar */}
            <div style={{ padding: '18px 24px', borderBottom: '1px solid var(--border-light)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 14 }}>
              <div style={{ display: 'flex', gap: 12, flex: 1, minWidth: 260, maxWidth: 440 }}>
                <div style={{ flex: 1, display: 'flex', alignItems: 'center', background: '#f8fafc', border: '1px solid var(--border-medium)', borderRadius: 8, padding: '8px 12px' }}>
                  <Search size={16} color="var(--text-secondary)" />
                  <input 
                    type="text" 
                    placeholder="Search by client name, project, or service..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    style={{ border: 'none', background: 'transparent', outline: 'none', marginLeft: 8, width: '100%', fontSize: '0.85rem' }}
                  />
                </div>
              </div>

              {/* Status Pills */}
              <div style={{ display: 'flex', gap: 6, overflowX: 'auto' }}>
                {['All', 'New Inquiry', 'Quote Sent', 'Site Visit Scheduled'].map(status => (
                  <button
                    key={status}
                    onClick={() => setStatusFilter(status)}
                    style={{
                      padding: '6px 14px', borderRadius: 999, fontSize: '0.8rem', fontWeight: 600,
                      background: statusFilter === status ? 'var(--text-primary)' : '#f1f5f9',
                      color: statusFilter === status ? 'white' : 'var(--text-secondary)',
                      border: 'none', cursor: 'pointer', whiteSpace: 'nowrap'
                    }}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>

            {/* Inquiries Table */}
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead style={{ background: '#f8fafc', fontSize: '0.8rem', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>
                  <tr>
                    <th style={{ padding: '16px 20px', fontWeight: 700 }}>Client & Contact</th>
                    <th style={{ padding: '16px 20px', fontWeight: 700 }}>Service Required</th>
                    <th style={{ padding: '16px 20px', fontWeight: 700 }}>Property / Asset</th>
                    <th style={{ padding: '16px 20px', fontWeight: 700 }}>Budget & Timeline</th>
                    <th style={{ padding: '16px 20px', fontWeight: 700 }}>Status</th>
                    <th style={{ padding: '16px 20px', fontWeight: 700 }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredInquiries.length === 0 ? (
                    <tr>
                      <td colSpan={6} style={{ padding: 32, textAlign: 'center', color: 'var(--text-secondary)' }}>
                        No inquiries found matching your filters.
                      </td>
                    </tr>
                  ) : (
                    filteredInquiries.map((inq) => (
                      <tr key={inq.id} style={{ borderBottom: '1px solid var(--border-light)' }}>
                        <td style={{ padding: '16px 20px' }}>
                          <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{inq.clientName}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: 2 }}>{inq.phone}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{inq.email}</div>
                        </td>
                        <td style={{ padding: '16px 20px' }}>
                          <div style={{ fontWeight: 600, color: 'var(--primary-blue)', fontSize: '0.9rem' }}>{inq.service}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: 4, maxWidth: 220, lineHeight: 1.3 }}>
                            {inq.notes}
                          </div>
                        </td>
                        <td style={{ padding: '16px 20px', fontSize: '0.85rem', color: 'var(--text-primary)', fontWeight: 600 }}>
                          {inq.asset}
                        </td>
                        <td style={{ padding: '16px 20px' }}>
                          <div style={{ fontWeight: 700, color: '#16a34a' }}>{inq.budget}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: 2 }}>{inq.timeline}</div>
                        </td>
                        <td style={{ padding: '16px 20px' }}>
                          <select 
                            value={inq.status}
                            onChange={(e) => handleStatusChange(inq.id, e.target.value)}
                            style={{
                              padding: '6px 10px', borderRadius: 6, fontSize: '0.8rem', fontWeight: 600,
                              background: inq.status === 'New Inquiry' ? '#fef3c7' : inq.status === 'Quote Sent' ? '#e0e7ff' : '#dcfce7',
                              color: inq.status === 'New Inquiry' ? '#92400e' : inq.status === 'Quote Sent' ? '#3730a3' : '#166534',
                              border: 'none', cursor: 'pointer', outline: 'none'
                            }}
                          >
                            <option value="New Inquiry">New Inquiry</option>
                            <option value="Quote Sent">Quote Sent</option>
                            <option value="Site Visit Scheduled">Site Visit Scheduled</option>
                            <option value="Completed">Completed</option>
                          </select>
                        </td>
                        <td style={{ padding: '16px 20px' }}>
                          <div style={{ display: 'flex', gap: 6 }}>
                            <a 
                              href={`tel:${inq.phone}`} 
                              className="btn-secondary" 
                              style={{ padding: '6px 10px', fontSize: '0.75rem', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 4 }}
                            >
                              <Phone size={12} /> Call
                            </a>
                            <button 
                              className="btn-primary" 
                              onClick={() => showToast(`Opening chat with ${inq.clientName}`)}
                              style={{ padding: '6px 12px', fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: 4 }}
                            >
                              <MessageCircle size={12} /> Chat
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 2: MY SERVICES & PACKAGES */}
        {activeTab === 'packages' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 800 }}>Published Service Packages</h3>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Packages visible to homebuyers on the RealSocial Services Marketplace</span>
              </div>
              <button 
                onClick={() => setIsAddPackageOpen(true)}
                className="btn-primary" 
                style={{ padding: '8px 16px', display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.85rem' }}
              >
                <Plus size={16} /> New Package
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 20 }}>
              {packages.map(pkg => (
                <div key={pkg.id} style={{
                  background: 'white', borderRadius: 12, border: '1px solid var(--border-light)',
                  overflow: 'hidden', boxShadow: 'var(--shadow-sm)', display: 'flex', flexDirection: 'column'
                }}>
                  <div style={{ height: 160, position: 'relative', overflow: 'hidden' }}>
                    <img src={pkg.img} alt={pkg.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    <span style={{
                      position: 'absolute', top: 12, left: 12,
                      background: 'rgba(15, 23, 42, 0.85)', backdropFilter: 'blur(4px)',
                      color: 'white', padding: '4px 10px', borderRadius: 999,
                      fontSize: '0.75rem', fontWeight: 700
                    }}>
                      {pkg.category}
                    </span>
                  </div>

                  <div style={{ padding: 20, flex: 1, display: 'flex', flexDirection: 'column' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 8 }}>
                      <h4 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 800 }}>{pkg.name}</h4>
                      <div style={{ fontSize: '1.15rem', fontWeight: 800, color: '#16a34a' }}>{pkg.startingPrice}</div>
                    </div>
                    
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: 14, display: 'flex', alignItems: 'center', gap: 6 }}>
                      <Clock size={14} /> Turnaround: <strong>{pkg.turnaround}</strong> • {pkg.bookings} Bookings
                    </div>

                    <div style={{ marginBottom: 16, flex: 1 }}>
                      <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', marginBottom: 8 }}>Inclusions:</div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                        {pkg.features.map((feat, i) => (
                          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.82rem', color: 'var(--text-primary)' }}>
                            <CheckCircle2 size={14} color="#16a34a" /> {feat}
                          </div>
                        ))}
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: 10, borderTop: '1px solid var(--border-light)', paddingTop: 14 }}>
                      <button className="btn-secondary" style={{ flex: 1, padding: '8px', fontSize: '0.8rem' }}>Edit Rates</button>
                      <button className="btn-secondary" style={{ flex: 1, padding: '8px', fontSize: '0.8rem' }}>View Analytics</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: PROJECT PORTFOLIO SHOWCASE */}
        {activeTab === 'showcase' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 800 }}>Completed Transformations & Portfolio</h3>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Showcased to prospective buyers on the RealSocial feed & project profiles</span>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: 20 }}>
              {showcase.map(item => (
                <div key={item.id} style={{
                  background: 'white', borderRadius: 12, border: '1px solid var(--border-light)',
                  overflow: 'hidden', boxShadow: 'var(--shadow-sm)'
                }}>
                  <img src={item.img} alt={item.title} style={{ width: '100%', height: 200, objectFit: 'cover' }} />
                  <div style={{ padding: 20 }}>
                    <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--primary-blue)', marginBottom: 4 }}>
                      {item.location} • Completed {item.completedDate}
                    </div>
                    <h4 style={{ margin: '0 0 10px', fontSize: '1.1rem', fontWeight: 800 }}>{item.title}</h4>
                    
                    <div style={{
                      background: '#f8fafc', padding: 12, borderRadius: 8, border: '1px solid var(--border-light)',
                      fontSize: '0.82rem', color: 'var(--text-secondary)', fontStyle: 'italic', marginBottom: 12
                    }}>
                      "{item.testimonial}"
                    </div>
                    <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                      Client: {item.client}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>

      {/* Add Service Package Modal */}
      {isAddPackageOpen && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 9999,
          background: 'rgba(15, 23, 42, 0.75)', backdropFilter: 'blur(6px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px'
        }}>
          <div style={{
            background: 'white', width: '100%', maxWidth: '520px',
            borderRadius: 14, boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)',
            border: '1px solid var(--border-medium)', overflow: 'hidden'
          }}>
            <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--border-light)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 800 }}>Add New Service Package</h3>
              <button onClick={() => setIsAddPackageOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.2rem' }}>✕</button>
            </div>

            <form onSubmit={handleCreatePackage} style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 700, marginBottom: 6 }}>Package Title</label>
                <input 
                  type="text" 
                  required
                  placeholder="e.g. 2BHK Complete Modular Interior"
                  value={newPkgData.name}
                  onChange={(e) => setNewPkgData({ ...newPkgData, name: e.target.value })}
                  style={{ width: '100%', padding: '10px 12px', borderRadius: 8, border: '1px solid var(--border-medium)', fontSize: '0.9rem' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 700, marginBottom: 6 }}>Category</label>
                  <select 
                    value={newPkgData.category}
                    onChange={(e) => setNewPkgData({ ...newPkgData, category: e.target.value })}
                    style={{ width: '100%', padding: '10px 12px', borderRadius: 8, border: '1px solid var(--border-medium)', fontSize: '0.9rem' }}
                  >
                    <option value="Interior Design">Interior Design</option>
                    <option value="Auto Loans">Auto Loans</option>
                    <option value="EV Charging">EV Charging</option>
                    <option value="Auto Detailing">Auto Detailing</option>
                    <option value="Legal & RTO">Legal & RTO</option>
                    <option value="Home Loans">Home Loans</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 700, marginBottom: 6 }}>Starting Price</label>
                  <input 
                    type="text" 
                    required
                    placeholder="e.g. 6.50 Lakh"
                    value={newPkgData.startingPrice}
                    onChange={(e) => setNewPkgData({ ...newPkgData, startingPrice: e.target.value })}
                    style={{ width: '100%', padding: '10px 12px', borderRadius: 8, border: '1px solid var(--border-medium)', fontSize: '0.9rem' }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 700, marginBottom: 6 }}>Inclusions (Comma separated)</label>
                <input 
                  type="text" 
                  placeholder="e.g. Modular Kitchen, False Ceiling, 3 Wardrobes"
                  value={newPkgData.features}
                  onChange={(e) => setNewPkgData({ ...newPkgData, features: e.target.value })}
                  style={{ width: '100%', padding: '10px 12px', borderRadius: 8, border: '1px solid var(--border-medium)', fontSize: '0.9rem' }}
                />
              </div>

              <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 12 }}>
                <button type="button" onClick={() => setIsAddPackageOpen(false)} className="btn-secondary" style={{ padding: '10px 18px' }}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary" style={{ padding: '10px 22px' }}>
                  Publish Package
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
