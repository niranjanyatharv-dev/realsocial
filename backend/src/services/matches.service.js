class MatchesService {
  async getAll(filters = {}) {
    // TODO: Implement custom logic for matches
    return [];
  }

  async create(data) {
    // TODO: Implement custom logic for matches
    return { id: 'mock-id', ...data };
  }

  async getById(id) {
    // TODO: Implement custom logic for matches
    return { id };
  }
}

module.exports = new MatchesService();
