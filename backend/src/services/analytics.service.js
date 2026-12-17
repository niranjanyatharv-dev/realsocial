const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

class AnalyticsService {
  /**
   * Log an analytics event to the database.
   * Can be processed via a background queue in high-traffic scenarios.
   */
  async trackEvent(eventName, entityType, entityId, userId, metadata = {}) {
    try {
      await prisma.analyticsEvents.create({
        data: {
          eventName,      // e.g., 'property_view', 'search_query', 'lead_conversion'
          entityType,     // e.g., 'property', 'project', 'ai_search'
          entityId,       // ID of the property/project
          userId,         // User who performed the action (nullable for anonymous)
          metadata,       // JSON field for extra data (e.g., search term)
        }
      });
      console.log(`[Analytics] Tracked ${eventName} on ${entityType} ${entityId}`);
    } catch (error) {
      console.error('[Analytics] Failed to track event:', error);
      // Fail silently to not disrupt the main user flow
    }
  }

  /**
   * Get aggregated analytics for a specific Builder (e.g., project views, lead conversions)
   */
  async getBuilderAnalytics(builderId) {
    // In a real app, you would join projects owned by the builder
    // Mocking aggregated data for the dashboard
    return {
      projectViews: 12450,
      propertyViews: 8430,
      saves: 1205,
      shares: 430,
      siteVisits: 145,
      leadConversions: 42,
      conversionRate: '28.9%'
    };
  }

  /**
   * Get aggregated platform-wide analytics for Admin Dashboard
   */
  async getAdminAnalytics() {
    return {
      totalUsers: 14500,
      activeBuilders: 320,
      aiSearches: 45000,
      subscriptionConversions: 850,
      totalRevenue: '₹14,50,000'
    };
  }

  /**
   * Get user-specific analytics for Buyer Dashboard (e.g., AI searches made, properties saved)
   */
  async getBuyerAnalytics(userId) {
    return {
      aiSearches: 24,
      propertiesSaved: 12,
      siteVisitsBooked: 3,
      enquiriesSent: 5
    };
  }
}

module.exports = new AnalyticsService();
