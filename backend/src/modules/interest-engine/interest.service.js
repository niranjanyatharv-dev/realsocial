/**
 * Interest Scoring & Recommendation Algorithm Engine.
 * 
 * Computes:
 * 1. Time-decayed user interest weights across categories, brands, locations, and price bands.
 * 2. Blended interest vector (combining explicit user declarations + implicit behavior).
 * 3. Personalized recommendation scores for items/posts/groups.
 */

const store = require('./interest.store');

// Interaction weights (higher means stronger explicit signal)
const EVENT_WEIGHTS = {
  SEARCH_QUERY: 2.0,
  VIEW_ITEM: 1.0,
  DWELL_TIME: 2.5,        // > 10 seconds on page
  CALCULATOR_USED: 3.0,   // High purchase intent
  SAVE_ITEM: 4.0,
  LIKE_ITEM: 2.5,
  TEST_DRIVE_REQ: 6.0,    // Very high auto intent
  SITE_VISIT_REQ: 6.0,    // Very high property intent
  JOIN_GROUP: 8.0,        // Commitment to bulk buying
  SHARE_ITEM: 3.5,
  CONTACT_DEALER: 7.0,
};

// Half-life in days for time decay (interactions lose 50% relevance every 7 days)
const HALF_LIFE_DAYS = 7;

class InterestEngineService {
  /**
   * Log an event with high throughput (non-blocking)
   */
  async trackEvent({ userId = 'guest', sessionId, eventType, category, metadata = {} }) {
    const event = {
      id: 'ev_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6),
      userId,
      sessionId: sessionId || 'sess_unknown',
      eventType,
      category: category || metadata.category || 'general',
      weight: EVENT_WEIGHTS[eventType] || 1.0,
      metadata,
      timestamp: Date.now()
    };

    store.recordEvent(event);
    return { status: 'queued', eventId: event.id };
  }

  /**
   * Batch ingest events (ideal for mobile/web offline beacons)
   */
  async trackBatch(events = []) {
    let count = 0;
    for (const ev of events) {
      if (ev.eventType) {
        await this.trackEvent(ev);
        count++;
      }
    }
    return { status: 'success', processed: count };
  }

  /**
   * Save explicit user preferences (e.g. from an onboarding modal or settings)
   */
  async setExplicitPreferences(userId, preferences) {
    const profile = store.getProfile(userId) || { userId, explicit: {}, implicit: {} };
    profile.explicit = {
      ...profile.explicit,
      ...preferences,
      categories: preferences.categories || profile.explicit.categories || [],
      budgetRange: preferences.budgetRange || profile.explicit.budgetRange || null,
      locations: preferences.locations || profile.explicit.locations || [],
      preferredBrands: preferences.preferredBrands || profile.explicit.preferredBrands || [],
      intent: preferences.intent || profile.explicit.intent || 'exploring' // 'ready_to_buy' | 'exploring' | 'investor'
    };
    return store.saveProfile(userId, profile);
  }

