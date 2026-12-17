const express = require('express');
const router = express.Router();
const propertiesController = require('../controllers/properties.controller');

router.get('/', propertiesController.getAll);
router.post('/', propertiesController.create);
router.get('/:id', propertiesController.getById);

module.exports = router;
