const leadsService = require('../services/leads.service');

class LeadsController {
  async getAll(req, res, next) {
    try {
      const data = await leadsService.getAll(req.query);
      res.json({ status: 'success', data });
    } catch (error) {
      next(error);
    }
  }

  async create(req, res, next) {
    try {
      const data = await leadsService.create(req.body);
      res.status(201).json({ status: 'success', data });
    } catch (error) {
      next(error);
    }
  }

  async getById(req, res, next) {
    try {
      const { id } = req.params;
      const data = await leadsService.getById(id);
      res.json({ status: 'success', data });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new LeadsController();
