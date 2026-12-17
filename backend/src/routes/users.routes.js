const express = require('express');
const router = express.Router();
const usersController = require('../controllers/users.controller');

// User profile routes
router.get('/:id', usersController.getUser);
router.get('/:id/stats', usersController.getStats);
router.get('/:id/likes', usersController.getLikedPosts);
router.get('/:id/following', usersController.getFollowing);
router.post('/:id/follow', usersController.toggleFollow);
router.put('/:id/profile', usersController.updateProfile);

module.exports = router;
