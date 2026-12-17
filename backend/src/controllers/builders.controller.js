const buildersService = require('../services/builders.service');

class BuildersController {
  async getAll(req, res, next) {
    try {
      const data = await buildersService.getAll(req.query);
      res.json({ status: 'success', data });
    } catch (error) {
      next(error);
    }
  }

  async create(req, res, next) {
    try {
      const data = await buildersService.create(req.body);
      res.status(201).json({ status: 'success', data });
    } catch (error) {
      next(error);
    }
  }

  async getById(req, res, next) {
    try {
      const { id } = req.params;
      const data = await buildersService.getById(id);
      res.json({ status: 'success', data });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new BuildersController();
