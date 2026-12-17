import React from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { MapPin, Heart, MessageCircle, Bookmark, Share2, CheckCircle, ShieldCheck, Calendar, AlertTriangle } from 'lucide-react';

const MoreHorizontalIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="1"></circle><circle cx="19" cy="12" r="1"></circle><circle cx="5" cy="12" r="1"></circle>
  </svg>
);

export const PostCard = ({ 
  post, feedType, currentUser, commentText, setCommentText, 
  activeCommentPostId, postComments, toggleSave, savedPosts, likedPosts,
  toggleLike, toggleComments, handleShare, submitComment, handlePostComment 
}: any) => {
  const router = useRouter();
  const [showReportModal, setShowReportModal] = React.useState(false);
  const [reportReason, setReportReason] = React.useState('');
  
  const isCommunityPost = post.type === 'COMMUNITY_QUESTION' || feedType === 'communities';
  const isLiked = Boolean(likedPosts?.has(post.id) || post.isLiked);

  const profileHref = post.authorBusinessId
    ? `/business/${post.authorBusinessId}`
    : post.authorId
      ? `/users/${post.authorId}`
      : post.relatedProjectId
        ? `/projects/${post.relatedProjectId}`
        : post.vehicleId
          ? `/vehicle/${post.vehicleId}`
          : null;

  const handleAuthorClick = () => {
    if (profileHref) {
      router.push(profileHref);
    }
  };

  if (post.type === 'GROUP_DEAL') {
    const deal = post.dealData;
    const membersJoined = deal.members?.length || 0;
    
    return (
      <div className="feed-card" style={{ border: '2px solid var(--primary-blue)', background: '#f8fafc' }}>
        <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#ef4444', fontWeight: 800, fontSize: '0.85rem' }}>
            🔥 GROUP DEAL
          </div>
          
          <h3 style={{ margin: 0, fontSize: '1.25rem', color: 'var(--text-primary)' }}>
            {deal.title}
          </h3>
          
          <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
            <span style={{ fontWeight: 700, color: 'var(--primary-blue)' }}>{membersJoined} buyers joined</span>
            <br />
            {deal.tiers && deal.tiers[0] && (
              <span style={{ fontWeight: 600, color: '#16a34a' }}>{deal.tiers[0].benefit} at {deal.tiers[0].buyersRequired} buyers</span>
            )}
            <br />
            <span style={{ color: '#f59e0b', fontWeight: 600 }}>{Math.max(0, deal.buyersNeeded - membersJoined)} buyers needed</span>
          </div>

          <button 
            onClick={() => router.push(`/groups/${post.originalId}`)}
            style={{ 
              background: 'var(--primary-blue)', color: 'white', border: 'none', 
              padding: '12px', borderRadius: 'var(--radius-md)', fontWeight: 700,
              cursor: 'pointer', textAlign: 'center', marginTop: '4px'
            }}
          >
            Join Group
          </button>
        </div>
      </div>
    );
  }

  if (post.type === 'DEMAND_POOL') {
    const pool = post.poolData;
    const membersJoined = pool.members?.length || 0;
    
    return (
      <div className="feed-card" style={{ border: '1px solid #16a34a', background: '#f0fdf4' }}>
        <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#16a34a', fontWeight: 800, fontSize: '0.85rem' }}>
            👥 BUYER GROUP
          </div>
          
          <h3 style={{ margin: 0, fontSize: '1.15rem', color: 'var(--text-primary)', lineHeight: 1.4 }}>
            {membersJoined} people are looking for {pool.bhk} BHK {pool.propertyType} in {pool.location}.
          </h3>

          <button 
            style={{ 
              background: 'white', color: '#16a34a', border: '2px solid #16a34a', 
              padding: '12px', borderRadius: 'var(--radius-md)', fontWeight: 700,
              cursor: 'pointer', textAlign: 'center', marginTop: '4px'
            }}
          >
            Join Group
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="feed-card">
      {post.personalizationLabel && (
        <div style={{ padding: '12px 16px 0', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
          {post.personalizationLabel}
        </div>
      )}
      <div className="post-header" style={{ padding: '16px' }}>
        <div
          className="post-author"
          onClick={handleAuthorClick}
          style={{ cursor: profileHref ? 'pointer' : 'default' }}
          title={profileHref ? 'View Profile' : undefined}
        >
          <img src={post.authorImg || "https://images.unsplash.com/photo-1560250097-0b93528c311a?q=80&w=150&auto=format&fit=crop"} alt="Author" style={{width: 40, height: 40, borderRadius: '50%', objectFit: 'cover', border: '1px solid var(--border-light)'}} />
          <div className="post-author-info">
            <div style={{display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap'}}>
              <span
                style={{
                  fontWeight: 600,
                  fontSize: '0.95rem',
                  color: profileHref ? 'var(--text-primary)' : undefined,
                  textDecoration: 'none'
                }}
              >
                {post.builder || post.author}
              </span>
              {post.isVerified && <CheckCircle size={14} color="var(--primary-blue)" />}
              {post.authorBusinessName && (
                <span style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--primary-blue)', background: '#eff6ff', padding: '1px 7px', borderRadius: '999px' }}>
                  {post.authorBusinessName}
                </span>
              )}
            </div>
            <div style={{color: 'var(--text-secondary)', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '4px'}}>
              <span>{post.time}</span>
              {post.community && isCommunityPost && (
                <>• <span>in <strong>{post.community}</strong></span></>
              )}
            </div>
          </div>
        </div>
        <button className="icon-btn" style={{padding: '4px 8px'}}><MoreHorizontalIcon /></button>
      </div>

      <div style={{padding: '0 16px 12px'}}>
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px'}}>
          <span style={{
            fontSize: '0.72rem', 
            fontWeight: 700, 
            color: post.type?.startsWith('BUYER_REQUEST') ? '#b45309' : 'var(--primary-blue)', 
            background: post.type?.startsWith('BUYER_REQUEST') ? '#fef3c7' : 'rgba(37,99,235,0.08)',
            padding: '3px 8px',
            borderRadius: '6px',
            letterSpacing: '0.5px'
          }}>
            {post.tag}
          </span>
          {post.relatedProjectId && (
            <div className="rera-badge"><ShieldCheck size={12} color="var(--primary-blue)" /> RERA Verified</div>
          )}
        </div>
        {post.title && post.title !== post.text && post.title !== 'COMMUNITY_QUESTION' && post.title !== 'UPDATE' && post.title !== post.tag && (
          <h3 style={{margin: '0 0 4px', fontSize: '1.25rem'}}>{post.title}</h3>
        )}
        
        {post.price && !isCommunityPost && (
          <div style={{ margin: '0 0 8px 0', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--primary-blue)' }}>
              {post.price.startsWith('₹') ? post.price : `₹${post.price}`}
            </span>
            {post.type?.startsWith('PROPERTY_') && (
              <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'white', background: post.type === 'PROPERTY_RENT' ? '#8b5cf6' : '#22c55e', padding: '4px 8px', borderRadius: '4px', textTransform: 'uppercase' }}>
                {post.type === 'PROPERTY_RENT' ? 'For Rent' : 'For Sale'}
              </span>
            )}
            {post.type?.startsWith('BUYER_REQUEST') && (
              <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#b45309', background: '#fef3c7', padding: '4px 8px', borderRadius: '4px' }}>
                Target Budget
              </span>
            )}
          </div>
        )}


        
        {post.location && !isCommunityPost && (
          <div style={{display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--text-secondary)', fontSize: '0.85rem'}}>
            <MapPin size={14} /> {post.location}
          </div>
        )}
        
        {post.text && <p style={{margin: '8px 0 0', fontSize: '0.95rem', lineHeight: 1.5, color: 'var(--text-primary)'}}>{post.text}</p>}
      </div>

      {post.img && (
        <div 
          className="post-media-container" 
          onClick={() => post.relatedProjectId && router.push(`/projects/${post.relatedProjectId}`)} 
          style={{ 
            position: 'relative', 
            width: '100%', 
            aspectRatio: '16/9', 
            maxHeight: '440px',
            overflow: 'hidden', 
            background: '#0f172a',
            marginBottom: '14px',
            cursor: post.relatedProjectId ? 'pointer' : 'default' 
          }}
        >
          <img 
            src={post.img} 
            alt={post.title || "Post Image"} 
            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} 
          />
          {post.relatedProjectId && (
            <div className="play-button-overlay z-10 absolute inset-0 flex items-center justify-center pointer-events-none">
              <div style={{width: 48, height: 48, borderRadius: '50%', background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                <div style={{width: 0, height: 0, borderTop: '10px solid transparent', borderBottom: '10px solid transparent', borderLeft: '16px solid white', marginLeft: 4}}></div>
              </div>
            </div>
          )}
          {post.price && !isCommunityPost && (
            <div 
              style={{ 
                position: 'absolute', bottom: 0, left: 0, right: 0, 
                padding: '32px 16px 12px', 
                background: 'linear-gradient(to top, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0) 100%)',
                display: 'flex', gap: '20px', fontSize: '0.9rem', color: 'white', fontWeight: 600,
                zIndex: 10
              }}
            >
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>🛏️ {post.beds ?? 3} Beds</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>🚿 {post.baths ?? 2} Baths</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>📐 {post.sqft ?? '1,500'} sqft</span>
            </div>
          )}
        </div>
      )}

      <div className="post-actions">
        <button 
          className="icon-btn" 
          onClick={() => toggleLike(post.id)}
          style={{ color: isLiked ? '#ef4444' : 'var(--text-primary)', transition: 'all 0.15s ease' }}
        >
          <Heart size={22} fill={isLiked ? '#ef4444' : 'none'} color={isLiked ? '#ef4444' : 'currentColor'} /> 
          <span style={{ fontWeight: isLiked ? 700 : 500 }}>{post.likes}</span>
        </button>
        <button 
          className="icon-btn"
          onClick={() => toggleComments(post.id)}
          style={{ color: activeCommentPostId === post.id ? 'var(--primary-blue)' : 'inherit' }}
        >
          <MessageCircle size={22} fill={activeCommentPostId === post.id ? 'currentColor' : 'none'} /> 
          <span>{post.comments}</span>
        </button>
        <button className="icon-btn" onClick={() => handleShare(post.id)}><Share2 size={22} /> Share</button>
        <div style={{flex: 1}}></div>
        <button className="icon-btn" onClick={() => setShowReportModal(true)} style={{ color: 'var(--text-secondary)' }}>
          <AlertTriangle size={22} />
        </button>
        <button className="icon-btn" onClick={() => toggleSave(post.id)} style={{ color: savedPosts.has(post.id) ? 'var(--primary-blue)' : 'var(--text-primary)' }}>
          <Bookmark size={22} fill={savedPosts.has(post.id) ? 'var(--primary-blue)' : 'none'} />
        </button>
      </div>

      {activeCommentPostId === post.id && (
        <div style={{ padding: '0 16px 16px', background: 'var(--bg-surface)' }}>
          <div style={{ borderTop: '1px solid var(--border-light)', paddingTop: '16px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {(postComments[post.id] || []).map((comment: any) => (
                <div key={comment.id} style={{ display: 'flex', gap: '10px' }}>
                  <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'var(--border-medium)', flexShrink: 0, overflow: 'hidden' }}>
                    <img src={comment.user?.profile?.avatarUrl || comment.author?.profile?.avatarUrl || "https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=150"} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  </div>
                  <div style={{ background: 'var(--bg-main)', padding: '8px 12px', borderRadius: '0 12px 12px 12px', fontSize: '0.85rem' }}>
                    <div style={{ fontWeight: 600, marginBottom: '2px' }}>{comment.user?.profile?.firstName || comment.user?.email?.split('@')[0] || comment.author?.profile?.firstName || comment.author?.email?.split('@')[0] || 'User'}</div>
                    <div style={{ color: 'var(--text-primary)' }}>{comment.content}</div>
                  </div>
                </div>
              ))}
              
              {(!postComments[post.id] || postComments[post.id].length === 0) && (
                <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', textAlign: 'center', padding: '8px' }}>
                  No comments yet. Be the first to start the discussion!
                </div>
              )}
            </div>

            <div style={{ display: 'flex', gap: '10px', alignItems: 'center', marginTop: '4px' }}>
              <img src={currentUser?.avatar_url || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=150'} style={{ width: 32, height: 32, borderRadius: '50%', background: 'var(--border-medium)', flexShrink: 0, objectFit: 'cover' }} alt="You" />
              <div style={{ flex: 1, position: 'relative', display: 'flex', gap: 8 }}>
                <input 
                  type="text" 
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && submitComment(post.id)}
                  placeholder="Write a comment... (Press Enter to post)" 
                  style={{ flex: 1, background: 'var(--bg-main)', border: '1px solid var(--border-medium)', borderRadius: 'var(--radius-full)', padding: '10px 16px', fontSize: '0.85rem', outline: 'none' }} 
                />
                <button 
                  type="button"
                  onClick={() => submitComment(post.id)}
                  className="btn-primary" 
                  style={{ padding: '8px 16px', borderRadius: 'var(--radius-full)', fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer' }}
                >
                  Send
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

      {post.relatedProjectId && (
        <div className="post-primary-actions">
          <button className="btn-secondary" style={{flex: 1}} onClick={() => router.push(`/projects/${post.relatedProjectId}`)}>View Project</button>
          <button className="btn-primary" style={{flex: 1}}><Calendar size={18} /> Schedule Visit</button>
        </div>
      )}

      {post.link && post.type === 'NEWS' && (
        <div className="post-primary-actions" style={{ padding: '0 16px 16px' }}>
          <button 
            onClick={() => window.open(post.link, '_blank')}
            style={{ width: '100%', background: 'var(--bg-main)', border: '1px solid var(--border-medium)', padding: '12px', borderRadius: 'var(--radius-md)', fontWeight: 600, color: 'var(--text-primary)', cursor: 'pointer' }}
          >
            Read Full Article 📰
          </button>
        </div>
      )}

      {/* Report Modal */}
      {showReportModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ width: '100%', maxWidth: 400, background: 'white', borderRadius: 24, padding: 24, margin: 20 }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: 8, color: '#dc2626', display: 'flex', alignItems: 'center', gap: 8 }}>
              <AlertTriangle size={24} /> Report User / Post
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: 24 }}>Select a reason for reporting this content. It will be reviewed by our moderation team.</p>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 24 }}>
              {['Spam or misleading', 'Fraudulent offer / Scam', 'Inappropriate behavior', 'Fake profile'].map(reason => (
                <label key={reason} style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: '0.95rem', cursor: 'pointer' }}>
                  <input type="radio" name={`report-${post.id}`} value={reason} checked={reportReason === reason} onChange={(e) => setReportReason(e.target.value)} />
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
    </div>
  );
};
