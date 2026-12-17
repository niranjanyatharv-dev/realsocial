const express = require('express');
const router = express.Router();
const reviewsController = require('../controllers/reviews.controller');

router.get('/', reviewsController.getAll);
router.post('/', reviewsController.create);
router.get('/:id', reviewsController.getById);

module.exports = router;
