'use client';
import { API_BASE_URL } from '@/config/api';

import React, { useState, useEffect, useMemo } from 'react';
import { 
  Upload, FileSpreadsheet, Calendar, Clock, CheckCircle2, 
  AlertCircle, Sparkles, Trash2, Send, Download, RefreshCw, Eye,
  Search, Sliders, ChevronRight, Zap, Check, FileText, Copy
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

interface ScheduledPost {
  id: string;
  builderId: string;
  title: string;
  category: string;
  price?: string;
  imageUrl?: string;
  content: string;
  scheduledAt: string;
  status: 'scheduled' | 'published' | 'failed';
  publishedPostId?: string;
  error?: string;
  rawDeal?: Record<string, any>;
}

type EngineTab = 'upload' | 'queue' | 'history' | 'settings';

export const PostEngineManager: React.FC = () => {
  const { currentUser } = useAuth();
  const [activeTab, setActiveTab] = useState<EngineTab>('upload');
  
  const [schedules, setSchedules] = useState<ScheduledPost[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [parsedRows, setParsedRows] = useState<any[]>([]);
  const [intervalHours, setIntervalHours] = useState<number>(24);
  const [autoPublishFirst, setAutoPublishFirst] = useState<boolean>(true);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);
  const [previewItem, setPreviewItem] = useState<ScheduledPost | null>(null);
  
  // Search & Copy
  const [searchQuery, setSearchQuery] = useState('');
  const [isCopied, setIsCopied] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  // Settings
  const [defaultHashtags, setDefaultHashtags] = useState('#RealSocial #BulkBuyDeal #ExclusiveLaunch');
  const [autoEmoji, setAutoEmoji] = useState(true);

  const builderId = currentUser?.id || 'usr_3';

  const fetchSchedules = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/post-engine/schedules/${builderId}`);
      const data = await res.json();
      if (data.status === 'success') {
        setSchedules(data.data || []);
      }
    } catch (err) {
      console.warn('Could not load schedules from server:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSchedules();
  }, [builderId]);

  const handleFileChange = async (selectedFile: File) => {
    setFile(selectedFile);
    setStatusMessage(null);
    try {
      const text = await selectedFile.text();
      const lines = text.trim().split(/\r?\n/).filter(l => l.trim().length > 0);
      if (lines.length > 1) {
        const headers = lines[0].split(',').map(h => h.trim().toLowerCase().replace(/["']/g, ''));
        const rows = lines.slice(1, 4).map(line => {
          const vals = line.split(',').map(v => v.trim().replace(/["']/g, ''));
          const rowObj: Record<string, string> = {};
          headers.forEach((h, i) => { rowObj[h] = vals[i] || ''; });
          return rowObj;
        });
        setParsedRows(rows);
      }
    } catch (_) {
      setParsedRows([]);
    }
  };

  const handleFileUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      setStatusMessage({ type: 'error', text: 'Please select a CSV or Excel sheet first.' });
      return;
    }

    setUploading(true);
    setStatusMessage(null);

    try {
      const text = await file.text();
      const res = await fetch(`${API_BASE_URL}/api/v1/post-engine/upload`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          builderId,
          csvContent: text,
          scheduleConfig: {
            intervalHours: Number(intervalHours),
            autoPublishFirst
          }
        })
      });

      const data = await res.json();
      if (res.ok && data.status === 'success') {
        setStatusMessage({
          type: 'success',
          text: `🎉 Successfully queued ${data.totalScheduled} deals! Switched to Active Queue.`
        });
        setFile(null);
        setParsedRows([]);
        await fetchSchedules();
        setActiveTab('queue');
      } else {
        setStatusMessage({ type: 'error', text: data.message || 'Upload failed.' });
      }
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: err.message || 'Error processing batch upload.' });
    } finally {
      setUploading(false);
    }
  };

  const handlePublishNow = async (id: string) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/post-engine/publish-now/${id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ builderId })
      });
      if (res.ok) {
        fetchSchedules();
      }
    } catch (err) {
      console.error('Failed to trigger instant publish:', err);
    }
  };

  const handleCancel = async (id: string) => {
    if (!confirm('Cancel and remove this scheduled post?')) return;
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/post-engine/schedules/${id}?builderId=${builderId}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        setSchedules(prev => prev.filter(s => s.id !== id));
      }
    } catch (err) {
      console.error('Failed to cancel schedule:', err);
    }
  };

  const downloadSampleTemplate = () => {
    window.open(`${API_BASE_URL}/api/v1/post-engine/template`, '_blank');
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  // Lists
  const scheduledPosts = useMemo(() => schedules.filter(s => s.status === 'scheduled'), [schedules]);
  const publishedPosts = useMemo(() => schedules.filter(s => s.status === 'published'), [schedules]);

  const filteredQueue = useMemo(() => {
    return scheduledPosts.filter(item => 
      !searchQuery || 
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.price && item.price.toLowerCase().includes(searchQuery.toLowerCase()))
    );
  }, [scheduledPosts, searchQuery]);

  const filteredHistory = useMemo(() => {
    return publishedPosts.filter(item => 
      !searchQuery || 
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.price && item.price.toLowerCase().includes(searchQuery.toLowerCase()))
    );
  }, [publishedPosts, searchQuery]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* Top Banner - Consistent with Admin/Builder Card Theme */}
      <div style={{
        background: 'white',
        borderRadius: '16px',
        border: '1px solid #e2e8f0',
        padding: '24px',
        boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
        display: 'flex',
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '16px'
      }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
            <span style={{ 
              background: '#eff6ff', 
              color: '#2563eb', 
              padding: '4px 10px', 
              borderRadius: '20px', 
              fontSize: '0.75rem', 
              fontWeight: 700, 
              display: 'flex', 
              alignItems: 'center', 
              gap: 4 
            }}>
              <Sparkles size={14} /> Automated Post Engine
            </span>
            <span style={{ 
              background: '#ecfdf5', 
              color: '#16a34a', 
              padding: '4px 10px', 
              borderRadius: '20px', 
              fontSize: '0.75rem', 
              fontWeight: 600, 
              display: 'flex', 
              alignItems: 'center', 
              gap: 4 
            }}>
              <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#16a34a' }} />
              Cron Active (30s)
            </span>
          </div>
          <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#0f172a', margin: '0 0 4px' }}>
            Automated Deal Posting & Batch Scheduler
          </h2>
          <p style={{ fontSize: '0.875rem', color: '#64748b', margin: 0 }}>
            Upload spreadsheet with deals & images once. The engine writes marketing copy and posts daily to the feed.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button
            onClick={downloadSampleTemplate}
            style={{
              background: '#f8fafc',
              color: '#334155',
              border: '1px solid #cbd5e1',
              padding: '8px 16px',
              borderRadius: '8px',
              fontWeight: 600,
              fontSize: '0.85rem',
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              cursor: 'pointer'
            }}
          >
            <Download size={15} color="#2563eb" /> Download CSV Template
          </button>
          <button
            onClick={fetchSchedules}
            disabled={loading}
            style={{
              background: 'white',
              border: '1px solid #e2e8f0',
              padding: '8px 12px',
              borderRadius: '8px',
              cursor: 'pointer',
              color: '#64748b'
            }}
            title="Refresh Data"
          >
            <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      {/* Modern Clean Tabs Bar (Matching Admin / Builder White Theme) */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        borderBottom: '1px solid #e2e8f0',
        paddingBottom: '8px'
      }}>
        <button
          onClick={() => setActiveTab('upload')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '10px 18px',
            borderRadius: '10px',
            border: 'none',
            fontSize: '0.875rem',
            fontWeight: 700,
            cursor: 'pointer',
            background: activeTab === 'upload' ? '#2563eb' : 'transparent',
            color: activeTab === 'upload' ? 'white' : '#64748b',
            transition: 'all 0.15s ease'
          }}
        >
          <Upload size={16} /> Upload Deals & Batch
        </button>

        <button
          onClick={() => setActiveTab('queue')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '10px 18px',
            borderRadius: '10px',
            border: 'none',
            fontSize: '0.875rem',
            fontWeight: 700,
            cursor: 'pointer',
            background: activeTab === 'queue' ? '#2563eb' : 'transparent',
            color: activeTab === 'queue' ? 'white' : '#64748b',
            transition: 'all 0.15s ease'
          }}
        >
          <Clock size={16} color={activeTab === 'queue' ? 'white' : '#f59e0b'} />
          Active Queue
          <span style={{
            background: activeTab === 'queue' ? 'rgba(255,255,255,0.25)' : '#f1f5f9',
            color: activeTab === 'queue' ? 'white' : '#334155',
            padding: '2px 8px',
            borderRadius: '12px',
            fontSize: '0.75rem',
            fontWeight: 800
          }}>
            {scheduledPosts.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('history')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '10px 18px',
            borderRadius: '10px',
            border: 'none',
            fontSize: '0.875rem',
            fontWeight: 700,
            cursor: 'pointer',
            background: activeTab === 'history' ? '#2563eb' : 'transparent',
            color: activeTab === 'history' ? 'white' : '#64748b',
            transition: 'all 0.15s ease'
          }}
        >
          <CheckCircle2 size={16} color={activeTab === 'history' ? 'white' : '#16a34a'} />
          Published History
          <span style={{
            background: activeTab === 'history' ? 'rgba(255,255,255,0.25)' : '#f1f5f9',
            color: activeTab === 'history' ? 'white' : '#334155',
            padding: '2px 8px',
            borderRadius: '12px',
            fontSize: '0.75rem',
            fontWeight: 800
          }}>
            {publishedPosts.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('settings')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '10px 18px',
            borderRadius: '10px',
            border: 'none',
            fontSize: '0.875rem',
            fontWeight: 700,
            cursor: 'pointer',
            background: activeTab === 'settings' ? '#2563eb' : 'transparent',
            color: activeTab === 'settings' ? 'white' : '#64748b',
            transition: 'all 0.15s ease'
          }}
        >
          <Sliders size={16} /> Engine Settings
        </button>
      </div>

      {/* ========================================================= */}
      {/* TAB 1: UPLOAD DEALS                                       */}
      {/* ========================================================= */}
      {activeTab === 'upload' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: '24px' }}>
          
          <div style={{
            gridColumn: 'span 8',
            background: 'white',
            borderRadius: '16px',
            border: '1px solid #e2e8f0',
            padding: '28px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
          }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#0f172a', margin: '0 0 6px', display: 'flex', alignItems: 'center', gap: 8 }}>
              <FileSpreadsheet size={20} color="#2563eb" /> Import Deals Spreadsheet
            </h3>
            <p style={{ fontSize: '0.85rem', color: '#64748b', margin: '0 0 20px' }}>
              Upload your Excel or CSV file. We will generate creative captions, extract hashtags, and post automatically.
            </p>

            <form onSubmit={handleFileUpload} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              
              {/* Dropzone */}
              <div
                onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
                onDragLeave={() => setDragActive(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragActive(false);
                  if (e.dataTransfer.files?.[0]) handleFileChange(e.dataTransfer.files[0]);
                }}
                style={{
                  border: `2px dashed ${dragActive ? '#2563eb' : file ? '#16a34a' : '#cbd5e1'}`,
                  background: dragActive ? '#eff6ff' : file ? '#f0fdf4' : '#f8fafc',
                  borderRadius: '12px',
                  padding: '36px 20px',
                  textAlign: 'center',
                  cursor: 'pointer',
                  position: 'relative',
                  transition: 'all 0.2s'
                }}
              >
                <input
                  type="file"
                  accept=".csv, text/csv"
                  style={{ position: 'absolute', inset: 0, opacity: 0, cursor: 'pointer', width: '100%', height: '100%' }}
                  onChange={e => {
                    if (e.target.files?.[0]) handleFileChange(e.target.files[0]);
                  }}
                />

                <div style={{
                  width: 48,
                  height: 48,
                  borderRadius: '12px',
                  background: file ? '#dcfce7' : '#e0e7ff',
                  color: file ? '#16a34a' : '#4338ca',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 12px'
                }}>
                  {file ? <Check size={24} /> : <Upload size={24} />}
                </div>

                {file ? (
                  <div>
                    <div style={{ fontSize: '0.95rem', fontWeight: 700, color: '#16a34a', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                      <CheckCircle2 size={16} /> {file.name}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: 4 }}>
                      {(file.size / 1024).toFixed(1)} KB • Click or drag another file to replace
                    </div>
                  </div>
                ) : (
                  <div>
                    <div style={{ fontSize: '0.95rem', fontWeight: 700, color: '#1e293b' }}>
                      Click to choose CSV/Excel file or drag & drop here
                    </div>
                    <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: 4 }}>
                      Required columns: <span style={{ fontFamily: 'monospace', color: '#2563eb' }}>title, category, price, discount, location, specs, image, description</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Parsed Rows Sample Table */}
              {parsedRows.length > 0 && (
                <div style={{ background: '#f8fafc', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '16px' }}>
                  <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#334155', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Sparkles size={14} color="#2563eb" /> Verified Sample Rows ({parsedRows.length} detected)
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {parsedRows.map((r, i) => (
                      <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 12px', background: 'white', borderRadius: 8, border: '1px solid #e2e8f0', fontSize: '0.8rem' }}>
                        <span style={{ fontWeight: 600, color: '#0f172a' }}>{r.title || 'Untitled'}</span>
                        <span style={{ background: '#eff6ff', color: '#2563eb', padding: '2px 8px', borderRadius: 4, fontWeight: 700, fontSize: '0.75rem' }}>{r.category || 'Deal'}</span>
                        <span style={{ fontWeight: 700, color: '#16a34a' }}>{r.price || 'Price on req'}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Posting Settings */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', background: '#f8fafc', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                <div>
                  <label style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', color: '#475569', display: 'block', marginBottom: 6 }}>
                    Posting Cadence
                  </label>
                  <select
                    value={intervalHours}
                    onChange={e => setIntervalHours(Number(e.target.value))}
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      borderRadius: 8,
                      border: '1px solid #cbd5e1',
                      background: 'white',
                      fontSize: '0.85rem',
                      fontWeight: 600,
                      color: '#0f172a',
                      outline: 'none'
                    }}
                  >
                    <option value={12}>Twice a day (Every 12 hours)</option>
                    <option value={24}>Once a day (Every 24 hours - Recommended)</option>
                    <option value={48}>Every 2 days (48 hours)</option>
                    <option value={72}>Every 3 days (72 hours)</option>
                  </select>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', paddingTop: 16 }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={autoPublishFirst}
                      onChange={e => setAutoPublishFirst(e.target.checked)}
                      style={{ width: 16, height: 16, accentColor: '#2563eb' }}
                    />
                    <div>
                      <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#0f172a' }}>Publish 1st deal immediately</div>
                      <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Post #1 goes live to feed right now</div>
                    </div>
                  </label>
                </div>
              </div>

              {statusMessage && (
                <div style={{
                  padding: '12px 16px',
                  borderRadius: 8,
                  fontSize: '0.85rem',
                  fontWeight: 600,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  background: statusMessage.type === 'success' ? '#dcfce7' : '#fee2e2',
                  color: statusMessage.type === 'success' ? '#16a34a' : '#dc2626',
                  border: `1px solid ${statusMessage.type === 'success' ? '#bbf7d0' : '#fecaca'}`
                }}>
                  {statusMessage.type === 'success' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
                  <span>{statusMessage.text}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={uploading || !file}
                style={{
                  background: uploading || !file ? '#94a3b8' : '#2563eb',
                  color: 'white',
                  border: 'none',
                  padding: '12px 24px',
                  borderRadius: '10px',
                  fontWeight: 700,
                  fontSize: '0.9rem',
                  cursor: uploading || !file ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 8,
                  boxShadow: '0 2px 4px rgba(37,99,235,0.2)'
                }}
              >
                {uploading ? (
                  <>
                    <RefreshCw size={16} className="animate-spin" /> Generating Copy & Launching Schedule...
                  </>
                ) : (
                  <>
                    <Sparkles size={16} /> Process Deal Sheet & Start Auto-Posting
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Right Column: Instructions */}
          <div style={{
            gridColumn: 'span 4',
            background: 'white',
            borderRadius: '16px',
            border: '1px solid #e2e8f0',
            padding: '24px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
            display: 'flex',
            flexDirection: 'column',
            gap: '16px'
          }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 800, color: '#0f172a', margin: 0, display: 'flex', alignItems: 'center', gap: 6 }}>
              <FileText size={18} color="#2563eb" /> Spreadsheet Format
            </h3>
            <p style={{ fontSize: '0.85rem', color: '#64748b', margin: 0, lineHeight: 1.5 }}>
              Use our standardized format to import your listings in bulk. The algorithm automatically creates engaging copy from these fields:
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: '0.8rem' }}>
              <div style={{ background: '#f8fafc', padding: '10px 12px', borderRadius: 8, border: '1px solid #e2e8f0' }}>
                <span style={{ fontWeight: 700, color: '#0f172a' }}>title</span>: Project or vehicle model name
              </div>
              <div style={{ background: '#f8fafc', padding: '10px 12px', borderRadius: 8, border: '1px solid #e2e8f0' }}>
                <span style={{ fontWeight: 700, color: '#0f172a' }}>price</span>: Discounted or special bulk price
              </div>
              <div style={{ background: '#f8fafc', padding: '10px 12px', borderRadius: 8, border: '1px solid #e2e8f0' }}>
                <span style={{ fontWeight: 700, color: '#0f172a' }}>discount</span>: Savings amount or percentage
              </div>
              <div style={{ background: '#f8fafc', padding: '10px 12px', borderRadius: 8, border: '1px solid #e2e8f0' }}>
                <span style={{ fontWeight: 700, color: '#0f172a' }}>image</span>: Direct image URL for post banner
              </div>
            </div>

            <button
              onClick={downloadSampleTemplate}
              style={{
                background: '#f8fafc',
                color: '#2563eb',
                border: '1px solid #2563eb',
                padding: '10px 16px',
                borderRadius: '8px',
                fontWeight: 700,
                fontSize: '0.85rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
                marginTop: 'auto'
              }}
            >
              <Download size={15} /> Download Sample File
            </button>
          </div>

        </div>
      )}

      {/* ========================================================= */}
      {/* TAB 2: ACTIVE QUEUE                                       */}
      {/* ========================================================= */}
      {activeTab === 'queue' && (
        <div style={{
          background: 'white',
          borderRadius: '16px',
          border: '1px solid #e2e8f0',
          padding: '24px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
            <div>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#0f172a', margin: '0 0 4px', display: 'flex', alignItems: 'center', gap: 8 }}>
                <Clock size={18} color="#f59e0b" /> Scheduled Queue ({scheduledPosts.length})
              </h3>
              <p style={{ fontSize: '0.85rem', color: '#64748b', margin: 0 }}>
                Deals scheduled for future publication. The system will post each deal automatically.
              </p>
            </div>

            <div style={{ position: 'relative' }}>
              <Search size={14} color="#94a3b8" style={{ position: 'absolute', left: 10, top: 10 }} />
              <input
                type="text"
                placeholder="Search queue..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                style={{
                  padding: '6px 12px 6px 32px',
                  borderRadius: 8,
                  border: '1px solid #cbd5e1',
                  fontSize: '0.85rem',
                  outline: 'none',
                  width: 220
                }}
              />
            </div>
          </div>

          {filteredQueue.length === 0 ? (
            <div style={{ padding: '60px 20px', textAlign: 'center', color: '#64748b' }}>
              <Clock size={40} color="#cbd5e1" style={{ margin: '0 auto 12px' }} />
              <div style={{ fontSize: '1rem', fontWeight: 700, color: '#334155' }}>No posts currently in queue.</div>
              <p style={{ fontSize: '0.85rem', color: '#94a3b8', marginTop: 4 }}>
                Upload a spreadsheet in the "Upload Deals & Batch" tab to schedule new posts.
              </p>
              <button
                onClick={() => setActiveTab('upload')}
                style={{
                  marginTop: 16,
                  background: '#2563eb',
                  color: 'white',
                  border: 'none',
                  padding: '8px 18px',
                  borderRadius: 8,
                  fontWeight: 600,
                  fontSize: '0.85rem',
                  cursor: 'pointer'
                }}
              >
                Upload Deals Now
              </button>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '16px' }}>
              {filteredQueue.map(post => (
                <div
                  key={post.id}
                  style={{
                    background: '#f8fafc',
                    borderRadius: '12px',
                    border: '1px solid #e2e8f0',
                    padding: '16px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: 12
                  }}
                >
                  <div style={{ display: 'flex', gap: 12 }}>
                    <img
                      src={post.imageUrl || 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=400&q=80'}
                      alt={post.title}
                      style={{ width: 72, height: 72, borderRadius: 8, objectCover: 'cover', flexShrink: 0, border: '1px solid #cbd5e1' }}
                    />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                        <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#0f172a', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {post.title}
                        </div>
                        <span style={{ background: '#fef3c7', color: '#b45309', padding: '2px 8px', borderRadius: 4, fontWeight: 700, fontSize: '0.7rem' }}>
                          Scheduled
                        </span>
                      </div>
                      {post.price && (
                        <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#16a34a', marginTop: 2 }}>
                          {post.price}
                        </div>
                      )}
                      <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: 4, display: 'flex', alignItems: 'center', gap: 4 }}>
                        <Clock size={12} color="#f59e0b" /> {new Date(post.scheduledAt).toLocaleString()}
                      </div>
                    </div>
                  </div>

                  <p style={{ fontSize: '0.8rem', color: '#475569', margin: 0, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                    {post.content}
                  </p>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 8, borderTop: '1px solid #e2e8f0' }}>
                    <button
                      onClick={() => setPreviewItem(post)}
                      style={{ background: 'white', border: '1px solid #cbd5e1', padding: '6px 12px', borderRadius: 6, fontSize: '0.8rem', fontWeight: 600, color: '#334155', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}
                    >
                      <Eye size={13} color="#2563eb" /> Preview
                    </button>

                    <div style={{ display: 'flex', gap: 8 }}>
                      <button
                        onClick={() => handlePublishNow(post.id)}
                        style={{ background: '#16a34a', color: 'white', border: 'none', padding: '6px 12px', borderRadius: 6, fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}
                      >
                        <Send size={12} /> Post Now
                      </button>
                      <button
                        onClick={() => handleCancel(post.id)}
                        style={{ background: 'white', border: '1px solid #fecaca', color: '#ef4444', padding: '6px 8px', borderRadius: 6, cursor: 'pointer' }}
                        title="Cancel Schedule"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ========================================================= */}
      {/* TAB 3: PUBLISHED HISTORY                                  */}
      {/* ========================================================= */}
      {activeTab === 'history' && (
        <div style={{
          background: 'white',
          borderRadius: '16px',
          border: '1px solid #e2e8f0',
          padding: '24px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
            <div>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#0f172a', margin: '0 0 4px', display: 'flex', alignItems: 'center', gap: 8 }}>
                <CheckCircle2 size={18} color="#16a34a" /> Published Deal History ({publishedPosts.length})
              </h3>
              <p style={{ fontSize: '0.85rem', color: '#64748b', margin: 0 }}>
                Posts that were dispatched by the automated engine and are currently live on the buyer feed.
              </p>
            </div>

            <div style={{ position: 'relative' }}>
              <Search size={14} color="#94a3b8" style={{ position: 'absolute', left: 10, top: 10 }} />
              <input
                type="text"
                placeholder="Search history..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                style={{
                  padding: '6px 12px 6px 32px',
                  borderRadius: 8,
                  border: '1px solid #cbd5e1',
                  fontSize: '0.85rem',
                  outline: 'none',
                  width: 220
                }}
              />
            </div>
          </div>

          {filteredHistory.length === 0 ? (
            <div style={{ padding: '60px 20px', textAlign: 'center', color: '#64748b' }}>
              <CheckCircle2 size={40} color="#cbd5e1" style={{ margin: '0 auto 12px' }} />
              <div style={{ fontSize: '1rem', fontWeight: 700, color: '#334155' }}>No published deals yet.</div>
              <p style={{ fontSize: '0.85rem', color: '#94a3b8', marginTop: 4 }}>
                When scheduled posts reach their publish time or you click "Post Now", they appear here.
              </p>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '16px' }}>
              {filteredHistory.map(post => (
                <div
                  key={post.id}
                  style={{
                    background: '#f8fafc',
                    borderRadius: '12px',
                    border: '1px solid #e2e8f0',
                    padding: '16px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: 12
                  }}
                >
                  <div style={{ display: 'flex', gap: 12 }}>
                    <img
                      src={post.imageUrl || 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=400&q=80'}
                      alt={post.title}
                      style={{ width: 72, height: 72, borderRadius: 8, objectCover: 'cover', flexShrink: 0, border: '1px solid #cbd5e1' }}
                    />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                        <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#0f172a', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {post.title}
                        </div>
                        <span style={{ background: '#dcfce7', color: '#16a34a', padding: '2px 8px', borderRadius: 4, fontWeight: 700, fontSize: '0.7rem' }}>
                          Live on Feed
                        </span>
                      </div>
                      {post.price && (
                        <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#16a34a', marginTop: 2 }}>
                          {post.price}
                        </div>
                      )}
                      <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: 4, display: 'flex', alignItems: 'center', gap: 4 }}>
                        <CheckCircle2 size={12} color="#16a34a" /> Published: {new Date(post.scheduledAt).toLocaleString()}
                      </div>
                    </div>
                  </div>

                  <p style={{ fontSize: '0.8rem', color: '#475569', margin: 0, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                    {post.content}
                  </p>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 8, borderTop: '1px solid #e2e8f0' }}>
                    <button
                      onClick={() => setPreviewItem(post)}
                      style={{ background: 'white', border: '1px solid #cbd5e1', padding: '6px 12px', borderRadius: 6, fontSize: '0.8rem', fontWeight: 600, color: '#334155', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}
                    >
                      <Eye size={13} color="#2563eb" /> View Post
                    </button>
                    <span style={{ fontSize: '0.75rem', color: '#16a34a', fontWeight: 600 }}>Active in buyer feed</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ========================================================= */}
      {/* TAB 4: SETTINGS                                           */}
      {/* ========================================================= */}
      {activeTab === 'settings' && (
        <div style={{
          background: 'white',
          borderRadius: '16px',
          border: '1px solid #e2e8f0',
          padding: '24px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
          maxWidth: '680px'
        }}>
          <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#0f172a', margin: '0 0 6px', display: 'flex', alignItems: 'center', gap: 8 }}>
            <Sliders size={18} color="#2563eb" /> Engine Configuration
          </h3>
          <p style={{ fontSize: '0.85rem', color: '#64748b', margin: '0 0 24px' }}>
            Customize global hashtags, formatting styles, and decoupled worker parameters.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div>
              <label style={{ fontSize: '0.8rem', fontWeight: 700, textTransform: 'uppercase', color: '#475569', display: 'block', marginBottom: 6 }}>
                Default Post Hashtags
              </label>
              <input
                type="text"
                value={defaultHashtags}
                onChange={e => setDefaultHashtags(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  borderRadius: 8,
                  border: '1px solid #cbd5e1',
                  fontSize: '0.85rem',
                  fontFamily: 'monospace',
                  color: '#0f172a',
                  outline: 'none'
                }}
              />
            </div>

            <div>
              <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', background: '#f8fafc', padding: '12px 16px', borderRadius: 8, border: '1px solid #e2e8f0' }}>
                <input
                  type="checkbox"
                  checked={autoEmoji}
                  onChange={e => setAutoEmoji(e.target.checked)}
                  style={{ width: 16, height: 16, accentColor: '#2563eb' }}
                />
                <div>
                  <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#0f172a' }}>Include Deal Emojis (🔥, ⚡, 💰)</div>
                  <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Improves engagement & visibility on buyer feed</div>
                </div>
              </label>
            </div>

            <button
              onClick={() => alert('Settings saved!')}
              style={{
                background: '#2563eb',
                color: 'white',
                border: 'none',
                padding: '10px 20px',
                borderRadius: '8px',
                fontWeight: 700,
                fontSize: '0.85rem',
                cursor: 'pointer',
                alignSelf: 'flex-start'
              }}
            >
              Save Configuration
            </button>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* PREVIEW MODAL (Consistent White / Clean Slate Theme)       */}
      {/* ========================================================= */}
      {previewItem && (
        <div style={{
          position: 'fixed',
          inset: 0,
          zIndex: 9999,
          background: 'rgba(15, 23, 42, 0.65)',
          backdropFilter: 'blur(4px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 16
        }}>
          <div style={{
            background: 'white',
            borderRadius: 16,
            width: '100%',
            maxWidth: 520,
            overflow: 'hidden',
            boxShadow: '0 20px 25px -5px rgba(0,0,0,0.2)',
            border: '1px solid #e2e8f0'
          }}>
            <div style={{ padding: '16px 20px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ fontWeight: 800, fontSize: '0.95rem', color: '#0f172a', display: 'flex', alignItems: 'center', gap: 6 }}>
                <Sparkles size={16} color="#2563eb" /> Post Preview
              </div>
              <button
                onClick={() => setPreviewItem(null)}
                style={{ background: 'transparent', border: 'none', fontSize: '1.1rem', cursor: 'pointer', color: '#64748b' }}
              >
                ✕
              </button>
            </div>

            <div style={{ padding: 20, maxHeight: '75vh', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ width: 36, height: 36, borderRadius: '50%', background: '#2563eb', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '0.85rem' }}>
                  {builderId.substring(0, 2).toUpperCase()}
                </div>
                <div>
                  <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#0f172a' }}>Verified Builder / Dealer</div>
                  <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Scheduled: {new Date(previewItem.scheduledAt).toLocaleString()}</div>
                </div>
              </div>

              <div style={{ position: 'relative', borderRadius: 12, overflow: 'hidden', border: '1px solid #e2e8f0', background: '#0f172a', aspectRatio: '16/9' }}>
                <img
                  src={previewItem.imageUrl || 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80'}
                  alt={previewItem.title}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
                {previewItem.price && (
                  <div style={{ position: 'absolute', bottom: 10, left: 10, background: 'rgba(15,23,42,0.85)', color: '#4ade80', padding: '4px 10px', borderRadius: 8, fontWeight: 800, fontSize: '0.8rem' }}>
                    {previewItem.price}
                  </div>
                )}
              </div>

              <div style={{ background: '#f8fafc', padding: 14, borderRadius: 10, border: '1px solid #e2e8f0', fontSize: '0.85rem', whiteSpace: 'pre-line', color: '#334155', lineHeight: 1.5 }}>
                {previewItem.content}
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 6 }}>
                <button
                  onClick={() => copyToClipboard(previewItem.content)}
                  style={{ background: 'none', border: 'none', color: '#2563eb', fontWeight: 600, fontSize: '0.8rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}
                >
                  <Copy size={13} /> {isCopied ? 'Copied!' : 'Copy caption'}
                </button>

                <div style={{ display: 'flex', gap: 8 }}>
                  {previewItem.status === 'scheduled' && (
                    <button
                      onClick={() => {
                        handlePublishNow(previewItem.id);
                        setPreviewItem(null);
                      }}
                      style={{ background: '#16a34a', color: 'white', border: 'none', padding: '8px 14px', borderRadius: 8, fontWeight: 700, fontSize: '0.8rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6 }}
                    >
                      <Send size={13} /> Publish Now
                    </button>
                  )}
                  <button
                    onClick={() => setPreviewItem(null)}
                    style={{ background: '#f1f5f9', color: '#334155', border: 'none', padding: '8px 14px', borderRadius: 8, fontWeight: 600, fontSize: '0.8rem', cursor: 'pointer' }}
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
