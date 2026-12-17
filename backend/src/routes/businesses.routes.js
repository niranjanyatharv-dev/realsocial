const express = require('express');
const router = express.Router();
const businessesController = require('../controllers/businesses.controller');

router.get('/', businessesController.getAllBusinesses);
router.post('/', businessesController.createBusiness);
router.get('/user/:userId', businessesController.getUserBusinesses);
router.get('/:id', businessesController.getBusinessById);
router.put('/:id', businessesController.updateBusiness);
router.patch('/:id', businessesController.updateBusiness);

module.exports = router;
