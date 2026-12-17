import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, MapPin, Star, ShieldCheck, Calendar, Building2, Layers, Download, CheckCircle, MessageCircle, Heart, MoreHorizontal, AlertCircle } from 'lucide-react';
import SiteVisitBooking from '../buyer/SiteVisitBooking';

const ProjectProfile = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('Overview');
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);

  // Discussion and replies state
  const [discussionLikes, setDiscussionLikes] = useState({ 'd1': 12, 'd2': 5 });
  const [likedDiscussions, setLikedDiscussions] = useState(new Set());
  const [activeReplyId, setActiveReplyId] = useState(null);
  const [replyInputs, setReplyInputs] = useState({});
  const [discussionReplies, setDiscussionReplies] = useState({
    'd1': [
      {
        id: 'r1',
        isBuilder: true,
        author: 'Aura Developers',
        badge: 'Builder Response',
        text: 'Yes, Global International Academy is just 2.5 km away and provides bus service to this project. We have tied up with them for priority admissions for residents.'
      }
    ],
    'd2': []
  });

  const toggleDiscussionLike = (id) => {
    const isLiked = likedDiscussions.has(id);
    setLikedDiscussions(prev => {
      const next = new Set(prev);
      if (isLiked) next.delete(id);
      else next.add(id);
      return next;
    });
    setDiscussionLikes(prev => ({
      ...prev,
      [id]: isLiked ? Math.max(0, (prev[id] || 1) - 1) : (prev[id] || 0) + 1
    }));
  };

  const handleAddReply = (discussionId) => {
    const text = (replyInputs[discussionId] || '').trim();
    if (!text) return;
    const newReply = {
      id: `rep_${Date.now()}`,
      isBuilder: false,
      author: 'You',
      text
    };
    setDiscussionReplies(prev => ({
      ...prev,
      [discussionId]: [...(prev[discussionId] || []), newReply]
    }));
    setReplyInputs(prev => ({ ...prev, [discussionId]: '' }));
    setActiveReplyId(null);
  };

  const tabs = ['Overview', 'Photos (12)', 'Videos', 'Floor Plans', 'Amenities', 'Inventory', 'Updates (4)', 'Reviews', 'Discussion'];

  return (
    <div className="feed-column" style={{ background: 'var(--bg-main)' }}>
      
      <SiteVisitBooking 
        isOpen={isBookingModalOpen} 
        onClose={() => setIsBookingModalOpen(false)} 
        projectName="Skyline Heights" 
      />

      {/* Back button overlay for mobile */}
      <button 
        onClick={() => navigate(-1)}
        style={{
          position: 'absolute', top: 16, left: 16, zIndex: 60,
          background: 'rgba(255,255,255,0.8)', backdropFilter: 'blur(4px)',
          border: 'none', borderRadius: '50%', width: 40, height: 40,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          cursor: 'pointer', boxShadow: 'var(--shadow-sm)'
        }}
      >
        <ChevronLeft size={24} />
      </button>

      <img src="/dummy/prop1.jpg" alt="Skyline Heights" className="project-header-img" />
      
      <div className="project-title-container">
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start'}}>
          <div>
            <h1 style={{fontSize: '1.75rem', marginBottom: '4px'}}>Skyline Heights</h1>
            <div style={{display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '8px'}}>
              <MapPin size={16} /> Pune, Maharashtra
              <span style={{display: 'flex', alignItems: 'center', gap: 4, color: '#eab308'}}><Star size={14} fill="currentColor"/> 4.8 (124 Reviews)</span>
            </div>
          </div>
          <div className="rera-badge" style={{background: 'var(--bg-main)', color: 'var(--text-primary)', border: '1px solid var(--border-medium)', padding: '6px 10px'}}>
            <ShieldCheck size={14} color="var(--primary-blue)" /> RERA Verified
          </div>
        </div>

        <div style={{fontSize: '1.25rem', fontWeight: 700, color: 'var(--primary-blue)', margin: '12px 0'}}>
          ₹85L - ₹1.45Cr
        </div>

        <div className="post-primary-actions" style={{padding: '16px 0 0', gap: '16px'}}>
          <button className="btn-secondary" style={{flex: 0.5}}>Follow</button>
          <button className="btn-primary" style={{flex: 1}} onClick={() => setIsBookingModalOpen(true)}><Calendar size={18} /> Schedule Site Visit</button>
        </div>
      </div>

      <div className="project-tabs">
        {tabs.map(tab => (
          <div 
            key={tab} 
            className={`project-tab ${activeTab === tab ? 'active' : ''}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab}
          </div>
        ))}
      </div>

      {activeTab === 'Overview' && (
        <div style={{padding: '24px 0', background: 'var(--bg-surface)'}}>
          <h3 style={{padding: '0 16px', marginBottom: '16px'}}>Project Information</h3>
          <div className="project-stats-grid">
            <div className="stat-box">
              <span className="stat-label">Builder</span>
              <span className="stat-value" style={{display: 'flex', alignItems: 'center', gap: 4}}><Building2 size={16}/> Aura Developers</span>
            </div>
            <div className="stat-box">
              <span className="stat-label">Configuration</span>
              <span className="stat-value"><Layers size={16} style={{display: 'inline', marginRight: 4, verticalAlign: 'text-bottom'}}/>2 / 3 / 4 BHK</span>
            </div>
            <div className="stat-box">
              <span className="stat-label">Carpet Area</span>
              <span className="stat-value">850 - 1,400 sq.ft.</span>
            </div>
            <div className="stat-box">
              <span className="stat-label">Possession</span>
              <span className="stat-value">Dec 2027</span>
            </div>
            <div className="stat-box">
              <span className="stat-label">Status</span>
              <span className="stat-value" style={{color: 'var(--primary-blue)'}}>Under Construction</span>
            </div>
            <div className="stat-box">
              <span className="stat-label">Total Units</span>
              <span className="stat-value">240 (45 Available)</span>
            </div>
            <div className="stat-box" style={{gridColumn: '1 / -1'}}>
              <span className="stat-label">RERA Number</span>
              <span className="stat-value">P52100028912</span>
            </div>
          </div>
          
          <div style={{padding: '24px 16px'}}>
            <button className="btn-secondary" style={{width: '100%', justifyContent: 'center'}}><Download size={18}/> Download Brochure</button>
          </div>
        </div>
      )}

      {activeTab === 'Discussion' && (
        <div style={{padding: '24px 16px', background: 'var(--bg-surface)'}}>
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px'}}>
            <h3 style={{margin: 0}}>Community Q&A</h3>
            <button className="btn-secondary" style={{padding: '6px 12px', fontSize: '0.85rem'}}>Ask Question</button>
          </div>
          
          {/* Discussion Item 1 */}
          <div style={{borderBottom: '1px solid var(--border-light)', paddingBottom: '24px', marginBottom: '24px'}}>
            <div style={{display: 'flex', justifyContent: 'space-between'}}>
              <div style={{display: 'flex', gap: '12px', alignItems: 'flex-start'}}>
                <div style={{width: 36, height: 36, borderRadius: '50%', background: '#f3f4f6', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold'}}>M</div>
                <div>
                  <h4 style={{margin: '0 0 4px', fontSize: '0.95rem'}}>Manish Sharma</h4>
                  <span style={{fontSize: '0.75rem', color: 'var(--text-secondary)'}}>Asked 2 days ago</span>
                  <p style={{margin: '8px 0', fontSize: '0.95rem', lineHeight: 1.4}}>Is there any reputed international school nearby for my 10-year-old?</p>
                </div>
              </div>
              <button className="icon-btn" style={{padding: 0}}><MoreHorizontal size={18} /></button>
            </div>
            
            <div style={{marginLeft: '48px'}}>
              <div style={{display: 'flex', gap: '16px', marginBottom: '16px'}}>
                <button 
                  className="icon-btn"
                  onClick={() => toggleDiscussionLike('d1')}
                  style={{ color: likedDiscussions.has('d1') ? '#ef4444' : 'inherit' }}
                >
                  <Heart size={16} fill={likedDiscussions.has('d1') ? '#ef4444' : 'none'} color={likedDiscussions.has('d1') ? '#ef4444' : 'currentColor'} /> 
                  {discussionLikes['d1']}
                </button>
                <button 
                  className="icon-btn"
                  onClick={() => setActiveReplyId(activeReplyId === 'd1' ? null : 'd1')}
                  style={{ color: activeReplyId === 'd1' ? 'var(--primary-blue)' : 'inherit' }}
                >
                  <MessageCircle size={16} fill={activeReplyId === 'd1' ? 'var(--primary-blue)' : 'none'} /> 
                  {discussionReplies['d1']?.length || 0} Replies
                </button>
              </div>
              
              {/* Replies Thread */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {discussionReplies['d1']?.map(r => (
                  <div key={r.id} style={{background: 'var(--bg-main)', padding: '14px', borderRadius: 'var(--radius-md)', borderLeft: r.isBuilder ? '3px solid var(--primary-blue)' : '3px solid #94a3b8'}}>
                    <div style={{display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '6px'}}>
                      {r.isBuilder && <span style={{background: 'var(--primary-blue)', color: 'white', padding: '2px 6px', borderRadius: '4px', fontSize: '0.7rem', fontWeight: 600}}>Builder Response</span>}
                      <span style={{fontWeight: 600, fontSize: '0.85rem'}}>{r.author}</span>
                    </div>
                    <p style={{margin: 0, fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.4}}>{r.text}</p>
                  </div>
                ))}
              </div>

              {/* Reply Input Box */}
              {activeReplyId === 'd1' && (
                <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
                  <input 
                    type="text" 
                    placeholder="Write a reply..."
                    value={replyInputs['d1'] || ''}
                    onChange={(e) => setReplyInputs(prev => ({ ...prev, 'd1': e.target.value }))}
                    onKeyDown={(e) => e.key === 'Enter' && handleAddReply('d1')}
                    style={{ flex: 1, padding: '8px 12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-medium)', fontSize: '0.85rem', outline: 'none' }}
                  />
                  <button className="btn-primary" style={{ padding: '8px 14px', fontSize: '0.85rem' }} onClick={() => handleAddReply('d1')}>Reply</button>
                </div>
              )}
            </div>
          </div>

          {/* Discussion Item 2 */}
          <div style={{paddingBottom: '12px'}}>
            <div style={{display: 'flex', justifyContent: 'space-between'}}>
              <div style={{display: 'flex', gap: '12px', alignItems: 'flex-start'}}>
                <div style={{width: 36, height: 36, borderRadius: '50%', background: '#f3f4f6', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold'}}>R</div>
                <div>
                  <div style={{display: 'flex', alignItems: 'center', gap: '8px'}}>
                    <h4 style={{margin: '0 0 4px', fontSize: '0.95rem'}}>Rahul K.</h4>
                    <span className="rera-badge" style={{background: '#e0f2fe', color: '#0369a1', border: 'none', padding: '2px 6px', marginTop: '-4px'}}><CheckCircle size={10}/> Verified Resident</span>
                  </div>
                  <span style={{fontSize: '0.75rem', color: 'var(--text-secondary)'}}>Asked 1 week ago</span>
                  <p style={{margin: '8px 0', fontSize: '0.95rem', lineHeight: 1.4}}>Are the internal walls AAC blocks or red bricks?</p>
                </div>
              </div>
              <button className="icon-btn" style={{padding: 0}}><MoreHorizontal size={18} /></button>
            </div>
            
            <div style={{marginLeft: '48px'}}>
              <div style={{display: 'flex', gap: '16px'}}>
                <button 
                  className="icon-btn"
                  onClick={() => toggleDiscussionLike('d2')}
                  style={{ color: likedDiscussions.has('d2') ? '#ef4444' : 'inherit' }}
                >
                  <Heart size={16} fill={likedDiscussions.has('d2') ? '#ef4444' : 'none'} color={likedDiscussions.has('d2') ? '#ef4444' : 'currentColor'} /> 
                  {discussionLikes['d2']}
                </button>
                <button 
                  className="icon-btn"
                  onClick={() => setActiveReplyId(activeReplyId === 'd2' ? null : 'd2')}
                  style={{ color: activeReplyId === 'd2' ? 'var(--primary-blue)' : 'inherit' }}
                >
                  <MessageCircle size={16} fill={activeReplyId === 'd2' ? 'var(--primary-blue)' : 'none'} /> 
                  {discussionReplies['d2']?.length ? `${discussionReplies['d2'].length} Replies` : 'Reply'}
                </button>
              </div>

              {/* Replies Thread */}
              {discussionReplies['d2']?.length > 0 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 12 }}>
                  {discussionReplies['d2'].map(r => (
                    <div key={r.id} style={{background: 'var(--bg-main)', padding: '14px', borderRadius: 'var(--radius-md)', borderLeft: '3px solid #94a3b8'}}>
                      <span style={{fontWeight: 600, fontSize: '0.85rem'}}>{r.author}</span>
                      <p style={{margin: '4px 0 0', fontSize: '0.9rem', color: 'var(--text-secondary)'}}>{r.text}</p>
                    </div>
                  ))}
                </div>
              )}

              {/* Reply Input Box */}
              {activeReplyId === 'd2' && (
                <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
                  <input 
                    type="text" 
                    placeholder="Write a reply..."
                    value={replyInputs['d2'] || ''}
                    onChange={(e) => setReplyInputs(prev => ({ ...prev, 'd2': e.target.value }))}
                    onKeyDown={(e) => e.key === 'Enter' && handleAddReply('d2')}
                    style={{ flex: 1, padding: '8px 12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-medium)', fontSize: '0.85rem', outline: 'none' }}
                  />
                  <button className="btn-primary" style={{ padding: '8px 14px', fontSize: '0.85rem' }} onClick={() => handleAddReply('d2')}>Reply</button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'Reviews' && (
        <div style={{padding: '24px 16px', background: 'var(--bg-surface)'}}>
          <h3 style={{margin: '0 0 24px'}}>Ratings & Reviews</h3>
          
          <div style={{display: 'flex', gap: '24px', alignItems: 'center', marginBottom: '32px'}}>
            <div style={{textAlign: 'center'}}>
              <div style={{fontSize: '3rem', fontWeight: 700, lineHeight: 1}}>4.8</div>
              <div style={{display: 'flex', gap: '2px', color: '#eab308', justifyContent: 'center', margin: '4px 0'}}>
                <Star size={16} fill="currentColor"/><Star size={16} fill="currentColor"/><Star size={16} fill="currentColor"/><Star size={16} fill="currentColor"/><Star size={16} fill="currentColor"/>
              </div>
              <div style={{fontSize: '0.75rem', color: 'var(--text-secondary)'}}>124 Reviews</div>
            </div>
            
            <div style={{flex: 1, display: 'flex', flexDirection: 'column', gap: '8px'}}>
              {/* Category Bars */}
              {[
                {name: 'Location', score: 4.9}, {name: 'Construction Quality', score: 4.8}, 
                {name: 'Amenities', score: 4.5}, {name: 'Value for Money', score: 4.7}
              ].map(cat => (
                <div key={cat.name} style={{display: 'flex', alignItems: 'center', gap: '12px', fontSize: '0.8rem'}}>
                  <span style={{flex: 1, color: 'var(--text-secondary)'}}>{cat.name}</span>
                  <div style={{flex: 1.5, background: 'var(--bg-main)', height: '6px', borderRadius: '3px', overflow: 'hidden'}}>
                    <div style={{width: `${(cat.score/5)*100}%`, background: 'var(--primary-blue)', height: '100%'}}></div>
                  </div>
                  <span style={{fontWeight: 600, width: '20px'}}>{cat.score}</span>
                </div>
              ))}
            </div>
          </div>

          <div style={{display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '16px', scrollbarWidth: 'none', borderBottom: '1px solid var(--border-light)', marginBottom: '24px'}}>
            <button className="tag" style={{background: 'var(--primary-blue)', color: 'white', border: 'none'}}>All</button>
            <button className="tag">Verified Buyers</button>
            <button className="tag">Site Visitors</button>
            <button className="tag">Residents</button>
          </div>

          {/* Review Item */}
          <div>
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px'}}>
              <div style={{display: 'flex', alignItems: 'center', gap: '12px'}}>
                <img src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=1760&auto=format&fit=crop" style={{width: 40, height: 40, borderRadius: '50%'}} alt="Reviewer" />
                <div>
                  <h4 style={{margin: 0, fontSize: '0.95rem'}}>Sanjay Patel</h4>
                  <div style={{display: 'flex', alignItems: 'center', gap: '6px', marginTop: '2px'}}>
                    <span className="rera-badge" style={{background: '#dcfce7', color: '#166534', border: 'none', padding: '2px 6px', fontSize: '0.65rem'}}><CheckCircle size={10}/> Verified Buyer</span>
                  </div>
                </div>
              </div>
              <div style={{display: 'flex', gap: '2px', color: '#eab308'}}>
                <Star size={14} fill="currentColor"/><Star size={14} fill="currentColor"/><Star size={14} fill="currentColor"/><Star size={14} fill="currentColor"/><Star size={14} fill="currentColor"/>
              </div>
            </div>
            <h5 style={{margin: '12px 0 4px', fontSize: '0.95rem'}}>Excellent construction quality and adherence to timelines</h5>
            <p style={{margin: 0, fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.5}}>
              I booked a 3BHK here during the launch. The builder has been very transparent with monthly construction updates. The sample flat finishing is top-notch. Very satisfied with the value for money.
            </p>
            <div style={{display: 'flex', gap: '16px', marginTop: '16px'}}>
              <button 
                className="icon-btn"
                onClick={() => {
                  setIsHelpfulClicked(!isHelpfulClicked);
                  setHelpfulCount(prev => isHelpfulClicked ? prev - 1 : prev + 1);
                }}
                style={{ color: isHelpfulClicked ? '#ef4444' : 'inherit' }}
              >
                <Heart size={14} fill={isHelpfulClicked ? '#ef4444' : 'none'} color={isHelpfulClicked ? '#ef4444' : 'currentColor'} /> 
                Helpful ({helpfulCount})
              </button>
              <button className="icon-btn"><AlertCircle size={14}/> Report</button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default ProjectProfile;
