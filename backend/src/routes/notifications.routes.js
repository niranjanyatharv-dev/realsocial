const express = require('express');
const router = express.Router();
const notificationsController = require('../controllers/notifications.controller');

router.get('/', notificationsController.getAll);
router.post('/', notificationsController.create);
router.get('/:id', notificationsController.getById);

module.exports = router;
