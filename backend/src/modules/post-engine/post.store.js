/**
 * Standalone Storage for Scheduled Posts & Batch Uploads.
 * 
 * Persists scheduled post queue, execution logs, and builder batch uploads.
 * Fully decoupled from main Prisma schema to allow independent scaling.
 */

const fs = require('fs');
const path = require('path');

const DATA_DIR = process.env.POST_ENGINE_DATA_DIR || path.join(__dirname, 'data');
const SCHEDULES_FILE = path.join(DATA_DIR, 'schedules.json');
const LOGS_FILE = path.join(DATA_DIR, 'execution_logs.json');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

class PostEngineStore {
  constructor() {
    this.schedules = this._load(SCHEDULES_FILE, []);
    this.logs = this._load(LOGS_FILE, []);
    this._dirty = false;

    // Periodic flush to disk every 4 seconds if updated
    setInterval(() => this.flush(), 4000);
  }

  _load(filePath, defaultVal) {
    try {
      if (fs.existsSync(filePath)) {
        return JSON.parse(fs.readFileSync(filePath, 'utf8'));
      }
    } catch (err) {
      console.warn(`[PostEngineStore] Could not read ${filePath}:`, err.message);
    }
    return defaultVal;
  }

  flush() {
    if (!this._dirty) return;
    try {
      fs.writeFileSync(SCHEDULES_FILE, JSON.stringify(this.schedules, null, 2), 'utf8');
      fs.writeFileSync(LOGS_FILE, JSON.stringify(this.logs.slice(-500), null, 2), 'utf8');
      this._dirty = false;
    } catch (err) {
      console.error('[PostEngineStore] Flush error:', err.message);
    }
  }

  createSchedule(item) {
    this.schedules.push(item);
    this._dirty = true;
    return item;
  }

  createBatch(items = []) {
    this.schedules.push(...items);
    this._dirty = true;
    return items;
  }

  getDuePosts(currentTimestamp = Date.now()) {
    return this.schedules.filter(item => 
      item.status === 'scheduled' && 
      new Date(item.scheduledAt).getTime() <= currentTimestamp
    );
  }

  updateStatus(id, status, error = null, publishedPostId = null) {
    const item = this.schedules.find(s => s.id === id);
    if (item) {
      item.status = status;
      item.updatedAt = new Date().toISOString();
      if (error) item.error = error;
      if (publishedPostId) item.publishedPostId = publishedPostId;
      this._dirty = true;

      // Add to logs
      this.logs.unshift({
        id: 'log_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5),
        scheduleId: id,
        title: item.title,
        builderId: item.builderId,
        status,
        timestamp: new Date().toISOString()
      });
    }
    return item;
  }

  getByBuilder(builderId) {
    return this.schedules
      .filter(s => s.builderId === builderId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  getAll(limit = 200) {
    return this.schedules.slice(-limit);
  }

  deleteSchedule(id, builderId) {
    const index = this.schedules.findIndex(s => s.id === id && (!builderId || s.builderId === builderId));
    if (index !== -1) {
      const removed = this.schedules.splice(index, 1);
      this._dirty = true;
      return removed[0];
    }
    return null;
  }
}

module.exports = new PostEngineStore();

