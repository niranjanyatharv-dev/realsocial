const express = require('express');
const router = express.Router();
const leadsController = require('../controllers/leads.controller');

router.get('/', leadsController.getAll);
router.post('/', leadsController.create);
router.get('/:id', leadsController.getById);

module.exports = router;
