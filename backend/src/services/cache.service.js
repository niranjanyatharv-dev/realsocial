/**
 * Cache Service Abstraction
 * Currently using in-memory mock, designed to be swapped with Redis.
 */

class CacheService {
  constructor() {
    this.cache = new Map();
  }

  async get(key) {
    const item = this.cache.get(key);
    if (!item) return null;
    if (Date.now() > item.expiry) {
      this.cache.delete(key);
      return null;
    }
    return item.value;
  }

  async set(key, value, ttlSeconds = 60) {
    this.cache.set(key, {
      value,
      expiry: Date.now() + ttlSeconds * 1000
    });
  }

  async del(key) {
    this.cache.delete(key);
  }
}

module.exports = new CacheService();
