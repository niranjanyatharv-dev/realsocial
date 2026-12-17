"use client";
import { API_BASE_URL } from '@/config/api';

import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { Image as ImageIcon, MapPin, Building, Sparkles, X, CheckCircle2 } from 'lucide-react';

export default function CreatePage() {
  const { currentUser } = useAuth();
  const router = useRouter();
  const [content, setContent] = useState('');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [postMode, setPostMode] = useState<'update' | 'listing' | 'buyer_request' | 'question'>('update');
  const [listingDetails, setListingDetails] = useState({ type: 'sell', price: '', title: '', beds: '', baths: '', sqft: '' });
  const [requestDetails, setRequestDetails] = useState({ propertyType: 'apartment', budget: '', location: '', minBeds: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  if (!currentUser) {
    return <div className="p-8 text-center mt-20">Please log in to create a post.</div>;
  }

  const handlePost = async () => {
    if (!content.trim()) return;
    
    setIsSubmitting(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/posts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          authorId: currentUser.id,
          content,
          postType: postMode === 'listing' ? `PROPERTY_${listingDetails.type.toUpperCase()}` : postMode === 'buyer_request' ? `BUYER_REQUEST_${requestDetails.propertyType.toUpperCase()}` : postMode === 'question' ? 'QUESTION' : 'update',
          price: postMode === 'listing' ? listingDetails.price : postMode === 'buyer_request' ? requestDetails.budget : undefined,
          imageUrl: selectedImage ? selectedImage : undefined,
          beds: postMode === 'listing' ? listingDetails.beds : postMode === 'buyer_request' ? requestDetails.minBeds : undefined,
          baths: postMode === 'listing' ? listingDetails.baths : undefined,
          sqft: postMode === 'listing' ? listingDetails.sqft : undefined,
          location: postMode === 'buyer_request' ? requestDetails.location : undefined
        })
      });
      const data = await res.json();
      
      if (data.status === 'success') {
        setSuccess(true);
        setTimeout(() => {
          router.push('/');
        }, 1500);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="feed-column min-h-screen" style={{ paddingBottom: '80px' }}>
      
      {/* Header */}
      <div style={{ 
        background: 'var(--bg-surface)', borderBottom: '1px solid var(--border-light)', 
        padding: '16px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        position: 'sticky', top: 0, zIndex: 20
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button onClick={() => router.back()} style={{ background: 'transparent', border: 'none', cursor: 'pointer' }}>
            <X size={24} color="var(--text-primary)" />
          </button>
          <h1 style={{ fontSize: '1.2rem', fontWeight: 700, margin: 0 }}>Create</h1>
        </div>
        <button 
          onClick={handlePost}
          disabled={!content.trim() || isSubmitting || success}
          style={{ 
            background: content.trim() ? 'var(--primary-blue)' : '#93c5fd', color: 'white', 
            border: 'none', padding: '6px 16px', borderRadius: 'var(--radius-full)', 
            fontWeight: 600, fontSize: '0.9rem', cursor: content.trim() ? 'pointer' : 'default',
            transition: 'all 0.2s ease', display: 'flex', alignItems: 'center', gap: 6
          }}
        >
          {success ? <><CheckCircle2 size={16} /> Posted</> : 'Post'}
        </button>
      </div>

      {/* Composer Area */}
      <div style={{ padding: '20px', display: 'flex', gap: '16px', flexDirection: 'column' }}>
        <div style={{ display: 'flex', gap: '16px' }}>
          <img 
            src={currentUser.avatar_url || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=150'} 
            alt="Profile" 
            style={{ width: 48, height: 48, borderRadius: '50%', objectFit: 'cover' }} 
          />
          <textarea
            placeholder={
              postMode === 'listing' ? "Describe the property..." : 
              postMode === 'buyer_request' ? "Describe what you're looking for..." : 
              postMode === 'question' ? "What's your question?" : 
              "What's happening in real estate?"
            }
            value={content}
            onChange={(e) => setContent(e.target.value)}
            style={{
              flex: 1, border: 'none', background: 'transparent', outline: 'none', 
              fontSize: '1.15rem', resize: 'none', minHeight: '100px',
              color: 'var(--text-primary)', fontFamily: 'inherit', paddingTop: '10px'
            }}
          />
        </div>

        {selectedImage && (
          <div style={{ position: 'relative', marginLeft: '64px' }}>
            <img src={selectedImage} alt="Upload preview" style={{ width: '100%', borderRadius: '12px', maxHeight: '300px', objectFit: 'cover' }} />
            <button onClick={() => setSelectedImage(null)} style={{ position: 'absolute', top: 10, right: 10, background: 'rgba(0,0,0,0.5)', color: 'white', border: 'none', borderRadius: '50%', padding: '6px', cursor: 'pointer' }}>
              <X size={16} />
            </button>
          </div>
        )}

        {postMode === 'listing' && (
          <div style={{ marginLeft: '64px', display: 'flex', flexDirection: 'column', gap: '16px', background: 'var(--bg-surface)', padding: '20px', borderRadius: '12px', border: '1px solid var(--border-medium)', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '1px solid var(--border-light)', paddingBottom: '12px' }}>
              <Building size={18} color="var(--primary-blue)" />
              <h4 style={{ margin: 0, fontSize: '1rem', fontWeight: 700 }}>Property Listing Details</h4>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '12px' }}>
              <select 
                value={listingDetails.type}
                onChange={(e) => setListingDetails({...listingDetails, type: e.target.value})}
                style={{ padding: '12px', borderRadius: '8px', border: '1px solid var(--border-medium)', background: 'var(--bg-main)', fontSize: '0.95rem' }}
              >
                <option value="sell">For Sale</option>
                <option value="rent">For Rent</option>
              </select>
              <input 
                type="text" 
                placeholder="Price (e.g. 500000 or 2000)" 
                value={listingDetails.price}
                onChange={(e) => setListingDetails({...listingDetails, price: e.target.value})}
                style={{ padding: '12px', borderRadius: '8px', border: '1px solid var(--border-medium)', fontSize: '0.95rem' }}
              />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 2fr', gap: '12px' }}>
              <select 
                value={listingDetails.beds}
                onChange={(e) => setListingDetails({...listingDetails, beds: e.target.value})}
                style={{ padding: '12px', borderRadius: '8px', border: '1px solid var(--border-medium)', background: 'var(--bg-main)', fontSize: '0.95rem' }}
              >
                <option value="" disabled>Beds</option>
                <option value="1">1</option>
                <option value="2">2</option>
                <option value="3">3</option>
                <option value="4">4</option>
                <option value="5">5+</option>
              </select>
              <select 
                value={listingDetails.baths}
                onChange={(e) => setListingDetails({...listingDetails, baths: e.target.value})}
                style={{ padding: '12px', borderRadius: '8px', border: '1px solid var(--border-medium)', background: 'var(--bg-main)', fontSize: '0.95rem' }}
              >
                <option value="" disabled>Baths</option>
                <option value="1">1</option>
                <option value="2">2</option>
                <option value="3">3</option>
                <option value="4">4</option>
                <option value="5">5+</option>
              </select>
              <input 
                type="number" 
                placeholder="Sq. Ft." 
                value={listingDetails.sqft}
                onChange={(e) => setListingDetails({...listingDetails, sqft: e.target.value})}
                style={{ padding: '12px', borderRadius: '8px', border: '1px solid var(--border-medium)', fontSize: '0.95rem' }}
              />
            </div>
          </div>
        )}

        {postMode === 'buyer_request' && (
          <div style={{ marginLeft: '64px', display: 'flex', flexDirection: 'column', gap: '16px', background: 'var(--bg-surface)', padding: '20px', borderRadius: '12px', border: '1px solid var(--border-medium)', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '1px solid var(--border-light)', paddingBottom: '12px' }}>
              <Building size={18} color="var(--primary-blue)" />
              <h4 style={{ margin: 0, fontSize: '1rem', fontWeight: 700 }}>Property Request Details</h4>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '12px' }}>
              <select 
                value={requestDetails.propertyType}
                onChange={(e) => setRequestDetails({...requestDetails, propertyType: e.target.value})}
                style={{ padding: '12px', borderRadius: '8px', border: '1px solid var(--border-medium)', background: 'var(--bg-main)', fontSize: '0.95rem' }}
              >
                <option value="apartment">Apartment</option>
                <option value="villa">Villa</option>
                <option value="plot">Plot/Land</option>
                <option value="commercial">Commercial</option>
              </select>
              <input 
                type="text" 
                placeholder="Max Budget (e.g. 5000000)" 
                value={requestDetails.budget}
                onChange={(e) => setRequestDetails({...requestDetails, budget: e.target.value})}
                style={{ padding: '12px', borderRadius: '8px', border: '1px solid var(--border-medium)', fontSize: '0.95rem' }}
              />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
               <input 
                type="text" 
                placeholder="Preferred Location (e.g. Downtown)" 
                value={requestDetails.location}
                onChange={(e) => setRequestDetails({...requestDetails, location: e.target.value})}
                style={{ padding: '12px', borderRadius: '8px', border: '1px solid var(--border-medium)', fontSize: '0.95rem' }}
              />
              <select 
                value={requestDetails.minBeds}
                onChange={(e) => setRequestDetails({...requestDetails, minBeds: e.target.value})}
                style={{ padding: '12px', borderRadius: '8px', border: '1px solid var(--border-medium)', background: 'var(--bg-main)', fontSize: '0.95rem' }}
              >
                <option value="" disabled>Min Beds</option>
                <option value="1">1+ BHK</option>
                <option value="2">2+ BHK</option>
                <option value="3">3+ BHK</option>
                <option value="4">4+ BHK</option>
              </select>
            </div>
          </div>
        )}
      </div>

      {/* Toolbar Options */}
      <div style={{ padding: '0 20px 20px 84px', display: 'flex', gap: '20px', borderBottom: '1px solid var(--border-light)' }}>
        <input 
          type="file" 
          accept="image/*" 
          ref={fileInputRef} 
          style={{ display: 'none' }} 
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) {
              const reader = new FileReader();
              reader.onloadend = () => {
                setSelectedImage(reader.result as string);
              };
              reader.readAsDataURL(file);
            }
          }}
        />
        <button onClick={() => fileInputRef.current?.click()} style={{ background: 'transparent', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8, color: 'var(--primary-blue)', fontWeight: 600 }}>
          <ImageIcon size={20} />
        </button>
        <button style={{ background: 'transparent', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8, color: 'var(--primary-blue)', fontWeight: 600 }}>
          <Building size={20} />
        </button>
        <button style={{ background: 'transparent', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8, color: 'var(--primary-blue)', fontWeight: 600 }}>
          <MapPin size={20} />
        </button>
      </div>

      {/* Quick Actions Menu */}
      <div style={{ padding: '24px 20px' }}>
        <h3 style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: '16px' }}>
          More Creation Tools
        </h3>
        
        <div style={{ display: 'grid', gap: '12px' }}>
          
          {(currentUser.role === 'builder' || currentUser.role === 'broker') && (
            <>
              <div 
                onClick={() => setPostMode(postMode === 'listing' ? 'update' : 'listing')}
                style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '16px', background: postMode === 'listing' ? '#f0fdf4' : 'white', borderRadius: 'var(--radius-lg)', border: postMode === 'listing' ? '2px solid #22c55e' : '1px solid var(--border-light)', cursor: 'pointer' }}
              >
                <div style={{ width: 40, height: 40, borderRadius: '10px', background: postMode === 'listing' ? '#dcfce7' : '#e0f2fe', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Building size={20} color={postMode === 'listing' ? "#16a34a" : "var(--primary-blue)"} />
                </div>
                <div>
                  <div style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)' }}>List a Property</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Sell or rent out a residential or commercial space</div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '16px', background: 'white', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-light)', cursor: 'pointer' }}>
                <div style={{ width: 40, height: 40, borderRadius: '10px', background: '#fef3c7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Sparkles size={20} color="#d97706" />
                </div>
                <div>
                  <div style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)' }}>AI Listing Generator</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Auto-generate perfect property descriptions</div>
                </div>
              </div>
            </>
          )}

          {currentUser.role === 'service_provider' && (
            <>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '16px', background: 'white', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-light)', cursor: 'pointer' }}>
                <div style={{ width: 40, height: 40, borderRadius: '10px', background: '#e0f2fe', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Building size={20} color="var(--primary-blue)" />
                </div>
                <div>
                  <div style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)' }}>Add a Service</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Offer a new service to clients</div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '16px', background: 'white', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-light)', cursor: 'pointer' }}>
                <div style={{ width: 40, height: 40, borderRadius: '10px', background: '#fef3c7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <ImageIcon size={20} color="#d97706" />
                </div>
                <div>
                  <div style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)' }}>Create a Portfolio Item</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Showcase your past work</div>
                </div>
              </div>
            </>
          )}

          {currentUser.role === 'buyer' && (
            <>
              <div 
                onClick={() => setPostMode(postMode === 'buyer_request' ? 'update' : 'buyer_request')}
                style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '16px', background: postMode === 'buyer_request' ? '#f0fdf4' : 'white', borderRadius: 'var(--radius-lg)', border: postMode === 'buyer_request' ? '2px solid #22c55e' : '1px solid var(--border-light)', cursor: 'pointer' }}
              >
                <div style={{ width: 40, height: 40, borderRadius: '10px', background: postMode === 'buyer_request' ? '#dcfce7' : '#e0f2fe', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Building size={20} color={postMode === 'buyer_request' ? '#16a34a' : 'var(--primary-blue)'} />
                </div>
                <div>
                  <div style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)' }}>Post a Property Request</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Let brokers know what you're looking for</div>
                </div>
              </div>
              
              <div 
                onClick={() => setPostMode(postMode === 'question' ? 'update' : 'question')}
                style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '16px', background: postMode === 'question' ? '#fff7ed' : 'white', borderRadius: 'var(--radius-lg)', border: postMode === 'question' ? '2px solid #f97316' : '1px solid var(--border-light)', cursor: 'pointer' }}
              >
                <div style={{ width: 40, height: 40, borderRadius: '10px', background: postMode === 'question' ? '#ffedd5' : '#fef3c7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Sparkles size={20} color="#d97706" />
                </div>
                <div>
                  <div style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)' }}>Ask a Question</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Get advice from the community</div>
                </div>
              </div>
            </>
          )}

        </div>
      </div>

    </div>
  );
}
