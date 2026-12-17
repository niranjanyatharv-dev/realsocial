import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, TrendingDown, MessageCircle, Calendar, MapPin, Building, ChevronLeft } from 'lucide-react';

const notifications = [
  {
    id: 1,
    type: 'ai',
    title: 'New project matching your search',
    message: 'Aura Villas matches your requirement for a 3BHK in Pune under 1 Cr.',
    time: '2 hours ago',
    icon: <Sparkles size={20} color="#0284c7" />,
    bg: '#e0f2fe',
    isUnread: true
  },
  {
    id: 2,
    type: 'price',
    title: 'Price updated for Skyline Heights',
    message: 'The base price has been reduced by 2% for early bookings.',
    time: '5 hours ago',
    icon: <TrendingDown size={20} color="#16a34a" />,
    bg: '#dcfce7',
    isUnread: true
  },
  {
    id: 3,
    type: 'social',
    title: 'Builder replied to your question',
    message: 'Aura Developers answered your question about nearby schools.',
    time: 'Yesterday',
    icon: <MessageCircle size={20} color="#d97706" />,
    bg: '#fef3c7',
    isUnread: false
  },
  {
    id: 4,
    type: 'visit',
    title: 'Your site visit is tomorrow',
    message: 'Reminder: Site visit at Skyline Heights tomorrow at 10:00 AM.',
    time: 'Yesterday',
    icon: <Calendar size={20} color="#7c3aed" />,
    bg: '#ede9fe',
    isUnread: false
  },
  {
    id: 5,
    type: 'alert',
    title: 'New property in your saved locality',
    message: 'Eco Spaces Tower B just launched in Wakad.',
    time: '2 days ago',
    icon: <MapPin size={20} color="#e11d48" />,
    bg: '#ffe4e6',
    isUnread: false
  },
  {
    id: 6,
    type: 'match',
    title: '3BHK matching your requirements was added',
    message: 'Toll Brothers added a new inventory that fits your criteria.',
    time: '3 days ago',
    icon: <Building size={20} color="#4f46e5" />,
    bg: '#e0e7ff',
    isUnread: false
  }
];

const NotificationCenter = () => {
  const navigate = useNavigate();

  return (
    <div className="feed-column" style={{ background: 'var(--bg-main)', minHeight: '100vh' }}>
      <div style={{ padding: '16px', background: 'var(--bg-surface)', borderBottom: '1px solid var(--border-light)', display: 'flex', alignItems: 'center', gap: '12px', position: 'sticky', top: 0, zIndex: 50 }}>
        <button onClick={() => navigate(-1)} style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
          <ChevronLeft size={24} />
        </button>
        <h2 style={{ fontSize: '1.25rem', margin: 0 }}>Notifications</h2>
      </div>

      <div style={{ padding: '16px' }}>
        {notifications.map(notif => (
          <div key={notif.id} style={{ 
            display: 'flex', gap: '16px', padding: '16px', marginBottom: '12px', 
            background: notif.isUnread ? 'var(--bg-surface)' : 'transparent', 
            borderRadius: 'var(--radius-md)', 
            border: notif.isUnread ? '1px solid var(--border-medium)' : '1px solid transparent' 
          }}>
            <div style={{ width: 48, height: 48, borderRadius: '50%', background: notif.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              {notif.icon}
            </div>
            <div>
              <h4 style={{ margin: '0 0 4px', fontSize: '1rem', color: 'var(--text-primary)' }}>{notif.title}</h4>
              <p style={{ margin: '0 0 8px', fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>{notif.message}</p>
              <span style={{ fontSize: '0.75rem', color: '#9ca3af' }}>{notif.time}</span>
            </div>
            {notif.isUnread && (
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--primary-blue)', marginTop: '6px' }}></div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default NotificationCenter;
