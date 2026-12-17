const propertiesService = require('../services/properties.service');

class PropertiesController {
  async getAll(req, res, next) {
    try {
      const data = await propertiesService.getAll(req.query);
      res.json({ status: 'success', data });
    } catch (error) {
      next(error);
    }
  }

  async create(req, res, next) {
    try {
      const { ownerId, title, description, propertyType, price, areaSqft, bedrooms, bathrooms, projectId } = req.body;
      if (!ownerId || !title) {
        return res.status(400).json({ status: 'error', message: 'ownerId and title are required' });
      }
      const data = await propertiesService.createProperty(ownerId, req.body);
      res.status(201).json({ status: 'success', data });
    } catch (error) {
      next(error);
    }
  }

  async getById(req, res, next) {
    try {
      const { id } = req.params;
      const data = await propertiesService.getPropertyById(id);
      res.json({ status: 'success', data });
    } catch (error) {
      if (error.message === 'Property not found') {
        res.status(404).json({ status: 'error', message: error.message });
      } else {
        next(error);
      }
    }
  }
}

module.exports = new PropertiesController();
