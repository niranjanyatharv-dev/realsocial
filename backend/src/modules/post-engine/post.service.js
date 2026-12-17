/**
 * Post Engine Service & Automation Cron.
 * 
 * Capabilities:
 * 1. Parse Excel / CSV files or JSON rows containing deals & images.
 * 2. Auto-generate engaging, high-conversion real estate / automotive posts.
 * 3. Schedule posts at custom dates/times or auto-stagger (e.g., 1 post per day at 10:00 AM).
 * 4. Background dispatcher that automatically publishes due posts to the live RealSocial feed.
 */

const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const store = require('./post.store');

class PostEngineService {
  constructor() {
    // Run background publisher check every 30 seconds
    this.intervalId = setInterval(() => this.publishDuePosts(), 30000);
  }

  /**
   * Helper to parse CSV text into array of deal objects
   */
  parseCSV(csvText) {
    const lines = csvText.trim().split(/\r?\n/).filter(line => line.trim().length > 0);
    if (lines.length < 2) return [];

    const parseRow = (line) => {
      const result = [];
      let current = '';
      let inQuotes = false;
      for (let i = 0; i < line.length; i++) {
        const char = line[i];
        if (char === '"' || char === "'") {
          inQuotes = !inQuotes;
        } else if (char === ',' && !inQuotes) {
          result.push(current.trim());
          current = '';
        } else {
          current += char;
        }
      }
      result.push(current.trim());
      return result;
    };

    const headers = parseRow(lines[0]).map(h => h.toLowerCase().replace(/[\s_-]+/g, ''));
    const rows = [];

    for (let i = 1; i < lines.length; i++) {
      const values = parseRow(lines[i]);
      if (values.length === 0) continue;
      const row = {};
      headers.forEach((h, idx) => {
        row[h] = values[idx] || '';
      });
      rows.push(row);
    }
    return rows;
  }

  /**
   * Generate creative marketing copy and hashtags from raw deal data
   */
  generatePostContent(deal) {
    const title = deal.title || deal.name || deal.dealname || 'Exclusive Deal';
    const category = (deal.category || deal.type || 'property').toLowerCase();
    const price = deal.price || deal.discountedprice || deal.offerprice || '';
    const discount = deal.discount || deal.discountpercentage || deal.savings || '';
    const location = deal.location || deal.city || '';
    const specs = deal.specs || deal.highlights || deal.bhk || deal.variant || '';
    const brand = deal.brand || deal.builder || deal.dealer || '';

    let copy = `🔥 [AUTOMATED DEAL ALERT] ${title}\n\n`;

    if (discount) {
      copy += `⚡ Exclusive Bulk-Buy Savings: ${discount} OFF\n`;
    }
    if (price) {
      copy += `💰 Special Price: ${price}\n`;
    }
    if (location) {
      copy += `📍 Location: ${location}\n`;
    }
    if (specs) {
      copy += `✨ Features / Specs: ${specs}\n`;
    }

    if (deal.description) {
      copy += `\n${deal.description}\n`;
    } else {
      copy += `\nJoin the active bulk-buying group on RealSocial to lock in maximum tier discounts before the allotment expires!`;
    }

    // Auto hashtags
    const tags = ['#RealSocial', '#BulkBuyDeal'];
    if (category.includes('car') || category.includes('auto') || category.includes('ev')) {
      tags.push('#AutoDeals', '#CarBulkBuy');
      if (brand) tags.push(`#${brand.replace(/\s+/g, '')}`);
    } else {
      tags.push('#RealEstate', '#PropertyDeals', '#ExclusiveLaunch');
    }

    copy += `\n\n${tags.join(' ')}`;
    return copy;
  }

