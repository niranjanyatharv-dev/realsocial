const searchService = require('../services/search.service');

class SearchController {
  async processNLQuery(req, res, next) {
    try {
      const { query } = req.body;
      if (!query) return res.status(400).json({ status: 'error', message: 'Query is required' });
      
      const filters = await searchService.processNaturalLanguage(query);
      res.json({ status: 'success', data: { filters } });
    } catch (error) {
      next(error);
    }
  }

  async getAll(req, res, next) {
    try {
      const data = await searchService.getAll(req.query);
      res.json({ status: 'success', data });
    } catch (error) {
      next(error);
    }
  }

  async create(req, res, next) {
    try {
      const data = await searchService.create(req.body);
      res.status(201).json({ status: 'success', data });
    } catch (error) {
      next(error);
    }
  }

  async getById(req, res, next) {
    try {
      const { id } = req.params;
      const data = await searchService.getById(id);
      res.json({ status: 'success', data });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new SearchController();
