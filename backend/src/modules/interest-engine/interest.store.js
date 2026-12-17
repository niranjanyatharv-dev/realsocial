/**
 * Standalone Storage Adapter for the Interest Engine.
 * 
 * Uses asynchronous, debounced JSON file persistence to remain completely
 * decoupled from the primary database (PostgreSQL/SQLite).
 * Can be replaced by Redis / MongoDB / ClickHouse in future when moved to a dedicated server.
 */

const fs = require('fs');
const path = require('path');

const DATA_DIR = process.env.INTEREST_DATA_DIR || path.join(__dirname, 'data');
const EVENTS_FILE = path.join(DATA_DIR, 'events.json');
const PROFILES_FILE = path.join(DATA_DIR, 'profiles.json');

// Ensure directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

class InterestStore {
  constructor() {
    this.events = this._load(EVENTS_FILE, []);
    this.profiles = this._load(PROFILES_FILE, {});
    this._dirty = false;
    
    // Save periodically (every 5 seconds if modified) to avoid blocking main thread
    setInterval(() => this.flush(), 5000);
  }

  _load(filePath, defaultVal) {
    try {
      if (fs.existsSync(filePath)) {
        return JSON.parse(fs.readFileSync(filePath, 'utf8'));
      }
    } catch (err) {
      console.warn(`[InterestStore] Could not load ${filePath}, using default.`, err.message);
    }
    return defaultVal;
  }

  flush() {
    if (!this._dirty) return;
    try {
      fs.writeFileSync(EVENTS_FILE, JSON.stringify(this.events.slice(-10000), null, 2), 'utf8');
      fs.writeFileSync(PROFILES_FILE, JSON.stringify(this.profiles, null, 2), 'utf8');
      this._dirty = false;
    } catch (err) {
      console.error('[InterestStore] Flush error:', err.message);
    }
  }

  recordEvent(event) {
    this.events.push(event);
    this._dirty = true;
  }

  getEventsForUser(userId, limit = 200) {
    return this.events
      .filter(e => e.userId === userId)
      .slice(-limit);
  }

  getAllEvents(limit = 1000) {
    return this.events.slice(-limit);
  }

  getProfile(userId) {
    return this.profiles[userId] || null;
  }

  saveProfile(userId, profileData) {
    this.profiles[userId] = {
      ...this.profiles[userId],
      ...profileData,
      updatedAt: new Date().toISOString()
    };
    this._dirty = true;
    return this.profiles[userId];
  }

  getAllProfiles() {
    return this.profiles;
  }
}

module.exports = new InterestStore();

