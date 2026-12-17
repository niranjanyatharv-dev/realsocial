const express = require('express');
const router = express.Router();
const adminController = require('../controllers/admin.controller');

router.get('/', adminController.getAll);
router.post('/', adminController.create);
router.get('/:id', adminController.getById);

module.exports = router;
