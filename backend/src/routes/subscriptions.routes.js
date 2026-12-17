const express = require('express');
const router = express.Router();
const subscriptionsController = require('../controllers/subscriptions.controller');

router.get('/', subscriptionsController.getAll);
router.post('/', subscriptionsController.create);
router.get('/:id', subscriptionsController.getById);

module.exports = router;
