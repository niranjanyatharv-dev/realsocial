"use client";
import { API_BASE_URL } from '@/config/api';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Building, Upload, MapPin, Mail, Phone, Briefcase } from 'lucide-react';
import { useAuth } from '../../../../contexts/AuthContext';

export default function CreateBusinessProfile() {
  const router = useRouter();
  const { currentUser } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [formData, setFormData] = useState({
    name: '',
    category: 'builder',
    description: '',
    city: '',
    email: currentUser?.email || '',
    phone: '',
    logoUrl: '',
    coverUrl: ''
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      // In a real app, this would be a POST to /api/v1/businesses
      const res = await fetch(`${API_BASE_URL}/api/v1/businesses`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...formData,
          userId: currentUser?.id
        })
      });
      
      const data = await res.json();
      if (data.status === 'success') {
        // Redirect to their new business profile page
        router.push(`/business/${data.data.id}`);
      } else {
        console.error('Failed to create business:', data.message);
      }
    } catch (err) {
      console.error('Error creating business:', err);
      // Simulate success for frontend demo purposes if backend fails
      setTimeout(() => {
        router.push(`/business/demo-123`);
      }, 1000);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div style={{ background: 'var(--bg-main)', minHeight: '100vh', paddingBottom: '80px', fontFamily: 'Inter, sans-serif' }}>
      
      {/* Header */}
      <div style={{ background: 'white', borderBottom: '1px solid var(--border-light)', padding: '16px 20px', position: 'sticky', top: 0, zIndex: 10, display: 'flex', alignItems: 'center', gap: '16px' }}>
        <button onClick={() => router.back()} style={{ background: 'transparent', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <ArrowLeft size={24} color="var(--text-primary)" />
        </button>
        <h1 style={{ fontSize: '1.25rem', fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>Create Business Profile</h1>
      </div>

      <div style={{ maxWidth: '600px', margin: '0 auto', padding: '24px 20px' }}>
        
        <div style={{ marginBottom: '32px', textAlign: 'center' }}>
          <div style={{ width: 64, height: 64, borderRadius: '50%', background: '#eff6ff', color: 'var(--primary-blue)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
            <Building size={32} />
          </div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 800, margin: '0 0 8px', color: 'var(--text-primary)' }}>Set up your presence</h2>
          <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: '0.95rem' }}>
            Create a professional page to showcase your projects and connect with buyers.
          </p>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* Cover & Logo Upload area */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <label style={{ height: 140, background: formData.coverUrl ? `url(${formData.coverUrl}) center/cover no-repeat` : 'var(--bg-surface)', borderRadius: 'var(--radius-lg)', border: formData.coverUrl ? 'none' : '2px dashed var(--border-light)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: formData.coverUrl ? 'white' : 'var(--text-secondary)', position: 'relative', overflow: 'hidden' }}>
              {formData.coverUrl && <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.3)' }} />}
              <div style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', textShadow: formData.coverUrl ? '0 1px 3px rgba(0,0,0,0.8)' : 'none' }}>
                <Upload size={24} style={{ marginBottom: 8 }} />
                <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>{formData.coverUrl ? 'Change Cover Photo' : 'Add Cover Photo'}</span>
              </div>
              <input 
                type="file" 
                accept="image/*" 
                style={{ display: 'none' }} 
                onChange={(e) => {
                  if (e.target.files && e.target.files[0]) {
                    const url = URL.createObjectURL(e.target.files[0]);
                    setFormData(prev => ({ ...prev, coverUrl: url }));
                  }
                }}
              />
            </label>
          </div>

          <div style={{ background: 'white', borderRadius: 'var(--radius-lg)', padding: '24px', border: '1px solid var(--border-light)', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
            
            <div className="input-group" style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '8px' }}>Business Name *</label>
              <div style={{ position: 'relative' }}>
                <div style={{ position: 'absolute', top: '50%', left: 16, transform: 'translateY(-50%)', color: 'var(--text-secondary)' }}>
                  <Building size={18} />
                </div>
                <input 
                  type="text" 
                  name="name"
                  required
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="e.g. Prestige Estates" 
                  style={{ width: '100%', padding: '12px 16px 12px 48px', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-md)', fontSize: '1rem', outline: 'none' }}
                />
              </div>
            </div>

            <div className="input-group" style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '8px' }}>Category *</label>
              <div style={{ position: 'relative' }}>
                <div style={{ position: 'absolute', top: '50%', left: 16, transform: 'translateY(-50%)', color: 'var(--text-secondary)' }}>
                  <Briefcase size={18} />
                </div>
                <select 
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  style={{ width: '100%', padding: '12px 16px 12px 48px', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-md)', fontSize: '1rem', outline: 'none', background: 'white', appearance: 'none' }}
                >
                  <option value="builder">Builder / Developer</option>
                  <option value="dealer">Authorized Auto Dealer (Cars / Bikes / EV)</option>
                  <option value="agency">Real Estate Agency</option>
                  <option value="broker">Independent Broker</option>
                  <option value="architect">Architect / Design</option>
                  <option value="interior">Interior Designer</option>
                  <option value="services">Services Provider</option>
                </select>
              </div>
            </div>

            <div className="input-group" style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '8px' }}>Bio / Description</label>
              <textarea 
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Tell buyers about your business..." 
                rows={4}
                style={{ width: '100%', padding: '12px 16px', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-md)', fontSize: '1rem', outline: 'none', resize: 'vertical' }}
              />
            </div>

            <div className="input-group" style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '8px' }}>City *</label>
              <div style={{ position: 'relative' }}>
                <div style={{ position: 'absolute', top: '50%', left: 16, transform: 'translateY(-50%)', color: 'var(--text-secondary)' }}>
                  <MapPin size={18} />
                </div>
                <input 
                  type="text" 
                  name="city"
                  required
                  value={formData.city}
                  onChange={handleChange}
                  placeholder="e.g. Mumbai" 
                  style={{ width: '100%', padding: '12px 16px 12px 48px', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-md)', fontSize: '1rem', outline: 'none' }}
                />
              </div>
            </div>

            <div style={{ display: 'flex', gap: '16px', marginBottom: '8px' }}>
              <div className="input-group" style={{ flex: 1 }}>
                <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '8px' }}>Email</label>
                <div style={{ position: 'relative' }}>
                  <div style={{ position: 'absolute', top: '50%', left: 16, transform: 'translateY(-50%)', color: 'var(--text-secondary)' }}>
                    <Mail size={18} />
                  </div>
                  <input 
                    type="email" 
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="contact@business.com" 
                    style={{ width: '100%', padding: '12px 16px 12px 48px', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-md)', fontSize: '1rem', outline: 'none' }}
                  />
                </div>
              </div>
              
              <div className="input-group" style={{ flex: 1 }}>
                <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '8px' }}>Phone</label>
                <div style={{ position: 'relative' }}>
                  <div style={{ position: 'absolute', top: '50%', left: 16, transform: 'translateY(-50%)', color: 'var(--text-secondary)' }}>
                    <Phone size={18} />
                  </div>
                  <input 
                    type="tel" 
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="+91..." 
                    style={{ width: '100%', padding: '12px 16px 12px 48px', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-md)', fontSize: '1rem', outline: 'none' }}
                  />
                </div>
              </div>
            </div>
            
          </div>

          <button 
            type="submit" 
            disabled={isSubmitting}
            style={{ 
              width: '100%', background: 'var(--primary-blue)', color: 'white', border: 'none', 
              padding: '16px', borderRadius: 'var(--radius-lg)', fontSize: '1.1rem', fontWeight: 700, 
              cursor: isSubmitting ? 'not-allowed' : 'pointer', opacity: isSubmitting ? 0.7 : 1,
              boxShadow: '0 4px 14px rgba(2, 132, 199, 0.3)'
            }}
          >
            {isSubmitting ? 'Creating Profile...' : 'Create Business Profile'}
          </button>
        </form>
      </div>
    </div>
  );
}
