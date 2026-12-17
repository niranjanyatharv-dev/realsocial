'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  Building2, Home, Plus, MapPin, Edit3, ExternalLink, Upload, CheckCircle2,
  AlertCircle, Layers, Sparkles
} from 'lucide-react';
import { API_BASE_URL } from '@/config/api';
import { compressImageFile } from '@/utils/imageUpload';

const DEFAULT_PROPERTY_IMG = 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1000&q=80';

interface BuilderPropertyManagerProps {
  mode: 'list' | 'form';
  currentUser: any;
  builderBusiness: any;
  projects: any[];
  loadingProjects: boolean;
  editingProject: any | null;
  onSelectMode: (mode: 'properties' | 'add_property', projectToEdit?: any | null) => void;
  onSaved: (newBusiness?: any) => void;
}

const INITIAL_FORM = {
  name: '',
  category: 'Residential',
  projectType: 'Apartment',
  status: 'New Launch',
  publishStatus: 'published',
  city: 'Pune',
  locality: '',
  address: '',
  startingPrice: '',
  maxPrice: '',
  bhkType: '3 BHK',
  carpetArea: '',
  totalUnits: '',
  reraId: '',
  coverUrl: '',
  shortDescription: '',
  alsoCreateUnit: true,
};

export const BuilderPropertyManager = ({
  mode,
  currentUser,
  builderBusiness,
  projects,
  loadingProjects,
  editingProject,
  onSelectMode,
  onSaved,
}: BuilderPropertyManagerProps) => {
  const router = useRouter();
  const [form, setForm] = useState(INITIAL_FORM);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setNotice(null);
    setImgError(false);
    if (editingProject) {
      const firstConfig = editingProject.configurations?.[0];
      const coverMedia = editingProject.media?.find((m: any) => m.isCover) || editingProject.media?.[0];
      setForm({
        name: editingProject.name || '',
        category: editingProject.category || 'Residential',
        projectType: editingProject.projectType || 'Apartment',
        status: editingProject.status || 'New Launch',
        publishStatus: editingProject.publishStatus || 'published',
        city: editingProject.city || 'Pune',
        locality: editingProject.locality || '',
        address: editingProject.address || '',
        startingPrice: editingProject.startingPrice ? String(editingProject.startingPrice) : '',
        maxPrice: editingProject.maxPrice ? String(editingProject.maxPrice) : '',
        bhkType: firstConfig?.bhkType || '3 BHK',
        carpetArea: firstConfig?.carpetArea ? String(firstConfig.carpetArea) : '',
        totalUnits: editingProject.totalUnits ? String(editingProject.totalUnits) : '',
        reraId: editingProject.reraId || '',
        coverUrl: coverMedia?.url || '',
        shortDescription: editingProject.shortDescription || editingProject.description || '',
        alsoCreateUnit: false,
      });
    } else {
      setForm(INITIAL_FORM);
    }
  }, [editingProject, mode]);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file);
      setImgError(false);
      setForm((prev) => ({ ...prev, coverUrl: dataUrl }));
    } catch (err) {
      console.error('Image compression failed:', err);
      setNotice({ type: 'error', text: 'Failed to process selected image file.' });
    }
  };

  const parseJsonSafe = async (res: Response) => {
    const text = await res.text();
    try {
      return JSON.parse(text);
    } catch {
      throw new Error(
        res.ok
          ? 'Unexpected server response format.'
          : `Server error (${res.status}). Make sure the backend server is reachable.`
      );
    }
  };

  const ensureBuilderBusiness = async () => {
    if (builderBusiness?.id) return builderBusiness;
    if (!currentUser?.id || currentUser.id === 'guest') {
      throw new Error('Please log in to add properties.');
    }

    const res = await fetch(`${API_BASE_URL}/api/v1/businesses`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId: currentUser.id,
        category: 'builder',
        name: `${currentUser.full_name || 'Builder'} Developments`,
        city: form.city.trim() || 'Pune',
        email: currentUser.email || '',
        description: 'Registered real estate builder profile on RealSocial.',
      }),
    });
    const json = await parseJsonSafe(res);
    if (!res.ok || json.status !== 'success' || !json.data?.id) {
      throw new Error(json.message || 'Could not initialize builder business profile.');
    }
    return json.data;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setNotice({ type: 'error', text: 'Please enter a property / project title.' });
      return;
    }

    setSaving(true);
    setNotice(null);

    try {
      const biz = await ensureBuilderBusiness();
      const parsedStart = form.startingPrice ? parseFloat(form.startingPrice) : null;
      const parsedMax = form.maxPrice ? parseFloat(form.maxPrice) : null;
      const parsedUnits = form.totalUnits ? parseInt(form.totalUnits, 10) : null;
      const parsedArea = form.carpetArea ? parseFloat(form.carpetArea) : null;

      const slugBase = form.name
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');

      const payload: any = {
        businessId: biz.id,
        name: form.name.trim(),
        category: form.category,
        projectType: form.projectType,
        status: form.status,
        publishStatus: form.publishStatus,
        city: form.city.trim() || 'Pune',
        locality: form.locality.trim(),
        address: form.address.trim(),
        startingPrice: Number.isNaN(parsedStart) ? null : parsedStart,
        maxPrice: Number.isNaN(parsedMax) ? null : parsedMax,
        totalUnits: Number.isNaN(parsedUnits) ? null : parsedUnits,
        reraId: form.reraId.trim() || null,
        shortDescription: form.shortDescription.trim(),
        description: form.shortDescription.trim(),
        configurations: form.bhkType.trim()
          ? [
              {
                bhkType: form.bhkType.trim(),
                carpetArea: parsedArea && !Number.isNaN(parsedArea) ? parsedArea : null,
                price: parsedStart && !Number.isNaN(parsedStart) ? parsedStart : null,
              },
            ]
          : undefined,
        media: form.coverUrl.trim()
          ? [
              {
                url: form.coverUrl.trim(),
                type: 'image',
                isCover: true,
                sortOrder: 0,
              },
            ]
          : undefined,
      };

      if (!editingProject) {
        payload.slug = `${slugBase || 'property'}-${Math.floor(1000 + Math.random() * 9000)}`;
      }

      const url = editingProject
        ? `${API_BASE_URL}/api/v1/projects/${editingProject.id}`
        : `${API_BASE_URL}/api/v1/projects`;
      const method = editingProject ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = await parseJsonSafe(res);
      if (!res.ok || json.status !== 'success') {
        throw new Error(json.message || 'Failed to save property');
      }

      // Optionally also create an entry in Property inventory for standalone property listings
      if (!editingProject && form.alsoCreateUnit && currentUser?.id && json.data?.id) {
        const bedroomMatch = form.bhkType.match(/(\d+)/);
        const bedrooms = bedroomMatch ? parseInt(bedroomMatch[1], 10) : null;
        await fetch(`${API_BASE_URL}/api/v1/properties`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ownerId: currentUser.id,
            projectId: json.data.id,
            title: `${form.name.trim()}${form.bhkType ? ` (${form.bhkType})` : ''}`,
            description: form.shortDescription.trim() || `${form.projectType} in ${form.locality || form.city}`,
            propertyType: form.projectType,
            price: parsedStart && !Number.isNaN(parsedStart) ? parsedStart : null,
            areaSqft: parsedArea && !Number.isNaN(parsedArea) ? parsedArea : null,
            bedrooms,
          }),
        }).catch(() => {});
      }

      setNotice({
        type: 'success',
        text: editingProject
          ? 'Property updated successfully.'
          : form.publishStatus === 'published'
          ? 'Property published! It is now visible in Discover and announced on the feed.'
          : 'Property saved as draft.',
      });

      onSaved(!builderBusiness?.id ? biz : undefined);
      setTimeout(() => {
        onSelectMode('properties', null);
      }, 600);
    } catch (err: any) {
      console.error('Save property error:', err);
      setNotice({ type: 'error', text: err?.message || 'Failed to save property.' });
    } finally {
      setSaving(false);
    }
  };

  if (mode === 'form') {
    const previewUrl = (!imgError && form.coverUrl.trim()) ? form.coverUrl.trim() : DEFAULT_PROPERTY_IMG;

    return (
      <div style={{ background: 'white', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-light)', padding: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 20, flexWrap: 'wrap' }}>
          <div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 800, margin: '0 0 4px', display: 'flex', alignItems: 'center', gap: 8 }}>
              <Home size={20} color="var(--primary-blue)" />
              {editingProject ? `Edit Property: ${editingProject.name}` : 'Add New Property / Project'}
            </h2>
            <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
              Add residential or commercial properties under {builderBusiness?.name || 'your builder profile'}.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onSelectMode('properties', null)}
            style={{ background: '#f1f5f9', color: '#334155', border: 'none', padding: '8px 14px', borderRadius: 10, fontWeight: 600, fontSize: '0.84rem', cursor: 'pointer' }}
          >
            Back to Properties
          </button>
        </div>

        {notice && (
          <div style={{
            padding: '12px 14px',
            borderRadius: 10,
            marginBottom: 18,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            fontSize: '0.88rem',
            fontWeight: 600,
            background: notice.type === 'success' ? '#dcfce7' : '#fee2e2',
            color: notice.type === 'success' ? '#166534' : '#991b1b',
            border: `1px solid ${notice.type === 'success' ? '#86efac' : '#fca5a5'}`,
          }}>
            {notice.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
            {notice.text}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 700, marginBottom: 6, color: '#334155' }}>
                Property / Project Title *
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Skyline Crest Residences"
                style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid #cbd5e1', fontSize: '0.92rem', boxSizing: 'border-box' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 700, marginBottom: 6, color: '#334155' }}>
                Category
              </label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid #cbd5e1', fontSize: '0.92rem', background: 'white' }}
              >
                <option value="Residential">Residential</option>
                <option value="Commercial">Commercial</option>
                <option value="Plotted Development">Plotted Development</option>
                <option value="Mixed Use">Mixed Use</option>
              </select>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 700, marginBottom: 6, color: '#334155' }}>
                Property Type
              </label>
              <select
                value={form.projectType}
                onChange={(e) => setForm({ ...form, projectType: e.target.value })}
                style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid #cbd5e1', fontSize: '0.92rem', background: 'white' }}
              >
                <option value="Apartment">Apartment / Flats</option>
                <option value="Villa">Villa / Row House</option>
                <option value="Penthouse">Penthouse</option>
                <option value="Plot">Residential Plot / Land</option>
                <option value="Commercial Office">Commercial Office</option>
                <option value="Retail Shop">Retail Showroom / Shop</option>
              </select>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 700, marginBottom: 6, color: '#334155' }}>
                Possession Status
              </label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid #cbd5e1', fontSize: '0.92rem', background: 'white' }}
              >
                <option value="New Launch">New Launch</option>
                <option value="Upcoming">Upcoming</option>
                <option value="Under Construction">Under Construction</option>
                <option value="Ready to Move">Ready to Move</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16 }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 700, marginBottom: 6, color: '#334155' }}>
                Unit Config (BHK / Type)
              </label>
              <input
                type="text"
                value={form.bhkType}
                onChange={(e) => setForm({ ...form, bhkType: e.target.value })}
                placeholder="e.g. 2 & 3 BHK"
                style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid #cbd5e1', fontSize: '0.92rem', boxSizing: 'border-box' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 700, marginBottom: 6, color: '#334155' }}>
                Carpet / Built Area (sq.ft)
              </label>
              <input
                type="number"
                value={form.carpetArea}
                onChange={(e) => setForm({ ...form, carpetArea: e.target.value })}
                placeholder="e.g. 1450"
                style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid #cbd5e1', fontSize: '0.92rem', boxSizing: 'border-box' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 700, marginBottom: 6, color: '#334155' }}>
                Starting Price (INR ₹)
              </label>
              <input
                type="number"
                value={form.startingPrice}
                onChange={(e) => setForm({ ...form, startingPrice: e.target.value })}
                placeholder="e.g. 8500000"
                style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid #cbd5e1', fontSize: '0.92rem', boxSizing: 'border-box' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 700, marginBottom: 6, color: '#334155' }}>
                Max Price (INR ₹)
              </label>
              <input
                type="number"
                value={form.maxPrice}
                onChange={(e) => setForm({ ...form, maxPrice: e.target.value })}
                placeholder="Optional"
                style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid #cbd5e1', fontSize: '0.92rem', boxSizing: 'border-box' }}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 700, marginBottom: 6, color: '#334155' }}>
                City *
              </label>
              <input
                type="text"
                required
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                placeholder="e.g. Pune"
                style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid #cbd5e1', fontSize: '0.92rem', boxSizing: 'border-box' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 700, marginBottom: 6, color: '#334155' }}>
                Locality / Micro-Market
              </label>
              <input
                type="text"
                value={form.locality}
                onChange={(e) => setForm({ ...form, locality: e.target.value })}
                placeholder="e.g. Baner, Hinjewadi"
                style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid #cbd5e1', fontSize: '0.92rem', boxSizing: 'border-box' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 700, marginBottom: 6, color: '#334155' }}>
                Total Units
              </label>
              <input
                type="number"
                value={form.totalUnits}
                onChange={(e) => setForm({ ...form, totalUnits: e.target.value })}
                placeholder="e.g. 120"
                style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid #cbd5e1', fontSize: '0.92rem', boxSizing: 'border-box' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 700, marginBottom: 6, color: '#334155' }}>
                RERA Registration ID
              </label>
              <input
                type="text"
                value={form.reraId}
                onChange={(e) => setForm({ ...form, reraId: e.target.value })}
                placeholder="Optional e.g. P52100012345"
                style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid #cbd5e1', fontSize: '0.92rem', boxSizing: 'border-box' }}
              />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 700, marginBottom: 6, color: '#334155' }}>
              Full Site Address
            </label>
            <input
              type="text"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              placeholder="Street, landmark, pin code"
              style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid #cbd5e1', fontSize: '0.92rem', boxSizing: 'border-box' }}
            />
          </div>

          {/* Image Upload & URL */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 16, alignItems: 'center', background: '#f8fafc', padding: 14, borderRadius: 12, border: '1px solid #e2e8f0' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <label style={{ fontSize: '0.84rem', fontWeight: 700, color: '#334155' }}>
                Property Cover Image (Upload or URL)
              </label>
              <input
                type="url"
                value={form.coverUrl.startsWith('data:') ? '' : form.coverUrl}
                onChange={(e) => {
                  setImgError(false);
                  setForm({ ...form, coverUrl: e.target.value });
                }}
                placeholder="https://example.com/property.jpg"
                style={{ width: '100%', padding: '9px 12px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '0.88rem', boxSizing: 'border-box', background: 'white' }}
              />
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '8px 12px', borderRadius: 8, background: 'white', border: '1px solid #cbd5e1', fontSize: '0.82rem', fontWeight: 600, cursor: 'pointer', width: 'fit-content' }}>
                <Upload size={14} /> Upload Property Photo
                <input type="file" accept="image/*" onChange={handleImageUpload} style={{ display: 'none' }} />
              </label>
            </div>
            <div>
              <img
                src={previewUrl}
                alt="Property preview"
                onError={() => setImgError(true)}
                style={{ width: '100%', height: 140, objectFit: 'cover', borderRadius: 10, border: '1px solid #cbd5e1', background: '#e2e8f0' }}
              />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 700, marginBottom: 6, color: '#334155' }}>
              Property Highlights &amp; Description
            </label>
            <textarea
              rows={3}
              value={form.shortDescription}
              onChange={(e) => setForm({ ...form, shortDescription: e.target.value })}
              placeholder="Key amenities, connectivity, tower details, floor plans..."
              style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid #cbd5e1', fontSize: '0.92rem', boxSizing: 'border-box', fontFamily: 'inherit' }}
            />
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 20, alignItems: 'center', paddingTop: 4 }}>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: '0.88rem', fontWeight: 600, cursor: 'pointer', color: '#0f172a' }}>
              <input
                type="checkbox"
                checked={form.publishStatus === 'published'}
                onChange={(e) => setForm({ ...form, publishStatus: e.target.checked ? 'published' : 'draft' })}
              />
              Publish Immediately (show in Discover &amp; Home Feed)
            </label>

            {!editingProject && (
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: '0.88rem', fontWeight: 600, cursor: 'pointer', color: '#0f172a' }}>
                <input
                  type="checkbox"
                  checked={form.alsoCreateUnit}
                  onChange={(e) => setForm({ ...form, alsoCreateUnit: e.target.checked })}
                />
                Also list primary unit in Property Marketplace
              </label>
            )}
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, paddingTop: 8 }}>
            <button
              type="button"
              onClick={() => onSelectMode('properties', null)}
              style={{ padding: '10px 18px', borderRadius: 10, border: '1px solid #cbd5e1', background: 'white', fontWeight: 600, cursor: 'pointer' }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              style={{ padding: '10px 22px', borderRadius: 10, border: 'none', background: 'var(--primary-blue)', color: 'white', fontWeight: 700, cursor: saving ? 'wait' : 'pointer', display: 'inline-flex', alignItems: 'center', gap: 6 }}
            >
              <Sparkles size={16} /> {saving ? 'Saving...' : editingProject ? 'Update Property' : 'Save & Publish Property'}
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div style={{ background: 'white', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-light)', overflow: 'hidden' }}>
      <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--border-light)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 800, margin: '0 0 4px', display: 'flex', alignItems: 'center', gap: 8 }}>
            <Building2 size={20} color="var(--primary-blue)" /> My Listed Properties ({projects.length})
          </h2>
          <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
            Manage your residential, commercial, and plotted properties.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onSelectMode('add_property', null)}
          style={{ background: 'var(--primary-blue)', color: 'white', border: 'none', padding: '10px 18px', borderRadius: 999, fontWeight: 700, fontSize: '0.86rem', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 6 }}
        >
          <Plus size={16} /> Add Property
        </button>
      </div>

      <div style={{ padding: 20 }}>
        {loadingProjects ? (
          <div style={{ textAlign: 'center', padding: 32, color: 'var(--text-secondary)' }}>Loading properties...</div>
        ) : projects.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px 20px', border: '1px dashed #cbd5e1', borderRadius: 14, background: '#f8fafc' }}>
            <Home size={40} color="#94a3b8" style={{ margin: '0 auto 12px' }} />
            <h3 style={{ margin: '0 0 6px', color: '#0f172a' }}>No Properties Added Yet</h3>
            <p style={{ margin: '0 0 18px', fontSize: '0.88rem', color: '#64748b' }}>
              Publish your first apartment, villa, plot, or commercial property directly from Builder Admin.
            </p>
            <button
              type="button"
              onClick={() => onSelectMode('add_property', null)}
              style={{ background: 'var(--primary-blue)', color: 'white', border: 'none', padding: '10px 20px', borderRadius: 999, fontWeight: 700, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 6 }}
            >
              <Plus size={16} /> Add Your First Property
            </button>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
            {projects.map((proj) => {
              const cover = proj.media?.find((m: any) => m.isCover)?.url || proj.media?.[0]?.url || DEFAULT_PROPERTY_IMG;
              const isPublished = proj.publishStatus === 'published';
              const priceLabel = proj.startingPrice ? `₹${Number(proj.startingPrice).toLocaleString('en-IN')}` : 'Price on Request';
              return (
                <div key={proj.id} style={{ border: '1px solid #e2e8f0', borderRadius: 14, overflow: 'hidden', background: 'white', display: 'flex', flexDirection: 'column' }}>
                  <div style={{ position: 'relative', height: 150, background: '#f1f5f9' }}>
                    <img
                      src={cover}
                      alt={proj.name}
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = DEFAULT_PROPERTY_IMG;
                      }}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                    <span style={{
                      position: 'absolute', top: 10, left: 10,
                      padding: '3px 9px', borderRadius: 999, fontSize: '0.72rem', fontWeight: 700,
                      background: isPublished ? '#dcfce7' : '#fef3c7',
                      color: isPublished ? '#166534' : '#92400e',
                    }}>
                      {isPublished ? 'PUBLISHED' : 'DRAFT'}
                    </span>
                    {proj.status && (
                      <span style={{
                        position: 'absolute', bottom: 10, left: 10,
                        padding: '3px 9px', borderRadius: 6, fontSize: '0.72rem', fontWeight: 700,
                        background: 'rgba(15,23,42,0.78)', color: 'white',
                      }}>
                        {proj.status}
                      </span>
                    )}
                  </div>

                  <div style={{ padding: 14, flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <div style={{ fontSize: '0.74rem', fontWeight: 700, color: 'var(--primary-blue)', textTransform: 'uppercase' }}>
                      {proj.category || 'Residential'}{proj.projectType ? ` • ${proj.projectType}` : ''}
                    </div>
                    <h3 style={{ margin: 0, fontSize: '1.02rem', fontWeight: 800, color: '#0f172a' }}>{proj.name}</h3>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.82rem', color: '#64748b' }}>
                      <MapPin size={13} /> {[proj.locality, proj.city].filter(Boolean).join(', ') || 'Location not set'}
                    </div>
                    <div style={{ fontSize: '0.96rem', fontWeight: 800, color: '#16a34a', marginTop: 2 }}>
                      {priceLabel}
                    </div>
                    {proj.configurations?.[0]?.bhkType && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: '0.78rem', color: '#475569' }}>
                        <Layers size={13} /> {proj.configurations.map((c: any) => c.bhkType).join(', ')}
                      </div>
                    )}

                    <div style={{ display: 'flex', gap: 8, marginTop: 'auto', paddingTop: 10, borderTop: '1px solid #f1f5f9' }}>
                      <button
                        type="button"
                        onClick={() => onSelectMode('add_property', proj)}
                        style={{ flex: 1, padding: '8px 10px', borderRadius: 8, border: '1px solid #cbd5e1', background: 'white', fontWeight: 600, fontSize: '0.8rem', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 5 }}
                      >
                        <Edit3 size={13} /> Edit
                      </button>
                      {proj.slug && (
                        <button
                          type="button"
                          onClick={() => router.push(`/projects/${proj.slug}`)}
                          style={{ flex: 1, padding: '8px 10px', borderRadius: 8, border: 'none', background: '#eff6ff', color: '#2563eb', fontWeight: 700, fontSize: '0.8rem', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 5 }}
                        >
                          <ExternalLink size={13} /> View
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
