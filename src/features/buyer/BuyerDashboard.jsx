import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { 
  MapPin, Heart, MessageCircle, Bookmark, Share2, CheckCircle, 
  ShieldCheck, Calendar, Users, Send, ArrowRight, Star, 
  Briefcase, Calculator, Wrench, Zap, Play, LayoutGrid, Rows,
  Plus, Camera, HelpCircle, X, Image as ImageIcon, Video, Sparkles
} from 'lucide-react';
import { mockVehicles, mockVehicleBulkDeals } from '../../data/vehicleData';
import { API_BASE_URL } from '../../services/api';
import TestDriveModal from '../vehicles/TestDriveModal';
import JoinGroupDealModal from '../vehicles/JoinGroupDealModal';

const propertyMockFeed = [
  {
    id: 'prop-1', category: 'properties', type: 'project_launch', builder: 'Aura Developers', isVerified: true, time: '2h ago',
    title: 'Skyline Heights', price: '₹85L - 1.45Cr', location: 'Pune', tag: '3BHK VIDEO WALKTHROUGH',
    img: '/dummy/prop1.jpg', isVideo: true, videoDuration: '2:15',
    authorImg: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?q=80&w=150&auto=format&fit=crop',
    likes: 1245, comments: 84
  },
  {
    id: 'prop-2', category: 'properties', type: 'construction_update', builder: 'Toll Brothers', isVerified: true, time: '5h ago',
    title: 'Eco Spaces Tower B', text: 'Tower B slab 12 casting completed successfully! Ahead of schedule.', location: 'Wakad', tag: 'CONSTRUCTION UPDATE',
    img: '/dummy/prop2.jpg',
    authorImg: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?q=80&w=150&auto=format&fit=crop',
    likes: 890, comments: 42
  }
];

const vehicleFeedPosts = [
  {
    id: 'veh-thar-roxx',
    category: 'cars',
    vehicleId: 'thar-roxx',
    type: 'vehicle_launch',
    builder: 'Sireesh Auto Authorized Dealer',
    isVerified: true,
    verificationBadge: 'Authorized Dealer',
    time: '30m ago',
    title: 'Mahindra Thar Roxx 4x4 AX7L',
    price: '₹12.99L - 20.49L',
    location: 'Pune & Mumbai Region',
    tag: '4x4 OFF-ROAD VIDEO TOUR',
    img: 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?q=80&w=1200&auto=format&fit=crop',
    isVideo: true,
    videoDuration: '1:45',
    authorImg: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?q=80&w=150&auto=format&fit=crop',
    likes: 3840,
    comments: 245,
    text: '5-door legendary 4x4 capability with panoramic Skyroof, Harman Kardon audio, Level 2 ADAS, and 5-Star Bharat NCAP safety rating.',
    specs: '174 bhp • 380 Nm • 4x4 Skyroof',
    bulkDeal: {
      id: 'deal-thar-roxx',
      savings: '₹1,64,000 off',
      buyersJoined: 11,
      buyersNeeded: 15,
      daysLeft: 4
    }
  },
  {
    id: 'veh-hunter-350',
    category: 'bikes',
    vehicleId: 'hunter-350',
    type: 'vehicle_launch',
    builder: 'Kings Auto Royal Enfield Store',
    isVerified: true,
    verificationBadge: 'Authorized Brand Store',
    time: '2h ago',
    title: 'Royal Enfield Hunter 350 Dapper',
    price: '₹1.50L - 1.75L',
    location: 'Pune Central & Baner',
    tag: 'URBAN ROADSTER',
    img: 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?q=80&w=1200&auto=format&fit=crop',
    isVideo: false,
    authorImg: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=150&auto=format&fit=crop',
    likes: 5620,
    comments: 480,
    text: 'Agile 349cc J-Series engine with dual-channel ABS and 17-inch alloy wheels. First batch of festive bulk-buy bookings now live with free touring accessories!',
    specs: '20.2 bhp • 36.2 kmpl • Dual ABS',
    bulkDeal: {
      id: 'deal-hunter-350',
      savings: '₹18,500 off',
      buyersJoined: 17,
      buyersNeeded: 20,
      daysLeft: 2
    }
  },
  {
    id: 'veh-curvv-ev',
    category: 'cars',
    vehicleId: 'curvv-ev',
    type: 'vehicle_launch',
    builder: 'Garve Tata EV Hub',
    isVerified: true,
    verificationBadge: 'OEM Direct Partner',
    time: '4h ago',
    title: 'Tata Curvv EV 55 kWh (585 km Range)',
    price: '₹17.49L - 21.99L',
    location: 'Hinjewadi & Wakad Tech Corridor',
    tag: 'ELECTRIC REVIEW & CHARGING',
    img: 'https://images.unsplash.com/photo-1593941707882-a5bba14938c7?q=80&w=1200&auto=format&fit=crop',
    isVideo: true,
    videoDuration: '3:10',
    authorImg: 'https://images.unsplash.com/photo-1572021335469-31706a17aaef?q=80&w=150&auto=format&fit=crop',
    likes: 4210,
    comments: 312,
    text: 'India’s first SUV Coupe with ultra-fast 10-80% charging in 40 mins and V2L capabilities. Corporate bulk purchase pool currently open.',
    specs: '585 km ARAI • 55 kWh • 0-100 in 8.6s',
    bulkDeal: {
      id: 'deal-curvv-ev',
      savings: '₹1,89,000 value',
      buyersJoined: 7,
      buyersNeeded: 10,
      daysLeft: 5
    }
  }
];

const followingFeed = [
  {
    id: 'fol-1', category: 'properties', type: 'builder_announcement', builder: 'Godrej Properties', isVerified: true, time: '1h ago',
    title: 'Godrej Woods', text: 'Exclusive preview of our new show flat. Open for site visits this weekend!', location: 'Noida', tag: 'EXCLUSIVE',
    img: '/dummy/prop3.jpg', isVideo: false,
    authorImg: 'https://images.unsplash.com/photo-1572021335469-31706a17aaef?q=80&w=150&auto=format&fit=crop',
    likes: 312, comments: 18
  },
  {
    id: 'fol-2', category: 'bikes', vehicleId: 'ola-s1-pro', type: 'vehicle_launch', builder: 'Ola Experience Hub', isVerified: true, time: '3h ago',
    title: 'Ola S1 Pro Gen 2 - MoveOS 4 Update', text: 'MoveOS 4 roll-out completed for all registered owners. Cruise control, concert mode and live navigation active.', location: 'Bangalore & Pune', tag: 'OVER-THE-AIR UPDATE',
    img: 'https://images.unsplash.com/photo-1558981806-ec527fa84c39?q=80&w=1200&auto=format&fit=crop',
    isVideo: true,
    videoDuration: '0:50',
    authorImg: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=150&auto=format&fit=crop',
    likes: 3100, comments: 198, specs: '120 km/h • 195 km Range • 11 kW Peak'
  }
];

