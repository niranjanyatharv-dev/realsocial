"use client";
import { API_BASE_URL } from '@/config/api';
import { compressImageFile } from '@/utils/imageUpload';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowLeft, Building, Upload, MapPin, Mail, Phone, Briefcase,
  Globe, CheckCircle2, AlertCircle, Save, Eye, ShieldCheck
} from 'lucide-react';

const CATEGORIES = [
  { value: 'dealer', label: 'Authorized Auto Dealer (Cars / Bikes / EV)' },
  { value: 'services', label: 'General Services Provider' },
  { value: 'home_loans', label: 'Home & Auto Loans / Finance' },
  { value: 'interior', label: 'Interior Design & Fit-outs' },
  { value: 'architect', label: 'Architect / Design' },
  { value: 'legal', label: 'Legal & Property Documentation' },
  { value: 'vaastu', label: 'Vaastu & Property Inspection' },
  { value: 'property_management', label: 'Property Management & Rentals' },
  { value: 'builder', label: 'Builder / Developer' },
  { value: 'agency', label: 'Real Estate Agency' },
  { value: 'broker', label: 'Independent Broker / Dealer' },
];

export default function EditBusinessProfile() {
  const params = useParams();
  const router = useRouter();
  const businessId = params?.id as string;

  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    category: 'services',
    description: '',
    email: '',
    phone: '',
    website: '',
    officeAddress: '',
    city: '',
    state: '',
    pinCode: '',
    establishedYear: '',
    gstNumber: '',
    reraRegistrationNo: '',
    logoUrl: '',
    coverUrl: ''
  });

  useEffect(() => {
    if (!businessId) return;
    const fetchBusiness = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/v1/businesses/${businessId}`);
        const data = await res.json();
        if (!res.ok || data.status !== 'success') {
          throw new Error(data.message || 'Could not load business profile');
        }
        const b = data.data;
        setFormData({
          name: b.name || '',
          category: b.category || 'services',
          description: b.description || '',
          email: b.email || '',
          phone: b.phone || '',
          website: b.website || '',
          officeAddress: b.officeAddress || '',
          city: b.city || '',
          state: b.state || '',
          pinCode: b.pinCode || '',
          establishedYear: b.establishedYear ? String(b.establishedYear) : '',
          gstNumber: b.gstNumber || '',
          reraRegistrationNo: b.reraRegistrationNo || '',
          logoUrl: b.logoUrl || '',
          coverUrl: b.coverUrl || ''
        });
      } catch (err: any) {
        setError(err.message || 'Failed to load profile');
      } finally {
        setLoading(false);
      }
    };
    fetchBusiness();
  }, [businessId]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleImageFile = async (field: 'coverUrl' | 'logoUrl', file: File) => {
    try {
      const compressed = await compressImageFile(file, field === 'logoUrl' ? 512 : 1200, 0.82);
      setFormData(prev => ({ ...prev, [field]: compressed }));
    } catch (err) {
      console.error('Failed to process business image:', err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setIsSaving(true);

    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/businesses/${businessId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      const data = await res.json();
      if (!res.ok || data.status !== 'success') {
        throw new Error(data.message || 'Failed to update profile');
      }

      setSuccess('Profile updated successfully!');
    } catch (err: any) {
      setError(err.message || 'Could not save changes');
    } finally {
      setIsSaving(false);
    }
  };

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-main)' }}>
        Loading profile...
      </div>
    );
  }

  return (
    <div style={{ background: 'var(--bg-main)', minHeight: '100vh', width: '100%', paddingBottom: '80px', fontFamily: 'Inter, sans-serif' }}>
      
      {/* Header */}
      <div style={{
        background: 'white',
        borderBottom: '1px solid var(--border-light)',
        padding: '16px 20px',
        position: 'sticky',
        top: 0,
        zIndex: 10,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '12px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <button
            type="button"
            onClick={() => router.push('/profile/businesses')}
            style={{ background: 'transparent', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
          >
            <ArrowLeft size={22} color="var(--text-primary)" />
          </button>
          <div>
            <h1 style={{ fontSize: '1.2rem', fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>
              Edit Business / Service Profile
            </h1>
            <p style={{ margin: 0, fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
              {formData.name || 'Update your public service listing & contact details'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => router.push(`/business/${businessId}`)}
          style={{
            background: '#f8fafc',
            border: '1px solid var(--border-medium)',
            color: 'var(--text-primary)',
            padding: '8px 14px',
            borderRadius: '10px',
            fontSize: '0.82rem',
            fontWeight: 600,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '6px'
          }}
        >
          <Eye size={15} /> View Public Profile
        </button>
      </div>

      <div style={{ maxWidth: '680px', margin: '0 auto', padding: '24px 20px' }}>
        {error && (
          <div style={{
            background: '#fef2f2',
            border: '1px solid #fecaca',
            color: '#b91c1c',
            padding: '12px 16px',
            borderRadius: '12px',
            marginBottom: '20px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            fontSize: '0.88rem',
            fontWeight: 600
          }}>
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div style={{
            background: '#f0fdf4',
            border: '1px solid #bbf7d0',
            color: '#15803d',
            padding: '12px 16px',
            borderRadius: '12px',
            marginBottom: '20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '8px',
            fontSize: '0.88rem',
            fontWeight: 600
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <CheckCircle2 size={18} />
              <span>{success}</span>
            </div>
            <button
              type="button"
              onClick={() => router.push('/profile/businesses')}
              style={{
                background: '#16a34a',
                color: 'white',
                border: 'none',
                padding: '6px 12px',
                borderRadius: '8px',
                fontSize: '0.78rem',
                fontWeight: 700,
                cursor: 'pointer'
              }}
            >
              Back to My Businesses
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* Cover & Logo Upload */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <label style={{
              height: 150,
              background: formData.coverUrl ? `url(${formData.coverUrl}) center/cover no-repeat` : 'var(--bg-surface)',
              borderRadius: 'var(--radius-lg)',
              border: formData.coverUrl ? 'none' : '2px dashed var(--border-medium)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              color: formData.coverUrl ? 'white' : 'var(--text-secondary)',
              position: 'relative',
              overflow: 'hidden'
            }}>
              {formData.coverUrl && <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.35)' }} />}
              <div style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <Upload size={22} style={{ marginBottom: 6 }} />
                <span style={{ fontSize: '0.88rem', fontWeight: 600 }}>
                  {formData.coverUrl ? 'Change Cover Photo' : 'Upload Cover Photo'}
                </span>
              </div>
              <input
                type="file"
                accept="image/*"
                style={{ display: 'none' }}
                onChange={(e) => {
                  if (e.target.files?.[0]) handleImageFile('coverUrl', e.target.files[0]);
                }}
              />
            </label>

            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', background: 'white', padding: '16px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-light)' }}>
              <div style={{
                width: 60,
                height: 60,
                borderRadius: '14px',
                background: '#f8fafc',
                border: '1px solid var(--border-light)',
                overflow: 'hidden',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}>
                {formData.logoUrl ? (
                  <img src={formData.logoUrl} alt="Logo" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  <Briefcase size={24} color="var(--primary-blue)" />
                )}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--text-primary)' }}>Business Logo</div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: '8px' }}>
                  Appears on your public profile and service cards
                </div>
                <label style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '6px 12px',
                  borderRadius: '8px',
                  background: '#eff6ff',
                  color: 'var(--primary-blue)',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}>
                  <Upload size={14} /> {formData.logoUrl ? 'Change Logo' : 'Upload Logo'}
                  <input
                    type="file"
                    accept="image/*"
                    style={{ display: 'none' }}
                    onChange={(e) => {
                      if (e.target.files?.[0]) handleImageFile('logoUrl', e.target.files[0]);
                    }}
                  />
                </label>
              </div>
            </div>
          </div>

          {/* Core Info Card */}
          <div style={{ background: 'white', borderRadius: 'var(--radius-lg)', padding: '24px', border: '1px solid var(--border-light)', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.03)', display: 'flex', flexDirection: 'column', gap: '18px' }}>
            <h2 style={{ fontSize: '1rem', fontWeight: 800, margin: 0, color: 'var(--text-primary)' }}>Basic Information</h2>

            <div>
              <label style={labelStyle}>Business / Service Name *</label>
              <div style={{ position: 'relative' }}>
                <Building size={17} color="#94a3b8" style={iconLeftStyle} />
                <input
                  type="text"
                  name="name"
                  required
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="e.g. Apex Legal & Home Loans"
                  style={inputWithIconStyle}
                />
              </div>
            </div>

            <div>
              <label style={labelStyle}>Category / Service Type *</label>
              <div style={{ position: 'relative' }}>
                <Briefcase size={17} color="#94a3b8" style={iconLeftStyle} />
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  style={inputWithIconStyle}
                >
                  {CATEGORIES.map(cat => (
                    <option key={cat.value} value={cat.value}>{cat.label}</option>
                  ))}
                  {!CATEGORIES.some(c => c.value === formData.category) && formData.category && (
                    <option value={formData.category}>{formData.category}</option>
                  )}
                </select>
              </div>
            </div>

            <div>
              <label style={labelStyle}>About / Services Offered</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows={4}
                placeholder="Describe your expertise, service areas, turnaround time, and pricing highlights..."
                style={{
                  width: '100%',
                  padding: '12px 14px',
                  border: '1px solid var(--border-medium)',
                  borderRadius: '10px',
                  fontSize: '0.92rem',
                  outline: 'none',
                  resize: 'vertical',
                  fontFamily: 'inherit'
                }}
              />
            </div>
          </div>

          {/* Contact & Location Card */}
          <div style={{ background: 'white', borderRadius: 'var(--radius-lg)', padding: '24px', border: '1px solid var(--border-light)', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.03)', display: 'flex', flexDirection: 'column', gap: '18px' }}>
            <h2 style={{ fontSize: '1rem', fontWeight: 800, margin: 0, color: 'var(--text-primary)' }}>Contact & Location</h2>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
              <div>
                <label style={labelStyle}>Business Email</label>
                <div style={{ position: 'relative' }}>
                  <Mail size={17} color="#94a3b8" style={iconLeftStyle} />
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="contact@yourservice.com"
                    style={inputWithIconStyle}
                  />
                </div>
              </div>

              <div>
                <label style={labelStyle}>Phone Number</label>
                <div style={{ position: 'relative' }}>
                  <Phone size={17} color="#94a3b8" style={iconLeftStyle} />
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="+91 98765 43210"
                    style={inputWithIconStyle}
                  />
                </div>
              </div>
            </div>

            <div>
              <label style={labelStyle}>Website</label>
              <div style={{ position: 'relative' }}>
                <Globe size={17} color="#94a3b8" style={iconLeftStyle} />
                <input
                  type="url"
                  name="website"
                  value={formData.website}
                  onChange={handleChange}
                  placeholder="https://example.com"
                  style={inputWithIconStyle}
                />
              </div>
            </div>

            <div>
              <label style={labelStyle}>Office Address</label>
              <div style={{ position: 'relative' }}>
                <MapPin size={17} color="#94a3b8" style={iconLeftStyle} />
                <input
                  type="text"
                  name="officeAddress"
                  value={formData.officeAddress}
                  onChange={handleChange}
                  placeholder="Street, Building / Office No."
                  style={inputWithIconStyle}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '14px' }}>
              <div>
                <label style={labelStyle}>City</label>
                <input
                  type="text"
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  placeholder="Pune"
                  style={plainInputStyle}
                />
              </div>
              <div>
                <label style={labelStyle}>State</label>
                <input
                  type="text"
                  name="state"
                  value={formData.state}
                  onChange={handleChange}
                  placeholder="Maharashtra"
                  style={plainInputStyle}
                />
              </div>
              <div>
                <label style={labelStyle}>PIN Code</label>
                <input
                  type="text"
                  name="pinCode"
                  value={formData.pinCode}
                  onChange={handleChange}
                  placeholder="411001"
                  style={plainInputStyle}
                />
              </div>
            </div>
          </div>

          {/* Credentials Card */}
          <div style={{ background: 'white', borderRadius: 'var(--radius-lg)', padding: '24px', border: '1px solid var(--border-light)', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.03)', display: 'flex', flexDirection: 'column', gap: '18px' }}>
            <h2 style={{ fontSize: '1rem', fontWeight: 800, margin: 0, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <ShieldCheck size={18} color="var(--primary-blue)" /> Credentials & Registration
            </h2>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px' }}>
              <div>
                <label style={labelStyle}>Established Year</label>
                <input
                  type="number"
                  name="establishedYear"
                  value={formData.establishedYear}
                  onChange={handleChange}
                  placeholder="2018"
                  min="1900"
                  max="2030"
                  style={plainInputStyle}
                />
              </div>
              <div>
                <label style={labelStyle}>GST Number (Optional)</label>
                <input
                  type="text"
                  name="gstNumber"
                  value={formData.gstNumber}
                  onChange={handleChange}
                  placeholder="27ABCDE1234F1Z5"
                  style={plainInputStyle}
                />
              </div>
              <div>
                <label style={labelStyle}>RERA Reg No. (Optional)</label>
                <input
                  type="text"
                  name="reraRegistrationNo"
                  value={formData.reraRegistrationNo}
                  onChange={handleChange}
                  placeholder="P52100000000"
                  style={plainInputStyle}
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSaving}
            style={{
              background: 'var(--primary-blue)',
              color: 'white',
              border: 'none',
              padding: '14px 24px',
              borderRadius: '12px',
              fontSize: '0.95rem',
              fontWeight: 700,
              cursor: isSaving ? 'not-allowed' : 'pointer',
              opacity: isSaving ? 0.75 : 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              boxShadow: '0 4px 14px rgba(37, 99, 235, 0.3)'
            }}
          >
            <Save size={18} />
            {isSaving ? 'Saving Changes...' : 'Save Profile Changes'}
          </button>

        </form>
      </div>
    </div>
  );
}

const labelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: '0.84rem',
  fontWeight: 600,
  color: 'var(--text-primary)',
  marginBottom: '6px'
};

const iconLeftStyle: React.CSSProperties = {
  position: 'absolute',
  top: '50%',
  left: '14px',
  transform: 'translateY(-50%)',
  pointerEvents: 'none'
};

const inputWithIconStyle: React.CSSProperties = {
  width: '100%',
  padding: '11px 14px 11px 42px',
  border: '1px solid var(--border-medium)',
  borderRadius: '10px',
  fontSize: '0.92rem',
  outline: 'none',
  background: 'white',
  color: 'var(--text-primary)'
};

const plainInputStyle: React.CSSProperties = {
  width: '100%',
  padding: '11px 14px',
  border: '1px solid var(--border-medium)',
  borderRadius: '10px',
  fontSize: '0.92rem',
  outline: 'none',
  background: 'white',
  color: 'var(--text-primary)'
};
