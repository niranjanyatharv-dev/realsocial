const express = require('express');
const router = express.Router();
const siteVisitsController = require('../controllers/siteVisits.controller');

router.get('/', siteVisitsController.getAll);
router.post('/', siteVisitsController.create);
router.get('/:id', siteVisitsController.getById);

module.exports = router;