const initialCommunitiesFeed = [
  {
    id: 'comm-1', category: 'cars', type: 'discussion', author: 'Aditya Kulkarni', time: '1h ago', community: 'Thar 4x4 Off-Roaders Club',
    title: 'Thar Roxx 4x4 bulk deal delivered in Pune!', text: 'Our collective of 12 buyers got delivery from Sireesh Auto today. Saved nearly ₹1.5L each and zero dealer markup!',
    tag: 'BULK BUY SUCCESS', likes: 450, comments: 84,
    authorImg: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=150&auto=format&fit=crop'
  },
  {
    id: 'comm-2', category: 'properties', type: 'infrastructure', author: 'Rahul Deshmukh', time: '2h ago', community: 'Hinjewadi IT Park',
    title: 'Traffic update at Shivaji Chowk', text: 'Due to ongoing metro pillar construction, avoid Shivaji Chowk between 6 PM to 8 PM today.',
    tag: 'INFRASTRUCTURE', likes: 215, comments: 45,
    authorImg: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=150&auto=format&fit=crop'
  },
  {
    id: 'comm-3', category: 'bikes', type: 'discussion', author: 'Sameer Joshi', time: '4h ago', community: 'Royal Enfield Brotherhood Pune',
    title: 'Hunter 350 vs Classic 350 for daily 40km commute?', text: 'Looking at nimble city handling vs relaxed highway posture. Which gives better city mileage?',
    tag: 'RIDER QUESTION', likes: 180, comments: 62,
    authorImg: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=150&auto=format&fit=crop'
  }
];

