import React, { useState } from 'react';
import { X, Image as ImageIcon, Send, Sparkles, CheckCircle2, ShieldCheck } from 'lucide-react';
import { API_BASE_URL } from '../../services/api';

const CreatePostModal = ({ isOpen, onClose, onPostCreated, currentUser }) => {
  const [formData, setFormData] = useState({
    postType: 'construction_update',
    tag: 'CONSTRUCTION UPDATE',
    title: '',
    text: '',
    price: '',
    location: 'Pune',
    img: 'https://images.unsplash.com/photo-1541888946425-d0fbb186156f?q=80&w=1200&auto=format&fit=crop'
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    const newPostPayload = {
      authorId: currentUser?.id || 'usr_1',
      content: formData.text,
      postType: formData.postType,
      title: formData.title,
      price: formData.price,
      imageUrl: formData.img,
      location: formData.location,
      tag: formData.tag
    };

    try {
      await fetch(`${API_BASE_URL}/posts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newPostPayload)
      }).catch(() => {});
    } catch {
      // offline fallback
    }

    setIsSubmitting(false);
    setSuccess(true);

    if (onPostCreated) {
      onPostCreated({
        id: `post_${Date.now()}`,
        category: 'properties',
        type: formData.postType,
        builder: currentUser?.full_name || 'Aura Developers',
        isVerified: true,
        time: 'Just now',
        title: formData.title,
        text: formData.text,
        price: formData.price,
        location: formData.location,
        tag: formData.tag,
        img: formData.img,
        authorImg: currentUser?.avatar_url || 'https://images.unsplash.com/photo-1560250097-0b93528c311a?q=80&w=150',
        likes: 0,
        comments: 0
      });
    }

    setTimeout(() => {
      setSuccess(false);
      onClose();
    }, 1200);
  };

  const handleTypeChange = (type) => {
    let tag = 'CONSTRUCTION UPDATE';
    let sampleImg = 'https://images.unsplash.com/photo-1541888946425-d0fbb186156f?q=80&w=1200&auto=format&fit=crop';
    
    if (type === 'project_launch') {
      tag = 'NEW TOWER LAUNCH';
      sampleImg = 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?q=80&w=1200&auto=format&fit=crop';
    } else if (type === 'festive_offer') {
      tag = 'LIMITED FESTIVE DEAL';
      sampleImg = 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=1200&auto=format&fit=crop';
    }
    
    setFormData({ ...formData, postType: type, tag, img: sampleImg });
  };

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 9999,
      background: 'rgba(15, 23, 42, 0.75)', backdropFilter: 'blur(6px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px'
    }}>
      <div style={{
        background: 'var(--bg-surface)', width: '100%', maxWidth: '540px',
        borderRadius: 'var(--radius-lg)', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
        overflow: 'hidden', border: '1px solid var(--border-medium)',
        maxHeight: '90vh', display: 'flex', flexDirection: 'column'
      }}>
        {/* Header */}
        <div style={{
          padding: '20px 24px', borderBottom: '1px solid var(--border-light)',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          background: 'linear-gradient(135deg, #f8fafc, #eff6ff)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 40, height: 40, borderRadius: '10px',
              background: '#2563eb', color: 'white',
              display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}>
              <Sparkles size={22} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 800 }}>Create Project Post</h3>
              <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Publish updates to verified buyers feed</p>
            </div>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)' }}>
            <X size={22} />
          </button>
        </div>

        {/* Content */}
        {success ? (
          <div style={{ padding: '48px 24px', textAlign: 'center' }}>
            <CheckCircle2 size={56} color="#16a34a" style={{ margin: '0 auto 16px' }} />
            <h3 style={{ fontSize: '1.3rem', fontWeight: 800, margin: '0 0 8px' }}>Post Published! ✨</h3>
            <p style={{ color: 'var(--text-secondary)', margin: 0 }}>Your update has been broadcasted to the main social feed.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} style={{ padding: '24px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 16 }}>
            {/* Post Type Selector */}
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: 6, color: 'var(--text-secondary)' }}>POST TYPE</label>
              <div style={{ display: 'flex', gap: 8 }}>
                {[
                  { id: 'construction_update', label: '🏗️ Update' },
                  { id: 'project_launch', label: '🚀 Launch' },
                  { id: 'festive_offer', label: '🎁 Offer' }
                ].map(t => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => handleTypeChange(t.id)}
                    style={{
                      flex: 1, padding: '8px 10px', borderRadius: 'var(--radius-md)',
                      border: formData.postType === t.id ? '2px solid var(--primary-blue)' : '1px solid var(--border-medium)',
                      background: formData.postType === t.id ? '#eff6ff' : 'var(--bg-main)',
                      fontWeight: 600, fontSize: '0.85rem', cursor: 'pointer'
                    }}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Title */}
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: 6, color: 'var(--text-secondary)' }}>POST TITLE *</label>
              <input
                type="text"
                required
                placeholder="e.g. Skyline Heights Tower C Slab 14 Completed"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                style={{ width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-medium)', background: 'var(--bg-main)', fontSize: '0.9rem', outline: 'none' }}
              />
            </div>

            {/* Description / Caption */}
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: 6, color: 'var(--text-secondary)' }}>POST CAPTION / TEXT *</label>
              <textarea
                required
                rows={3}
                placeholder="Describe progress, specifications, or special pricing details..."
                value={formData.text}
                onChange={(e) => setFormData({ ...formData, text: e.target.value })}
                style={{ width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-medium)', background: 'var(--bg-main)', fontSize: '0.9rem', outline: 'none', resize: 'vertical' }}
              />
            </div>

            {/* Price & Location */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: 6, color: 'var(--text-secondary)' }}>PRICE RANGE</label>
                <input
                  type="text"
                  placeholder="₹95L - 1.45Cr"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  style={{ width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-medium)', background: 'var(--bg-main)', fontSize: '0.9rem', outline: 'none' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: 6, color: 'var(--text-secondary)' }}>LOCATION</label>
                <input
                  type="text"
                  placeholder="Baner, Pune"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  style={{ width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-medium)', background: 'var(--bg-main)', fontSize: '0.9rem', outline: 'none' }}
                />
              </div>
            </div>

            {/* Image URL */}
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: 6, color: 'var(--text-secondary)' }}>IMAGE / BANNER URL</label>
              <input
                type="text"
                value={formData.img}
                onChange={(e) => setFormData({ ...formData, img: e.target.value })}
                style={{ width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-medium)', background: 'var(--bg-main)', fontSize: '0.85rem', outline: 'none' }}
              />
            </div>

            {/* Submit */}
            <div style={{ display: 'flex', gap: 12, marginTop: 12, borderTop: '1px solid var(--border-light)', paddingTop: 16 }}>
              <button
                type="button"
                onClick={onClose}
                className="btn-secondary"
                style={{ flex: 1, padding: '12px' }}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="btn-primary"
                style={{ flex: 1.5, padding: '12px', fontWeight: 700 }}
              >
                {isSubmitting ? 'Publishing...' : 'Publish to Feed 🚀'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default CreatePostModal;
