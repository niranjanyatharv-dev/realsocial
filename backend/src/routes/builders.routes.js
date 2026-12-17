const express = require('express');
const router = express.Router();
const buildersController = require('../controllers/builders.controller');

router.get('/', buildersController.getAll);
router.post('/', buildersController.create);
router.get('/:id', buildersController.getById);

module.exports = router;
