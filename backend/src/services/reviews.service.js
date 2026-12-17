class ReviewsService {
  async getAll(filters = {}) {
    // TODO: Implement custom logic for reviews
    return [];
  }

  async create(data) {
    // TODO: Implement custom logic for reviews
    return { id: 'mock-id', ...data };
  }

  async getById(id) {
    // TODO: Implement custom logic for reviews
    return { id };
  }
}

module.exports = new ReviewsService();
