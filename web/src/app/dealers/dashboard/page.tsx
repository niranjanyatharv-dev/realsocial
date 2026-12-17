"use client";

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import {
  Car, Bike, Plus, Trash2, ExternalLink, Edit3, Calendar, MapPin,
  ShieldCheck, Users, Sparkles, ArrowLeft, Building2, CheckCircle2, Clock, Upload, AlertCircle, Download, Phone, Mail
} from 'lucide-react';
import { useAuth } from '../../../contexts/AuthContext';
import { API_BASE_URL } from '@/config/api';
import { compressImageFile } from '@/utils/imageUpload';

interface ColorOption {
  name: string;
  hex: string;
}

const DEFAULT_CAR_IMG = 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?q=80&w=1200&auto=format&fit=crop';
const DEFAULT_BIKE_IMG = 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?q=80&w=1200&auto=format&fit=crop';

const getFallbackVehicleImg = (category?: string) =>
  category === 'bikes' ? DEFAULT_BIKE_IMG : DEFAULT_CAR_IMG;

const PRESET_COLORS: ColorOption[] = [
  { name: 'Pearl White', hex: '#f8fafc' },
  { name: 'Obsidian Black', hex: '#0f172a' },
  { name: 'Crimson Red', hex: '#dc2626' },
  { name: 'Cobalt Blue', hex: '#2563eb' },
  { name: 'Metallic Silver', hex: '#94a3b8' },
  { name: 'Emerald Green', hex: '#059669' },
  { name: 'Sunset Orange', hex: '#ea580c' }
];

const INITIAL_VEHICLE_FORM = {
  name: '',
  brand: '',
  category: 'cars',
  subCategory: 'SUV',
  price: '',
  location: '',
  coverImg: '',
  summary: '',
  engine: '',
  power: '',
  range: '',
  transmission: 'Automatic',
  colors: [
    { name: 'Pearl White', hex: '#f8fafc' },
    { name: 'Obsidian Black', hex: '#0f172a' }
  ] as ColorOption[],
  createBulkDeal: false,
  groupPrice: '',
  buyersNeeded: '10',
  bulkBenefit: 'Priority Delivery + Fleet Discount'
};

interface DealerBusiness {
  id: string;
  name: string;
  category: string;
  description?: string;
  city?: string;
  email?: string;
  phone?: string;
  officeAddress?: string;
  verificationStatus?: string;
}

