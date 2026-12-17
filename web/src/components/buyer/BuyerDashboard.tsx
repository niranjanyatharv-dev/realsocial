'use client';
import { API_BASE_URL } from '@/config/api';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { MapPin, Heart, MessageCircle, Bookmark, Share2, CheckCircle, ShieldCheck, Calendar, MoreHorizontal, Building } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { PostCard } from './PostCard';
import { initialMockFeed } from '@/data/mockFeed';
import { interestTracker } from '@/services/interestTracker';

const myCommunities = ['Pune Real Estate', 'Hinjewadi', 'Bangalore Real Estate', 'Whitefield', 'Indore Real Estate', 'Vijay Nagar'];

const BuyerDashboard = () => {
  const router = useRouter();
  const { currentUser } = useAuth();
  const [feedType, setFeedType] = useState('foryou'); // 'foryou' | 'following' | 'communities'
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [bulkCategoryFilter, setBulkCategoryFilter] = useState<'all' | 'property' | 'cars' | 'bikes'>('all');
  const [livePosts, setLivePosts] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [likedPosts, setLikedPosts] = useState<Set<string>>(new Set());
  const [savedPosts, setSavedPosts] = useState<Set<string>>(new Set());
  const [following, setFollowing] = useState<any[]>([]);
  const [activeCommentPostId, setActiveCommentPostId] = useState<string | null>(null);
  const [postComments, setPostComments] = useState<Record<string, any[]>>({});
  const [commentText, setCommentText] = useState('');
  const [questionText, setQuestionText] = useState('');

  const toggleSave = (postId: string) => {
    const post = livePosts.find(p => p.id === postId);
    interestTracker.track({
      eventType: 'SAVE_ITEM',
      category: post?.category || 'general',
      metadata: { postId, title: post?.title }
    });
    setSavedPosts(prev => {
      const next = new Set(prev);
      if (next.has(postId)) next.delete(postId);
      else next.add(postId);
      return next;
    });
  };

  const handleShare = (postId: string) => {
    const url = `${window.location.origin}/projects/${postId}`; // Just a mockup URL
    if (navigator.share) {
      navigator.share({ title: 'Check this out on RealSocial', url });
    } else {
      navigator.clipboard.writeText(url);
      alert('Link copied to clipboard!');
    }
  };

  const toggleLike = async (postId: string) => {
    if (!currentUser?.id || currentUser.role === 'guest') {
      router.push('/login');
      return;
    }
    const isCurrentlyLiked = likedPosts.has(postId);
    const post = livePosts.find(p => p.id === postId);
    if (!isCurrentlyLiked) {
      interestTracker.track({
        eventType: 'LIKE_ITEM',
        category: post?.category || 'general',
        metadata: { postId }
      });
    }
    setLikedPosts(prev => {
      const next = new Set(prev);
      if (isCurrentlyLiked) {
        next.delete(postId);
      } else {
        next.add(postId);
      }
      return next;
    });

    // Optimistically update livePosts
    setLivePosts(prev => prev.map(p => {
      if (p.id === postId) {
        const curLikes = p.likes ?? p._count?.likes ?? 0;
        return {
          ...p,
          isLiked: !isCurrentlyLiked,
          likes: isCurrentlyLiked ? Math.max(0, curLikes - 1) : curLikes + 1
        };
      }
      return p;
    }));

    try {
      await fetch(`${API_BASE_URL}/api/v1/posts/${postId}/like`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: currentUser?.id })
      });
    } catch (err) {
      console.warn('Backend unavailable, like saved in optimistic state');
    }
  };

  const toggleComments = async (postId: string) => {
    if (activeCommentPostId === postId) {
      setActiveCommentPostId(null);
      return;
    }
    setActiveCommentPostId(postId);
    
    if (!postComments[postId]) {
      try {
        const res = await fetch(`${API_BASE_URL}/api/v1/posts/${postId}/comments`);
        const data = await res.json();
        if (data.status === 'success') {
          setPostComments(prev => ({ ...prev, [postId]: data.data }));
        }
      } catch (err) {
        console.warn('Backend unavailable, initializing local comments');
        setPostComments(prev => ({ ...prev, [postId]: [] }));
      }
    }
  };

  const submitComment = async (postId: string) => {
    const text = (typeof commentText === 'string' ? commentText : commentText[postId] || '').trim();
    if (!text) return;

    const optimisticComment = {
      id: `comm_${Date.now()}`,
      content: text,
      user: {
        profile: {
          firstName: currentUser?.first_name || currentUser?.full_name?.split(' ')[0] || 'You',
          avatarUrl: currentUser?.avatar_url || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=150'
        }
      }
    };

    setPostComments(prev => ({
      ...prev,
      [postId]: [optimisticComment, ...(prev[postId] || [])]
    }));

    if (typeof commentText === 'string') {
      setCommentText('');
    } else {
      setCommentText(prev => ({ ...prev, [postId]: '' }));
    }

    // Optimistically update post comment count
    setLivePosts(prev => prev.map(p => {
      if (p.id === postId) {
        const count = p.comments ?? p._count?.comments ?? 0;
        return {
          ...p,
          comments: count + 1,
          _count: { ...(p._count || {}), comments: count + 1 }
        };
      }
      return p;
    }));

    try {
      await fetch(`${API_BASE_URL}/api/v1/posts/${postId}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: currentUser?.id, content: text })
      });
    } catch (err) {
      console.warn('Backend unavailable, comment saved in optimistic state');
    }
  };

  const handleAskQuestion = async (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && questionText.trim()) {
      if (!currentUser || currentUser.role === 'guest') return;
      
      try {
        const res = await fetch(`${API_BASE_URL}/api/v1/posts`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            authorId: currentUser.id,
            content: questionText.trim(),
            postType: 'COMMUNITY_QUESTION'
          })
        });
        
        if (res.ok) {
          const newPost = await res.json();
          // Prepend to live posts
          setLivePosts(prev => [newPost.data, ...prev]);
          setQuestionText('');
        }
      } catch (err) {
        console.error('Failed to submit question', err);
      }
    }
  };

  React.useEffect(() => {
    const fetchPosts = async () => {
      try {
        const [res, likesRes, followRes, dealsRes, poolsRes] = await Promise.all([
          fetch(`${API_BASE_URL}/api/v1/posts`),
          fetch(`${API_BASE_URL}/api/v1/users/${currentUser?.id}/likes`),
          fetch(`${API_BASE_URL}/api/v1/users/${currentUser?.id}/following`),
          fetch(`${API_BASE_URL}/api/v1/groups/deals`),
          fetch(`${API_BASE_URL}/api/v1/groups/demand-pools`)
        ]);
        
        const data = await res.json();
        const likesData = await likesRes.json();
        const followData = await followRes.json();
        const dealsData = await dealsRes.json();
        const poolsData = await poolsRes.json();
        
        if (likesData.status === 'success' && Array.isArray(likesData.data)) {
          setLikedPosts(new Set(likesData.data));
        }

        if (followData.status === 'success' && Array.isArray(followData.data)) {
          setFollowing(followData.data);
        }

        let allPosts: any[] = [];
        if (data.status === 'success') {
          allPosts = [...allPosts, ...data.data];
        }
        
        // Map Deals to Feed format
        if (dealsData.status === 'success') {
          const dealPosts = dealsData.data.map((deal: any) => ({
            id: `deal-${deal.id}`,
            isSpecialType: true,
            createdAt: deal.createdAt,
            postType: 'GROUP_DEAL',
            author: deal.business?.name || 'Unknown Builder',
            dealData: deal
          }));
          allPosts = [...allPosts, ...dealPosts];
        }
        
        // Map Pools to Feed format
        if (poolsData.status === 'success') {
          const poolPosts = poolsData.data.map((pool: any) => ({
            id: `pool-${pool.id}`,
            isSpecialType: true,
            createdAt: pool.createdAt,
            postType: 'DEMAND_POOL',
            author: pool.creator?.profile ? `${pool.creator.profile.firstName} ${pool.creator.profile.lastName}` : 'Buyer Group',
            poolData: pool
          }));
          allPosts = [...allPosts, ...poolPosts];
        }
        
        // Sort all chronologically descending
        allPosts.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        
        let initialList = allPosts.length > 0 ? allPosts : initialMockFeed;

        // Apply decoupled algorithm personalization for 'foryou' feed
        if (currentUser?.id && currentUser.id !== 'guest') {
          try {
            initialList = await interestTracker.rankItems(initialList, currentUser.id);
          } catch (_) {}
        }
        setLivePosts(initialList);
      } catch (err) {
        console.warn("Backend unavailable, loading local feed posts");
        setLivePosts(initialMockFeed);
      } finally {
        setIsLoading(false);
      }
    };
    fetchPosts();
  }, [currentUser?.id]);

  const getActiveFeed = () => {
    // We map backend posts to UI structure
    const mappedPosts = livePosts.map(post => {
      if (post.isSpecialType) {
        // Render Group Deals & Demand Pools specially
        return {
          ...post,
          type: post.postType,
          originalId: post.postType === 'GROUP_DEAL' ? post.dealData.id : post.poolData.id
        };
      }
      
      const name = post.author?.profile ? `${post.author.profile.firstName || ''} ${post.author.profile.lastName || ''}`.trim() : 'Anonymous';
      
      // Compute user-friendly tag
      let displayTag = post.tag;
      if (!displayTag) {
        if (post.postType?.startsWith('BUYER_REQUEST_')) {
          const prop = post.postType.replace('BUYER_REQUEST_', '').toLowerCase();
          displayTag = `LOOKING FOR ${prop.toUpperCase()}`;
        } else if (post.postType?.startsWith('PROPERTY_')) {
          displayTag = post.postType === 'PROPERTY_RENT' ? 'FOR RENT' : 'FOR SALE';
        } else if (post.postType === 'COMMUNITY_QUESTION') {
          displayTag = 'QUESTION';
        } else if (post.postType && post.postType !== 'update') {
          displayTag = post.postType.toUpperCase().replace(/_/g, ' ');
        } else {
          displayTag = 'UPDATE';
        }
      }

      // Compute user-friendly title
      let displayTitle = post.project?.name;
      if (!displayTitle) {
        if (post.postType?.startsWith('BUYER_REQUEST_')) {
          const prop = post.postType.replace('BUYER_REQUEST_', '').toLowerCase();
          displayTitle = `Buyer Request: ${prop.charAt(0).toUpperCase() + prop.slice(1)}`;
        } else if (post.postType?.startsWith('PROPERTY_')) {
          displayTitle = `Property ${post.postType === 'PROPERTY_SELL' ? 'For Sale' : 'For Rent'}`;
        } else if (post.postType && post.postType !== 'update' && post.postType !== 'COMMUNITY_QUESTION') {
          displayTitle = post.postType.replace(/_/g, ' ');
        } else {
          displayTitle = null; // Do not repeat default placeholder titles
        }
      }

      const authorBusiness = post.author?.businesses?.[0]?.business;

      return {
        id: post.id,
        type: post.postType || 'update',
        builder: name || 'Unknown',
        author: name || 'Unknown',
        authorRole: post.author?.role || post.authorRole,
        authorBusinessId: authorBusiness?.id || post.authorBusinessId || null,
        authorBusinessName: authorBusiness?.name || post.authorBusinessName || null,
        isVerified: post.author?.role !== 'buyer',
        time: new Date(post.createdAt).toLocaleDateString(),
        title: displayTitle,
        text: post.content,
        price: post.price,
        location: post.project?.city || 'Pune',
        tag: displayTag,
        // Only attach image if explicitly provided in post.img or post.imageUrl, or if linked to a project
        img: post.img || post.imageUrl || (post.relatedProjectId ? `https://images.unsplash.com/photo-${['1545324418-cc1a3fa10c00', '1486406146926-c627a92ad1ab', '1560250097-0b93528c311a', '1572021335469-31706a17aaef', '1444419988131-046ed4e508c7'][post.id.charCodeAt(0) % 5]}?q=80&w=1200&auto=format&fit=crop` : null),
        authorImg: post.authorImg || post.author?.profile?.avatarUrl || authorBusiness?.logoUrl || 'https://images.unsplash.com/photo-1560250097-0b93528c311a?q=80&w=150',
        community: 'Real Estate Global',
        authorId: post.author?.id || post.authorId,
        relatedProjectId: post.relatedProjectId,
        vehicleId: post.vehicleId,
        likes: (post._count?.likes || 0) + (likedPosts.has(post.id) ? 1 : 0),
        isLiked: likedPosts.has(post.id),
        comments: post._count?.comments || 0,
        beds: post.beds,
        baths: post.baths,
        sqft: post.sqft,
        link: post.link,
        bulkDeal: post.bulkDeal,
        category: post.category
      };
    });

    // Add personalization labels for 'foryou' feed
    const personalizedPosts = mappedPosts.map((p, index) => {
      let label = '';
      if (index === 0) label = '✨ Because you follow Pune';
      else if (index === 1 && p.type?.includes('PROJECT')) label = '🏗️ New project near Hinjewadi';
      else if (p.type?.startsWith('PROPERTY_')) label = '🏠 Properties matching your budget';
      else if (p.type === 'NEWS') label = '📰 Latest property news';
      else if (index === 2) label = '🎥 3BHK walkthrough';
      else if (index === 3) label = '📈 Pune property market update';
      else if (index === 4) label = '🏙️ New metro development';
      else if (index === 5) label = '👨‍💼 Local expert\'s analysis';
      
      return { ...p, personalizationLabel: feedType === 'foryou' ? label : undefined };
    });

    let result = personalizedPosts;
    
    if (feedType === 'following') {
      const followedAuthorIds = new Set(following.filter(f => f.targetType === 'user').map(f => f.targetId));
      const followedBusinessIds = new Set(following.filter(f => f.targetType === 'business').map(f => f.targetId));
      const followedProjectIds = new Set(following.filter(f => f.targetType === 'project').map(f => f.targetId));
      
      result = mappedPosts.filter(p => 
        (p.authorId && followedAuthorIds.has(p.authorId)) || 
        (p.authorBusinessId && followedBusinessIds.has(p.authorBusinessId)) ||
        (p.relatedProjectId && followedProjectIds.has(p.relatedProjectId))
      );
    } else if (feedType === 'communities') {
      const followedCommunityIds = new Set(following.filter(f => f.targetType === 'community').map(f => f.targetId));
      if (followedCommunityIds.size === 0) return []; // No communities joined
      result = mappedPosts;
    }

    if (activeCategory) {
      if (activeCategory === 'Bulk Buy Hub') {
        result = result.filter(p => {
          const cat = getGroupBuyCategory(p);
          if (!cat) return false;
          if (bulkCategoryFilter !== 'all' && cat !== bulkCategoryFilter) return false;
          return true;
        });
      } else if (activeCategory === 'New Projects') {
        result = result.filter(p => p.type?.includes('PROJECT') || p.type === 'GROUP_DEAL');
      } else if (activeCategory === 'New Listings') {
        result = result.filter(p => p.type?.startsWith('PROPERTY_') || p.type === 'GROUP_DEAL');
      } else if (activeCategory === 'Discussions') {
        result = result.filter(p => p.type === 'COMMUNITY_QUESTION');
      } else if (activeCategory === 'Market Updates' || activeCategory === 'Local News') {
        result = result.filter(p => p.type === 'MARKET_UPDATE' || p.type === 'NEWS');
      }
      // For categories that might not have explicit posts, just show everything or mock filter
    }
    
    return result;
  };

  const getGroupBuyCategory = (post: any): 'property' | 'cars' | 'bikes' | null => {
    const isGroupBuy = post.type === 'GROUP_DEAL' || post.type === 'DEMAND_POOL' || Boolean(post.bulkDeal);
    if (!isGroupBuy) return null;

    if (post.category === 'bikes') return 'bikes';
    if (post.category === 'cars') return 'cars';
    if (post.category === 'properties') return 'property';

    if (post.type === 'GROUP_DEAL' && post.dealData) {
      const configStr = String(post.dealData.config || '').toLowerCase();
      const businessCat = String(post.dealData.business?.category || '').toLowerCase();
      if (configStr.startsWith('bike') || configStr.includes('scooter') || configStr.includes('motorcycle') || configStr.includes('2-wheeler')) {
        return 'bikes';
      }
      if (configStr.startsWith('car') || businessCat === 'dealer' || businessCat === 'auto_dealer') {
        return 'cars';
      }
      return 'property';
    }

    if (post.type === 'DEMAND_POOL' && post.poolData) {
      const propType = String(post.poolData.propertyType || '').toLowerCase();
      if (/bike|scooter|two.?wheeler|motorcycle|2-wheeler/.test(propType)) return 'bikes';
      if (/vehicle|car|suv|sedan|hatchback|ev|auto/.test(propType)) return 'cars';
      return 'property';
    }

    return 'property';
  };

  const activeFeed = getActiveFeed();

  return (
    <div className="feed-column">
      
      {/* Discovery Highlights Section */}
      <div style={{ padding: '20px 16px', background: 'var(--bg-main)', borderBottom: '1px solid var(--border-light)' }}>
        <h2 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '4px', color: 'var(--text-primary)' }}>
          What&apos;s happening today
        </h2>
        <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '20px' }}>
          Discover new properties, vehicles, group bulk deals, and market updates.
        </p>

        <div style={{ display: 'flex', gap: '16px', overflowX: 'auto', paddingBottom: '8px', scrollbarWidth: 'none', WebkitOverflowScrolling: 'touch' }} className="hide-scrollbar">
          {[
            { icon: '🏢', label: 'Property Deals', color: '#dcfce7', path: '/groups', navigate: true },
            { icon: '🚗', label: 'Car & Bike Deals', color: '#eff6ff', path: '/bulk-buy', navigate: true },
            { icon: '🤝', label: 'Bulk Buy Hub', color: '#f0fdf4', path: '/bulk-buy', navigate: false },
            { icon: '🏎️', label: 'Dealers & OEMs', color: '#fef3c7', path: '/dealers', navigate: true },
            { icon: '🛠️', label: 'Services', color: '#ede9fe', path: '/services', navigate: true },
            { icon: '⚡', label: 'Auto Calculator', color: '#fae8ff', path: '/vehicle-calculator', navigate: true },
            { icon: '🧮', label: 'Home EMI', color: '#e0f2fe', path: '/calculator', navigate: true },
            { icon: '🏗️', label: 'New Projects', color: '#e0f2fe', path: '/projects', navigate: false },
            { icon: '🏠', label: 'New Listings', color: '#dcfce7', path: '/property', navigate: false },
            { icon: '📈', label: 'Market Updates', color: '#fef3c7', path: '/discover?type=market', navigate: false },
            { icon: '📰', label: 'Local News', color: '#fee2e2', path: '/discover?type=news', navigate: false },
            { icon: '💬', label: 'Discussions', color: '#e0e7ff', path: '/communities', navigate: false },
            { icon: '🏘️', label: 'Communities', color: '#fae8ff', path: '/communities', navigate: true },
            { icon: '✨', label: 'Explore All', color: '#f1f5f9', path: '/discover', navigate: true },
          ].map((item, idx) => (
            <div key={idx} 
              onClick={() => {
                if (item.navigate) {
                  router.push(item.path);
                } else {
                  const nextCategory = activeCategory === item.label ? null : item.label;
                  setActiveCategory(nextCategory);
                  if (item.label === 'Bulk Buy Hub' && nextCategory === 'Bulk Buy Hub') {
                    setBulkCategoryFilter('all');
                  }
                }
              }}
              style={{ 
              display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px',
              minWidth: '76px', cursor: 'pointer', transition: 'all 0.2s ease', 
              opacity: activeCategory && activeCategory !== item.label ? 0.5 : 1,
              transform: activeCategory === item.label ? 'scale(1.05)' : 'scale(1)'
            }}>
              <div style={{ 
                width: '64px', height: '64px', borderRadius: '20px', 
                background: item.color, display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '1.75rem', 
                boxShadow: activeCategory === item.label ? '0 0 0 3px var(--primary-blue), 0 4px 12px rgba(0,0,0,0.1)' : '0 4px 12px rgba(0,0,0,0.05)', 
                border: '1px solid rgba(0,0,0,0.02)'
              }}>
                {item.icon}
              </div>
              <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)', textAlign: 'center', lineHeight: 1.2 }}>
                {item.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Top Feed Toggles */}
      <div style={{
        display: 'flex', borderBottom: '1px solid var(--border-light)', 
        background: 'var(--bg-surface)', position: 'sticky', top: 0, zIndex: 10
      }}>
        <div 
          onClick={() => setFeedType('foryou')}
          style={{ 
            flex: 1, textAlign: 'center', padding: '16px', cursor: 'pointer',
            fontWeight: feedType === 'foryou' ? 700 : 500, color: feedType === 'foryou' ? 'var(--text-primary)' : 'var(--text-secondary)',
            borderBottom: feedType === 'foryou' ? '3px solid var(--primary-blue)' : '3px solid transparent' 
          }}
        >
          For You
        </div>
        <div 
          onClick={() => setFeedType('following')}
          style={{ 
            flex: 1, textAlign: 'center', padding: '16px', cursor: 'pointer',
            fontWeight: feedType === 'following' ? 700 : 500, color: feedType === 'following' ? 'var(--text-primary)' : 'var(--text-secondary)',
            borderBottom: feedType === 'following' ? '3px solid var(--primary-blue)' : '3px solid transparent' 
          }}
        >
          Following
        </div>
        <div 
          onClick={() => setFeedType('communities')}
          style={{ 
            flex: 1, textAlign: 'center', padding: '16px', cursor: 'pointer',
            fontWeight: feedType === 'communities' ? 700 : 500, color: feedType === 'communities' ? 'var(--text-primary)' : 'var(--text-secondary)',
            borderBottom: feedType === 'communities' ? '3px solid var(--primary-blue)' : '3px solid transparent' 
          }}
        >
          Communities
        </div>
      </div>
      
      {/* Business Owner CTA */}
      {currentUser?.role !== 'buyer' && (
        <div 
          onClick={() => router.push('/profile/businesses')}
          style={{ 
            background: 'var(--bg-surface)', 
            padding: '16px', margin: '16px', borderRadius: 'var(--radius-lg)', 
            border: '1px solid var(--border-medium)', cursor: 'pointer',
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            boxShadow: '0 2px 4px rgba(0,0,0,0.02)'
          }}
        >
          <div>
            <h3 style={{ fontSize: '1.05rem', margin: '0 0 4px', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 6 }}>
              <Building size={16} /> Are you a Business Owner?
            </h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', margin: 0 }}>
              Create your free Business Profile today and reach more clients.
            </p>
          </div>
          <div style={{ border: '1px solid var(--border-medium)', color: 'var(--text-primary)', padding: '6px 12px', borderRadius: 'var(--radius-md)', fontSize: '0.85rem', fontWeight: 600 }}>
            Add Business
          </div>
        </div>
      )}

      {feedType === 'communities' && (
        <>
          <div style={{ padding: '16px', background: 'var(--bg-surface)', borderBottom: '1px solid var(--border-light)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <h3 style={{ fontSize: '1rem', margin: 0 }}>Your Communities</h3>
              <button onClick={() => router.push('/communities')} style={{ background: 'none', border: 'none', color: 'var(--primary-blue)', fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer' }}>Explore</button>
            </div>
            <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', scrollbarWidth: 'none', paddingBottom: '4px' }}>
              <button className="tag" style={{ background: 'var(--primary-blue)', color: 'white', border: 'none' }}>All</button>
              {following.filter(f => f.targetType === 'community').map(f => {
                const commName = require('../../data/mock_communities').mockCommunities.find((c: any) => c.id === f.targetId)?.name || 'Community';
                return <button key={f.targetId} className="tag">{commName}</button>;
              })}
            </div>
          </div>
          
          <div style={{ padding: '16px', display: 'flex', gap: '12px', background: 'var(--bg-main)' }}>
            <img src={currentUser?.avatar_url || ''} style={{ width: 40, height: 40, borderRadius: '50%', background: 'var(--border-medium)', flexShrink: 0, objectFit: 'cover' }} alt="Avatar" />
            <input 
              type="text" 
              placeholder="Ask a question or share an update... (Press Enter to post)" 
              value={questionText}
              onChange={(e) => setQuestionText(e.target.value)}
              onKeyDown={handleAskQuestion}
              style={{ flex: 1, background: 'var(--bg-surface)', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-full)', padding: '0 16px', outline: 'none' }} 
            />
          </div>

        </>
      )}

      {activeCategory === 'Bulk Buy Hub' && (
        <div style={{
          padding: '14px 16px',
          background: '#f0fdf4',
          borderBottom: '1px solid #bbf7d0',
          display: 'flex',
          flexDirection: 'column',
          gap: '10px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '0.95rem', fontWeight: 700, color: '#166534' }}>
                🤝 Bulk Buy Hub — Group Buy Options Only
              </span>
              <span style={{
                fontSize: '0.75rem',
                fontWeight: 700,
                padding: '2px 8px',
                borderRadius: '999px',
                background: '#dcfce7',
                color: '#15803d',
                border: '1px solid #86efac'
              }}>
                {activeFeed.length} {activeFeed.length === 1 ? 'deal' : 'deals'}
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                setActiveCategory(null);
                setBulkCategoryFilter('all');
              }}
              style={{
                background: '#ffffff',
                border: '1px solid #cbd5e1',
                borderRadius: '999px',
                padding: '4px 12px',
                fontSize: '0.78rem',
                fontWeight: 600,
                color: '#334155',
                cursor: 'pointer'
              }}
            >
              Show All Feed ✕
            </button>
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {[
              { id: 'all' as const, label: 'All Categories' },
              { id: 'property' as const, label: '🏠 Properties' },
              { id: 'cars' as const, label: '🚗 Cars & SUVs' },
              { id: 'bikes' as const, label: '🏍️ Bikes & EV' },
            ].map((sub) => {
              const isSelected = bulkCategoryFilter === sub.id;
              return (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => setBulkCategoryFilter(sub.id)}
                  style={{
                    padding: '6px 12px',
                    borderRadius: '999px',
                    fontSize: '0.8rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    border: isSelected ? '1px solid #16a34a' : '1px solid #d1fae5',
                    background: isSelected ? '#16a34a' : '#ffffff',
                    color: isSelected ? '#ffffff' : '#166534',
                    transition: 'all 0.15s ease'
                  }}
                >
                  {sub.label}
                </button>
              );
            })}
          </div>
        </div>
      )}

          {activeFeed.length === 0 ? (
            <div style={{ padding: '40px 20px', textAlign: 'center', background: 'var(--bg-surface)', borderBottom: '1px solid var(--border-light)' }}>
              <div style={{ fontSize: '2rem', marginBottom: '8px' }}>🤝</div>
              <div style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '6px' }}>
                {activeCategory === 'Bulk Buy Hub' ? 'No group buy deals found in this category' : 'No matching posts in feed'}
              </div>
              <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginBottom: '16px' }}>
                {activeCategory === 'Bulk Buy Hub'
                  ? 'Try another category pill above or reset to view all feed updates.'
                  : 'Try switching feed tabs or clearing the active filter.'}
              </p>
              {activeCategory && (
                <button
                  type="button"
                  onClick={() => {
                    if (activeCategory === 'Bulk Buy Hub' && bulkCategoryFilter !== 'all') {
                      setBulkCategoryFilter('all');
                    } else {
                      setActiveCategory(null);
                    }
                  }}
                  style={{
                    padding: '8px 16px',
                    borderRadius: '999px',
                    border: 'none',
                    background: 'var(--primary-blue)',
                    color: '#ffffff',
                    fontSize: '0.85rem',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  {activeCategory === 'Bulk Buy Hub' && bulkCategoryFilter !== 'all' ? 'View All Group Buy Categories' : 'Reset Filter'}
                </button>
              )}
            </div>
          ) : (
            activeFeed.map((post, index) => (
            <React.Fragment key={post.id}>
              <PostCard 
                post={post}
                feedType={feedType}
                currentUser={currentUser}
                commentText={typeof commentText === 'string' ? commentText : (commentText[post.id] || '')}
                setCommentText={setCommentText}
                activeCommentPostId={activeCommentPostId}
                postComments={postComments}
                toggleSave={toggleSave}
                savedPosts={savedPosts}
                likedPosts={likedPosts}
                toggleLike={toggleLike}
                toggleComments={toggleComments}
                handleShare={handleShare}
                submitComment={submitComment}
                handlePostComment={(id: string, e: any) => {
                  if(e.key === 'Enter') submitComment(id);
                }}
              />
              {index < activeFeed.length - 1 && (
                <div style={{ height: '12px', background: 'var(--bg-main)', width: '100%' }} />
              )}
            </React.Fragment>
          ))
          )}

      {/* Car & Bike Bulk Buy Automotive Feature Banner */}
      <div 
        onClick={() => router.push('/bulk-buy')}
        style={{ 
          background: 'linear-gradient(135deg, #1e293b, #0f172a)', 
          color: 'white', padding: '18px 20px', margin: '16px', borderRadius: 'var(--radius-lg, 16px)', 
          cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          boxShadow: '0 4px 16px rgba(15, 23, 42, 0.15)'
        }}
      >
        <div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: 'rgba(59, 130, 246, 0.25)', padding: '2px 8px', borderRadius: 999, fontSize: '0.72rem', fontWeight: 700, color: '#93c5fd', marginBottom: 6 }}>
            🚗 NEW: AUTOMOTIVE SOCIAL DESK
          </div>
          <h3 style={{ fontSize: '1.1rem', margin: '0 0 4px', fontWeight: 800, color: 'white', display: 'flex', alignItems: 'center', gap: 8 }}>
            Car & Bike Bulk Buy Pools
          </h3>
          <p style={{ fontSize: '0.84rem', color: '#94a3b8', margin: 0, lineHeight: 1.4 }}>
            Join real buyers for Thar Roxx, Curvv EV & Hunter 350. Save up to ₹1.64 Lakh.
          </p>
        </div>
        <div style={{ background: 'var(--primary-blue, #2563eb)', color: 'white', padding: '8px 14px', borderRadius: 10, fontSize: '0.85rem', fontWeight: 700, whiteSpace: 'nowrap' }}>
          Explore Deals →
        </div>
      </div>

      {/* Services Promo Banner */}
      <div 
        onClick={() => router.push('/services')}
        style={{ 
          background: 'linear-gradient(135deg, #f0f9ff, #e0f2fe)', 
          padding: '16px', margin: '16px', borderRadius: 'var(--radius-lg)', 
          border: '1px solid #bae6fd', cursor: 'pointer',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center'
        }}
      >
        <div>
          <h3 style={{ fontSize: '1.05rem', margin: '0 0 4px', color: 'var(--primary-blue)', display: 'flex', alignItems: 'center', gap: 6 }}>
            Explore Services Marketplace
          </h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', margin: 0 }}>
            Find Home Loans, Interior Designers, and Legal help.
          </p>
        </div>
        <div style={{ background: 'var(--primary-blue)', color: 'white', padding: '6px 12px', borderRadius: 'var(--radius-md)', fontSize: '0.85rem', fontWeight: 600 }}>
          View All
        </div>
      </div>
    </div>
  );
};

const MoreHorizontalIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="1"></circle><circle cx="19" cy="12" r="1"></circle><circle cx="5" cy="12" r="1"></circle>
  </svg>
);

export default BuyerDashboard;
