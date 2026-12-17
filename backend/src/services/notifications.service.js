class NotificationsService {
  async getAll(filters = {}) {
    // TODO: Implement custom logic for notifications
    return [];
  }

  async create(data) {
    // TODO: Implement custom logic for notifications
    return { id: 'mock-id', ...data };
  }

  async getById(id) {
    // TODO: Implement custom logic for notifications
    return { id };
  }
}

module.exports = new NotificationsService();
