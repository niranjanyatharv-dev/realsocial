const JsonCollectionStore = require('./json.store');

class TestDrivesStore extends JsonCollectionStore {
  constructor() {
    super('test-drives.json', 'td');
  }

  getByDealerName(dealerName) {
    if (!dealerName) return this.getAll();
    const target = dealerName.trim().toLowerCase();
    return this.getAll().filter(b => (b.dealerName || '').trim().toLowerCase() === target);
  }

  deleteById(id) {
    return this.deleteWhere(item => item.id === id);
  }
}

module.exports = new TestDrivesStore();
