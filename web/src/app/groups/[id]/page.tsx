"use client";
import { API_BASE_URL } from '@/config/api';

import React, { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import { Users, Timer, MapPin, CheckCircle2, ChevronLeft, ShieldCheck, Share2, Info, ArrowRight, AlertTriangle } from 'lucide-react';
import { useAuth } from '../../../contexts/AuthContext';

export default function GroupDealPage({ params }: { params: Promise<{ id: string }> }) {
  const unwrappedParams = use(params);
  const router = useRouter();
  const { currentUser } = useAuth();
  const [isJoining, setIsJoining] = useState(false);
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [joined, setJoined] = useState(false);
  const [activeTab, setActiveTab] = useState('details');
  const [newPost, setNewPost] = useState('');
  const [posts, setPosts] = useState<any[]>([]);
  const [poll, setPoll] = useState<any>(null);
  const [postingCommunity, setPostingCommunity] = useState(false);
  const [expandedReplyPostId, setExpandedReplyPostId] = useState<string | null>(null);
  const [replyDraft, setReplyDraft] = useState('');
  const [submittingReply, setSubmittingReply] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportReason, setReportReason] = useState('');

  // Form state for joining
  const [joinForm, setJoinForm] = useState({
    propertyType: '3BHK',
    budget: '',
    purpose: 'self',
    timeline: 'immediate'
  });

  const [deal, setDeal] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDeal = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/v1/groups/deals/${unwrappedParams.id}`);
        const data = await res.json();
        if (data.status === 'success') {
          setDeal(data.data);
          const loadedIsVehicle = Boolean(
            data.data?.business?.category === 'dealer' ||
            data.data?.business?.category === 'auto_dealer' ||
            String(data.data?.config || '').startsWith('Car •') ||
            String(data.data?.config || '').startsWith('Bike •')
          );
          if (loadedIsVehicle) {
            setJoinForm(prev => ({ ...prev, propertyType: 'Top / Fully Loaded Trim', purpose: 'self', timeline: 'immediate' }));
          }
          if (currentUser?.id && currentUser.id !== 'guest') {
            const isMember = data.data?.members?.some((m: any) => m.userId === currentUser.id);
            if (isMember) setJoined(true);
          }
        }
      } catch (error) {
        console.error('Error fetching deal:', error);
      } finally {
        setLoading(false);
      }
    };
    const fetchCommunity = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/v1/groups/deals/${unwrappedParams.id}/community`);
        const json = await res.json();
        if (json.status === 'success' && json.data) {
          setPosts(json.data.posts || []);
          setPoll(json.data.poll || null);
        }
      } catch (error) {
        console.error('Error fetching group community:', error);
      }
    };
    fetchDeal();
    fetchCommunity();
  }, [unwrappedParams.id]);

  if (loading) {
    return <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-secondary)' }}>Loading deal...</div>;
  }

  if (!deal) {
    return <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-secondary)' }}>Deal not found!</div>;
  }

  const buyersJoined = deal.members?.length || 0;
  const isVehicleDeal = Boolean(
    deal.business?.category === 'dealer' ||
    deal.business?.category === 'auto_dealer' ||
    String(deal.config || '').startsWith('Car •') ||
    String(deal.config || '').startsWith('Bike •')
  );
  const hasJoined =
    joined ||
    Boolean(
      currentUser?.id &&
        currentUser.id !== 'guest' &&
        deal.members?.some((m: any) => m.userId === currentUser.id)
    );
  const progressPercentage = Math.min((buyersJoined / deal.buyersNeeded) * 100, 100);
  
  const daysLeft = Math.max(0, Math.ceil((new Date(deal.expiresAt).getTime() - Date.now()) / (1000 * 3600 * 24)));
  const hoursLeft = Math.max(0, Math.floor(((new Date(deal.expiresAt).getTime() - Date.now()) % (1000 * 3600 * 24)) / (1000 * 3600)));

  const formatRelativeTime = (iso?: string) => {
    if (!iso) return 'Just now';
    const diffMin = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
    if (diffMin < 1) return 'Just now';
    if (diffMin < 60) return `${diffMin}m ago`;
    const diffHr = Math.floor(diffMin / 60);
    if (diffHr < 24) return `${diffHr}h ago`;
    return `${Math.floor(diffHr / 24)}d ago`;
  };

  const requireAuthForCommunity = () => {
    if (!currentUser?.id || currentUser.role === 'guest') {
      router.push('/login');
      return false;
    }
    return true;
  };

  const handleCreateCommunityPost = async () => {
    if (!newPost.trim() || !requireAuthForCommunity()) return;
    setPostingCommunity(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/groups/deals/${unwrappedParams.id}/community/posts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: currentUser!.id,
          authorName: currentUser!.full_name || 'Buyer',
          authorRole: currentUser!.role,
          content: newPost.trim()
        })
      });
      const json = await res.json();
      if (res.ok && json.status === 'success') {
        setPosts(prev => [json.data, ...prev]);
        setNewPost('');
      }
    } catch (err) {
      console.error('Failed to post in community:', err);
    } finally {
      setPostingCommunity(false);
    }
  };

  const handleToggleLike = async (postId: string) => {
    if (!requireAuthForCommunity()) return;
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/groups/deals/${unwrappedParams.id}/community/posts/${postId}/like`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: currentUser!.id })
      });
      const json = await res.json();
      if (res.ok && json.status === 'success') {
        setPosts(prev => prev.map(p => (p.id === postId ? json.data : p)));
      }
    } catch (err) {
      console.error('Failed to toggle like:', err);
    }
  };

  const handleAddReply = async (postId: string) => {
    if (!replyDraft.trim() || !requireAuthForCommunity()) return;
    setSubmittingReply(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/groups/deals/${unwrappedParams.id}/community/posts/${postId}/reply`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: currentUser!.id,
          authorName: currentUser!.full_name || 'Buyer',
          authorRole: currentUser!.role,
          content: replyDraft.trim()
        })
      });
      const json = await res.json();
      if (res.ok && json.status === 'success') {
        setPosts(prev => prev.map(p => (p.id === postId ? json.data : p)));
        setReplyDraft('');
      }
    } catch (err) {
      console.error('Failed to add reply:', err);
    } finally {
      setSubmittingReply(false);
    }
  };

  const handleVotePoll = async (choice: 'A' | 'B') => {
    if (!requireAuthForCommunity()) return;
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/groups/deals/${unwrappedParams.id}/community/poll/vote`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: currentUser!.id, choice })
      });
      const json = await res.json();
      if (res.ok && json.status === 'success') {
        setPoll(json.data);
      }
    } catch (err) {
      console.error('Failed to vote in poll:', err);
    }
  };

  const handleJoinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsJoining(true);
    
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/groups/deals/${unwrappedParams.id}/join`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: currentUser?.id || 'mock-user-id',
          preferredUnit: joinForm.propertyType,
          purpose: joinForm.purpose,
          timeline: joinForm.timeline
        })
      });
      
      if (res.ok) {
        const resData = await res.json();
        setShowJoinModal(false);
        setJoined(true);
        
        if (!resData.alreadyJoined) {
          const updatedDeal = { ...deal };
          if (!updatedDeal.members) updatedDeal.members = [];
          updatedDeal.members.push({ userId: currentUser?.id, ...resData.data });
          setDeal(updatedDeal);
        }
      } else {
        console.error('Failed to join deal:', await res.json());
      }
    } catch (error) {
      console.error('Error joining deal:', error);
    } finally {
      setIsJoining(false);
    }
  };

  return (
    <div className="feed-column min-h-screen" style={{ background: 'var(--bg-main)', paddingBottom: 80 }}>
      
      {/* Top Nav */}
      <div style={{ background: 'transparent', padding: '16px 20px', position: 'absolute', top: 0, left: 0, right: 0, zIndex: 10, display: 'flex', justifyContent: 'space-between' }}>
        <button onClick={() => router.back()} style={{ background: 'rgba(255,255,255,0.9)', backdropFilter: 'blur(4px)', border: 'none', width: 36, height: 36, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
          <ChevronLeft size={20} />
        </button>
        <div style={{ display: 'flex', gap: 12 }}>
          <button onClick={() => setShowReportModal(true)} style={{ background: 'rgba(255,255,255,0.9)', backdropFilter: 'blur(4px)', border: 'none', width: 36, height: 36, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', color: '#dc2626' }}>
            <AlertTriangle size={18} />
          </button>
          <button 
            onClick={() => {
              if (navigator.share) {
                navigator.share({
                  title: deal.title,
                  text: deal.description,
                  url: window.location.href,
                }).catch(console.error);
              } else {
                navigator.clipboard.writeText(window.location.href);
                alert('Link copied to clipboard!');
              }
            }}
            style={{ background: 'rgba(255,255,255,0.9)', backdropFilter: 'blur(4px)', border: 'none', width: 36, height: 36, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
            <Share2 size={18} />
          </button>
        </div>
      </div>

      {/* Hero Image */}
      <div style={{ height: '350px', position: 'relative' }}>
        {(deal.imageUrl || deal.project?.media?.[0]?.url) ? (
          <img 
            src={deal.imageUrl || deal.project.media[0].url} 
            alt={deal.title} 
            style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
            onError={(e) => {
              e.currentTarget.src = isVehicleDeal
                ? 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?q=80&w=1080&auto=format&fit=crop'
                : 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?q=80&w=1080&auto=format&fit=crop';
            }}
          />
        ) : (
          <div style={{ width: '100%', height: '100%', background: '#cbd5e1', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>No Image</div>
        )}
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0) 60%)' }} />
        
        <div style={{ position: 'absolute', bottom: 20, left: 20, right: 20, color: 'white' }}>
          <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
            <span style={{ background: 'var(--primary-blue)', padding: '4px 8px', borderRadius: 6, fontSize: '0.75rem', fontWeight: 800 }}>
              {isVehicleDeal ? 'AUTO BULK DEAL' : 'GROUP DEAL'}
            </span>
            <span style={{ background: 'rgba(255,255,255,0.2)', backdropFilter: 'blur(4px)', padding: '4px 8px', borderRadius: 6, fontSize: '0.75rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 4 }}>
              <ShieldCheck size={12} /> {isVehicleDeal ? 'Authorized Dealer' : 'RERA Verified'}
            </span>
          </div>
          <h1 style={{ fontSize: '2rem', fontWeight: 800, margin: '0 0 4px', textShadow: '0 2px 4px rgba(0,0,0,0.3)' }}>{deal.title}</h1>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.9rem', opacity: 0.9 }}>
            <MapPin size={16} /> {deal.location}
          </div>
        </div>
      </div>

      <div style={{ padding: '20px' }}>
        
        {/* Tabs */}
        <div style={{ display: 'flex', gap: 12, marginBottom: 20, borderBottom: '1px solid var(--border-light)', paddingBottom: 12 }}>
          <button 
            onClick={() => setActiveTab('details')}
            style={{ 
              background: 'transparent', border: 'none', padding: '8px 16px', fontWeight: activeTab === 'details' ? 800 : 600,
              color: activeTab === 'details' ? 'var(--primary-blue)' : 'var(--text-secondary)',
              position: 'relative', cursor: 'pointer', fontSize: '1.05rem'
            }}
          >
            Deal Details
            {activeTab === 'details' && <div style={{ position: 'absolute', bottom: -13, left: 0, right: 0, height: 3, background: 'var(--primary-blue)', borderRadius: 2 }} />}
          </button>
          <button 
            onClick={() => setActiveTab('community')}
            style={{ 
              background: 'transparent', border: 'none', padding: '8px 16px', fontWeight: activeTab === 'community' ? 800 : 600,
              color: activeTab === 'community' ? 'var(--primary-blue)' : 'var(--text-secondary)',
              position: 'relative', cursor: 'pointer', fontSize: '1.05rem'
            }}
          >
            Community ({posts.length})
            {activeTab === 'community' && <div style={{ position: 'absolute', bottom: -13, left: 0, right: 0, height: 3, background: 'var(--primary-blue)', borderRadius: 2 }} />}
          </button>
        </div>

        {activeTab === 'details' ? (
          <>
            {/* Price & Timer Card */}
            <div style={{ background: 'white', borderRadius: 'var(--radius-lg)', padding: '20px', boxShadow: 'var(--shadow-sm)', position: 'relative', zIndex: 5, border: '1px solid var(--border-light)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-light)', paddingBottom: 16, marginBottom: 16 }}>
                <div>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', textDecoration: 'line-through' }}>Regular Price: {deal.regularPrice}</div>
                  <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)' }}>{deal.groupPrice}</div>
                  <div style={{ fontSize: '0.8rem', color: '#16a34a', fontWeight: 700, marginTop: 4 }}>Current Benefit Unlocked</div>
                </div>
                <div style={{ textAlign: 'right', background: '#fefce8', padding: '12px', borderRadius: 12, border: '1px solid #fef08a' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#ca8a04', fontWeight: 700, fontSize: '0.85rem', marginBottom: 4 }}>
                    <Timer size={16} /> Ends In
                  </div>
                  <div style={{ fontSize: '1.1rem', fontWeight: 800, color: '#854d0e' }}>
                    {daysLeft}d {hoursLeft}h
                  </div>
                </div>
              </div>

              {/* Large Visual Progress Indicator */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 12 }}>
                  <div>
                    <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--primary-blue)' }}>{buyersJoined} / {deal.buyersNeeded}</div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 500 }}>Buyers Joined</div>
                  </div>
                  <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                    Target: {deal.buyersNeeded} Buyers
                  </div>
                </div>
                
                <div style={{ height: 12, background: '#f1f5f9', borderRadius: 6, overflow: 'hidden', position: 'relative' }}>
                  <div style={{ width: `${progressPercentage}%`, height: '100%', background: 'linear-gradient(90deg, #3b82f6, #6366f1)', borderRadius: 6, transition: 'width 1s ease-out' }} />
                  {/* Target Markers */}
                  <div style={{ position: 'absolute', left: '20%', top: 0, bottom: 0, width: 2, background: 'rgba(255,255,255,0.5)' }} />
                  <div style={{ position: 'absolute', left: '50%', top: 0, bottom: 0, width: 2, background: 'rgba(255,255,255,0.5)' }} />
                </div>
                
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: 12, textAlign: 'center', fontWeight: 500, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                  <Users size={16} color="var(--primary-blue)" /> {Math.max(0, deal.buyersNeeded - buyersJoined)} more buyers needed for max benefit
                </p>
              </div>
            </div>

            {/* Benefit Tiers */}
            <div style={{ marginTop: 24 }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 800, marginBottom: 16 }}>Group Deal Tiers</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {deal.tiers?.map((tier: any, idx: number) => {
                  const isUnlocked = buyersJoined >= tier.buyersRequired;
                  return (
                  <div key={idx} style={{ 
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between', 
                    padding: '16px', borderRadius: 'var(--radius-lg)', 
                    background: isUnlocked ? '#f0fdf4' : 'white',
                    border: `1px solid ${isUnlocked ? '#bbf7d0' : 'var(--border-medium)'}`,
                    opacity: isUnlocked ? 1 : 0.6
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <div style={{ 
                        width: 40, height: 40, borderRadius: '50%', 
                        background: isUnlocked ? '#22c55e' : '#f1f5f9', 
                        color: isUnlocked ? 'white' : 'var(--text-secondary)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700
                      }}>
                        {isUnlocked ? <CheckCircle2 size={20} /> : <Users size={20} />}
                      </div>
                      <div>
                        <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{tier.buyersRequired}+ Buyers</div>
                        <div style={{ fontSize: '0.85rem', color: isUnlocked ? '#16a34a' : 'var(--text-secondary)' }}>
                          {isUnlocked ? 'Unlocked' : 'Locked'}
                        </div>
                      </div>
                    </div>
                    <div style={{ fontWeight: 800, color: isUnlocked ? '#16a34a' : 'var(--text-primary)', fontSize: '1.1rem' }}>
                      {tier.benefit}
                    </div>
                  </div>
                )})}
              </div>
            </div>

            {/* Social Proof */}
            <div style={{ marginTop: 24, padding: '16px', background: 'var(--bg-surface)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-light)' }}>
              <h4 style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 12 }}>Deal Details</h4>
              <p style={{ fontSize: '0.9rem', lineHeight: 1.5, color: 'var(--text-secondary)', marginBottom: 12 }}>{deal.description}</p>
              
              <div style={{ marginTop: 12, padding: '12px', background: '#f8fafc', borderRadius: 8, fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'flex', gap: 8 }}>
                <Info size={16} style={{ flexShrink: 0 }} /> 
                Joining this group expresses interest and reserves your discount. It is not a financial commitment.
              </div>
            </div>
          </>
        ) : (
          /* Community Tab Content */
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ background: 'white', padding: 16, borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-light)' }}>
              <div style={{ display: 'flex', gap: 12 }}>
                <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'var(--primary-blue)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, flexShrink: 0 }}>
                  {(currentUser?.full_name?.trim()?.[0] || 'U').toUpperCase()}
                </div>
                <textarea 
                  value={newPost}
                  onChange={(e) => setNewPost(e.target.value)}
                  placeholder={isVehicleDeal ? 'Ask the dealer or group buyers about trim, delivery, insurance, or test drives...' : 'Ask a question or start a discussion...'}
                  style={{ width: '100%', border: 'none', background: 'transparent', outline: 'none', resize: 'none', minHeight: 48, fontSize: '0.95rem' }}
                />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 }}>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                  {!currentUser || currentUser.role === 'guest' ? 'Log in to post, reply, or vote' : `Posting as ${currentUser.full_name || 'Buyer'}`}
                </span>
                <button 
                  onClick={handleCreateCommunityPost}
                  disabled={!newPost.trim() || postingCommunity}
                  style={{ background: newPost.trim() ? 'var(--primary-blue)' : '#cbd5e1', color: 'white', padding: '7px 18px', borderRadius: 20, border: 'none', fontWeight: 600, cursor: newPost.trim() ? 'pointer' : 'default' }}
                >
                  {postingCommunity ? 'Posting...' : 'Post'}
                </button>
              </div>
            </div>

            {/* Interactive Group Benefit Poll */}
            {poll && (() => {
              const votesA = poll.votesA?.length || 0;
              const votesB = poll.votesB?.length || 0;
              const totalVotes = votesA + votesB;
              const pctA = totalVotes > 0 ? Math.round((votesA / totalVotes) * 100) : 0;
              const pctB = totalVotes > 0 ? Math.round((votesB / totalVotes) * 100) : 0;
              const userChoice = currentUser?.id ? (poll.votesA?.includes(currentUser.id) ? 'A' : poll.votesB?.includes(currentUser.id) ? 'B' : null) : null;

              return (
                <div style={{ background: 'white', padding: 20, borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-light)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                    <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--primary-blue)', background: '#eff6ff', padding: '3px 10px', borderRadius: 12 }}>
                      GROUP PRIORITY POLL
                    </span>
                    <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Click an option to vote</span>
                  </div>
                  <p style={{ fontSize: '0.96rem', marginBottom: 14, fontWeight: 700, color: 'var(--text-primary)' }}>
                    {poll.question}
                  </p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {[
                      { key: 'A' as const, label: poll.optionA, count: votesA, pct: pctA },
                      { key: 'B' as const, label: poll.optionB, count: votesB, pct: pctB }
                    ].map(opt => {
                      const isSelected = userChoice === opt.key;
                      return (
                        <button
                          key={opt.key}
                          type="button"
                          onClick={() => handleVotePoll(opt.key)}
                          style={{
                            position: 'relative',
                            border: `2px solid ${isSelected ? 'var(--primary-blue)' : 'var(--border-medium)'}`,
                            borderRadius: 10,
                            overflow: 'hidden',
                            cursor: 'pointer',
                            background: 'white',
                            textAlign: 'left',
                            padding: 0
                          }}
                        >
                          <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${opt.pct}%`, background: isSelected ? '#dbeafe' : '#f1f5f9', zIndex: 0, transition: 'width 0.3s ease' }} />
                          <div style={{ position: 'relative', zIndex: 1, padding: '12px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-primary)' }}>
                            <span>{opt.label} {isSelected && '✓'}</span>
                            <span style={{ fontWeight: 700, color: isSelected ? 'var(--primary-blue)' : 'var(--text-secondary)' }}>
                              {opt.pct}% ({opt.count})
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: 10 }}>
                    {totalVotes} total {totalVotes === 1 ? 'vote' : 'votes'}
                  </div>
                </div>
              );
            })()}

            {/* Persisted Discussion Posts */}
            {posts.length === 0 ? (
              <div style={{ background: 'white', padding: 28, borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-light)', textAlign: 'center', color: 'var(--text-secondary)' }}>
                No questions or discussions yet. Start the conversation with other buyers in this group!
              </div>
            ) : posts.map((post) => {
              const likesCount = post.likes?.length || 0;
              const isLiked = Boolean(currentUser?.id && post.likes?.includes(currentUser.id));
              const replies = post.replies || [];
              const isRepliesOpen = expandedReplyPostId === post.id;
              const initials = (post.authorName?.trim()?.[0] || 'B').toUpperCase();

              return (
                <div key={post.id} style={{ background: 'white', padding: 20, borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-light)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                    <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'var(--primary-blue)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 700 }}>
                      {initials}
                    </div>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span style={{ fontWeight: 700, fontSize: '0.95rem' }}>{post.authorName || post.author}</span>
                        {post.authorRole && post.authorRole !== 'buyer' && (
                          <span style={{ fontSize: '0.7rem', fontWeight: 700, background: '#eff6ff', color: 'var(--primary-blue)', padding: '2px 7px', borderRadius: 10, textTransform: 'capitalize' }}>
                            {post.authorRole}
                          </span>
                        )}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{formatRelativeTime(post.createdAt)}</div>
                    </div>
                  </div>
                  <p style={{ fontSize: '0.95rem', margin: 0, lineHeight: 1.5, whiteSpace: 'pre-wrap' }}>
                    {post.content}
                  </p>
                  <div style={{ marginTop: 12, paddingTop: 12, borderTop: '1px solid var(--border-light)', display: 'flex', gap: 18, color: 'var(--text-secondary)', fontSize: '0.85rem', fontWeight: 600 }}>
                    <button
                      type="button"
                      onClick={() => setExpandedReplyPostId(isRepliesOpen ? null : post.id)}
                      style={{ background: 'none', border: 'none', color: isRepliesOpen ? 'var(--primary-blue)' : 'inherit', fontWeight: 600, cursor: 'pointer', padding: 0 }}
                    >
                      {replies.length} {replies.length === 1 ? 'Reply' : 'Replies'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleLike(post.id)}
                      style={{ background: 'none', border: 'none', color: isLiked ? 'var(--primary-blue)' : 'inherit', fontWeight: 700, cursor: 'pointer', padding: 0 }}
                    >
                      {isLiked ? 'Liked' : 'Like'} {likesCount > 0 ? `(${likesCount})` : ''}
                    </button>
                  </div>

                  {/* Replies Thread */}
                  {isRepliesOpen && (
                    <div style={{ marginTop: 12, paddingTop: 12, borderTop: '1px solid #f1f5f9', display: 'flex', flexDirection: 'column', gap: 10 }}>
                      {replies.map((rep: any) => (
                        <div key={rep.id} style={{ background: '#f8fafc', padding: '10px 12px', borderRadius: 10 }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', marginBottom: 4 }}>
                            <strong style={{ color: 'var(--text-primary)' }}>{rep.authorName}</strong>
                            <span style={{ color: 'var(--text-secondary)' }}>{formatRelativeTime(rep.createdAt)}</span>
                          </div>
                          <div style={{ fontSize: '0.88rem', color: '#334155' }}>{rep.content}</div>
                        </div>
                      ))}

                      <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
                        <input
                          type="text"
                          value={replyDraft}
                          onChange={(e) => setReplyDraft(e.target.value)}
                          placeholder="Write a reply..."
                          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleAddReply(post.id); } }}
                          style={{ flex: 1, padding: '8px 12px', borderRadius: 20, border: '1px solid var(--border-medium)', fontSize: '0.86rem', outline: 'none' }}
                        />
                        <button
                          type="button"
                          disabled={!replyDraft.trim() || submittingReply}
                          onClick={() => handleAddReply(post.id)}
                          style={{ background: replyDraft.trim() ? 'var(--primary-blue)' : '#cbd5e1', color: 'white', border: 'none', padding: '8px 14px', borderRadius: 20, fontWeight: 600, fontSize: '0.84rem', cursor: replyDraft.trim() ? 'pointer' : 'default' }}
                        >
                          Reply
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}


      </div>

      {/* Fixed Bottom CTA */}
      <div style={{ position: 'fixed', bottom: 0, left: '50%', transform: 'translateX(-50%)', width: '100%', maxWidth: '600px', padding: '16px 20px', background: 'white', borderTop: '1px solid var(--border-light)', boxShadow: '0 -4px 20px rgba(0,0,0,0.05)', zIndex: 50 }}>
        {hasJoined ? (
          <button 
            disabled
            style={{ width: '100%', padding: '16px', borderRadius: 'var(--radius-full)', background: '#22c55e', color: 'white', fontWeight: 800, fontSize: '1.1rem', border: 'none', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 8, cursor: 'default' }}
          >
            <CheckCircle2 size={20} /> You&apos;re In!
          </button>
        ) : (
          <button 
            onClick={() => {
              if (!currentUser || currentUser.role === 'guest') {
                router.push('/login');
              } else {
                setShowJoinModal(true);
              }
            }}
            style={{ width: '100%', padding: '16px', borderRadius: 'var(--radius-full)', background: 'linear-gradient(90deg, var(--primary-blue), #6366f1)', color: 'white', fontWeight: 800, fontSize: '1.1rem', border: 'none', cursor: 'pointer', boxShadow: '0 4px 12px rgba(99, 102, 241, 0.3)', transition: 'transform 0.1s ease', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 8 }}
          >
            Join Group Deal <ArrowRight size={20} />
          </button>
        )}
      </div>

      {/* Join Flow Modal */}
      {showJoinModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 100, display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}>
          <div style={{ width: '100%', maxWidth: 600, background: 'white', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, animation: 'slideUp 0.3s ease-out' }}>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: 8 }}>
              Join {deal.project?.name || deal.title} Group
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: 24 }}>
              {isVehicleDeal
                ? 'Tell us your preferences so the authorized dealer can prepare the right vehicle allocation and delivery slot.'
                : "Tell us what you're looking for so the builder can prepare the right inventory."}
            </p>
            
            <form onSubmit={handleJoinSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 700, marginBottom: 8 }}>
                  {isVehicleDeal ? 'Preferred Variant / Transmission' : 'Preferred Unit'}
                </label>
                <select 
                  value={joinForm.propertyType}
                  onChange={(e) => setJoinForm({...joinForm, propertyType: e.target.value})}
                  style={{ width: '100%', padding: 12, borderRadius: 12, border: '1px solid var(--border-medium)', background: '#f8fafc', outline: 'none' }}
                >
                  {isVehicleDeal ? (
                    <>
                      <option value="Top / Fully Loaded Trim">Top / Fully Loaded Trim</option>
                      <option value="Mid Variant (Value)">Mid Variant (Value)</option>
                      <option value="Base Variant">Base Variant</option>
                      <option value="Automatic (AT / DCT)">Automatic (AT / DCT)</option>
                      <option value="Manual Transmission">Manual Transmission</option>
                      <option value="EV / Long Range">EV / Long Range</option>
                    </>
                  ) : (
                    <>
                      <option value="2BHK">2 BHK Apartment</option>
                      <option value="3BHK">3 BHK Apartment</option>
                      <option value="4BHK">4 BHK Apartment</option>
                    </>
                  )}
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 700, marginBottom: 8 }}>
                  {isVehicleDeal ? 'Registration Type' : 'Buying Purpose'}
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  {(isVehicleDeal
                    ? [
                        { id: 'self', label: 'Personal Use' },
                        { id: 'corporate', label: 'Corporate / Fleet' }
                      ]
                    : [
                        { id: 'self', label: 'Self' },
                        { id: 'investment', label: 'Investment' }
                      ]
                  ).map(option => (
                    <div 
                      key={option.id}
                      onClick={() => setJoinForm({...joinForm, purpose: option.id})}
                      style={{ 
                        padding: 12, textAlign: 'center', borderRadius: 12, cursor: 'pointer', fontWeight: 600,
                        border: `2px solid ${joinForm.purpose === option.id ? 'var(--primary-blue)' : 'var(--border-medium)'}`,
                        background: joinForm.purpose === option.id ? '#eff6ff' : 'white',
                        color: joinForm.purpose === option.id ? 'var(--primary-blue)' : 'var(--text-primary)'
                      }}
                    >
                      {option.label}
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 700, marginBottom: 8 }}>
                  {isVehicleDeal ? 'Expected Delivery Timeline' : 'Expected Timeline'}
                </label>
                <select 
                  value={joinForm.timeline}
                  onChange={(e) => setJoinForm({...joinForm, timeline: e.target.value})}
                  style={{ width: '100%', padding: 12, borderRadius: 12, border: '1px solid var(--border-medium)', background: '#f8fafc', outline: 'none' }}
                >
                  {isVehicleDeal ? (
                    <>
                      <option value="immediate">Immediate Delivery (Ready Stock)</option>
                      <option value="1month">Within 1 month</option>
                      <option value="3months">Within 3 months</option>
                      <option value="flexible">Flexible</option>
                    </>
                  ) : (
                    <>
                      <option value="immediate">Immediately (Ready to move)</option>
                      <option value="3months">Within 3 months</option>
                      <option value="6months">3 - 6 months</option>
                      <option value="1year">Next year</option>
                    </>
                  )}
                </select>
              </div>

              <div style={{ display: 'flex', gap: 12, marginTop: 16 }}>
                <button 
                  type="button" 
                  onClick={() => setShowJoinModal(false)}
                  style={{ flex: 1, padding: '14px', borderRadius: 'var(--radius-full)', border: '1px solid var(--border-medium)', background: 'white', fontWeight: 700, cursor: 'pointer' }}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  disabled={isJoining}
                  style={{ flex: 2, padding: '14px', borderRadius: 'var(--radius-full)', border: 'none', background: 'var(--primary-blue)', color: 'white', fontWeight: 800, cursor: 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center' }}
                >
                  {isJoining ? 'Joining...' : 'Confirm & Join'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Report Modal */}
      {showReportModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ width: '100%', maxWidth: 400, background: 'white', borderRadius: 24, padding: 24, animation: 'slideUp 0.3s ease-out', margin: 20 }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: 8, color: '#dc2626', display: 'flex', alignItems: 'center', gap: 8 }}>
              <AlertTriangle size={24} /> Report Group Deal
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: 24 }}>Why are you reporting this group deal? Our admin team will review it shortly.</p>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 24 }}>
              {['Fraudulent/Fake Deal', 'Inappropriate Content', 'Spam', 'Other'].map(reason => (
                <label key={reason} style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: '0.95rem', cursor: 'pointer' }}>
                  <input type="radio" name="reportReason" value={reason} checked={reportReason === reason} onChange={(e) => setReportReason(e.target.value)} />
                  {reason}
                </label>
              ))}
            </div>

            <div style={{ display: 'flex', gap: 12 }}>
              <button 
                onClick={() => { setShowReportModal(false); setReportReason(''); }}
                style={{ flex: 1, padding: '12px', borderRadius: '12px', border: '1px solid var(--border-medium)', background: 'white', fontWeight: 700, cursor: 'pointer' }}
              >
                Cancel
              </button>
              <button 
                onClick={() => {
                  if (reportReason) {
                    alert('Report submitted to admins successfully!');
                    setShowReportModal(false);
                    setReportReason('');
                  }
                }}
                disabled={!reportReason}
                style={{ flex: 1, padding: '12px', borderRadius: '12px', border: 'none', background: reportReason ? '#dc2626' : '#fca5a5', color: 'white', fontWeight: 700, cursor: reportReason ? 'pointer' : 'default' }}
              >
                Submit Report
              </button>
            </div>
          </div>
        </div>
      )}

      <style dangerouslySetInnerHTML={{__html: `
        @keyframes slideUp {
          from { transform: translateY(100%); }
          to { transform: translateY(0); }
        }
      `}} />
    </div>
  );
}