const initialCommentsData = {
  'veh-thar-roxx': [
    { id: 'c1', author: 'Vikram Joshi', time: '1h ago', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=150', text: 'Is the doorstep test drive available for the Baner / Wakad area?' },
    { id: 'c2', author: 'Sireesh Auto Advisor', isDealer: true, time: '45m ago', avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?q=80&w=150', text: 'Yes Vikram! We have 2 automatic 4x4 test vehicles dedicated for western Pune doorstep drives.' }
  ],
  'veh-hunter-350': [
    { id: 'c3', author: 'Karan Mehra', time: '2h ago', avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=150', text: 'Does the group deal price include the touring seat and bar-end mirrors?' },
    { id: 'c4', author: 'Kings Auto Store', isDealer: true, time: '1h ago', avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=150', text: 'Yes, both accessories are bundled free for all members in the 20-rider pool!' }
  ],
  'veh-curvv-ev': [
    { id: 'c5', author: 'Neha Verma', time: '3h ago', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=150', text: 'How much real-world range can we expect on the Mumbai-Pune expressway?' },
    { id: 'c6', author: 'Garve Tata EV Hub', isDealer: true, time: '2h ago', avatar: 'https://images.unsplash.com/photo-1572021335469-31706a17aaef?q=80&w=150', text: 'Real world highway range is around 420-440 km at cruising speeds of 90-100 km/h with AC on.' }
  ],
  'prop-1': [
    { id: 'c7', author: 'Rahul Gupta', time: '1h ago', avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=150', text: 'Is the sample flat ready for site visits this weekend?' },
    { id: 'c8', author: 'Aura Developers', isDealer: true, time: '30m ago', avatar: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?q=80&w=150', text: 'Yes Rahul, sample flat 3BHK is open from 10 AM to 7 PM this Saturday & Sunday.' }
  ],
  'prop-2': [
    { id: 'c9', author: 'Devendra K.', time: '2h ago', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=150', text: 'Great pace of construction! When is possession planned for Tower B?' },
    { id: 'c10', author: 'Toll Brothers Team', isDealer: true, time: '1h ago', avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?q=80&w=150', text: 'Possession is slated for December 2027 as per RERA commitments.' }
  ],
  'fol-1': [
    { id: 'c11', author: 'Pooja Roy', time: '45m ago', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=150', text: 'Can we book appointments online through RealSocial?' },
    { id: 'c12', author: 'Godrej Advisor', isDealer: true, time: '20m ago', avatar: 'https://images.unsplash.com/photo-1572021335469-31706a17aaef?q=80&w=150', text: 'Yes Pooja, click Schedule Visit to choose your preferred slot.' }
  ],
  'fol-2': [
    { id: 'c13', author: 'Arjun N.', time: '1h ago', avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=150', text: 'Is MoveOS 4 OTA update available over cellular or Wi-Fi only?' },
    { id: 'c14', author: 'Ola Product Specialist', isDealer: true, time: '30m ago', avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=150', text: 'Both! eSIM connected scooters download automatically in standby mode.' }
  ],
  'comm-1': [
    { id: 'c15', author: 'Manish S.', time: '40m ago', avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=150', text: 'Congratulations! How was the RTO registration process under the bulk pool?' },
    { id: 'c16', author: 'Aditya Kulkarni', time: '25m ago', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=150', text: 'Super seamless! Sireesh Auto handled BH-series registration collectively in one batch.' }
  ],
  'comm-2': [
    { id: 'c17', author: 'Deepak Joshi', time: '1h ago', avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=150', text: 'Alternative route via Phase 2 bypass is running smoothly today.' }
  ],
  'comm-3': [
    { id: 'c18', author: 'Nikhil R.', time: '2h ago', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=150', text: 'Hunter is definitely more nimble in traffic. I get 36 kmpl consistently in Pune commute!' }
  ]
};

const myCommunities = [
  'Thar 4x4 Off-Roaders Club', 'EV Innovators & Owners', 'Royal Enfield Brotherhood', 
  'Pune Real Estate', 'Hinjewadi IT Park', 'Bangalore Real Estate'
];

const BuyerDashboard = () => {
  const navigate = useNavigate();
  const { currentUser } = useAuth();

  const [feedType, setFeedType] = useState('foryou'); // 'foryou' | 'following' | 'communities'
  const [categoryFilter, setCategoryFilter] = useState('all'); // 'all' | 'properties' | 'cars' | 'bikes' | 'bulk_buy'
  const [postLayout, setPostLayout] = useState('tile'); // 'tile' | 'separator'

  // Modals state
  const [selectedVehicleForDrive, setSelectedVehicleForDrive] = useState(null);
  const [isTestDriveOpen, setIsTestDriveOpen] = useState(false);

  const [selectedDealForJoin, setSelectedDealForJoin] = useState(null);
  const [isJoinDealOpen, setIsJoinDealOpen] = useState(false);

  // User Created Posts State (Persisted in localStorage)
  const [userCreatedPosts, setUserCreatedPosts] = useState(() => {
    try {
      const saved = localStorage.getItem('realsocial_user_posts');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Post Creator Modal State
  const [isCreatePostOpen, setIsCreatePostOpen] = useState(false);
  const [postFormTitle, setPostFormTitle] = useState('');
  const [postFormText, setPostFormText] = useState('');
  const [postFormCategory, setPostFormCategory] = useState('cars'); // 'cars' | 'bikes' | 'properties' | 'bulk_buy' | 'services'
  const [postFormTag, setPostFormTag] = useState('BUYER REVIEW');
  const [postMediaType, setPostMediaType] = useState('image'); // 'none' | 'image' | 'video'
  const [postFormMediaUrl, setPostFormMediaUrl] = useState('');

  // Check URL query parameters for action=create-post
  useEffect(() => {
    if (window.location.search.includes('action=create-post')) {
      setIsCreatePostOpen(true);
    }
  }, []);

  const handlePublishPost = (e) => {
    e.preventDefault();
    if (!postFormTitle.trim() && !postFormText.trim()) {
      showToast('Please enter a title or text for your post');
      return;
    }

    const authorName = currentUser?.full_name || currentUser?.name || 'Alex Johnson';
    const authorImg = currentUser?.avatar_url || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=150';

    const defaultImg = postMediaType === 'image' 
      ? 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?q=80&w=800&auto=format&fit=crop'
      : (postMediaType === 'video' ? 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?q=80&w=800&auto=format&fit=crop' : null);

    const newPost = {
      id: `post_user_${Date.now()}`,
      category: postFormCategory,
      builder: authorName,
      author: authorName,
      authorImg: authorImg,
      time: 'Just now',
      isVerified: true,
      verificationBadge: 'Verified Buyer',
      isUserCreated: true,
      title: postFormTitle || (postFormText.length > 50 ? postFormText.slice(0, 50) + '...' : postFormText),
      text: postFormText,
      tag: postFormTag || 'BUYER UPDATE',
      likes: 1,
      comments: 0,
      img: postFormMediaUrl || (postMediaType !== 'none' ? defaultImg : null),
      isVideo: postMediaType === 'video',
      videoDuration: postMediaType === 'video' ? '1:15' : null,
      location: 'Pune, Maharashtra'
    };

    setUserCreatedPosts(prev => {
      const updated = [newPost, ...prev];
      try { localStorage.setItem('realsocial_user_posts', JSON.stringify(updated)); } catch {}
      return updated;
    });

    setLikesCount(prev => ({ ...prev, [newPost.id]: 1 }));
    setCommentsCount(prev => ({ ...prev, [newPost.id]: 0 }));
    setLikedPosts(prev => {
      const next = new Set(prev);
      next.add(newPost.id);
      return next;
    });

    // Reset Form
    setPostFormTitle('');
    setPostFormText('');
    setPostFormMediaUrl('');
    setIsCreatePostOpen(false);
    showToast('Post published successfully to feed! 🎉');
  };

  // Community Feed State
  const [communitiesList, setCommunitiesList] = useState(initialCommunitiesFeed);
  const [newQuestionText, setNewQuestionText] = useState('');

  // Likes State
  const [likedPosts, setLikedPosts] = useState(new Set());
  const [likesCount, setLikesCount] = useState(() => {
    const counts = {};
    [...vehicleFeedPosts, ...propertyMockFeed, ...followingFeed, ...initialCommunitiesFeed].forEach(p => {
      counts[p.id] = p.likes || 0;
    });
    return counts;
  });

  // Comments State
  const [activeCommentPostId, setActiveCommentPostId] = useState(null);
  const [postComments, setPostComments] = useState(initialCommentsData);
  const [commentInputs, setCommentInputs] = useState({});
  const [commentsCount, setCommentsCount] = useState(() => {
    const counts = {};
    [...vehicleFeedPosts, ...propertyMockFeed, ...followingFeed, ...initialCommunitiesFeed].forEach(p => {
      counts[p.id] = p.comments || (initialCommentsData[p.id]?.length || 0);
    });
    return counts;
  });

  // Saved / Bookmarks State
  const [savedPosts, setSavedPosts] = useState(new Set());

  // Toast feedback state
  const [toastMessage, setToastMessage] = useState(null);

  const showToast = (message) => {
    setToastMessage(message);
    setTimeout(() => setToastMessage(null), 2500);
  };

  // Interaction Handlers
  const toggleLike = (postId) => {
    const isCurrentlyLiked = likedPosts.has(postId);
    setLikedPosts(prev => {
      const next = new Set(prev);
      if (isCurrentlyLiked) {
        next.delete(postId);
      } else {
        next.add(postId);
      }
      return next;
    });

    setLikesCount(prev => {
      const current = prev[postId] ?? 0;
      return {
        ...prev,
        [postId]: isCurrentlyLiked ? Math.max(0, current - 1) : current + 1
      };
    });

    if (!isCurrentlyLiked) {
      showToast('Liked post! ❤️');
    } else {
      showToast('Unliked post');
    }

    // Live sync to backend at localhost:5002
    try {
      fetch(`${API_BASE_URL}/posts/${postId}/like`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: currentUser?.id })
      }).catch(() => {});
    } catch {
      // offline / mock mode
    }
  };

  const toggleComments = (postId) => {
    setActiveCommentPostId(prev => (prev === postId ? null : postId));
  };

  const handleCommentInput = (postId, value) => {
    setCommentInputs(prev => ({ ...prev, [postId]: value }));
  };

  const submitComment = (postId) => {
    const text = (commentInputs[postId] || '').trim();
    if (!text) return;

    const authorName = currentUser?.full_name || currentUser?.name || (currentUser?.first_name ? `${currentUser.first_name} ${currentUser.last_name || ''}` : 'You');
    const authorAvatar = currentUser?.avatar_url || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=150';

    const newComment = {
      id: `comm_${Date.now()}`,
      author: authorName,
      time: 'Just now',
      avatar: authorAvatar,
      text
    };

    setPostComments(prev => ({
      ...prev,
      [postId]: [newComment, ...(prev[postId] || [])]
    }));

    setCommentsCount(prev => ({
      ...prev,
      [postId]: (prev[postId] || 0) + 1
    }));

    setCommentInputs(prev => ({ ...prev, [postId]: '' }));
    showToast('Comment posted! 💬');

    // Live sync comment to backend at localhost:5002
    try {
      fetch(`${API_BASE_URL}/posts/${postId}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: currentUser?.id, content: text })
      }).catch(() => {});
    } catch {
      // offline / mock mode
    }
  };

  const toggleSave = (postId) => {
    setSavedPosts(prev => {
      const next = new Set(prev);
      if (next.has(postId)) {
        next.delete(postId);
        showToast('Removed from saved items');
      } else {
        next.add(postId);
        showToast('Saved to your bookmarks! 🔖');
      }
      return next;
    });
  };

  const handleShare = (postTitle) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      showToast('Link copied to clipboard! 📋');
    } else {
      showToast(`Sharing "${postTitle}"`);
    }
  };

  const handlePostCommunityQuestion = (e) => {
    e.preventDefault();
    if (!newQuestionText.trim()) return;

    const newPost = {
      id: `comm_${Date.now()}`,
      category: 'discussion',
      type: 'discussion',
      author: currentUser?.first_name ? `${currentUser.first_name} ${currentUser.last_name || ''}` : 'You',
      time: 'Just now',
      community: 'Pune Asset & Rider Club',
      title: newQuestionText,
      text: newQuestionText,
      tag: 'NEW QUESTION',
      likes: 1,
      comments: 0,
      authorImg: currentUser?.avatar_url || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=150'
    };

    setCommunitiesList([newPost, ...communitiesList]);
    setLikesCount(prev => ({ ...prev, [newPost.id]: 1 }));
    setCommentsCount(prev => ({ ...prev, [newPost.id]: 0 }));
    setNewQuestionText('');
    showToast('Question posted to community! 💬');
  };

  const openTestDrive = (post) => {
    const v = mockVehicles.find(item => item.id === post.vehicleId) || mockVehicles[0];
    setSelectedVehicleForDrive(v);
    setIsTestDriveOpen(true);
  };

  const openJoinDeal = (dealId) => {
    const deal = mockVehicleBulkDeals.find(d => d.id === dealId) || mockVehicleBulkDeals[0];
    setSelectedDealForJoin(deal);
    setIsJoinDealOpen(true);
  };

  const getCombinedFeed = () => {
    if (feedType === 'foryou') {
      const combined = [...userCreatedPosts, ...vehicleFeedPosts, ...propertyMockFeed];
      if (categoryFilter === 'all') return combined;
      if (categoryFilter === 'bulk_buy') return combined.filter(item => item.bulkDeal || item.category === 'bulk_buy');
      return combined.filter(item => item.category === categoryFilter);
    }
    if (feedType === 'following') {
      const combined = [...userCreatedPosts, ...followingFeed];
      if (categoryFilter === 'all') return combined;
      return combined.filter(item => item.category === categoryFilter);
    }
    return [];
  };

  const activeFeed = getCombinedFeed();

  // Helper component to render comments box
  const renderCommentsDrawer = (postId) => {
    if (activeCommentPostId !== postId) return null;

    const comments = postComments[postId] || [];

    return (
      <div style={{
        borderTop: '1px solid var(--border-light)',
        background: '#f8fafc',
        padding: '14px 16px',
        animation: 'fadeIn 0.2s ease-in-out'
      }}>
        {/* Comments List */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 12, maxHeight: '220px', overflowY: 'auto' }}>
          {comments.map(comment => (
            <div key={comment.id} style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
              <img src={comment.avatar} alt={comment.author} style={{ width: 32, height: 32, borderRadius: '50%', objectFit: 'cover' }} />
              <div style={{ flex: 1, background: 'var(--bg-surface)', padding: '8px 12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-light)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 2 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span style={{ fontWeight: 600, fontSize: '0.85rem' }}>{comment.author}</span>
                    {comment.isDealer && (
                      <span style={{ fontSize: '0.65rem', background: '#eff6ff', color: 'var(--primary-blue)', padding: '1px 6px', borderRadius: 4, fontWeight: 700 }}>
                        Official Rep
                      </span>
                    )}
                  </div>
                  <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>{comment.time}</span>
                </div>
                <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-primary)', lineHeight: 1.4 }}>
                  {comment.text}
                </p>
              </div>
            </div>
          ))}

          {comments.length === 0 && (
            <div style={{ textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.85rem', padding: '12px' }}>
              No comments yet. Be the first to start the discussion!
            </div>
          )}
        </div>

        {/* Comment Input Box */}
        <form 
          onSubmit={(e) => { e.preventDefault(); submitComment(postId); }}
          style={{ display: 'flex', gap: 8, alignItems: 'center' }}
        >
          <img 
            src={currentUser?.avatar_url || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=150'} 
            alt="You" 
            style={{ width: 32, height: 32, borderRadius: '50%', objectFit: 'cover' }} 
          />
          <input 
            type="text"
            placeholder="Write a comment... (Press Enter)"
            value={commentInputs[postId] || ''}
            onChange={(e) => handleCommentInput(postId, e.target.value)}
            style={{
              flex: 1, padding: '10px 14px', borderRadius: 'var(--radius-full)',
              border: '1px solid var(--border-medium)', background: 'var(--bg-surface)',
              fontSize: '0.85rem', outline: 'none'
            }}
          />
          <button 
            type="submit" 
            className="btn-primary" 
            style={{ padding: '8px 14px', borderRadius: 'var(--radius-full)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          >
            <Send size={15} />
          </button>
        </form>
      </div>
    );
  };

  return (
    <div className="feed-column">
      
      {/* Toast Notification */}
      {toastMessage && (
        <div style={{
          position: 'fixed', bottom: 80, left: '50%', transform: 'translateX(-50%)',
          background: 'rgba(15, 23, 42, 0.92)', backdropFilter: 'blur(8px)',
          color: 'white', padding: '10px 20px', borderRadius: 'var(--radius-full)',
          fontSize: '0.85rem', fontWeight: 600, zIndex: 9999, boxShadow: '0 10px 25px rgba(0,0,0,0.2)',
          display: 'flex', alignItems: 'center', gap: 8
        }}>
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Test Drive Modal */}
      <TestDriveModal
        isOpen={isTestDriveOpen}
        onClose={() => setIsTestDriveOpen(false)}
        vehicle={selectedVehicleForDrive}
      />

      {/* Join Bulk Buy Modal */}
      <JoinGroupDealModal
        isOpen={isJoinDealOpen}
        onClose={() => setIsJoinDealOpen(false)}
        deal={selectedDealForJoin}
      />

      {/* CREATE POST MODAL */}
      {isCreatePostOpen && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(15, 23, 42, 0.65)', backdropFilter: 'blur(5px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999, padding: 16
        }}>
          <div style={{
            background: 'var(--bg-surface)', width: '100%', maxWidth: 540, borderRadius: 'var(--radius-lg)',
            boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)', border: '1px solid var(--border-light)',
            overflow: 'hidden', maxHeight: '90vh', display: 'flex', flexDirection: 'column'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 20px', borderBottom: '1px solid var(--border-light)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ width: 32, height: 32, borderRadius: '50%', background: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#2563eb' }}>
                  <Plus size={18} />
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 800 }}>Create New Post</h3>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Share with RealSocial community</span>
                </div>
              </div>
              <button 
                onClick={() => setIsCreatePostOpen(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)', padding: 4 }}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handlePublishPost} style={{ padding: '20px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 14 }}>
              {/* Author Preview */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <img 
                  src={currentUser?.avatar_url || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=150'} 
                  alt="You" 
                  style={{ width: 44, height: 44, borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--primary-blue)' }} 
                />
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>{currentUser?.full_name || 'Alex Johnson'}</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 2 }}>
                    <span style={{ fontSize: '0.7rem', color: '#2563eb', background: '#eff6ff', padding: '2px 8px', borderRadius: 999, fontWeight: 700 }}>
                      Verified Buyer
                    </span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Public Feed</span>
                  </div>
                </div>
              </div>

              {/* Title / Headline */}
              <div>
                <label style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-secondary)', display: 'block', marginBottom: 4 }}>
                  Post Headline / Title *
                </label>
                <input 
                  type="text" 
                  placeholder="e.g. Took test drive of Thar Roxx AX7L or Best 3BHK in Baner?"
                  value={postFormTitle}
                  onChange={(e) => setPostFormTitle(e.target.value)}
                  style={{ width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-medium)', fontSize: '0.92rem', outline: 'none' }}
                  required
                />
              </div>

              {/* Category & Tag Selectors */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-secondary)', display: 'block', marginBottom: 4 }}>
                    Asset Category
                  </label>
                  <select 
                    value={postFormCategory}
                    onChange={(e) => setPostFormCategory(e.target.value)}
                    style={{ width: '100%', padding: '9px 12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-medium)', fontSize: '0.88rem', background: 'var(--bg-surface)' }}
                  >
                    <option value="cars">🚗 Cars & SUVs</option>
                    <option value="bikes">🏍️ Bikes & Scooters</option>
                    <option value="properties">🏢 Real Estate Properties</option>
                    <option value="bulk_buy">🤝 Bulk Buy Deals</option>
                    <option value="services">🛠️ Services & Finance</option>
                  </select>
                </div>

                <div>
                  <label style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-secondary)', display: 'block', marginBottom: 4 }}>
                    Post Badge / Tag
                  </label>
                  <select 
                    value={postFormTag}
                    onChange={(e) => setPostFormTag(e.target.value)}
                    style={{ width: '100%', padding: '9px 12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-medium)', fontSize: '0.88rem', background: 'var(--bg-surface)' }}
                  >
                    <option value="BUYER REVIEW">BUYER REVIEW</option>
                    <option value="TEST DRIVE">TEST DRIVE</option>
                    <option value="SITE VISIT">SITE VISIT</option>
                    <option value="QUESTION">QUESTION / DISCUSSION</option>
                    <option value="DEAL ALERT">DEAL ALERT</option>
                  </select>
                </div>
              </div>

              {/* Post Description Textarea */}
              <div>
                <label style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-secondary)', display: 'block', marginBottom: 4 }}>
                  Post Content / Feedback *
                </label>
                <textarea 
                  rows={4}
                  placeholder="Share your thoughts, test drive insights, photos, or ask the community..."
                  value={postFormText}
                  onChange={(e) => setPostFormText(e.target.value)}
                  style={{ width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-medium)', fontSize: '0.9rem', outline: 'none', lineHeight: 1.45 }}
                  required
                />
              </div>

              {/* Media Type Selection */}
              <div>
                <label style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-secondary)', display: 'block', marginBottom: 6 }}>
                  Attach Media
                </label>
                <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
                  <button 
                    type="button" 
                    onClick={() => setPostMediaType('image')}
                    style={{
                      flex: 1, padding: '8px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-medium)',
                      background: postMediaType === 'image' ? '#eff6ff' : 'var(--bg-main)',
                      color: postMediaType === 'image' ? '#2563eb' : 'var(--text-primary)',
                      fontWeight: 600, fontSize: '0.82rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, cursor: 'pointer'
                    }}
                  >
                    <ImageIcon size={16} /> Photo Post
                  </button>
                  <button 
                    type="button" 
                    onClick={() => setPostMediaType('video')}
                    style={{
                      flex: 1, padding: '8px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-medium)',
                      background: postMediaType === 'video' ? '#eff6ff' : 'var(--bg-main)',
                      color: postMediaType === 'video' ? '#2563eb' : 'var(--text-primary)',
                      fontWeight: 600, fontSize: '0.82rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, cursor: 'pointer'
                    }}
                  >
                    <Video size={16} /> Video Walkthrough
                  </button>
                  <button 
                    type="button" 
                    onClick={() => setPostMediaType('none')}
                    style={{
                      flex: 0.8, padding: '8px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-medium)',
                      background: postMediaType === 'none' ? '#eff6ff' : 'var(--bg-main)',
                      color: postMediaType === 'none' ? '#2563eb' : 'var(--text-primary)',
                      fontWeight: 600, fontSize: '0.82rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, cursor: 'pointer'
                    }}
                  >
                    Text Only
                  </button>
                </div>

                {postMediaType !== 'none' && (
                  <div>
                    <input 
                      type="text" 
                      placeholder="Enter Image or Video Thumbnail URL (or pick preset below)"
                      value={postFormMediaUrl}
                      onChange={(e) => setPostFormMediaUrl(e.target.value)}
                      style={{ width: '100%', padding: '8px 12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-medium)', fontSize: '0.82rem', outline: 'none', marginBottom: 8 }}
                    />
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', alignSelf: 'center', fontWeight: 600 }}>Quick Presets:</span>
                      {[
                        { label: '🚙 Thar Roxx', url: 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?q=80&w=800&auto=format&fit=crop' },
                        { label: '⚡ Curvv EV', url: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?q=80&w=800&auto=format&fit=crop' },
                        { label: '🏍️ Hunter 350', url: 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?q=80&w=800&auto=format&fit=crop' },
                        { label: '🏡 Luxury Villa', url: 'https://images.unsplash.com/photo-1613490908578-1a523a60a701?q=80&w=800&auto=format&fit=crop' }
                      ].map(preset => (
                        <button 
                          key={preset.label}
                          type="button" 
                          onClick={() => setPostFormMediaUrl(preset.url)}
                          style={{
                            padding: '3px 8px', borderRadius: 4, border: '1px solid var(--border-medium)',
                            background: postFormMediaUrl === preset.url ? '#eff6ff' : 'var(--bg-surface)',
                            fontSize: '0.72rem', cursor: 'pointer', fontWeight: 600
                          }}
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Submit Buttons */}
              <div style={{ display: 'flex', gap: 10, marginTop: 12, borderTop: '1px solid var(--border-light)', paddingTop: 14 }}>
                <button 
                  type="button" 
                  onClick={() => setIsCreatePostOpen(false)}
                  className="btn-secondary"
                  style={{ flex: 1, padding: '10px', borderRadius: 'var(--radius-md)' }}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="btn-primary"
                  style={{ flex: 1.5, padding: '10px', borderRadius: 'var(--radius-md)', fontWeight: 700 }}
                >
                  🚀 Publish Post
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Top Feed Tabs (For You / Following / Communities) */}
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

      {/* Category Filter Bar */}
      <div style={{
        background: 'var(--bg-surface)', padding: '12px 16px', borderBottom: '1px solid var(--border-light)',
        display: 'flex', gap: '8px', overflowX: 'auto', scrollbarWidth: 'none'
      }}>
        {[
          { id: 'all', label: '🌟 All Assets' },
          { id: 'cars', label: '🚗 Cars & SUVs' },
          { id: 'bikes', label: '🏍️ Bikes & Scooters' },
          { id: 'properties', label: '🏢 Properties' },
          { id: 'bulk_buy', label: '🤝 Bulk Buy Deals' },
          { id: 'services', label: '🛠️ Services & Finance' }
        ].map(cat => (
          <button
            key={cat.id}
            onClick={() => {
              if (cat.id === 'services') {
                navigate('/services');
              } else {
                setCategoryFilter(cat.id);
              }
            }}
            style={{
              padding: '6px 14px', borderRadius: 'var(--radius-full)', fontSize: '0.82rem',
              fontWeight: 600, border: categoryFilter === cat.id ? '1px solid transparent' : '1px solid var(--border-medium)',
              background: categoryFilter === cat.id ? 'var(--text-primary)' : 'var(--bg-main)',
              color: categoryFilter === cat.id ? 'white' : 'var(--text-secondary)',
              cursor: 'pointer', whiteSpace: 'nowrap', transition: 'all 0.15s ease'
            }}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Bulk Buy Quick Action Banner */}
      <div style={{ padding: '12px 16px 4px' }}>
        <div 
          onClick={() => navigate('/bulk-buy')}
          style={{
            background: 'linear-gradient(135deg, #1e3a8a, #2563eb)', color: 'white',
            borderRadius: 'var(--radius-md)', padding: '12px 16px', display: 'flex',
            justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer',
            boxShadow: '0 4px 12px rgba(37, 99, 235, 0.2)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Users size={18} color="white" />
            </div>
            <div>
              <div style={{ fontSize: '0.9rem', fontWeight: 700 }}>Vehicle Bulk Buy Hub Active</div>
              <div style={{ fontSize: '0.75rem', opacity: 0.9 }}>Join Thar Roxx, Hunter 350 & Curvv EV volume pools</div>
            </div>
          </div>
          <span style={{ fontSize: '0.8rem', fontWeight: 700, background: 'white', color: '#1e3a8a', padding: '4px 10px', borderRadius: 999 }}>
            Explore Deals →
          </span>
        </div>
      </div>

      {/* Services & Asset Finance Showcase Section on Home Page */}
      <div style={{ padding: '8px 16px 10px' }}>
        <div style={{
          background: 'var(--bg-surface)', border: '1px solid var(--border-light)',
          borderRadius: 'var(--radius-lg)', padding: '14px 16px', boxShadow: 'var(--shadow-sm)'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ fontSize: '0.95rem', fontWeight: 800 }}>🛠️ Services & Finance</span>
                <span style={{ fontSize: '0.65rem', background: '#dcfce7', color: '#166534', padding: '1px 6px', borderRadius: 4, fontWeight: 700 }}>
                  Verified Partners
                </span>
              </div>
              <p style={{ margin: '2px 0 0', fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                Home loans, auto finance, modular interiors & EV wallbox installation
              </p>
            </div>
            <button 
              onClick={() => navigate('/services')}
              style={{
                background: 'none', border: 'none', color: 'var(--primary-blue)',
                fontSize: '0.82rem', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4
              }}
            >
              View All <ArrowRight size={14} />
            </button>
          </div>

          {/* Quick Category Icons Row */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8, marginBottom: 12 }}>
            {[
              { id: 'loans', label: 'Home Loans', icon: '🏠', roi: '8.4% ROI', path: '/calculator' },
              { id: 'autoloan', label: 'Auto Loans', icon: '🚗', roi: '7.9% ROI', path: '/vehicle-calculator' },
              { id: 'interior', label: 'Interiors', icon: '🎨', roi: 'Turnkey 3BHK', path: '/services' },
              { id: 'evcharge', label: 'EV Charging', icon: '⚡', roi: 'Wallbox Setup', path: '/services' }
            ].map((cat, i) => (
              <div 
                key={i}
                onClick={() => navigate(cat.path)}
                style={{
                  background: 'var(--bg-main)', border: '1px solid var(--border-medium)',
                  borderRadius: 'var(--radius-md)', padding: '8px 6px', textAlign: 'center',
                  cursor: 'pointer', transition: 'transform 0.15s ease'
                }}
              >
                <div style={{ fontSize: '1.25rem', marginBottom: 2 }}>{cat.icon}</div>
                <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-primary)' }}>{cat.label}</div>
                <div style={{ fontSize: '0.65rem', color: '#16a34a', fontWeight: 600 }}>{cat.roi}</div>
              </div>
            ))}
          </div>

          {/* Featured Top Partners Carousel / Preview */}
          <div style={{ display: 'flex', gap: 10, overflowX: 'auto', scrollbarWidth: 'none', paddingBottom: 2 }}>
            {[
              {
                id: 'p1', name: 'HDFC Auto & Home Finance', category: 'Auto & Home Loans', rating: 4.8,
                perk: 'Exclusive 7.9% Group ROI • 0 Prepayment', img: 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?q=80&w=150&auto=format&fit=crop'
              },
              {
                id: 'p2', name: 'Modern Interiors LLC', category: 'Interior Design', rating: 4.9,
                perk: 'Turnkey 3BHK • 45-Day Handover Guarantee', img: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?q=80&w=150&auto=format&fit=crop'
              },
              {
                id: 'p3', name: 'Tata Power EZ Charge', category: 'EV Charging Solutions', rating: 4.9,
                perk: '7.2 kW Home Wallbox • RealSocial Special', img: 'https://images.unsplash.com/photo-1593941707882-a5bba14938c7?q=80&w=150&auto=format&fit=crop'
              }
            ].map(partner => (
              <div 
                key={partner.id}
                onClick={() => navigate('/services')}
                style={{
                  minWidth: 220, background: 'var(--bg-main)', border: '1px solid var(--border-medium)',
                  borderRadius: 'var(--radius-md)', padding: 8, cursor: 'pointer', display: 'flex', gap: 8, alignItems: 'center'
                }}
              >
                <img src={partner.img} alt={partner.name} style={{ width: 40, height: 40, borderRadius: 8, objectFit: 'cover' }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: '0.78rem', fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {partner.name}
                  </div>
                  <div style={{ fontSize: '0.68rem', color: 'var(--text-secondary)' }}>{partner.category} • ⭐ {partner.rating}</div>
                  <div style={{ fontSize: '0.66rem', color: '#16a34a', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {partner.perk}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Post / Share Update Composer Box on Home Feed */}
      <div style={{ padding: '8px 16px 10px' }}>
        <div style={{
          background: 'var(--bg-surface)', border: '1px solid var(--border-light)',
          borderRadius: 'var(--radius-lg)', padding: '14px 16px', boxShadow: 'var(--shadow-sm)'
        }}>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <img 
              src={currentUser?.avatar_url || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=150'} 
              alt="You" 
              style={{ width: 40, height: 40, borderRadius: '50%', objectFit: 'cover', border: '1px solid var(--border-light)', cursor: 'pointer' }}
              onClick={() => navigate('/profile')}
              title="View your Buyer Profile"
            />
            <div 
              onClick={() => setIsCreatePostOpen(true)}
              style={{
                flex: 1, background: 'var(--bg-main)', border: '1px solid var(--border-medium)',
                borderRadius: 'var(--radius-full)', padding: '10px 16px', fontSize: '0.85rem',
                color: 'var(--text-secondary)', cursor: 'pointer', transition: 'all 0.15s ease'
              }}
            >
              What's on your mind? Share an asset update, review, or question...
            </div>
            <button 
              onClick={() => setIsCreatePostOpen(true)}
              className="btn-primary"
              style={{ padding: '8px 16px', borderRadius: 'var(--radius-full)', fontSize: '0.82rem', display: 'flex', alignItems: 'center', gap: 6 }}
            >
              <Plus size={15} /> Post
            </button>
          </div>

          {/* Quick Action Attachment Pills */}
          <div style={{
            display: 'flex', justifyContent: 'space-between', marginTop: 10,
            borderTop: '1px solid var(--border-light)', paddingTop: 10
          }}>
            <button 
              onClick={() => { setPostFormCategory('cars'); setPostMediaType('image'); setIsCreatePostOpen(true); }}
              style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'none', border: 'none', fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-primary)', cursor: 'pointer', padding: '4px 6px', borderRadius: 6 }}
            >
              <Camera size={15} color="#2563eb" /> Photo / Video
            </button>

            <button 
              onClick={() => { setPostFormCategory('bulk_buy'); setIsCreatePostOpen(true); }}
              style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'none', border: 'none', fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-primary)', cursor: 'pointer', padding: '4px 6px', borderRadius: 6 }}
            >
              <Users size={15} color="#059669" /> Group Deal Update
            </button>

            <button 
              onClick={() => { setPostFormCategory('properties'); setIsCreatePostOpen(true); }}
              style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'none', border: 'none', fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-primary)', cursor: 'pointer', padding: '4px 6px', borderRadius: 6 }}
            >
              <HelpCircle size={15} color="#d97706" /> Ask Community
            </button>
          </div>
        </div>
      </div>

      {/* Feed Layout Bar: Tile View vs Separator View */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '10px 16px', background: 'var(--bg-surface)', borderBottom: '1px solid var(--border-light)',
        borderTop: '1px solid var(--border-light)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-primary)' }}>Feed Layout</span>
          <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>
            • {postLayout === 'tile' ? 'Separated Tile Cards' : 'Continuous with Separators'}
          </span>
        </div>

        <div style={{
          display: 'flex', background: '#f1f5f9', padding: 2, borderRadius: 'var(--radius-full)', border: '1px solid var(--border-medium)'
        }}>
          <button
            onClick={() => { setPostLayout('tile'); showToast('Switched to Tile View 🔲'); }}
            style={{
              display: 'flex', alignItems: 'center', gap: 4, padding: '5px 12px',
              borderRadius: 'var(--radius-full)', border: 'none', fontSize: '0.75rem', fontWeight: 700,
              cursor: 'pointer', transition: 'all 0.15s ease',
              background: postLayout === 'tile' ? 'var(--primary-blue)' : 'transparent',
              color: postLayout === 'tile' ? 'white' : 'var(--text-secondary)'
            }}
          >
            <LayoutGrid size={13} /> Tile View
          </button>
          <button
            onClick={() => { setPostLayout('separator'); showToast('Switched to Separator View ☰'); }}
            style={{
              display: 'flex', alignItems: 'center', gap: 4, padding: '5px 12px',
              borderRadius: 'var(--radius-full)', border: 'none', fontSize: '0.75rem', fontWeight: 700,
              cursor: 'pointer', transition: 'all 0.15s ease',
              background: postLayout === 'separator' ? 'var(--primary-blue)' : 'transparent',
              color: postLayout === 'separator' ? 'white' : 'var(--text-secondary)'
            }}
          >
            <Rows size={13} /> Separator View
          </button>
        </div>
      </div>

      {/* COMMUNITIES FEED */}
      {feedType === 'communities' && (
        <>
          <div style={{ padding: '16px', background: 'var(--bg-surface)', borderBottom: '1px solid var(--border-light)' }}>
            <h3 style={{ fontSize: '1rem', margin: '0 0 12px' }}>Your Asset & Rider Communities</h3>
            <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', scrollbarWidth: 'none', paddingBottom: '4px' }}>
              <button className="tag" style={{ background: 'var(--primary-blue)', color: 'white', border: 'none' }}>All</button>
              {myCommunities.map(c => (
                <button key={c} className="tag">{c}</button>
              ))}
            </div>
          </div>
          
          {/* Post Question Form */}
          <form onSubmit={handlePostCommunityQuestion} style={{ padding: '16px', display: 'flex', gap: '12px', background: 'var(--bg-main)', alignItems: 'center' }}>
            <img 
              src={currentUser?.avatar_url || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=150'} 
              alt="You" 
              style={{ width: 40, height: 40, borderRadius: '50%', objectFit: 'cover' }} 
            />
            <input 
              type="text" 
              placeholder="Ask a question or share a trail/locality update..." 
              value={newQuestionText}
              onChange={(e) => setNewQuestionText(e.target.value)}
              style={{ flex: 1, background: 'var(--bg-surface)', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-full)', padding: '10px 16px', outline: 'none', fontSize: '0.9rem' }} 
            />
            <button 
              type="submit" 
              className="btn-primary" 
              style={{ padding: '8px 16px', borderRadius: 'var(--radius-full)', fontSize: '0.85rem' }}
            >
              Post
            </button>
          </form>

          {communitiesList.map(post => {
            const isLiked = likedPosts.has(post.id);
            const likesNum = likesCount[post.id] ?? post.likes;
            const commentsNum = commentsCount[post.id] ?? post.comments;

            return (
              <React.Fragment key={post.id}>
                <div className={postLayout === 'tile' ? "feed-card-tile" : "feed-card-separator"} style={{ padding: '16px 0 0' }}>
                <div style={{ padding: '0 16px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                    <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                      <img src={post.authorImg} alt={post.author} style={{ width: 40, height: 40, borderRadius: '50%', objectFit: 'cover' }} />
                      <div>
                        <h4 style={{ margin: 0, fontSize: '0.95rem' }}>{post.author}</h4>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--text-secondary)', fontSize: '0.8rem' }}>
                          <span>{post.time}</span> • <span>in <strong>{post.community}</strong></span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <span style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--primary-blue)', background: '#e0f2fe', padding: '2px 8px', borderRadius: '4px' }}>{post.tag}</span>
                  <h3 style={{ margin: '8px 0 4px', fontSize: '1.1rem' }}>{post.title}</h3>
                  <p style={{ margin: '0 0 16px', fontSize: '0.95rem', lineHeight: 1.5, color: 'var(--text-primary)' }}>{post.text}</p>
                </div>

                {/* Community Post Actions */}
                <div style={{ display: 'flex', gap: '16px', borderTop: '1px solid var(--border-light)', padding: '12px 16px' }}>
                  <button 
                    className="icon-btn" 
                    style={{ fontSize: '0.9rem', gap: 6, color: isLiked ? '#ef4444' : 'inherit' }}
                    onClick={() => toggleLike(post.id)}
                  >
                    <Heart size={18} fill={isLiked ? '#ef4444' : 'none'} color={isLiked ? '#ef4444' : 'currentColor'} /> 
                    <span>{likesNum}</span>
                  </button>
                  <button 
                    className="icon-btn" 
                    style={{ fontSize: '0.9rem', gap: 6, color: activeCommentPostId === post.id ? 'var(--primary-blue)' : 'inherit' }}
                    onClick={() => toggleComments(post.id)}
                  >
                    <MessageCircle size={18} fill={activeCommentPostId === post.id ? 'var(--primary-blue)' : 'none'} /> 
                    <span>{commentsNum}</span>
                  </button>
                  <button 
                    className="icon-btn" 
                    style={{ fontSize: '0.9rem', gap: 6 }}
                    onClick={() => handleShare(post.title)}
                  >
                    <Share2 size={18} /> Share
                  </button>
                </div>

                {/* Comments Box */}
                {renderCommentsDrawer(post.id)}
              </div>
              {postLayout === 'separator' && <div className="post-separator" />}
            </React.Fragment>
          );
        })}
      </>
    )}

    {/* MAIN COMBINED FEED (Vehicles + Properties) */}
    {feedType !== 'communities' && activeFeed.map(post => {
      const isVehicle = post.category === 'cars' || post.category === 'bikes';
      const isLiked = likedPosts.has(post.id);
      const isSaved = savedPosts.has(post.id);
      const likesNum = likesCount[post.id] ?? post.likes;
      const commentsNum = commentsCount[post.id] ?? post.comments;

      return (
        <React.Fragment key={post.id}>
          <div className={postLayout === 'tile' ? "feed-card-tile" : "feed-card-separator"}>
            
            {/* Post Header */}
            <div className="post-header">
              <img src={post.authorImg} alt="Author" style={{ width: 40, height: 40, borderRadius: '50%', objectFit: 'cover', border: '1px solid var(--border-light)' }} />
              <div className="post-author-info">
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <span 
                    style={{ fontWeight: 600, fontSize: '0.95rem', cursor: 'pointer' }}
                    onClick={() => {
                      if (post.vehicleId === 'thar-roxx') navigate('/dealer/sireesh-auto');
                      else if (post.vehicleId === 'hunter-350') navigate('/dealer/kings-auto');
                      else if (post.vehicleId === 'curvv-ev') navigate('/dealer/garve-tata');
                      else navigate('/dealers');
                    }}
                  >
                    {post.builder}
                  </span>
                  {post.isVerified && <CheckCircle size={14} color="var(--primary-blue)" />}
                </div>
                <div style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>{post.time}</div>
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 600, background: '#f1f5f9', padding: '2px 8px', borderRadius: 4 }}>
                {isVehicle ? (post.category === 'cars' ? '🚗 Automobile' : '🏍️ Two-Wheeler') : '🏢 Real Estate'}
              </div>
            </div>

            {/* Post Title & Badges */}
            <div style={{ padding: '0 16px 12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--primary-blue)', letterSpacing: '0.5px' }}>{post.tag}</span>
                <div className="rera-badge">
                  <ShieldCheck size={12} color="var(--primary-blue)" /> 
                  {isVehicle ? (post.verificationBadge || 'ARAI Verified') : 'RERA Verified'}
                </div>
              </div>

              <h3 style={{ margin: '0 0 4px', fontSize: '1.25rem' }}>{post.title}</h3>
              {post.price && <div style={{ fontWeight: 600, fontSize: '1.1rem', marginBottom: '4px', color: 'var(--primary-blue)' }}>{post.price}</div>}
              
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                <MapPin size={14} /> {post.location}
              </div>

              {/* Specs chips for vehicles */}
              {post.specs && (
                <div style={{ display: 'flex', gap: 6, margin: '8px 0 0', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: '0.75rem', background: '#f8fafc', border: '1px solid var(--border-medium)', padding: '2px 8px', borderRadius: 4, fontWeight: 600 }}>
                    ⚡ {post.specs}
                  </span>
                </div>
              )}

              {post.text && <p style={{ margin: '8px 0 0', fontSize: '0.95rem', lineHeight: 1.4 }}>{post.text}</p>}

              {/* Bulk Buy Deal Progress Teaser */}
              {post.bulkDeal && (
                <div style={{
                  marginTop: 12, background: 'linear-gradient(135deg, #f0fdf4, #eff6ff)',
                  border: '1px solid #bfdbfe', borderRadius: 'var(--radius-md)', padding: '10px 14px'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                    <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#166534', display: 'flex', alignItems: 'center', gap: 6 }}>
                      <Users size={14} /> Group Buy: {post.bulkDeal.savings}
                    </div>
                    <span style={{ fontSize: '0.75rem', color: '#dc2626', fontWeight: 600 }}>
                      {post.bulkDeal.daysLeft} Days Left
                    </span>
                  </div>
                  <div style={{ width: '100%', height: 6, background: '#e2e8f0', borderRadius: 999, overflow: 'hidden' }}>
                    <div style={{
                      width: `${(post.bulkDeal.buyersJoined / post.bulkDeal.buyersNeeded) * 100}%`,
                      height: '100%', background: '#2563eb'
                    }} />
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: 4 }}>
                    {post.bulkDeal.buyersJoined}/{post.bulkDeal.buyersNeeded} Buyers joined the pool
                  </div>
                </div>
              )}
            </div>

            {/* Post Media (Only if image or video present) */}
            {(post.img || post.image) && (
              <div 
                className="post-media-container" 
                onClick={() => {
                  if (post.vehicleId) navigate(`/vehicle/${post.vehicleId}`);
                  else if (post.projectId) navigate(`/project/${post.projectId}`);
                  else if (!post.isUserCreated) navigate('/project/skyline');
                }} 
                style={{ cursor: post.vehicleId || post.projectId || !post.isUserCreated ? 'pointer' : 'default' }}
              >
                <img src={post.img || post.image} alt={post.title} className="post-img" />
                
                {/* Play Button - Centered ONLY if video */}
                {post.isVideo && (
                  <div className="play-button-overlay">
                    <div className="play-button-circle" title="Play Video Walkthrough">
                      <Play size={24} fill="white" color="white" style={{ marginLeft: 3 }} />
                    </div>
                    {post.videoDuration && (
                      <span className="video-duration-badge">
                        ▶ {post.videoDuration}
                      </span>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Interactive Social Actions (Like, Comment, Share, Bookmark) */}
            <div className="post-actions">
              <button 
                className="icon-btn"
                onClick={() => toggleLike(post.id)}
                style={{ color: isLiked ? '#ef4444' : 'inherit', transition: 'all 0.15s ease' }}
                title="Like"
              >
                <Heart size={22} fill={isLiked ? '#ef4444' : 'none'} color={isLiked ? '#ef4444' : 'currentColor'} /> 
                <span style={{ fontWeight: isLiked ? 700 : 500 }}>{likesNum}</span>
              </button>

              <button 
                className="icon-btn"
                onClick={() => toggleComments(post.id)}
                style={{ color: activeCommentPostId === post.id ? 'var(--primary-blue)' : 'inherit' }}
                title="Comment"
              >
                <MessageCircle size={22} fill={activeCommentPostId === post.id ? 'var(--primary-blue)' : 'none'} /> 
                <span>{commentsNum}</span>
              </button>

              <button 
                className="icon-btn" 
                onClick={() => handleShare(post.title)}
                title="Share link"
              >
                <Share2 size={22} />
              </button>

              <div style={{ flex: 1 }}></div>

              <button 
                className="icon-btn"
                onClick={() => toggleSave(post.id)}
                style={{ color: isSaved ? 'var(--primary-blue)' : 'inherit' }}
                title="Save post"
              >
                <Bookmark size={22} fill={isSaved ? 'var(--primary-blue)' : 'none'} />
              </button>
            </div>

            {/* Comments Drawer */}
            {renderCommentsDrawer(post.id)}

            {/* Primary Action Buttons */}
            <div className="post-primary-actions">
              {post.isUserCreated ? (
                <>
                  <button 
                    className="btn-secondary" 
                    style={{ flex: 1, gap: 6 }} 
                    onClick={() => handleShare(post.title)}
                  >
                    <Share2 size={16} /> Share Discussion
                  </button>
                  <button 
                    className="btn-primary" 
                    style={{ flex: 1.2, gap: 6 }}
                    onClick={() => toggleComments(post.id)}
                  >
                    <MessageCircle size={16} /> Reply ({commentsNum})
                  </button>
                </>
              ) : isVehicle ? (
                <>
                  <button 
                    className="btn-secondary" 
                    style={{ flex: 1 }} 
                    onClick={() => navigate(`/vehicle/${post.vehicleId}`)}
                  >
                    View Specs
                  </button>
                  <button 
                    className="btn-primary" 
                    style={{ flex: 1.2, gap: 6 }}
                    onClick={() => openTestDrive(post)}
                  >
                    <Calendar size={18} /> Book Test Drive
                  </button>
                  {post.bulkDeal && (
                    <button 
                      className="btn-primary" 
                      style={{ flex: 1, background: '#16a34a', border: 'none', gap: 6 }}
                      onClick={() => openJoinDeal(post.bulkDeal.id)}
                    >
                      <Users size={16} /> Bulk Buy
                    </button>
                  )}
                </>
              ) : (
                <>
                  <button className="btn-secondary" style={{ flex: 1 }} onClick={() => navigate('/project/skyline')}>View Project</button>
                  <button className="btn-primary" style={{ flex: 1 }} onClick={() => showToast('Site visit scheduled! Representative will reach out.')}><Calendar size={18} /> Schedule Visit</button>
                </>
              )}
            </div>

          </div>
          {postLayout === 'separator' && <div className="post-separator" />}
        </React.Fragment>
      );
    })}

    </div>
  );
};

export default BuyerDashboard;
