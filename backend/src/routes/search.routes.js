const express = require('express');
const router = express.Router();
const searchController = require('../controllers/search.controller');

router.post('/nl-query', searchController.processNLQuery);

router.get('/', searchController.getAll);
router.post('/', searchController.create);
router.get('/:id', searchController.getById);

module.exports = router;
