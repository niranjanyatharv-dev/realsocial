'use client';
import { API_BASE_URL } from '@/config/api';

import React, { useState, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Search, Send, Phone, Video, Info, MessageCircle, ArrowLeft } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { mockServices } from '../../data/mock_services';
import styles from './messages.module.css';

const DEFAULT_AVATAR = 'https://cdn-icons-png.flaticon.com/512/149/149071.png';

export const MessagesApp = () => {
  const router = useRouter();
  const { currentUser, loading: authLoading } = useAuth();
  const searchParams = useSearchParams();
  const providerId = searchParams.get('provider');
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [mobileShowThread, setMobileShowThread] = useState<boolean>(Boolean(providerId));
  const [inputText, setInputText] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [chats, setChats] = useState<any[]>([]);
  const [loadingChats, setLoadingChats] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    if (!currentUser?.id || currentUser.id === 'guest' || currentUser.role === 'guest') {
      setLoadingChats(false);
      return;
    }

    let active = true;
    const loadConversations = async () => {
      setLoadingChats(true);
      try {
        const res = await fetch(`${API_BASE_URL}/api/v1/messages/user/${currentUser.id}`);
        const data = await res.json();
        let fetchedChats: any[] = data.status === 'success' && Array.isArray(data.data) ? data.data : [];
        let targetChatId = fetchedChats.length > 0 ? fetchedChats[0].id : null;

        if (providerId) {
          const mockProvider = mockServices.find(s => s.id === providerId);
          if (mockProvider) {
            const fakeChat = {
              id: `fake_prov_${mockProvider.id}`,
              participants: [
                { id: currentUser.id, name: 'You' },
                { id: `prov_${mockProvider.id}`, name: mockProvider.name, avatarUrl: mockProvider.avatar }
              ],
              messages: [
                {
                  id: 'm1',
                  senderId: `prov_${mockProvider.id}`,
                  content: `Hi! You enquired about our services. How can ${mockProvider.name} help you today?`,
                  timestamp: new Date().toISOString()
                }
              ],
              lastMessage: `Hi! You enquired about our services...`,
              unreadCount: 1,
              updatedAt: new Date().toISOString()
            };
            fetchedChats = [fakeChat, ...fetchedChats.filter(c => c.id !== fakeChat.id)];
            targetChatId = fakeChat.id;
          } else {
            // Look up live registered Business / Service Provider
            try {
              const bizRes = await fetch(`${API_BASE_URL}/api/v1/businesses/${providerId}`);
              const bizJson = await bizRes.json();
              if (bizJson.status === 'success' && bizJson.data) {
                const biz = bizJson.data;
                const ownerUserId =
                  biz.members?.find((m: any) => m.role === 'owner')?.userId ||
                  biz.members?.[0]?.userId;

                if (ownerUserId && ownerUserId !== currentUser.id) {
                  const chatRes = await fetch(`${API_BASE_URL}/api/v1/messages`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ userId: currentUser.id, targetUserId: ownerUserId })
                  });
                  const chatJson = await chatRes.json();
                  if (chatJson.status === 'success' && chatJson.data) {
                    const realChat = {
                      ...chatJson.data,
                      participants: (chatJson.data.participants || []).map((p: any) =>
                        p.id === ownerUserId
                          ? { ...p, name: biz.name || p.name, avatarUrl: biz.logoUrl || p.avatarUrl || DEFAULT_AVATAR }
                          : p
                      )
                    };
                    fetchedChats = [realChat, ...fetchedChats.filter(c => c.id !== realChat.id)];
                    targetChatId = realChat.id;
                  }
                } else {
                  // Fallback preview chat when messaging your own listing or unlinked business
                  const previewChat = {
                    id: `fake_prov_${biz.id}`,
                    participants: [
                      { id: currentUser.id, name: 'You' },
                      { id: `prov_${biz.id}`, name: biz.name, avatarUrl: biz.logoUrl || DEFAULT_AVATAR }
                    ],
                    messages: [
                      {
                        id: 'm1',
                        senderId: `prov_${biz.id}`,
                        content: `Welcome to ${biz.name}. Send a message below to test your enquiry flow!`,
                        timestamp: new Date().toISOString()
                      }
                    ],
                    lastMessage: `Welcome to ${biz.name}`,
                    unreadCount: 0,
                    updatedAt: new Date().toISOString()
                  };
                  fetchedChats = [previewChat, ...fetchedChats.filter(c => c.id !== previewChat.id)];
                  targetChatId = previewChat.id;
                }
              }
            } catch (err) {
              console.error('Failed to resolve provider chat:', err);
            }
          }
        }

        if (!active) return;
        setChats(fetchedChats);
        if (providerId) {
          setActiveChatId(targetChatId);
          setMobileShowThread(true);
        } else if (!activeChatId) {
          setActiveChatId(targetChatId);
        }
      } catch (err) {
        console.error('Failed loading messages:', err);
      } finally {
        if (active) setLoadingChats(false);
      }
    };

    loadConversations();
    return () => { active = false; };
  }, [authLoading, currentUser?.id, currentUser?.role, providerId]);

  useEffect(() => {
    if (!activeChatId || activeChatId.startsWith('fake_prov_')) return;
    fetch(`${API_BASE_URL}/api/v1/messages/${activeChatId}`)
      .then(res => res.json())
      .then(data => {
        if (data.status === 'success' && data.data) {
          setChats(prev => prev.map(c => c.id === activeChatId ? { ...c, messages: data.data.messages || [] } : c));
        }
      })
      .catch(err => console.error('Failed loading chat history:', err));
  }, [activeChatId]);

  if (authLoading) {
    return (
      <div style={{ minHeight: 'calc(100vh - 80px)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)' }}>
        Loading messages...
      </div>
    );
  }

  if (!currentUser || currentUser.id === 'guest' || currentUser.role === 'guest') {
    const redirectTarget = providerId ? `/messages?provider=${encodeURIComponent(providerId)}` : '/messages';
    return (
      <div style={{ minHeight: 'calc(100vh - 80px)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 32, textAlign: 'center', background: 'var(--bg-main)' }}>
        <MessageCircle size={48} color="#2563eb" style={{ marginBottom: 14 }} />
        <h2 style={{ margin: '0 0 8px', color: 'var(--text-primary)' }}>Sign in to send messages</h2>
        <p style={{ margin: '0 0 20px', color: 'var(--text-secondary)', maxWidth: 400 }}>
          Log in to your RealSocial account to chat directly with service providers, dealers, and builders.
        </p>
        <button
          onClick={() => router.push(`/login?redirect=${encodeURIComponent(redirectTarget)}`)}
          style={{ background: '#2563eb', color: 'white', border: 'none', padding: '11px 24px', borderRadius: 10, fontWeight: 700, cursor: 'pointer' }}
        >
          Log In to Message
        </button>
      </div>
    );
  }

  const visibleChats = chats.filter(chat => {
    if (!searchQuery.trim()) return true;
    const partner = chat.participants?.find((p: any) => p.id !== currentUser?.id) || chat.participants?.[0];
    return `${partner?.name || ''} ${chat.lastMessage || ''}`.toLowerCase().includes(searchQuery.toLowerCase());
  });

  const activeChat = chats.find(c => c.id === activeChatId);
  const otherParticipant = activeChat?.participants?.find((p: any) => p.id !== currentUser?.id) || activeChat?.participants?.[0];

  const handleSendMessage = async () => {
    if (!inputText.trim() || !activeChatId || !currentUser) return;

    const tempText = inputText.trim();
    setInputText('');

    const newMessage = {
      id: `m_${Date.now()}`,
      senderId: currentUser.id,
      content: tempText,
      timestamp: new Date().toISOString()
    };

    setChats(prev => prev.map(chat => {
      if (chat.id === activeChatId) {
        return {
          ...chat,
          messages: [...(chat.messages || []), newMessage],
          lastMessage: tempText,
          updatedAt: new Date().toISOString()
        };
      }
      return chat;
    }));

    try {
      if (!activeChatId.startsWith('fake_prov_')) {
        await fetch(`${API_BASE_URL}/api/v1/messages/${activeChatId}/messages`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ senderId: currentUser.id, content: tempText })
        });
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className={styles.messagesShell}>
      {/* Sidebar */}
      <div className={`${styles.sidebar} ${mobileShowThread ? styles.mobileHidden : ''}`}>
        <div style={{ padding: '16px', borderBottom: '1px solid var(--border-light)' }}>
          <h2 style={{ margin: '0 0 12px', fontSize: '1.35rem', fontWeight: 800 }}>Messages</h2>
          <div style={{ position: 'relative' }}>
            <Search style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} size={17} />
            <input 
              type="text" 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search messages..." 
              style={{ width: '100%', padding: '9px 12px 9px 36px', borderRadius: 'var(--radius-full)', border: '1px solid var(--border-medium)', background: 'var(--bg-main)', outline: 'none', fontSize: '0.88rem', boxSizing: 'border-box' }}
            />
          </div>
        </div>

        <div style={{ flex: 1, minHeight: 0, overflowY: 'auto' }}>
          {loadingChats ? (
            <div style={{ padding: 20, fontSize: '0.86rem', color: 'var(--text-secondary)' }}>Loading chats...</div>
          ) : visibleChats.length === 0 ? (
            <div style={{ padding: 20, fontSize: '0.86rem', color: 'var(--text-secondary)' }}>No conversations yet.</div>
          ) : visibleChats.map(chat => {
            const partner = chat.participants?.find((p: any) => p.id !== currentUser?.id) || chat.participants?.[0];
            const isActive = chat.id === activeChatId;
            return (
              <div 
                key={chat.id} 
                onClick={() => {
                  setActiveChatId(chat.id);
                  setMobileShowThread(true);
                }}
                style={{ 
                  display: 'flex', alignItems: 'center', gap: '12px', padding: '14px 16px', cursor: 'pointer',
                  background: isActive ? 'var(--bg-main)' : 'transparent',
                  borderBottom: '1px solid var(--border-light)',
                  borderLeft: isActive ? '4px solid var(--primary-blue)' : '4px solid transparent'
                }}
              >
                <div style={{ position: 'relative' }}>
                  <img
                    src={partner?.avatarUrl || DEFAULT_AVATAR}
                    alt={partner?.name || 'User'}
                    onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = DEFAULT_AVATAR; }}
                    style={{ width: 44, height: 44, borderRadius: '50%', objectFit: 'cover' }}
                  />
                  {chat.unreadCount > 0 && (
                    <div style={{ position: 'absolute', top: 0, right: 0, width: 12, height: 12, background: '#ef4444', borderRadius: '50%', border: '2px solid white' }} />
                  )}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '4px' }}>
                    <h4 style={{ margin: 0, fontSize: '0.92rem', fontWeight: isActive ? 700 : 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{partner?.name || 'Provider'}</h4>
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>
                      {chat.updatedAt ? new Date(chat.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                    </span>
                  </div>
                  <p style={{ margin: 0, fontSize: '0.82rem', color: chat.unreadCount > 0 ? 'var(--text-primary)' : 'var(--text-secondary)', fontWeight: chat.unreadCount > 0 ? 600 : 400, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {chat.lastMessage || 'Start conversation'}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Chat Area */}
      <div className={`${styles.chatPane} ${!mobileShowThread ? styles.mobileHidden : ''}`}>
        {activeChat ? (
          <>
            {/* Chat Header */}
            <div className={styles.chatHeader}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                <button
                  type="button"
                  aria-label="Back to conversations"
                  onClick={() => setMobileShowThread(false)}
                  className={styles.mobileBackBtn}
                >
                  <ArrowLeft size={20} />
                </button>
                <img
                  src={otherParticipant?.avatarUrl || DEFAULT_AVATAR}
                  alt={otherParticipant?.name || 'User'}
                  onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = DEFAULT_AVATAR; }}
                  style={{ width: 40, height: 40, borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }}
                />
                <div style={{ minWidth: 0 }}>
                  <h3 style={{ margin: '0 0 2px', fontSize: '1rem', fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{otherParticipant?.name || 'Service Provider'}</h3>
                  <div style={{ fontSize: '0.76rem', color: 'var(--primary-blue)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--primary-blue)' }} /> Active
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '8px', color: 'var(--text-secondary)', flexShrink: 0 }}>
                <button className="icon-btn" style={{ padding: 6 }}><Phone size={18} /></button>
                <button className="icon-btn" style={{ padding: 6 }}><Video size={18} /></button>
                <button className="icon-btn" style={{ padding: 6 }}><Info size={18} /></button>
              </div>
            </div>

            {/* Messages Flow */}
            <div className={styles.messagesScroll}>
              <div style={{ textAlign: 'center', margin: '8px 0' }}>
                <span style={{ background: 'var(--border-light)', padding: '4px 12px', borderRadius: 'var(--radius-full)', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                  Conversation
                </span>
              </div>
              {(activeChat.messages || []).map((msg: any) => {
                const isMe = msg.senderId === currentUser?.id;
                return (
                  <div key={msg.id} style={{ display: 'flex', justifyContent: isMe ? 'flex-end' : 'flex-start' }}>
                    {!isMe && (
                      <img
                        src={otherParticipant?.avatarUrl || DEFAULT_AVATAR}
                        onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = DEFAULT_AVATAR; }}
                        style={{ width: 32, height: 32, borderRadius: '50%', objectFit: 'cover', marginRight: '12px', alignSelf: 'flex-end' }}
                        alt=""
                      />
                    )}
                    <div style={{ maxWidth: '65%' }}>
                      <div style={{ 
                        padding: '12px 16px', 
                        background: isMe ? 'var(--primary-blue)' : 'var(--bg-surface)', 
                        color: isMe ? 'white' : 'var(--text-primary)',
                        borderRadius: isMe ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                        border: isMe ? 'none' : '1px solid var(--border-light)',
                        fontSize: '0.95rem',
                        lineHeight: 1.5,
                        boxShadow: '0 2px 4px rgba(0,0,0,0.02)'
                      }}>
                        {msg.content}
                      </div>
                      <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', marginTop: '4px', textAlign: isMe ? 'right' : 'left' }}>
                        {msg.timestamp ? new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Just now'}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Input Area */}
            <div className={styles.inputBar}>
              <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-end' }}>
                <div style={{ flex: 1, background: 'var(--bg-main)', border: '1px solid var(--border-medium)', borderRadius: '24px', padding: '9px 16px' }}>
                  <textarea 
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleSendMessage();
                      }
                    }}
                    placeholder="Type your message..."
                    style={{ width: '100%', border: 'none', background: 'transparent', outline: 'none', resize: 'none', maxHeight: 120, fontSize: '0.95rem', fontFamily: 'inherit', color: 'var(--text-primary)' }}
                    rows={1}
                  />
                </div>
                <button 
                  onClick={handleSendMessage}
                  aria-label="Send message"
                  style={{ width: 44, height: 44, borderRadius: '50%', background: inputText.trim() ? 'var(--primary-blue)' : 'var(--border-medium)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', border: 'none', cursor: inputText.trim() ? 'pointer' : 'default', flexShrink: 0, transition: 'all 0.2s' }}
                >
                  <Send size={18} style={{ marginLeft: 2 }} />
                </button>
              </div>
            </div>
          </>
        ) : (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)', padding: 24, textAlign: 'center' }}>
            <MessageCircle size={48} style={{ marginBottom: 16, opacity: 0.5 }} />
            <h3>Select a conversation</h3>
            <p>Choose a chat from the sidebar to start messaging.</p>
          </div>
        )}
      </div>
    </div>
  );
};
