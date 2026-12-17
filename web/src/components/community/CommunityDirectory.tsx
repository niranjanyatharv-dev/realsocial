'use client';
import { API_BASE_URL } from '@/config/api';

import React, { useState, useEffect } from 'react';
import { Users, Search, PlusCircle, CheckCircle } from 'lucide-react';
import { mockCommunities } from '../../data/mock_communities';
import { useAuth } from '../../contexts/AuthContext';

const CommunityDirectory = () => {
  const { currentUser } = useAuth();
  const [following, setFollowing] = useState<Set<string>>(new Set());
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (currentUser && currentUser.role !== 'guest') {
      fetch(`${API_BASE_URL}/api/v1/users/${currentUser.id}/following`)
        .then(res => res.json())
        .then(data => {
          if (data.status === 'success') {
            const commIds = data.data
              .filter((f: any) => f.targetType === 'community')
              .map((f: any) => f.targetId);
            setFollowing(new Set(commIds));
          }
        });
    }
  }, [currentUser]);

  const toggleJoin = async (communityId: string) => {
    if (!currentUser || currentUser.role === 'guest') return;

    // Optimistically update UI
    setFollowing(prev => {
      const next = new Set(prev);
      if (next.has(communityId)) next.delete(communityId);
      else next.add(communityId);
      return next;
    });

    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/users/${currentUser.id}/follow`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ targetType: 'community', targetId: communityId })
      });
      if (!res.ok) {
        console.warn('API returned non-200 status, but keeping UI state for demo.');
      }
    } catch (e) {
      console.error('Join API failed, keeping UI state for demo.', e);
    }
  };

  const filtered = mockCommunities.filter(c => c.name.toLowerCase().includes(search.toLowerCase()) || c.tags.some(t => t.toLowerCase().includes(search.toLowerCase())));

  return (
    <div className="feed-column" style={{ background: 'var(--bg-main)', minHeight: '100vh', paddingBottom: '32px' }}>
      
      {/* Header */}
      <div style={{ padding: '24px 16px', background: 'var(--bg-surface)', borderBottom: '1px solid var(--border-light)' }}>
        <h1 style={{ fontSize: '1.5rem', margin: '0 0 8px', display: 'flex', alignItems: 'center', gap: 8 }}>
          <Users color="var(--primary-blue)" /> Discover Communities
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', margin: 0 }}>
          Join exclusive groups to network, learn, and grow your real estate portfolio.
        </p>

        {/* Search */}
        <div style={{ display: 'flex', alignItems: 'center', background: 'var(--bg-main)', border: '1px solid var(--border-medium)', borderRadius: 'var(--radius-md)', padding: '10px 12px', marginTop: '20px' }}>
          <Search size={18} color="var(--text-secondary)" />
          <input 
            type="text" 
            placeholder="Search for communities or topics..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ border: 'none', background: 'transparent', outline: 'none', marginLeft: '8px', width: '100%', fontSize: '0.95rem' }}
          />
        </div>
      </div>

      <div style={{ padding: '16px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {filtered.map(community => {
            const isJoined = following.has(community.id);
            return (
              <div key={community.id} style={{ 
                background: 'var(--bg-surface)', borderRadius: 'var(--radius-lg)', 
                border: '1px solid var(--border-light)', overflow: 'hidden',
                boxShadow: 'var(--shadow-sm)'
              }}>
                <div style={{ height: '100px', width: '100%' }}>
                  <img src={community.coverImg} alt={community.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
                
                <div style={{ padding: '16px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                      <h3 style={{ margin: '0 0 4px', fontSize: '1.1rem' }}>{community.name}</h3>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 4 }}>
                        <Users size={14} /> {community.members.toLocaleString()} Members
                      </div>
                    </div>
                    <button 
                      onClick={() => toggleJoin(community.id)}
                      className={isJoined ? "btn-secondary" : "btn-primary"}
                      style={{ padding: '2px 8px', fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: 4, width: 'fit-content', flexShrink: 0, height: '24px' }}
                    >
                      {isJoined ? <><CheckCircle size={12}/> Joined</> : <><PlusCircle size={12}/> Join</>}
                    </button>
                  </div>
                  
                  <p style={{ margin: '12px 0', fontSize: '0.9rem', color: 'var(--text-primary)', lineHeight: 1.4 }}>
                    {community.description}
                  </p>

                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    {community.tags.map(tag => (
                      <span key={tag} style={{ background: 'var(--bg-main)', color: 'var(--text-secondary)', padding: '4px 10px', borderRadius: '12px', fontSize: '0.75rem', fontWeight: 600 }}>
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default CommunityDirectory;
