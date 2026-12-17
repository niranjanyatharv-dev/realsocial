import { API_BASE_URL } from '@/config/api';
/**
 * Decoupled Interest Tracker Client SDK.
 * 
 * Non-blocking, fault-tolerant event tracking.
 * Automatically buffers events and sends via beacon or asynchronous fetch.
 * When the interest engine is hosted on a different server/domain in the future,
 * only NEXT_PUBLIC_INTEREST_API_URL needs to be configured.
 */

const API_BASE = process.env.NEXT_PUBLIC_INTEREST_API_URL || `${API_BASE_URL}/api/v1/interest`;

export type EventType =
  | 'VIEW_ITEM'
  | 'SEARCH_QUERY'
  | 'DWELL_TIME'
  | 'CALCULATOR_USED'
  | 'SAVE_ITEM'
  | 'LIKE_ITEM'
  | 'TEST_DRIVE_REQ'
  | 'SITE_VISIT_REQ'
  | 'JOIN_GROUP'
  | 'SHARE_ITEM'
  | 'CONTACT_DEALER';

export interface InterestEvent {
  userId?: string;
  sessionId?: string;
  eventType: EventType;
  category?: 'properties' | 'cars' | 'bikes' | 'luxury_ev' | 'commercial' | string;
  metadata?: Record<string, any>;
}

export interface ExplicitPreferences {
  categories?: string[];
  budgetRange?: string;
  locations?: string[];
  preferredBrands?: string[];
  intent?: 'ready_to_buy' | 'exploring' | 'investor';
}

class InterestTracker {
  private buffer: InterestEvent[] = [];
  private flushTimer: any = null;
  private sessionId: string;

  constructor() {
    this.sessionId = typeof window !== 'undefined'
      ? (sessionStorage.getItem('rs_sess_id') || this.createSession())
      : 'sess_srv';
  }

  private createSession(): string {
    const id = 'sess_' + Math.random().toString(36).substring(2, 9);
    if (typeof window !== 'undefined') {
      sessionStorage.setItem('rs_sess_id', id);
    }
    return id;
  }

  private getActiveUserId(): string {
    if (typeof window === 'undefined') return 'guest';
    try {
      const stored = localStorage.getItem('user');
      if (stored) {
        const u = JSON.parse(stored);
        return u.id || 'guest';
      }
    } catch (_) {}
    return 'guest';
  }

  /**
   * Track an implicit user interaction.
   * Fire-and-forget: buffered in memory and flushed asynchronously.
   */
  public track(event: Omit<InterestEvent, 'sessionId'>) {
    const fullEvent: InterestEvent = {
      ...event,
      userId: event.userId || this.getActiveUserId(),
      sessionId: this.sessionId,
    };

    this.buffer.push(fullEvent);

    // Debounce flush (sends within 1.5 seconds or immediately if buffer reaches 5 events)
    if (this.buffer.length >= 5) {
      this.flush();
    } else if (!this.flushTimer) {
      this.flushTimer = setTimeout(() => this.flush(), 1500);
    }
  }

  /**
   * Flush queued events to backend
   */
  public flush() {
    if (this.flushTimer) {
      clearTimeout(this.flushTimer);
      this.flushTimer = null;
    }

    if (this.buffer.length === 0) return;
    const eventsToSend = [...this.buffer];
    this.buffer = [];

    // Use non-blocking fetch or navigator.sendBeacon
    const payload = JSON.stringify({ events: eventsToSend });

    if (typeof navigator !== 'undefined' && navigator.sendBeacon) {
      const sent = navigator.sendBeacon(`${API_BASE}/events/batch`, new Blob([payload], { type: 'application/json' }));
      if (sent) return;
    }

    fetch(`${API_BASE}/events/batch`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: payload,
      keepalive: true
    }).catch(err => {
      // Fail silently to avoid breaking UX
      console.warn('[InterestTracker] Silent log fail:', err.message);
    });
  }

  /**
   * Save explicit user interest preferences
   */
  public async setPreferences(preferences: ExplicitPreferences, userId?: string) {
    const targetUserId = userId || this.getActiveUserId();
    const res = await fetch(`${API_BASE}/preferences`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: targetUserId, preferences })
    });
    return res.json();
  }

  /**
   * Fetch current computed affinity vector & recommendation weights
   */
  public async getInterestProfile(userId?: string) {
    const targetUserId = userId || this.getActiveUserId();
    const res = await fetch(`${API_BASE}/profile/${targetUserId}`);
    if (!res.ok) throw new Error('Failed to fetch profile');
    return res.json();
  }

  /**
   * Re-rank a candidate list of feed items/deals using the algorithm
   */
  public async rankItems<T extends { id: string }>(items: T[], userId?: string): Promise<T[]> {
    const targetUserId = userId || this.getActiveUserId();
    try {
      const res = await fetch(`${API_BASE}/rank`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: targetUserId, items })
      });
      if (res.ok) {
        const data = await res.json();
        return data.items || items;
      }
    } catch (_) {}
    return items;
  }
}

export const interestTracker = new InterestTracker();

