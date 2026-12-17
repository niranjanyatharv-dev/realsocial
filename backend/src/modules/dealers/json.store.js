const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, 'data');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

class JsonCollectionStore {
  constructor(filename, idPrefix) {
    this.filePath = path.join(DATA_DIR, filename);
    this.idPrefix = idPrefix;
    this.items = this._load([]);
  }

  _load(defaultVal) {
    try {
      if (fs.existsSync(this.filePath)) {
        return JSON.parse(fs.readFileSync(this.filePath, 'utf8'));
      }
    } catch (err) {
      console.warn(`[JsonCollectionStore:${this.idPrefix}] Failed to load:`, err.message);
    }
    return defaultVal;
  }

  _save() {
    try {
      fs.writeFileSync(this.filePath, JSON.stringify(this.items, null, 2), 'utf8');
    } catch (err) {
      console.error(`[JsonCollectionStore:${this.idPrefix}] Failed to save:`, err.message);
    }
  }

  getAll() {
    return [...this.items].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  getById(id) {
    return this.items.find(item => item.id === id) || null;
  }

  create(payload) {
    const record = {
      id: `${this.idPrefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      ...payload,
      createdAt: new Date().toISOString()
    };
    this.items.unshift(record);
    this._save();
    return record;
  }

  deleteWhere(predicate) {
    const idx = this.items.findIndex(predicate);
    if (idx === -1) return null;
    const [removed] = this.items.splice(idx, 1);
    this._save();
    return removed;
  }
}

module.exports = JsonCollectionStore;
