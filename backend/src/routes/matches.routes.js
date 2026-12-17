const express = require('express');
const router = express.Router();
const matchesController = require('../controllers/matches.controller');

router.get('/', matchesController.getAll);
router.post('/', matchesController.create);
router.get('/:id', matchesController.getById);

module.exports = router;
