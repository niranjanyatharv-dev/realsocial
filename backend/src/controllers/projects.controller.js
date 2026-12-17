const projectsService = require('../services/projects.service');

class ProjectsController {
  async getAll(req, res, next) {
    try {
      const data = await projectsService.getAll(req.query);
      res.json({ status: 'success', data });
    } catch (error) {
      next(error);
    }
  }

  async create(req, res, next) {
    try {
      const data = await projectsService.create(req.body);
      res.status(201).json({ status: 'success', data });
    } catch (error) {
      console.error('Create project error:', error);
      res.status(400).json({ status: 'error', message: error.message });
    }
  }
  
  async update(req, res, next) {
    try {
      const { id } = req.params;
      const data = await projectsService.update(id, req.body);
      res.json({ status: 'success', data });
    } catch (error) {
      console.error('Update project error:', error);
      res.status(400).json({ status: 'error', message: error.message });
    }
  }

  async getById(req, res, next) {
    try {
      const { id } = req.params;
      const data = await projectsService.getById(id);
      res.json({ status: 'success', data });
    } catch (error) {
      res.status(404).json({ status: 'error', message: error.message });
    }
  }
  
  async getBySlug(req, res, next) {
    try {
      const { slug } = req.params;
      const data = await projectsService.getBySlug(slug);
      res.json({ status: 'success', data });
    } catch (error) {
      res.status(404).json({ status: 'error', message: error.message });
    }
  }
}

module.exports = new ProjectsController();
