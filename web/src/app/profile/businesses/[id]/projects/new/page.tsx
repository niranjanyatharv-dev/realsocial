"use client";
import { API_BASE_URL } from '@/config/api';

import React, { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, ArrowRight, Check, Save } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

export default function CreateProject() {
  const params = useParams();
  const router = useRouter();
  const { currentUser } = useAuth();
  
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [formData, setFormData] = useState({
    name: '', category: 'Residential', projectType: '', shortDescription: '',
    status: 'Upcoming', publishStatus: 'draft',
    city: '', locality: '', address: '',
    startingPrice: '', maxPrice: '',
    totalLandArea: '', totalUnits: '', possessionDate: ''
  });

  const handleChange = (e: any) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = async (publishStatus = 'draft') => {
    setIsSubmitting(true);
    try {
      const payload = {
        ...formData,
        businessId: params.id,
        publishStatus,
        slug: formData.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Math.floor(Math.random() * 10000),
        startingPrice: formData.startingPrice ? parseFloat(formData.startingPrice) : null,
        maxPrice: formData.maxPrice ? parseFloat(formData.maxPrice) : null,
        totalUnits: formData.totalUnits ? parseInt(formData.totalUnits) : null,
        possessionDate: formData.possessionDate ? new Date(formData.possessionDate).toISOString() : null
      };

      const res = await fetch(`${API_BASE_URL}/api/v1/projects`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      
      const data = await res.json();
      if (data.status === 'success') {
        router.push(`/profile/businesses/${params.id}`);
      } else {
        alert(data.message);
      }
    } catch (err) {
      console.error(err);
      alert('Failed to save project');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div style={{ background: 'var(--bg-main)', minHeight: '100vh', fontFamily: 'Inter, sans-serif' }}>
      
      <div style={{ background: 'white', borderBottom: '1px solid var(--border-light)', padding: '16px 20px', position: 'sticky', top: 0, zIndex: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <button onClick={() => router.back()} style={{ background: 'transparent', border: 'none', cursor: 'pointer', display: 'flex' }}>
              <ArrowLeft size={24} color="var(--text-primary)" />
            </button>
            <h1 style={{ fontSize: '1.1rem', fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>New Project</h1>
          </div>
          <button 
            onClick={() => handleSave('draft')}
            disabled={isSubmitting}
            style={{ background: '#f1f5f9', color: 'var(--text-primary)', border: 'none', padding: '6px 12px', borderRadius: '20px', fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}
          >
            <Save size={14} /> Save Draft
          </button>
        </div>

        {/* Progress Bar */}
        <div style={{ display: 'flex', gap: 4, marginTop: 20 }}>
          {[1, 2, 3, 4].map(i => (
            <div key={i} style={{ flex: 1, height: 4, borderRadius: 2, background: i <= step ? 'var(--primary-blue)' : 'var(--bg-surface)' }}></div>
          ))}
        </div>
      </div>

      <div style={{ padding: '24px 20px', paddingBottom: '100px' }}>
        
        {step === 1 && (
          <div style={{ animation: 'fadeIn 0.3s' }}>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 800, margin: '0 0 24px' }}>Basic Details</h2>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div className="input-group">
                <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 600, marginBottom: '8px' }}>Project Name *</label>
                <input name="name" value={formData.name} onChange={handleChange} required placeholder="e.g. Prestige Falcon City" style={{ width: '100%', padding: '12px 16px', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-md)', fontSize: '1rem' }} />
              </div>

              <div className="input-group">
                <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 600, marginBottom: '8px' }}>Category *</label>
                <select name="category" value={formData.category} onChange={handleChange} style={{ width: '100%', padding: '12px 16px', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-md)', fontSize: '1rem', background: 'white' }}>
                  <option value="Residential">Residential</option>
                  <option value="Commercial">Commercial</option>
                  <option value="Plotted Development">Plotted Development</option>
                  <option value="Mixed Use">Mixed Use</option>
                </select>
              </div>
              
              <div className="input-group">
                <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 600, marginBottom: '8px' }}>Project Status *</label>
                <select name="status" value={formData.status} onChange={handleChange} style={{ width: '100%', padding: '12px 16px', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-md)', fontSize: '1rem', background: 'white' }}>
                  <option value="Upcoming">Upcoming</option>
                  <option value="New Launch">New Launch</option>
                  <option value="Under Construction">Under Construction</option>
                  <option value="Ready to Move">Ready to Move</option>
                </select>
              </div>

              <div className="input-group">
                <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 600, marginBottom: '8px' }}>Short Description</label>
                <textarea name="shortDescription" value={formData.shortDescription} onChange={handleChange} rows={3} placeholder="A brief one-liner about the project..." style={{ width: '100%', padding: '12px 16px', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-md)', fontSize: '1rem' }} />
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div style={{ animation: 'fadeIn 0.3s' }}>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 800, margin: '0 0 24px' }}>Location</h2>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div className="input-group">
                <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 600, marginBottom: '8px' }}>City *</label>
                <input name="city" value={formData.city} onChange={handleChange} required placeholder="e.g. Bangalore" style={{ width: '100%', padding: '12px 16px', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-md)', fontSize: '1rem' }} />
              </div>

              <div className="input-group">
                <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 600, marginBottom: '8px' }}>Locality *</label>
                <input name="locality" value={formData.locality} onChange={handleChange} required placeholder="e.g. Kanakapura Road" style={{ width: '100%', padding: '12px 16px', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-md)', fontSize: '1rem' }} />
              </div>
              
              <div className="input-group">
                <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 600, marginBottom: '8px' }}>Complete Address</label>
                <textarea name="address" value={formData.address} onChange={handleChange} rows={3} style={{ width: '100%', padding: '12px 16px', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-md)', fontSize: '1rem' }} />
              </div>
            </div>
          </div>
        )}

        {step === 3 && (
          <div style={{ animation: 'fadeIn 0.3s' }}>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 800, margin: '0 0 24px' }}>Pricing & Details</h2>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div style={{ display: 'flex', gap: 16 }}>
                <div className="input-group" style={{ flex: 1 }}>
                  <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 600, marginBottom: '8px' }}>Starting Price</label>
                  <input type="number" name="startingPrice" value={formData.startingPrice} onChange={handleChange} placeholder="e.g. 5000000" style={{ width: '100%', padding: '12px 16px', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-md)', fontSize: '1rem' }} />
                </div>
                <div className="input-group" style={{ flex: 1 }}>
                  <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 600, marginBottom: '8px' }}>Max Price</label>
                  <input type="number" name="maxPrice" value={formData.maxPrice} onChange={handleChange} placeholder="e.g. 15000000" style={{ width: '100%', padding: '12px 16px', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-md)', fontSize: '1rem' }} />
                </div>
              </div>

              <div className="input-group">
                <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 600, marginBottom: '8px' }}>Total Units</label>
                <input type="number" name="totalUnits" value={formData.totalUnits} onChange={handleChange} placeholder="e.g. 250" style={{ width: '100%', padding: '12px 16px', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-md)', fontSize: '1rem' }} />
              </div>
              
              <div className="input-group">
                <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 600, marginBottom: '8px' }}>Total Land Area</label>
                <input name="totalLandArea" value={formData.totalLandArea} onChange={handleChange} placeholder="e.g. 5 Acres" style={{ width: '100%', padding: '12px 16px', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-md)', fontSize: '1rem' }} />
              </div>
            </div>
          </div>
        )}
        
        {step === 4 && (
          <div style={{ animation: 'fadeIn 0.3s' }}>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 800, margin: '0 0 24px' }}>Finalize & Publish</h2>
            
            <div style={{ background: '#f8fafc', padding: '20px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-light)', marginBottom: 24 }}>
              <p style={{ margin: '0 0 16px', color: 'var(--text-secondary)' }}>You can upload media and configure detailed floor plans from the Project Dashboard after creating the project.</p>
              
              <div className="input-group">
                <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 600, marginBottom: '8px' }}>Expected Possession Date</label>
                <input type="date" name="possessionDate" value={formData.possessionDate} onChange={handleChange} style={{ width: '100%', padding: '12px 16px', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-md)', fontSize: '1rem' }} />
              </div>
            </div>
          </div>
        )}

      </div>

      {/* Bottom Nav */}
      <div style={{ position: 'fixed', bottom: 0, left: 0, width: '100%', background: 'white', borderTop: '1px solid var(--border-light)', padding: '16px 20px', display: 'flex', gap: 16 }}>
        {step > 1 && (
          <button 
            onClick={() => setStep(s => s - 1)}
            style={{ flex: 1, padding: '14px', background: '#f1f5f9', color: 'var(--text-primary)', border: 'none', borderRadius: 'var(--radius-full)', fontWeight: 700, fontSize: '1rem', cursor: 'pointer' }}
          >
            Back
          </button>
        )}
        
        {step < 4 ? (
          <button 
            onClick={() => setStep(s => s + 1)}
            style={{ flex: 2, padding: '14px', background: 'var(--primary-blue)', color: 'white', border: 'none', borderRadius: 'var(--radius-full)', fontWeight: 700, fontSize: '1rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}
          >
            Continue <ArrowRight size={18} />
          </button>
        ) : (
          <button 
            onClick={() => handleSave('published')}
            disabled={isSubmitting}
            style={{ flex: 2, padding: '14px', background: 'var(--primary-blue)', color: 'white', border: 'none', borderRadius: 'var(--radius-full)', fontWeight: 700, fontSize: '1rem', cursor: isSubmitting ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, opacity: isSubmitting ? 0.7 : 1 }}
          >
            {isSubmitting ? 'Publishing...' : 'Publish Project'} <Check size={18} />
          </button>
        )}
      </div>

    </div>
  );
}
