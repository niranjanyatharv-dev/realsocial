class SubscriptionsService {
  async getAll(filters = {}) {
    // TODO: Implement custom logic for subscriptions
    return [];
  }

  async create(data) {
    // TODO: Implement custom logic for subscriptions
    return { id: 'mock-id', ...data };
  }

  async getById(id) {
    // TODO: Implement custom logic for subscriptions
    return { id };
  }
}

module.exports = new SubscriptionsService();
