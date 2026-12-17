const express = require('express');
const router = express.Router();
const dealersController = require('../controllers/dealers.controller');

// Vehicles catalog across all dealers
router.get('/vehicles/all', dealersController.getAllVehicles);
router.get('/vehicles/:vehicleId', dealersController.getVehicleById);

// Test drive bookings
router.post('/test-drives', dealersController.bookTestDrive);
router.get('/:id/test-drives', dealersController.getDealerTestDrives);

// Dealers directory & profile
router.get('/', dealersController.getAllDealers);
router.get('/:id', dealersController.getDealerById);

// Dealer vehicle management
router.post('/:id/vehicles', dealersController.addVehicle);
router.put('/:id/vehicles/:vehicleId', dealersController.updateVehicle);
router.delete('/:id/vehicles/:vehicleId', dealersController.deleteVehicle);

module.exports = router;