export default function DealerDashboardPage() {
  const router = useRouter();
  const { currentUser, loading: authLoading } = useAuth();

  const [loading, setLoading] = useState(true);
  const [businesses, setBusinesses] = useState<DealerBusiness[]>([]);
  const [selectedDealerId, setSelectedDealerId] = useState<string>('');
  const selectedDealerIdRef = useRef<string>('');
  selectedDealerIdRef.current = selectedDealerId;
  const [dealerDetail, setDealerDetail] = useState<any>(null);
  const [testDrives, setTestDrives] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'inventory' | 'add_vehicle' | 'bulk_deals' | 'test_drives'>('inventory');
  const [selectedDealFilter, setSelectedDealFilter] = useState<string>('all');
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Create Dealership Profile state (when user has no dealer business yet)
  const [newBiz, setNewBiz] = useState({
    name: '',
    city: 'Pune',
    phone: '',
    email: '',
    description: ''
  });
  const [creatingBiz, setCreatingBiz] = useState(false);

  // Add / Edit Vehicle Form state
  const [editingVehicleId, setEditingVehicleId] = useState<string | null>(null);
  const [vehicleForm, setVehicleForm] = useState(INITIAL_VEHICLE_FORM);
  const [customColorName, setCustomColorName] = useState('');
  const [customColorHex, setCustomColorHex] = useState('#2563eb');
  const [imagePreviewError, setImagePreviewError] = useState(false);
  const [submittingVehicle, setSubmittingVehicle] = useState(false);

  const allowedRoles = ['dealer', 'broker', 'admin', 'super_admin'];
  const isGuest = !authLoading && (!currentUser || currentUser.role === 'guest');
  const isAuthorized = !authLoading && Boolean(currentUser && allowedRoles.includes(currentUser.role));

  useEffect(() => {
    if (!authLoading && isGuest) {
      router.replace('/login?redirect=/dealers/dashboard');
    }
  }, [authLoading, isGuest, router]);

  const loadDealerDetail = useCallback(async (dealerId: string) => {
    if (!dealerId) return;
    try {
      const [detailRes, drivesRes] = await Promise.all([
        fetch(`${API_BASE_URL}/api/v1/dealers/${dealerId}`),
        fetch(`${API_BASE_URL}/api/v1/dealers/${dealerId}/test-drives`)
      ]);
      const detailJson = await detailRes.json();
      if (detailJson.status === 'success') {
        setDealerDetail(detailJson.data);
      }
      const drivesJson = await drivesRes.json();
      if (drivesJson.status === 'success') {
        setTestDrives(drivesJson.data || []);
      }
    } catch (err) {
      console.error('Failed to load dealer details:', err);
    }
  }, []);

  const loadBusinesses = useCallback(async (preferredId?: string) => {
    if (!currentUser?.id || currentUser.id === 'guest') {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/businesses/user/${currentUser.id}`);
      const json = await res.json();
      if (json.status === 'success') {
        const allBiz: DealerBusiness[] = json.data || [];
        const dealerBiz = allBiz.filter(b => b.category === 'dealer' || b.category === 'auto_dealer');
        const list = dealerBiz.length > 0 ? dealerBiz : allBiz;
        setBusinesses(list);
        if (list.length > 0) {
          const candidate = preferredId || selectedDealerIdRef.current;
          const targetId = candidate && list.some(b => b.id === candidate)
            ? candidate
            : list[0].id;
          setSelectedDealerId(targetId);
          await loadDealerDetail(targetId);
        }
      }
    } catch (err) {
      console.error('Failed to fetch user businesses:', err);
    } finally {
      setLoading(false);
    }
  }, [currentUser?.id, loadDealerDetail]);

  useEffect(() => {
    if (authLoading) return;
    if (isAuthorized) {
      loadBusinesses();
      setNewBiz(prev => ({
        ...prev,
        name: prev.name || `${currentUser?.full_name?.split(' ')[0] || 'Apex'} Motors`,
        email: prev.email || currentUser?.email || ''
      }));
    } else if (!isGuest) {
      setLoading(false);
    }
  }, [authLoading, isAuthorized, isGuest, currentUser?.full_name, currentUser?.email, loadBusinesses]);

  const handleSelectDealer = (id: string) => {
    setSelectedDealerId(id);
    loadDealerDetail(id);
  };

  const handleCreateDealership = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBiz.name.trim() || !currentUser?.id) return;
    setCreatingBiz(true);
    setNotice(null);
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/businesses`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: currentUser.id,
          name: newBiz.name.trim(),
          category: 'dealer',
          city: newBiz.city.trim() || 'Pune',
          phone: newBiz.phone.trim(),
          email: newBiz.email.trim() || currentUser.email,
          description: newBiz.description.trim() || 'Authorized Automotive Dealership & Bulk-Buy Showroom'
        })
      });
      const json = await res.json();
      if (json.status === 'success' && json.data?.id) {
        setNotice({ type: 'success', text: 'Dealership profile created! You can now add vehicles.' });
        setSelectedDealerId(json.data.id);
        await loadBusinesses();
      } else {
        setNotice({ type: 'error', text: json.message || 'Could not create dealership profile.' });
      }
    } catch (err) {
      setNotice({ type: 'error', text: 'Network error while creating dealership.' });
    } finally {
      setCreatingBiz(false);
    }
  };

  const resetVehicleForm = () => {
    setEditingVehicleId(null);
    setVehicleForm(INITIAL_VEHICLE_FORM);
    setCustomColorName('');
    setImagePreviewError(false);
  };

  const handleVehicleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file, 1000, 0.82);
      setImagePreviewError(false);
      setVehicleForm(prev => ({ ...prev, coverImg: dataUrl }));
    } catch (err) {
      console.error('Failed to process vehicle image:', err);
      setImagePreviewError(true);
    }
  };

  const handleStartAddVehicle = () => {
    resetVehicleForm();
    setNotice(null);
    setActiveTab('add_vehicle');
  };

  const handleStartEditVehicle = (veh: any) => {
    const linkedDeal = (dealerDetail?.groupDeals || []).find((d: any) => d.id === veh.bulkBuyDealId);
    setEditingVehicleId(veh.id);
    setVehicleForm({
      name: veh.name || '',
      brand: veh.brand || '',
      category: veh.category || 'cars',
      subCategory: veh.subCategory || 'SUV',
      price: veh.price || '',
      location: veh.location || '',
      coverImg: veh.coverImg || '',
      summary: veh.summary || '',
      engine: veh.specs?.engine || '',
      power: veh.specs?.power || '',
      range: veh.specs?.mileage || veh.specs?.range || '',
      transmission: veh.specs?.transmission || 'Automatic',
      colors: Array.isArray(veh.colors) && veh.colors.length > 0 ? veh.colors : INITIAL_VEHICLE_FORM.colors,
      createBulkDeal: Boolean(veh.bulkBuyAvailable),
      groupPrice: linkedDeal?.groupPrice ? String(linkedDeal.groupPrice) : '',
      buyersNeeded: linkedDeal?.buyersNeeded ? String(linkedDeal.buyersNeeded) : '10',
      bulkBenefit: linkedDeal?.tiers?.[0]?.benefit || 'Priority Delivery + Fleet Discount'
    });
    setNotice(null);
    setActiveTab('add_vehicle');
  };

  const handleToggleColor = (color: ColorOption) => {
    setVehicleForm(prev => {
      const exists = prev.colors.some(c => c.name.toLowerCase() === color.name.toLowerCase());
      if (exists) {
        return {
          ...prev,
          colors: prev.colors.filter(c => c.name.toLowerCase() !== color.name.toLowerCase())
        };
      }
      return { ...prev, colors: [...prev.colors, color] };
    });
  };

  const handleAddCustomColor = () => {
    const trimmed = customColorName.trim();
    if (!trimmed) return;
    setVehicleForm(prev => {
      if (prev.colors.some(c => c.name.toLowerCase() === trimmed.toLowerCase())) return prev;
      return { ...prev, colors: [...prev.colors, { name: trimmed, hex: customColorHex }] };
    });
    setCustomColorName('');
  };

  const handleSaveVehicle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDealerId) return;
    setSubmittingVehicle(true);
    setNotice(null);
    const isEditing = Boolean(editingVehicleId);
    const url = isEditing
      ? `${API_BASE_URL}/api/v1/dealers/${selectedDealerId}/vehicles/${editingVehicleId}`
      : `${API_BASE_URL}/api/v1/dealers/${selectedDealerId}/vehicles`;
    try {
      const res = await fetch(url, {
        method: isEditing ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: vehicleForm.name,
          brand: vehicleForm.brand,
          category: vehicleForm.category,
          subCategory: vehicleForm.subCategory,
          price: vehicleForm.price,
          location: vehicleForm.location || dealerDetail?.city || 'Pune',
          coverImg: vehicleForm.coverImg,
          summary: vehicleForm.summary,
          colors: vehicleForm.colors.length > 0 ? vehicleForm.colors : INITIAL_VEHICLE_FORM.colors,
          specs: {
            engine: vehicleForm.engine || '1.5L Turbo / EV',
            power: vehicleForm.power || '165 PS',
            mileage: vehicleForm.range || '18 kmpl / 450 km',
            transmission: vehicleForm.transmission || 'Automatic'
          },
          createBulkDeal: vehicleForm.createBulkDeal,
          groupPrice: vehicleForm.groupPrice || vehicleForm.price,
          buyersNeeded: Number(vehicleForm.buyersNeeded) || 10,
          bulkBenefit: vehicleForm.bulkBenefit
        })
      });
      const json = await res.json();
      if (json.status === 'success') {
        setNotice({
          type: 'success',
          text: isEditing
            ? `"${vehicleForm.name}" updated successfully!`
            : vehicleForm.createBulkDeal
              ? `"${vehicleForm.name}" added to inventory and Bulk Buy Deal launched!`
              : `"${vehicleForm.name}" added to showroom inventory!`
        });
        resetVehicleForm();
        await loadDealerDetail(selectedDealerId);
        setActiveTab('inventory');
      } else {
        setNotice({ type: 'error', text: json.message || `Failed to ${isEditing ? 'update' : 'add'} vehicle.` });
      }
    } catch (err) {
      setNotice({ type: 'error', text: 'Network error while saving vehicle.' });
    } finally {
      setSubmittingVehicle(false);
    }
  };

  const handleDeleteVehicle = async (vehicleId: string, name: string) => {
    if (!selectedDealerId) return;
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/dealers/${selectedDealerId}/vehicles/${vehicleId}`, {
        method: 'DELETE'
      });
      const json = await res.json();
      if (json.status === 'success') {
        setNotice({ type: 'success', text: `Removed "${name}" from inventory.` });
        await loadDealerDetail(selectedDealerId);
      } else {
        setNotice({ type: 'error', text: json.message || 'Failed to delete vehicle.' });
      }
    } catch {
      setNotice({ type: 'error', text: 'Error deleting vehicle.' });
    }
  };

  if (authLoading) {
    return (
      <div style={{ minHeight: '100vh', background: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
        <div style={{ color: '#64748b', fontSize: '0.95rem', fontWeight: 600 }}>Loading Dealer Showroom Console...</div>
      </div>
    );
  }

  if (isGuest) {
    return (
      <div style={{ minHeight: '100vh', background: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
        <div style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: 16, padding: 32, maxWidth: 420, textAlign: 'center' }}>
          <h2 style={{ margin: '0 0 8px', color: '#0f172a' }}>Dealer Sign In Required</h2>
          <p style={{ color: '#64748b', marginBottom: 20 }}>Redirecting to login...</p>
          <button onClick={() => router.push('/login')} style={{ background: '#2563eb', color: 'white', border: 'none', padding: '10px 20px', borderRadius: 10, fontWeight: 700, cursor: 'pointer' }}>
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  if (!isAuthorized) {
    return (
      <div style={{ minHeight: '100vh', background: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
        <div style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: 16, padding: 32, maxWidth: 460, textAlign: 'center' }}>
          <Car size={36} color="#2563eb" style={{ marginBottom: 12 }} />
          <h2 style={{ margin: '0 0 8px', color: '#0f172a' }}>Dealer Account Required</h2>
          <p style={{ color: '#64748b', marginBottom: 20, fontSize: '0.92rem' }}>
            Your current account role is <strong>{currentUser?.role}</strong>. Register an Auto Dealer account to manage showroom inventory, vehicles, and bulk-buy deals.
          </p>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
            <button onClick={() => router.push('/register?role=dealer')} style={{ background: '#2563eb', color: 'white', border: 'none', padding: '10px 18px', borderRadius: 10, fontWeight: 700, cursor: 'pointer' }}>
              Register as Auto Dealer
            </button>
            <button onClick={() => router.push('/dealers')} style={{ background: '#f1f5f9', color: '#334155', border: 'none', padding: '10px 18px', borderRadius: 10, fontWeight: 700, cursor: 'pointer' }}>
              Back to Directory
            </button>
          </div>
        </div>
      </div>
    );
  }

  const vehicles = dealerDetail?.vehicles || [];
  const groupDeals = dealerDetail?.groupDeals || [];
  const totalGroupBuyers = groupDeals.reduce((sum: number, d: any) => sum + (d.members?.length || 0), 0);
  const allGroupBuyers = groupDeals.flatMap((deal: any) =>
    (deal.members || []).map((member: any) => ({
      ...member,
      dealId: deal.id,
      dealTitle: deal.title,
      groupPrice: deal.groupPrice
    }))
  );
  const filteredGroupBuyers = selectedDealFilter === 'all'
    ? allGroupBuyers
    : allGroupBuyers.filter((b: any) => b.dealId === selectedDealFilter);

  const handleExportBuyersCsv = () => {
    const header = ['Buyer Name', 'Email', 'Phone', 'Location', 'Group Deal', 'Preferred Variant & Color', 'Purpose / Financing', 'Timeline / Exchange', 'Joined At'];
    const rows = filteredGroupBuyers.map((m: any) => {
      const name = m.user?.profile
        ? `${m.user.profile.firstName || ''} ${m.user.profile.lastName || ''}`.trim() || 'Buyer'
        : 'Buyer';
      return [
        name,
        m.user?.email || '',
        m.user?.phone || '',
        m.user?.profile?.location || '',
        m.dealTitle || '',
        m.preferredUnit || '',
        m.purpose || '',
        m.timeline || '',
        m.joinedAt ? new Date(m.joinedAt).toISOString() : ''
      ].map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(',');
    });
    const csv = [header.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'dealer-group-buyers.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc', paddingBottom: 80, fontFamily: 'Inter, sans-serif' }}>
      {/* Top Bar */}
      <div style={{ background: 'white', borderBottom: '1px solid #e2e8f0', padding: '16px 24px', position: 'sticky', top: 0, zIndex: 20 }}>
        <div style={{ maxWidth: 1120, margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <button
              onClick={() => router.push('/dealers')}
              style={{ background: '#f1f5f9', border: 'none', borderRadius: '50%', width: 38, height: 38, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
            >
              <ArrowLeft size={18} color="#0f172a" />
            </button>
            <div>
              <h1 style={{ margin: 0, fontSize: '1.3rem', fontWeight: 800, color: '#0f172a' }}>Dealer Showroom Console</h1>
              <p style={{ margin: 0, fontSize: '0.82rem', color: '#64748b' }}>
                Manage dealership profile, add vehicles, launch auto bulk deals & track test drives
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            {businesses.length > 1 && (
              <select
                value={selectedDealerId}
                onChange={e => handleSelectDealer(e.target.value)}
                style={{ padding: '8px 12px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '0.88rem', fontWeight: 600 }}
              >
                {businesses.map(b => (
                  <option key={b.id} value={b.id}>{b.name}</option>
                ))}
              </select>
            )}
            {selectedDealerId && (
              <>
                <button
                  onClick={() => router.push(`/dealer/${selectedDealerId}`)}
                  style={{ display: 'flex', alignItems: 'center', gap: 6, background: '#f1f5f9', color: '#0f172a', border: 'none', padding: '9px 14px', borderRadius: 10, fontWeight: 600, fontSize: '0.84rem', cursor: 'pointer' }}
                >
                  <ExternalLink size={15} /> Public Profile
                </button>
                <button
                  onClick={() => router.push(`/profile/businesses/${selectedDealerId}/edit`)}
                  style={{ display: 'flex', alignItems: 'center', gap: 6, background: '#eff6ff', color: '#2563eb', border: '1px solid #bfdbfe', padding: '9px 14px', borderRadius: 10, fontWeight: 600, fontSize: '0.84rem', cursor: 'pointer' }}
                >
                  <Edit3 size={15} /> Edit Dealership
                </button>
              </>
            )}
            <button
              onClick={handleStartAddVehicle}
              style={{ display: 'flex', alignItems: 'center', gap: 6, background: '#2563eb', color: 'white', border: 'none', padding: '9px 16px', borderRadius: 10, fontWeight: 700, fontSize: '0.84rem', cursor: 'pointer' }}
            >
              <Plus size={16} /> Add Vehicle
            </button>
          </div>
        </div>
      </div>

      <div style={{ maxWidth: 1120, margin: '24px auto', padding: '0 20px' }}>
        {notice && (
          <div style={{
            padding: '12px 16px',
            borderRadius: 12,
            marginBottom: 20,
            fontSize: '0.9rem',
            fontWeight: 600,
            background: notice.type === 'success' ? '#ecfdf5' : '#fef2f2',
            color: notice.type === 'success' ? '#047857' : '#dc2626',
            border: `1px solid ${notice.type === 'success' ? '#a7f3d0' : '#fecaca'}`,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <span>{notice.text}</span>
            <button onClick={() => setNotice(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontWeight: 700, color: 'inherit' }}>×</button>
          </div>
        )}

        {loading ? (
          <div style={{ background: 'white', borderRadius: 16, padding: 48, textAlign: 'center', border: '1px solid #e2e8f0', color: '#64748b' }}>
            Loading dealership workspace...
          </div>
        ) : businesses.length === 0 ? (
          /* Onboarding Card: Create First Dealership Profile */
          <div style={{ maxWidth: 620, margin: '20px auto', background: 'white', borderRadius: 18, padding: 32, border: '1px solid #e2e8f0', boxShadow: '0 4px 16px rgba(15,23,42,0.04)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
              <div style={{ width: 48, height: 48, borderRadius: 12, background: '#eff6ff', color: '#2563eb', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Building2 size={24} />
              </div>
              <div>
                <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 800, color: '#0f172a' }}>Create Your Dealership Profile</h2>
                <p style={{ margin: 0, fontSize: '0.85rem', color: '#64748b' }}>Set up your showroom once to list cars, bikes, EVs, and bulk buy offers.</p>
              </div>
            </div>

            <form onSubmit={handleCreateDealership} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#334155', marginBottom: 6 }}>Dealership / Showroom Name *</label>
                <input
                  type="text"
                  required
                  value={newBiz.name}
                  onChange={e => setNewBiz({ ...newBiz, name: e.target.value })}
                  placeholder="e.g., Horizon Tata Motors"
                  style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid #cbd5e1', fontSize: '0.92rem' }}
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#334155', marginBottom: 6 }}>City</label>
                  <input
                    type="text"
                    value={newBiz.city}
                    onChange={e => setNewBiz({ ...newBiz, city: e.target.value })}
                    placeholder="Pune"
                    style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid #cbd5e1', fontSize: '0.92rem' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#334155', marginBottom: 6 }}>Phone</label>
                  <input
                    type="text"
                    value={newBiz.phone}
                    onChange={e => setNewBiz({ ...newBiz, phone: e.target.value })}
                    placeholder="+91 98220 00000"
                    style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid #cbd5e1', fontSize: '0.92rem' }}
                  />
                </div>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#334155', marginBottom: 6 }}>Showroom Description</label>
                <textarea
                  rows={3}
                  value={newBiz.description}
                  onChange={e => setNewBiz({ ...newBiz, description: e.target.value })}
                  placeholder="Authorized passenger car, SUV, EV dealership offering direct test drives and group buying..."
                  style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid #cbd5e1', fontSize: '0.92rem' }}
                />
              </div>
              <button
                type="submit"
                disabled={creatingBiz}
                style={{ background: '#2563eb', color: 'white', border: 'none', padding: '12px', borderRadius: 10, fontWeight: 700, fontSize: '0.95rem', cursor: 'pointer' }}
              >
                {creatingBiz ? 'Creating Dealership...' : 'Create Dealership Profile'}
              </button>
            </form>
          </div>
        ) : (
          <>
            {/* Summary Banner & KPI Cards */}
            <div style={{ background: 'white', borderRadius: 16, padding: 20, border: '1px solid #e2e8f0', marginBottom: 20, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 800, color: '#0f172a' }}>
                    {dealerDetail?.name || businesses[0]?.name}
                  </h2>
                  {dealerDetail?.isVerified && <ShieldCheck size={18} color="#2563eb" />}
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, background: '#eff6ff', color: '#2563eb', padding: '3px 10px', borderRadius: 20 }}>
                    Authorized Auto Dealer
                  </span>
                </div>
                <p style={{ margin: '4px 0 0', fontSize: '0.86rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: 6 }}>
                  <MapPin size={14} /> {dealerDetail?.city || 'Pune'} • {dealerDetail?.tagline}
                </p>
              </div>

              <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
                <div style={{ background: '#f8fafc', padding: '10px 18px', borderRadius: 12, border: '1px solid #e2e8f0', textAlign: 'center' }}>
                  <div style={{ fontSize: '1.35rem', fontWeight: 800, color: '#0f172a' }}>{vehicles.length}</div>
                  <div style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 600 }}>Vehicles Listed</div>
                </div>
                <div style={{ background: '#f8fafc', padding: '10px 18px', borderRadius: 12, border: '1px solid #e2e8f0', textAlign: 'center' }}>
                  <div style={{ fontSize: '1.35rem', fontWeight: 800, color: '#2563eb' }}>{groupDeals.length}</div>
                  <div style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 600 }}>Active Bulk Deals</div>
                </div>
                <div
                  onClick={() => setActiveTab('bulk_deals')}
                  style={{ background: '#eff6ff', padding: '10px 18px', borderRadius: 12, border: '1px solid #bfdbfe', textAlign: 'center', cursor: 'pointer' }}
                  title="View joined buyers in Bulk Buy Deals"
                >
                  <div style={{ fontSize: '1.35rem', fontWeight: 800, color: '#1d4ed8' }}>{totalGroupBuyers}</div>
                  <div style={{ fontSize: '0.75rem', color: '#1e40af', fontWeight: 700 }}>Group Buyers</div>
                </div>
                <div style={{ background: '#f8fafc', padding: '10px 18px', borderRadius: 12, border: '1px solid #e2e8f0', textAlign: 'center' }}>
                  <div style={{ fontSize: '1.35rem', fontWeight: 800, color: '#059669' }}>{testDrives.length}</div>
                  <div style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 600 }}>Test Drives</div>
                </div>
              </div>
            </div>

            {/* Tabs */}
            <div style={{ display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap' }}>
              {[
                { id: 'inventory', label: `Vehicle Inventory (${vehicles.length})` },
                { id: 'add_vehicle', label: editingVehicleId ? 'Edit Vehicle' : '+ Add New Vehicle' },
                { id: 'bulk_deals', label: `Bulk Buy Deals (${groupDeals.length})` },
                { id: 'test_drives', label: `Test Drive Bookings (${testDrives.length})` }
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => {
                    if (tab.id === 'add_vehicle' && activeTab !== 'add_vehicle') {
                      handleStartAddVehicle();
                    } else {
                      setActiveTab(tab.id as any);
                    }
                  }}
                  style={{
                    padding: '10px 18px',
                    borderRadius: 10,
                    fontSize: '0.88rem',
                    fontWeight: 700,
                    border: activeTab === tab.id ? '1px solid #2563eb' : '1px solid #e2e8f0',
                    background: activeTab === tab.id ? '#2563eb' : 'white',
                    color: activeTab === tab.id ? 'white' : '#475569',
                    cursor: 'pointer'
                  }}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Tab 1: Inventory */}
            {activeTab === 'inventory' && (
              vehicles.length === 0 ? (
                <div style={{ background: 'white', borderRadius: 16, padding: 48, textAlign: 'center', border: '1px solid #e2e8f0' }}>
                  <Car size={40} color="#94a3b8" style={{ marginBottom: 12 }} />
                  <h3 style={{ margin: '0 0 8px', color: '#0f172a' }}>No vehicles listed yet</h3>
                  <p style={{ color: '#64748b', marginBottom: 20, fontSize: '0.92rem' }}>
                    Add cars, SUVs, EVs, or two-wheelers to publish them to your Dealer Profile and Auto Bulk Buy Hub.
                  </p>
                  <button
                    onClick={() => setActiveTab('add_vehicle')}
                    style={{ background: '#2563eb', color: 'white', border: 'none', padding: '10px 20px', borderRadius: 10, fontWeight: 700, cursor: 'pointer' }}
                  >
                    + Add First Vehicle
                  </button>
                </div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(310px, 1fr))', gap: 18 }}>
                  {vehicles.map((veh: any) => (
                    <div key={veh.id} style={{ background: 'white', borderRadius: 16, border: '1px solid #e2e8f0', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                      <div style={{ height: 180, position: 'relative', background: '#f1f5f9' }}>
                        <img
                          src={veh.coverImg || getFallbackVehicleImg(veh.category)}
                          alt={veh.name}
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = getFallbackVehicleImg(veh.category);
                          }}
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                        <span style={{ position: 'absolute', top: 10, left: 10, background: 'rgba(15,23,42,0.8)', color: 'white', fontSize: '0.72rem', fontWeight: 700, padding: '4px 10px', borderRadius: 8 }}>
                          {veh.subCategory || veh.category}
                        </span>
                        {veh.bulkBuyAvailable && (
                          <span style={{ position: 'absolute', top: 10, right: 10, background: '#059669', color: 'white', fontSize: '0.72rem', fontWeight: 700, padding: '4px 10px', borderRadius: 8 }}>
                            BULK DEAL LIVE
                          </span>
                        )}
                      </div>
                      <div style={{ padding: 16, flex: 1, display: 'flex', flexDirection: 'column' }}>
                        <div style={{ fontSize: '0.76rem', color: '#64748b', fontWeight: 700 }}>{veh.brand} • {veh.location}</div>
                        <h3 style={{ margin: '4px 0 6px', fontSize: '1.08rem', fontWeight: 800, color: '#0f172a' }}>{veh.name}</h3>
                        <div style={{ fontSize: '1.05rem', fontWeight: 800, color: '#2563eb', marginBottom: 8 }}>{veh.price}</div>
                        <p style={{ fontSize: '0.84rem', color: '#475569', margin: '0 0 10px', lineHeight: 1.45, flex: 1 }}>{veh.summary}</p>
                        {Array.isArray(veh.colors) && veh.colors.length > 0 && (
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', marginBottom: 12 }}>
                            <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#64748b' }}>Colors:</span>
                            {veh.colors.map((c: ColorOption, ci: number) => (
                              <span
                                key={ci}
                                title={c.name}
                                style={{
                                  width: 16,
                                  height: 16,
                                  borderRadius: '50%',
                                  background: c.hex || '#94a3b8',
                                  border: '1px solid #cbd5e1',
                                  display: 'inline-block'
                                }}
                              />
                            ))}
                          </div>
                        )}
                        <div style={{ display: 'flex', gap: 8, paddingTop: 12, borderTop: '1px solid #f1f5f9' }}>
                          <button
                            onClick={() => handleStartEditVehicle(veh)}
                            style={{ padding: '8px 12px', background: '#f1f5f9', color: '#0f172a', border: 'none', borderRadius: 8, fontWeight: 700, fontSize: '0.82rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}
                          >
                            <Edit3 size={14} /> Edit
                          </button>
                          <button
                            onClick={() => router.push(`/vehicle/${veh.id}`)}
                            style={{ flex: 1, padding: '8px 12px', background: '#eff6ff', color: '#2563eb', border: 'none', borderRadius: 8, fontWeight: 700, fontSize: '0.82rem', cursor: 'pointer' }}
                          >
                            View
                          </button>
                          <button
                            onClick={() => handleDeleteVehicle(veh.id, veh.name)}
                            style={{ padding: '8px 12px', background: '#fef2f2', color: '#dc2626', border: 'none', borderRadius: 8, fontWeight: 700, fontSize: '0.82rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )
            )}

            {/* Tab 2: Add / Edit Vehicle */}
            {activeTab === 'add_vehicle' && (
              <div style={{ background: 'white', borderRadius: 18, padding: 28, border: '1px solid #e2e8f0', maxWidth: 780 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 6 }}>
                  <h2 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 800, color: '#0f172a' }}>
                    {editingVehicleId ? 'Edit Vehicle Details' : 'Add Vehicle to Showroom Inventory'}
                  </h2>
                  {editingVehicleId && (
                    <button
                      type="button"
                      onClick={handleStartAddVehicle}
                      style={{ background: '#eff6ff', color: '#2563eb', border: 'none', padding: '6px 12px', borderRadius: 8, fontSize: '0.8rem', fontWeight: 700, cursor: 'pointer' }}
                    >
                      + Switch to Add New Vehicle
                    </button>
                  )}
                </div>
                <p style={{ margin: '0 0 22px', fontSize: '0.88rem', color: '#64748b' }}>
                  Published vehicles appear immediately on your Dealership Profile and the Auto Bulk Buy Hub.
                </p>

                <form onSubmit={handleSaveVehicle} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#334155', marginBottom: 6 }}>Vehicle Model Name *</label>
                      <input
                        type="text"
                        required
                        value={vehicleForm.name}
                        onChange={e => setVehicleForm({ ...vehicleForm, name: e.target.value })}
                        placeholder="e.g., Mahindra XUV 3XO AX7L"
                        style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid #cbd5e1', fontSize: '0.92rem' }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#334155', marginBottom: 6 }}>OEM Brand *</label>
                      <input
                        type="text"
                        required
                        value={vehicleForm.brand}
                        onChange={e => setVehicleForm({ ...vehicleForm, brand: e.target.value })}
                        placeholder="e.g., Mahindra, Tata, Hyundai, Ather"
                        style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid #cbd5e1', fontSize: '0.92rem' }}
                      />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 14 }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#334155', marginBottom: 6 }}>Category *</label>
                      <select
                        value={vehicleForm.category}
                        onChange={e => setVehicleForm({ ...vehicleForm, category: e.target.value })}
                        style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid #cbd5e1', fontSize: '0.92rem', background: 'white' }}
                      >
                        <option value="cars">Cars / SUVs / EVs</option>
                        <option value="bikes">Bikes / EV Scooters</option>
                      </select>
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#334155', marginBottom: 6 }}>Body Type</label>
                      <select
                        value={vehicleForm.subCategory}
                        onChange={e => setVehicleForm({ ...vehicleForm, subCategory: e.target.value })}
                        style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid #cbd5e1', fontSize: '0.92rem', background: 'white' }}
                      >
                        <option value="SUV">SUV</option>
                        <option value="Sedan">Sedan</option>
                        <option value="Hatchback">Hatchback</option>
                        <option value="Electric">Electric</option>
                        <option value="EV Scooter">EV Scooter</option>
                        <option value="Cruiser">Cruiser Bike</option>
                      </select>
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#334155', marginBottom: 6 }}>Ex-Showroom Price *</label>
                      <input
                        type="text"
                        required
                        value={vehicleForm.price}
                        onChange={e => setVehicleForm({ ...vehicleForm, price: e.target.value })}
                        placeholder="e.g., ₹15.49 Lakhs"
                        style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid #cbd5e1', fontSize: '0.92rem' }}
                      />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#334155', marginBottom: 6 }}>City / Showroom Location</label>
                      <input
                        type="text"
                        value={vehicleForm.location}
                        onChange={e => setVehicleForm({ ...vehicleForm, location: e.target.value })}
                        placeholder={dealerDetail?.city || 'Pune'}
                        style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid #cbd5e1', fontSize: '0.92rem' }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#334155', marginBottom: 6 }}>Vehicle Photo (Upload or Direct Image URL)</label>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <input
                          type="text"
                          value={vehicleForm.coverImg}
                          onChange={e => {
                            setImagePreviewError(false);
                            setVehicleForm({ ...vehicleForm, coverImg: e.target.value });
                          }}
                          placeholder="Paste direct .jpg/.png URL or upload photo"
                          style={{ flex: 1, minWidth: 0, padding: '10px 12px', borderRadius: 10, border: '1px solid #cbd5e1', fontSize: '0.9rem' }}
                        />
                        <label
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 6,
                            padding: '10px 14px',
                            borderRadius: 10,
                            background: '#eff6ff',
                            color: '#2563eb',
                            border: '1px solid #bfdbfe',
                            fontWeight: 700,
                            fontSize: '0.82rem',
                            cursor: 'pointer',
                            whiteSpace: 'nowrap'
                          }}
                        >
                          <Upload size={15} /> Upload
                          <input type="file" accept="image/*" onChange={handleVehicleImageUpload} style={{ display: 'none' }} />
                        </label>
                      </div>
                    </div>
                  </div>

                  {/* Live Vehicle Photo Preview */}
                  {vehicleForm.coverImg.trim() && (
                    <div style={{ background: '#f8fafc', padding: 12, borderRadius: 12, border: `1px solid ${imagePreviewError ? '#fca5a5' : '#e2e8f0'}` }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                        <span style={{ fontSize: '0.78rem', fontWeight: 700, color: imagePreviewError ? '#dc2626' : '#059669' }}>
                          {imagePreviewError ? 'Image link could not be loaded' : 'Vehicle Photo Preview'}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setImagePreviewError(false);
                            setVehicleForm(prev => ({ ...prev, coverImg: '' }));
                          }}
                          style={{ background: 'none', border: 'none', color: '#64748b', fontSize: '0.78rem', fontWeight: 600, cursor: 'pointer' }}
                        >
                          Clear Photo
                        </button>
                      </div>
                      {imagePreviewError ? (
                        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8, padding: 12, borderRadius: 8, background: '#fef2f2', color: '#b91c1c', fontSize: '0.82rem', lineHeight: 1.45 }}>
                          <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 2 }} />
                          <span>
                            That URL could not render as an image (webpage/share links like <code>share.google</code> are HTML pages, not direct image files). Click <strong>Upload</strong> above to pick a photo from your device or paste a direct <code>.jpg</code> / <code>.png</code> image link.
                          </span>
                        </div>
                      ) : (
                        <img
                          src={vehicleForm.coverImg}
                          alt="Vehicle preview"
                          onError={() => setImagePreviewError(true)}
                          onLoad={() => setImagePreviewError(false)}
                          style={{ width: '100%', maxHeight: 200, objectFit: 'cover', borderRadius: 10, border: '1px solid #e2e8f0' }}
                        />
                      )}
                    </div>
                  )}

                  {/* Specs */}
                  <div style={{ background: '#f8fafc', padding: 14, borderRadius: 12, border: '1px solid #e2e8f0' }}>
                    <div style={{ fontSize: '0.82rem', fontWeight: 800, color: '#0f172a', marginBottom: 10 }}>Key Specifications</div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                      <input
                        type="text"
                        value={vehicleForm.engine}
                        onChange={e => setVehicleForm({ ...vehicleForm, engine: e.target.value })}
                        placeholder="Engine / Battery (e.g., 1.2L Turbo / 45 kWh)"
                        style={{ padding: '9px 12px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '0.86rem', background: 'white' }}
                      />
                      <input
                        type="text"
                        value={vehicleForm.power}
                        onChange={e => setVehicleForm({ ...vehicleForm, power: e.target.value })}
                        placeholder="Power (e.g., 130 PS / 230 Nm)"
                        style={{ padding: '9px 12px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '0.86rem', background: 'white' }}
                      />
                      <input
                        type="text"
                        value={vehicleForm.range}
                        onChange={e => setVehicleForm({ ...vehicleForm, range: e.target.value })}
                        placeholder="Mileage / Range (e.g., 20 kmpl or 480 km)"
                        style={{ padding: '9px 12px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '0.86rem', background: 'white' }}
                      />
                      <input
                        type="text"
                        value={vehicleForm.transmission}
                        onChange={e => setVehicleForm({ ...vehicleForm, transmission: e.target.value })}
                        placeholder="Transmission (e.g., Automatic / DCT / 6-Speed)"
                        style={{ padding: '9px 12px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '0.86rem', background: 'white' }}
                      />
                    </div>
                  </div>

                  {/* Available Colors */}
                  <div style={{ background: '#f8fafc', padding: 14, borderRadius: 12, border: '1px solid #e2e8f0' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                      <span style={{ fontSize: '0.82rem', fontWeight: 800, color: '#0f172a' }}>
                        Available Exterior Colors ({vehicleForm.colors.length} selected)
                      </span>
                      <span style={{ fontSize: '0.75rem', color: '#64748b' }}>Shown on vehicle listing</span>
                    </div>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
                      {PRESET_COLORS.map(preset => {
                        const selected = vehicleForm.colors.some(c => c.name.toLowerCase() === preset.name.toLowerCase());
                        return (
                          <button
                            key={preset.name}
                            type="button"
                            onClick={() => handleToggleColor(preset)}
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 7,
                              padding: '7px 12px',
                              borderRadius: 999,
                              fontSize: '0.8rem',
                              fontWeight: 600,
                              cursor: 'pointer',
                              border: selected ? '2px solid #2563eb' : '1px solid #cbd5e1',
                              background: selected ? '#eff6ff' : 'white',
                              color: selected ? '#1e40af' : '#334155'
                            }}
                          >
                            <span style={{ width: 14, height: 14, borderRadius: '50%', background: preset.hex, border: '1px solid #cbd5e1' }} />
                            <span>{preset.name}</span>
                            {selected && <span>✓</span>}
                          </button>
                        );
                      })}
                    </div>

                    {/* Custom color inputs */}
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                      <input
                        type="color"
                        value={customColorHex}
                        onChange={e => setCustomColorHex(e.target.value)}
                        title="Pick color swatch"
                        style={{ width: 40, height: 36, padding: 2, borderRadius: 8, border: '1px solid #cbd5e1', background: 'white', cursor: 'pointer' }}
                      />
                      <input
                        type="text"
                        value={customColorName}
                        onChange={e => setCustomColorName(e.target.value)}
                        placeholder="Custom color name (e.g., Daytona Grey)"
                        style={{ flex: 1, minWidth: 180, padding: '8px 12px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '0.86rem', background: 'white' }}
                      />
                      <button
                        type="button"
                        onClick={handleAddCustomColor}
                        disabled={!customColorName.trim()}
                        style={{ padding: '8px 14px', borderRadius: 8, border: 'none', background: customColorName.trim() ? '#0f172a' : '#cbd5e1', color: 'white', fontWeight: 700, fontSize: '0.82rem', cursor: customColorName.trim() ? 'pointer' : 'default' }}
                      >
                        + Add Color
                      </button>
                    </div>

                    {vehicleForm.colors.some(c => !PRESET_COLORS.some(p => p.name.toLowerCase() === c.name.toLowerCase())) && (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 10 }}>
                        {vehicleForm.colors
                          .filter(c => !PRESET_COLORS.some(p => p.name.toLowerCase() === c.name.toLowerCase()))
                          .map(c => (
                            <span
                              key={c.name}
                              style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '5px 10px', borderRadius: 999, background: '#eff6ff', border: '1px solid #93c5fd', fontSize: '0.78rem', fontWeight: 600, color: '#1e40af' }}
                            >
                              <span style={{ width: 12, height: 12, borderRadius: '50%', background: c.hex, border: '1px solid #cbd5e1' }} />
                              {c.name}
                              <button
                                type="button"
                                onClick={() => handleToggleColor(c)}
                                style={{ background: 'none', border: 'none', color: '#1e40af', fontWeight: 800, cursor: 'pointer', padding: 0 }}
                              >
                                ×
                              </button>
                            </span>
                          ))}
                      </div>
                    )}
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#334155', marginBottom: 6 }}>Highlights & Showroom Offer Summary</label>
                    <textarea
                      rows={3}
                      value={vehicleForm.summary}
                      onChange={e => setVehicleForm({ ...vehicleForm, summary: e.target.value })}
                      placeholder="Panaromic sunroof, ADAS Level 2, immediate delivery batch available..."
                      style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid #cbd5e1', fontSize: '0.92rem' }}
                    />
                  </div>

                  {/* Optional Bulk Buy Deal */}
                  <div style={{ background: '#eff6ff', padding: 16, borderRadius: 12, border: '1px solid #bfdbfe' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', fontWeight: 700, color: '#1e3a8a', fontSize: '0.92rem' }}>
                      <input
                        type="checkbox"
                        checked={vehicleForm.createBulkDeal}
                        onChange={e => setVehicleForm({ ...vehicleForm, createBulkDeal: e.target.checked })}
                        style={{ width: 18, height: 18 }}
                      />
                      <Sparkles size={16} color="#2563eb" />
                      Also Launch a Group Bulk-Buy Deal for this Vehicle
                    </label>

                    {vehicleForm.createBulkDeal && (
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10, marginTop: 12 }}>
                        <div>
                          <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: '#1e40af', marginBottom: 4 }}>Group Price (Numeric ₹)</label>
                          <input
                            type="text"
                            value={vehicleForm.groupPrice}
                            onChange={e => setVehicleForm({ ...vehicleForm, groupPrice: e.target.value })}
                            placeholder="e.g., 1450000"
                            style={{ width: '100%', padding: '8px 10px', borderRadius: 8, border: '1px solid #93c5fd', fontSize: '0.86rem', background: 'white' }}
                          />
                        </div>
                        <div>
                          <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: '#1e40af', marginBottom: 4 }}>Buyers Needed</label>
                          <input
                            type="number"
                            min={2}
                            value={vehicleForm.buyersNeeded}
                            onChange={e => setVehicleForm({ ...vehicleForm, buyersNeeded: e.target.value })}
                            style={{ width: '100%', padding: '8px 10px', borderRadius: 8, border: '1px solid #93c5fd', fontSize: '0.86rem', background: 'white' }}
                          />
                        </div>
                        <div>
                          <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: '#1e40af', marginBottom: 4 }}>Unlock Benefit</label>
                          <input
                            type="text"
                            value={vehicleForm.bulkBenefit}
                            onChange={e => setVehicleForm({ ...vehicleForm, bulkBenefit: e.target.value })}
                            style={{ width: '100%', padding: '8px 10px', borderRadius: 8, border: '1px solid #93c5fd', fontSize: '0.86rem', background: 'white' }}
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
                    <button
                      type="button"
                      onClick={() => {
                        resetVehicleForm();
                        setActiveTab('inventory');
                      }}
                      style={{ padding: '11px 20px', borderRadius: 10, border: '1px solid #cbd5e1', background: 'white', color: '#475569', fontWeight: 700, cursor: 'pointer' }}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={submittingVehicle}
                      style={{ padding: '11px 24px', borderRadius: 10, border: 'none', background: '#2563eb', color: 'white', fontWeight: 700, cursor: 'pointer' }}
                    >
                      {submittingVehicle
                        ? (editingVehicleId ? 'Saving...' : 'Publishing...')
                        : (editingVehicleId ? 'Save Vehicle Changes' : 'Publish Vehicle')}
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Tab 3: Bulk Buy Deals & Joined Buyers */}
            {activeTab === 'bulk_deals' && (
              groupDeals.length === 0 ? (
                <div style={{ background: 'white', borderRadius: 16, padding: 48, textAlign: 'center', border: '1px solid #e2e8f0' }}>
                  <Users size={36} color="#94a3b8" style={{ marginBottom: 12 }} />
                  <h3 style={{ margin: '0 0 8px', color: '#0f172a' }}>No Bulk Buy Deals Launched Yet</h3>
                  <p style={{ color: '#64748b', marginBottom: 20 }}>Enable &quot;Launch a Group Bulk-Buy Deal&quot; when adding a vehicle to pool buyers together.</p>
                  <button
                    onClick={handleStartAddVehicle}
                    style={{ background: '#2563eb', color: 'white', border: 'none', padding: '10px 20px', borderRadius: 10, fontWeight: 700, cursor: 'pointer' }}
                  >
                    + Add Vehicle with Bulk Deal
                  </button>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 16 }}>
                    {groupDeals.map((deal: any) => (
                      <div key={deal.id} style={{ background: 'white', borderRadius: 16, padding: 18, border: '1px solid #e2e8f0' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                          <span style={{ fontSize: '0.75rem', fontWeight: 700, background: '#ecfdf5', color: '#059669', padding: '4px 10px', borderRadius: 20 }}>
                            {deal.status?.toUpperCase() || 'ACTIVE'}
                          </span>
                          <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#2563eb' }}>
                            {deal.members?.length || 0} / {deal.buyersNeeded} Joined
                          </span>
                        </div>
                        <h3 style={{ margin: '0 0 6px', fontSize: '1.05rem', fontWeight: 800, color: '#0f172a' }}>{deal.title}</h3>
                        <p style={{ fontSize: '0.84rem', color: '#64748b', margin: '0 0 12px' }}>{deal.description}</p>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 10, borderTop: '1px solid #f1f5f9', gap: 8 }}>
                          <span style={{ fontWeight: 800, color: '#0f172a' }}>₹{Number(deal.groupPrice || 0).toLocaleString()}</span>
                          <div style={{ display: 'flex', gap: 8 }}>
                            <button
                              onClick={() => setSelectedDealFilter(deal.id)}
                              style={{ background: '#f1f5f9', color: '#0f172a', border: 'none', padding: '7px 12px', borderRadius: 8, fontWeight: 700, fontSize: '0.8rem', cursor: 'pointer' }}
                            >
                              Buyers ({deal.members?.length || 0})
                            </button>
                            <button
                              onClick={() => router.push(`/groups/${deal.id}`)}
                              style={{ background: '#eff6ff', color: '#2563eb', border: 'none', padding: '7px 14px', borderRadius: 8, fontWeight: 700, fontSize: '0.8rem', cursor: 'pointer' }}
                            >
                              Open Pool →
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Joined Group Deal Buyers Table */}
                  <div style={{ background: 'white', borderRadius: 16, border: '1px solid #e2e8f0', overflow: 'hidden' }}>
                    <div style={{ padding: '16px 20px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
                      <div>
                        <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 800, color: '#0f172a', display: 'flex', alignItems: 'center', gap: 8 }}>
                          <Users size={18} color="#2563eb" /> Group Deal Joined Buyers ({filteredGroupBuyers.length})
                        </h3>
                        <p style={{ margin: '2px 0 0', fontSize: '0.8rem', color: '#64748b' }}>
                          Contact info, preferred variant/color, financing &amp; exchange requests from buyers who joined your deals
                        </p>
                      </div>

                      <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
                        <select
                          value={selectedDealFilter}
                          onChange={e => setSelectedDealFilter(e.target.value)}
                          style={{ padding: '8px 12px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '0.84rem', fontWeight: 600, background: 'white' }}
                        >
                          <option value="all">All Group Deals ({totalGroupBuyers})</option>
                          {groupDeals.map((d: any) => (
                            <option key={d.id} value={d.id}>
                              {d.title} ({d.members?.length || 0})
                            </option>
                          ))}
                        </select>
                        {filteredGroupBuyers.length > 0 && (
                          <button
                            onClick={handleExportBuyersCsv}
                            style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: '#0f172a', color: 'white', border: 'none', padding: '8px 14px', borderRadius: 8, fontSize: '0.82rem', fontWeight: 700, cursor: 'pointer' }}
                          >
                            <Download size={14} /> Export CSV
                          </button>
                        )}
                      </div>
                    </div>

                    {filteredGroupBuyers.length === 0 ? (
                      <div style={{ padding: 36, textAlign: 'center', color: '#64748b', fontSize: '0.9rem' }}>
                        No buyers have joined this group deal yet.
                      </div>
                    ) : (
                      <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.86rem' }}>
                          <thead>
                            <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0', textAlign: 'left', color: '#475569' }}>
                              <th style={{ padding: '12px 16px', fontWeight: 700 }}>Buyer</th>
                              <th style={{ padding: '12px 16px', fontWeight: 700 }}>Contact</th>
                              <th style={{ padding: '12px 16px', fontWeight: 700 }}>Group Deal</th>
                              <th style={{ padding: '12px 16px', fontWeight: 700 }}>Variant &amp; Color</th>
                              <th style={{ padding: '12px 16px', fontWeight: 700 }}>Financing / Delivery</th>
                              <th style={{ padding: '12px 16px', fontWeight: 700 }}>Joined On</th>
                            </tr>
                          </thead>
                          <tbody>
                            {filteredGroupBuyers.map((member: any) => {
                              const profile = member.user?.profile;
                              const fullName = profile
                                ? `${profile.firstName || ''} ${profile.lastName || ''}`.trim() || 'Buyer'
                                : 'Buyer';
                              return (
                                <tr key={member.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                  <td style={{ padding: '12px 16px' }}>
                                    <div style={{ fontWeight: 700, color: '#0f172a' }}>{fullName}</div>
                                    {profile?.location && (
                                      <div style={{ fontSize: '0.76rem', color: '#64748b' }}>{profile.location}</div>
                                    )}
                                  </td>
                                  <td style={{ padding: '12px 16px' }}>
                                    {member.user?.email && (
                                      <div style={{ display: 'flex', alignItems: 'center', gap: 5, color: '#2563eb', fontSize: '0.82rem' }}>
                                        <Mail size={13} />
                                        <a href={`mailto:${member.user.email}`} style={{ color: 'inherit', textDecoration: 'none' }}>
                                          {member.user.email}
                                        </a>
                                      </div>
                                    )}
                                    {member.user?.phone && (
                                      <div style={{ display: 'flex', alignItems: 'center', gap: 5, color: '#334155', fontSize: '0.82rem', marginTop: 3 }}>
                                        <Phone size={13} />
                                        <a href={`tel:${member.user.phone}`} style={{ color: 'inherit', textDecoration: 'none' }}>
                                          {member.user.phone}
                                        </a>
                                      </div>
                                    )}
                                    {!member.user?.email && !member.user?.phone && (
                                      <span style={{ color: '#94a3b8' }}>Not shared</span>
                                    )}
                                  </td>
                                  <td style={{ padding: '12px 16px', fontWeight: 600, color: '#0f172a' }}>
                                    {member.dealTitle}
                                  </td>
                                  <td style={{ padding: '12px 16px', color: '#334155' }}>
                                    {member.preferredUnit || 'Standard'}
                                  </td>
                                  <td style={{ padding: '12px 16px', color: '#475569' }}>
                                    <div>{member.purpose || 'Self'}</div>
                                    <div style={{ fontSize: '0.76rem', color: '#64748b' }}>{member.timeline || 'Immediate'}</div>
                                  </td>
                                  <td style={{ padding: '12px 16px', color: '#64748b', whiteSpace: 'nowrap' }}>
                                    {member.joinedAt ? new Date(member.joinedAt).toLocaleDateString() : '—'}
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </div>
              )
            )}

            {/* Tab 4: Test Drive Bookings */}
            {activeTab === 'test_drives' && (
              testDrives.length === 0 ? (
                <div style={{ background: 'white', borderRadius: 16, padding: 48, textAlign: 'center', border: '1px solid #e2e8f0' }}>
                  <Calendar size={36} color="#94a3b8" style={{ marginBottom: 12 }} />
                  <h3 style={{ margin: '0 0 8px', color: '#0f172a' }}>No Test Drive Bookings Yet</h3>
                  <p style={{ color: '#64748b', margin: 0 }}>Showroom and doorstep test drive bookings from buyers appear here automatically.</p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {testDrives.map((td: any) => (
                    <div key={td.id} style={{ background: 'white', borderRadius: 14, padding: 16, border: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <span style={{ fontWeight: 800, fontSize: '1rem', color: '#0f172a' }}>{td.vehicleName}</span>
                          <span style={{ fontSize: '0.75rem', fontWeight: 700, background: td.bookingType === 'home' ? '#fef3c7' : '#eff6ff', color: td.bookingType === 'home' ? '#b45309' : '#2563eb', padding: '2px 8px', borderRadius: 12 }}>
                            {td.bookingType === 'home' ? 'Home Test Drive' : 'Showroom Visit'}
                          </span>
                        </div>
                        <div style={{ fontSize: '0.84rem', color: '#64748b', marginTop: 4, display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                          <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                            <Calendar size={14} /> {new Date(td.preferredDate).toLocaleDateString()}
                          </span>
                          <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                            <Clock size={14} /> {td.timeSlot}
                          </span>
                          {td.deliveryAddress && (
                            <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                              <MapPin size={14} /> {td.deliveryAddress}
                            </span>
                          )}
                        </div>
                      </div>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: '0.8rem', fontWeight: 700, color: '#059669', background: '#ecfdf5', padding: '6px 12px', borderRadius: 20 }}>
                        <CheckCircle2 size={14} /> {td.status || 'confirmed'}
                      </span>
                    </div>
                  ))}
                </div>
              )
            )}
          </>
        )}
      </div>
    </div>
  );
}
