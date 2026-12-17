"use client";

import React from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Bookmark } from 'lucide-react';
import { useAuth } from '../../../contexts/AuthContext';

export default function SavedPropertiesPage() {
  const router = useRouter();
  const { currentUser } = useAuth();
  
  // Example dummy data, would normally be fetched
  const savedProperties = [
    { id: 1, title: 'Luxury Villa', location: 'Downtown', price: '$2,500,000' },
    { id: 2, title: 'Modern Apartment', location: 'Uptown', price: '$850,000' }
  ];

  if (!currentUser) {
    return <div className="p-8 text-center mt-20">Please log in to view your saved properties.</div>;
  }

  return (
    <div style={{ background: 'var(--bg-main)', minHeight: '100vh', fontFamily: 'Inter, sans-serif' }}>
      
      {/* Header */}
      <div style={{ 
        background: 'var(--bg-surface)', 
        padding: '24px 20px', 
        display: 'flex', 
        alignItems: 'center', 
        gap: 16,
        borderBottom: '1px solid var(--border-light)'
      }}>
        <button 
          onClick={() => router.back()}
          style={{ background: 'transparent', border: 'none', cursor: 'pointer', display: 'flex' }}
        >
          <ArrowLeft size={24} color="var(--text-primary)" />
        </button>
        <h1 style={{ fontSize: '1.25rem', fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>
          Saved Properties
        </h1>
      </div>

      {/* Properties List */}
      <div style={{ padding: '24px 20px' }}>
        {savedProperties.length === 0 ? (
          <div style={{ textAlign: 'center', color: 'var(--text-secondary)', marginTop: '40px' }}>
            <Bookmark size={48} color="var(--border-light)" style={{ marginBottom: 16 }} />
            <p>You haven't saved any properties yet.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {savedProperties.map(prop => (
              <div key={prop.id} style={{ 
                background: 'var(--bg-surface)', padding: '16px', borderRadius: 'var(--radius-lg)', 
                border: '1px solid var(--border-light)', display: 'flex', justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <div>
                  <h3 style={{ margin: '0 0 4px', fontSize: '1.1rem', fontWeight: 600 }}>{prop.title}</h3>
                  <p style={{ margin: '0 0 8px', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{prop.location}</p>
                  <p style={{ margin: 0, fontWeight: 700, color: 'var(--primary-blue)' }}>{prop.price}</p>
                </div>
                <button style={{ background: 'transparent', border: 'none', cursor: 'pointer' }}>
                  <Bookmark size={24} fill="var(--primary-blue)" color="var(--primary-blue)" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}
