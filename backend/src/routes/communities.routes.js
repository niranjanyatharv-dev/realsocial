const express = require('express');
const router = express.Router();
const communitiesController = require('../controllers/communities.controller');

router.get('/', communitiesController.getAll);
router.post('/', communitiesController.create);
router.get('/:id', communitiesController.getById);

module.exports = router;