  /**
   * Process a batch upload (CSV text or JSON rows) and schedule posts
   * @param {string} builderId 
   * @param {Array|string} input - CSV string or parsed JSON rows
   * @param {Object} scheduleConfig - { startDate, intervalHours, postTime }
   */
  async processBatchUpload(builderId, input, scheduleConfig = {}) {
    let rows = [];
    if (typeof input === 'string') {
      rows = this.parseCSV(input);
    } else if (Array.isArray(input)) {
      rows = input;
    }

    if (!rows || rows.length === 0) {
      throw new Error('No valid deal rows found in upload');
    }

    const {
      startDate = new Date().toISOString(),
      intervalHours = 24, // Defaults to 1 post per day
      autoPublishFirst = false
    } = scheduleConfig;

    let baseTime = new Date(startDate).getTime();
    if (isNaN(baseTime) || baseTime < Date.now()) {
      baseTime = Date.now();
    }

    const scheduledItems = rows.map((deal, index) => {
      // Stagger posts: 1st post optionally now, next posts +intervalHours apart
      const scheduledTimeMs = (index === 0 && autoPublishFirst) 
        ? Date.now() 
        : baseTime + (index * intervalHours * 60 * 60 * 1000);

      const title = deal.title || deal.name || deal.dealname || `Deal #${index + 1}`;
      const imageUrl = deal.image || deal.imageurl || deal.photo || deal.img || 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80';
      const category = deal.category || deal.type || 'property';
      const price = deal.price || deal.discountedprice || deal.offerprice || null;
      const content = deal.content || this.generatePostContent(deal);

      return {
        id: 'sched_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6),
        builderId: builderId || 'usr_3',
        title,
        category,
        price,
        imageUrl,
        content,
        rawDeal: deal,
        scheduledAt: new Date(scheduledTimeMs).toISOString(),
        status: (index === 0 && autoPublishFirst) ? 'due' : 'scheduled',
        createdAt: new Date().toISOString()
      };
    });

    const saved = store.createBatch(scheduledItems);

    // If first is due immediately, run publisher
    if (autoPublishFirst) {
      setImmediate(() => this.publishDuePosts());
    }

    return {
      status: 'success',
      totalScheduled: saved.length,
      firstScheduledAt: saved[0]?.scheduledAt,
      lastScheduledAt: saved[saved.length - 1]?.scheduledAt,
      items: saved
    };
  }

  /**
   * Background publisher: Finds due scheduled posts and inserts them into the live DB Post model.
   */
  async publishDuePosts() {
    try {
      const now = Date.now();
      const duePosts = store.getDuePosts(now);

      if (duePosts.length === 0) return;
      console.log(`[PostEngine] Found ${duePosts.length} posts due for publishing.`);

      for (const item of duePosts) {
        try {
          // Check if author exists or fallback to usr_3 / admin
          let authorId = item.builderId;
          const userExists = await prisma.user.findUnique({ where: { id: authorId } });
          if (!userExists) {
            const firstUser = await prisma.user.findFirst();
            authorId = firstUser ? firstUser.id : 'usr_3';
          }

          // Insert into main Prisma Post table
          const post = await prisma.post.create({
            data: {
              authorId,
              content: item.content,
              postType: item.category.toUpperCase().includes('CAR') ? 'AUTO_DEAL' : 'PROPERTY_SELL',
              price: item.price ? String(item.price) : null,
              imageUrl: item.imageUrl,
              beds: item.rawDeal?.beds ? parseInt(item.rawDeal.beds, 10) : null,
              baths: item.rawDeal?.baths ? parseInt(item.rawDeal.baths, 10) : null,
              sqft: item.rawDeal?.sqft ? parseInt(item.rawDeal.sqft, 10) : null
            }
          });

          store.updateStatus(item.id, 'published', null, post.id);
          console.log(`[PostEngine] Successfully auto-published post: "${item.title}" (Post ID: ${post.id})`);
        } catch (err) {
          console.error(`[PostEngine] Failed to publish scheduled post ${item.id}:`, err.message);
          store.updateStatus(item.id, 'failed', err.message);
        }
      }
    } catch (error) {
      console.error('[PostEngine] Error during publishDuePosts run:', error);
    }
  }

  /**
   * Get all schedules for a builder
   */
  getBuilderSchedules(builderId) {
    return store.getByBuilder(builderId);
  }

  /**
   * Delete or cancel a scheduled post
   */
  cancelSchedule(id, builderId) {
    return store.deleteSchedule(id, builderId);
  }

  /**
   * Manually trigger instant publishing of a scheduled item
   */
  async triggerInstantPublish(id, builderId) {
    const item = store.schedules.find(s => s.id === id && (!builderId || s.builderId === builderId));
    if (!item) throw new Error('Scheduled item not found');
    
    item.scheduledAt = new Date(Date.now() - 1000).toISOString();
    store.updateStatus(id, 'scheduled');
    await this.publishDuePosts();
    return store.schedules.find(s => s.id === id);
  }
}

module.exports = new PostEngineService();

