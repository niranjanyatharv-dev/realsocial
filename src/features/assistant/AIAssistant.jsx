import React from 'react';
import { Sparkles } from 'lucide-react';

const AIAssistant = () => {
  return (
    <div className="feed-column" style={{ background: 'var(--bg-surface)', height: 'calc(100vh - 64px)', display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: '16px', borderBottom: '1px solid var(--border-light)', display: 'flex', alignItems: 'center', gap: '12px' }}>
        <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'var(--primary-blue)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Sparkles size={20} color="white" />
        </div>
        <div>
          <h2 style={{ fontSize: '1.1rem', margin: 0 }}>RealSocial AI Assistant</h2>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Always here to help you find your dream home</span>
        </div>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '24px 16px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
        
        {/* User Message */}
        <div style={{ alignSelf: 'flex-end', maxWidth: '85%' }}>
          <div style={{ background: 'var(--primary-blue)', color: 'white', padding: '12px 16px', borderRadius: '16px 16px 0 16px', fontSize: '0.95rem', lineHeight: 1.4 }}>
            I have a budget of ₹1 crore and want a 3BHK near my office.
          </div>
        </div>

        {/* AI Message */}
        <div style={{ alignSelf: 'flex-start', maxWidth: '85%', display: 'flex', gap: '12px' }}>
          <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'var(--primary-blue)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <Sparkles size={16} color="white" />
          </div>
          <div>
            <div style={{ background: 'var(--bg-main)', color: 'var(--text-primary)', padding: '12px 16px', borderRadius: '16px 16px 16px 0', fontSize: '0.95rem', lineHeight: 1.4, border: '1px solid var(--border-light)' }}>
              I can certainly help with that! To find the best matches, could you tell me where your office is located, and what your preferred maximum commute time is?
            </div>
          </div>
        </div>

        {/* User Message */}
        <div style={{ alignSelf: 'flex-end', maxWidth: '85%' }}>
          <div style={{ background: 'var(--primary-blue)', color: 'white', padding: '12px 16px', borderRadius: '16px 16px 0 16px', fontSize: '0.95rem', lineHeight: 1.4 }}>
            Hinjewadi Phase 1, max 30 mins drive.
          </div>
        </div>

        {/* AI Message */}
        <div style={{ alignSelf: 'flex-start', maxWidth: '85%', display: 'flex', gap: '12px' }}>
          <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'var(--primary-blue)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <Sparkles size={16} color="white" />
          </div>
          <div style={{ width: '100%' }}>
            <div style={{ background: 'var(--bg-main)', color: 'var(--text-primary)', padding: '12px 16px', borderRadius: '16px 16px 16px 0', fontSize: '0.95rem', lineHeight: 1.4, border: '1px solid var(--border-light)', marginBottom: '12px' }}>
              Perfect. Based on a ₹1 Cr budget for a 3BHK within a 30-minute drive to Hinjewadi Phase 1, the best localities to look at are <strong>Wakad</strong> and <strong>Baner</strong>. 
              <br/><br/>
              I found 2 verified projects matching these criteria. Note: Current inventory for possession within 6 months is limited, so these are under-construction options.
            </div>

            {/* In-chat property cards */}
            <div style={{ display: 'flex', gap: '12px', overflowX: 'auto', paddingBottom: '8px', scrollbarWidth: 'none' }}>
              <div style={{ minWidth: '240px', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-md)', background: 'var(--bg-surface)', overflow: 'hidden' }}>
                <img src="https://images.unsplash.com/photo-1541888087640-12000c0f9cc9?q=80&w=1953&auto=format&fit=crop" style={{ width: '100%', height: '140px', objectFit: 'cover' }} alt="Project" />
                <div style={{ padding: '12px' }}>
                  <h5 style={{ margin: 0, fontSize: '0.95rem' }}>Eco Spaces Tower B</h5>
                  <p style={{ margin: '4px 0', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Wakad (15 mins away)</p>
                  <p style={{ margin: 0, fontSize: '0.9rem', fontWeight: 600, color: 'var(--primary-blue)' }}>₹95 Lakh</p>
                </div>
              </div>
              <div style={{ minWidth: '240px', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-md)', background: 'var(--bg-surface)', overflow: 'hidden' }}>
                <img src="https://images.unsplash.com/photo-1613490908578-1a523a60a701?q=80&w=1974&auto=format&fit=crop" style={{ width: '100%', height: '140px', objectFit: 'cover' }} alt="Project" />
                <div style={{ padding: '12px' }}>
                  <h5 style={{ margin: 0, fontSize: '0.95rem' }}>Skyline Heights</h5>
                  <p style={{ margin: '4px 0', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Baner (25 mins away)</p>
                  <p style={{ margin: 0, fontSize: '0.9rem', fontWeight: 600, color: 'var(--primary-blue)' }}>₹1.05 Cr (Negotiable)</p>
                </div>
              </div>
            </div>

            <div style={{ background: 'var(--bg-main)', color: 'var(--text-primary)', padding: '12px 16px', borderRadius: '16px', fontSize: '0.95rem', lineHeight: 1.4, border: '1px solid var(--border-light)', marginTop: '8px' }}>
              Would you like me to estimate the EMI for these, or should I arrange a site visit with the builders for this weekend?
            </div>
          </div>
        </div>
      </div>

      {/* Chat Input */}
      <div style={{ padding: '16px', borderTop: '1px solid var(--border-light)', background: 'var(--bg-surface)' }}>
        <div style={{ display: 'flex', alignItems: 'center', background: 'var(--bg-main)', border: '1px solid var(--border-medium)', borderRadius: 'var(--radius-full)', padding: '8px 16px' }}>
          <input 
            type="text" 
            placeholder="Ask about properties, EMI, comparisons..." 
            style={{ flex: 1, border: 'none', background: 'transparent', outline: 'none', fontSize: '0.95rem', color: 'var(--text-primary)' }}
          />
          <button style={{ background: 'var(--primary-blue)', border: 'none', width: 36, height: 36, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flexShrink: 0 }}>
            <Sparkles size={16} color="white" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default AIAssistant;
