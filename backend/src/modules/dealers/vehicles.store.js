const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, 'data');
const VEHICLES_FILE = path.join(DATA_DIR, 'vehicles.json');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

class VehiclesStore {
  constructor() {
    this.vehicles = this._load(VEHICLES_FILE, []);
  }

  _load(filePath, defaultVal) {
    try {
      if (fs.existsSync(filePath)) {
        return JSON.parse(fs.readFileSync(filePath, 'utf8'));
      }
    } catch (err) {
      console.warn('[VehiclesStore] Failed to load:', err.message);
    }
    return defaultVal;
  }

  _save() {
    try {
      fs.writeFileSync(VEHICLES_FILE, JSON.stringify(this.vehicles, null, 2), 'utf8');
    } catch (err) {
      console.error('[VehiclesStore] Failed to save:', err.message);
    }
  }

  getAll() {
    return [...this.vehicles].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  getByDealer(dealerId) {
    return this.getAll().filter(v => v.dealerId === dealerId);
  }

  getById(vehicleId) {
    return this.vehicles.find(v => v.id === vehicleId) || null;
  }

  create(vehicle) {
    const record = {
      id: 'veh_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7),
      ...vehicle,
      createdAt: new Date().toISOString()
    };
    this.vehicles.unshift(record);
    this._save();
    return record;
  }

  update(dealerId, vehicleId, updates) {
    const idx = this.vehicles.findIndex(
      v => v.id === vehicleId && (!dealerId || v.dealerId === dealerId)
    );
    if (idx === -1) return null;
    const updated = {
      ...this.vehicles[idx],
      ...updates,
      id: this.vehicles[idx].id,
      dealerId: this.vehicles[idx].dealerId,
      createdAt: this.vehicles[idx].createdAt,
      updatedAt: new Date().toISOString()
    };
    this.vehicles[idx] = updated;
    this._save();
    return updated;
  }

  delete(dealerId, vehicleId) {
    const idx = this.vehicles.findIndex(
      v => v.id === vehicleId && (!dealerId || v.dealerId === dealerId)
    );
    if (idx === -1) return null;
    const [removed] = this.vehicles.splice(idx, 1);
    this._save();
    return removed;
  }
}

module.exports = new VehiclesStore();
