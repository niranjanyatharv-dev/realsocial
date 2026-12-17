const express = require('express');
const router = express.Router();
const commentsController = require('../controllers/comments.controller');

// TODO: Define routes
router.get('/', commentsController.getAll);

module.exports = router;