  /**
   * Compute the user's real-time Interest Affinity Vector.
   * Merges explicit choices with time-decayed behavioral weights.
   */
  async getUserInterestVector(userId) {
    const profile = store.getProfile(userId) || { userId, explicit: {} };
    const events = store.getEventsForUser(userId, 300);

    const categoryScores = {};
    const brandScores = {};
    const priceBandScores = {};
    const intentSignals = { highIntentCount: 0, totalInteractions: events.length };

    const now = Date.now();
    const oneDayMs = 24 * 60 * 60 * 1000;

    // 1. Process Implicit Behavioral Events with Exponential Time Decay
    for (const ev of events) {
      const ageDays = (now - ev.timestamp) / oneDayMs;
      // Exponential decay: score * (0.5 ^ (age / halfLife))
      const decayFactor = Math.pow(0.5, ageDays / HALF_LIFE_DAYS);
      const effectiveWeight = (ev.weight || 1.0) * decayFactor;

      // Category tracking
      if (ev.category) {
        categoryScores[ev.category] = (categoryScores[ev.category] || 0) + effectiveWeight;
      }

      // Metadata enrichments (brand, priceBand)
      if (ev.metadata?.brand) {
        brandScores[ev.metadata.brand] = (brandScores[ev.metadata.brand] || 0) + effectiveWeight;
      }
      if (ev.metadata?.priceBand) {
        priceBandScores[ev.metadata.priceBand] = (priceBandScores[ev.metadata.priceBand] || 0) + effectiveWeight;
      }

      // Check intent
      if (['CALCULATOR_USED', 'TEST_DRIVE_REQ', 'SITE_VISIT_REQ', 'JOIN_GROUP', 'CONTACT_DEALER'].includes(ev.eventType)) {
        intentSignals.highIntentCount += 1;
      }
    }

    // 2. Incorporate Explicit Boosts (+10 base score for user explicitly declared interests)
    if (profile.explicit?.categories) {
      for (const cat of profile.explicit.categories) {
        categoryScores[cat] = (categoryScores[cat] || 0) + 10.0;
      }
    }
    if (profile.explicit?.preferredBrands) {
      for (const brand of profile.explicit.preferredBrands) {
        brandScores[brand] = (brandScores[brand] || 0) + 10.0;
      }
    }

    // 3. Normalize into Relative Affinities (Percentages 0.0 - 1.0)
    const totalCatScore = Object.values(categoryScores).reduce((a, b) => a + b, 0) || 1;
    const normalizedAffinities = {};
    for (const [cat, score] of Object.entries(categoryScores)) {
      normalizedAffinities[cat] = +(score / totalCatScore).toFixed(3);
    }

    // Determine primary segment
    const sortedCategories = Object.entries(categoryScores).sort((a, b) => b[1] - a[1]);
    const topCategory = sortedCategories.length > 0 ? sortedCategories[0][0] : 'general';

    const calculatedProfile = {
      userId,
      topCategory,
      affinities: normalizedAffinities,
      brandPreferences: brandScores,
      priceBandPreferences: priceBandScores,
      intentTier: intentSignals.highIntentCount >= 2 ? 'high_intent' : (intentSignals.totalInteractions > 3 ? 'active_browser' : 'casual'),
      explicit: profile.explicit || {},
      lastUpdated: new Date().toISOString()
    };

    store.saveProfile(userId, calculatedProfile);
    return calculatedProfile;
  }

  /**
   * Recommendation Ranker:
   * Scores and sorts candidate items (feed posts, vehicles, properties, bulk buy groups)
   * according to user affinity vector.
   */
  async rankItemsForUser(userId, candidateItems = []) {
    const userVector = await this.getUserInterestVector(userId);
    const affinities = userVector.affinities || {};
    const topCategory = userVector.topCategory;

    return candidateItems
      .map(item => {
        let score = 1.0; // Baseline score
        const itemCategory = item.category || item.type || 'general';

        // Affinity match bonus
        if (affinities[itemCategory]) {
          score += affinities[itemCategory] * 5.0;
        }

        // Exact top category bonus
        if (itemCategory === topCategory) {
          score += 2.0;
        }

        // Brand preference match
        if (item.brand && userVector.brandPreferences?.[item.brand]) {
          score += 2.5;
        }

        // Bulk buy discount bonus (if high intent, prioritize group discounts)
        if (userVector.intentTier === 'high_intent' && item.isBulkBuy) {
          score += 3.0;
        }

        // Recency boost (items under 48 hours get slight freshness edge)
        if (item.createdAt) {
          const itemAgeHours = (Date.now() - new Date(item.createdAt).getTime()) / (1000 * 3600);
          if (itemAgeHours < 48) score += 1.2;
        }

        return {
          ...item,
          _algoScore: +score.toFixed(2),
          _matchedCategory: itemCategory
        };
      })
      .sort((a, b) => b._algoScore - a._algoScore);
  }
}

module.exports = new InterestEngineService();

