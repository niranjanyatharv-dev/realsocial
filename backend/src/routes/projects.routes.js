const express = require('express');
const router = express.Router();
const projectsController = require('../controllers/projects.controller');

router.get('/', projectsController.getAll);
router.post('/', projectsController.create);
router.get('/:id', projectsController.getById);
router.put('/:id', projectsController.update);
router.get('/slug/:slug', projectsController.getBySlug);

module.exports = router;
