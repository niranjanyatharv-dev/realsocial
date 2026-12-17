class AdminService {
  async getAll(filters = {}) {
    // TODO: Implement custom logic for admin
    return [];
  }

  async create(data) {
    // TODO: Implement custom logic for admin
    return { id: 'mock-id', ...data };
  }

  async getById(id) {
    // TODO: Implement custom logic for admin
    return { id };
  }
}

module.exports = new AdminService();
