const subscriptionsService = require('../services/subscriptions.service');

class SubscriptionsController {
  async getAll(req, res, next) {
    try {
      const data = await subscriptionsService.getAll(req.query);
      res.json({ status: 'success', data });
    } catch (error) {
      next(error);
    }
  }

  async create(req, res, next) {
    try {
      const data = await subscriptionsService.create(req.body);
      res.status(201).json({ status: 'success', data });
    } catch (error) {
      next(error);
    }
  }

  async getById(req, res, next) {
    try {
      const { id } = req.params;
      const data = await subscriptionsService.getById(id);
      res.json({ status: 'success', data });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new SubscriptionsController();
