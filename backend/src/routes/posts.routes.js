const express = require('express');
const router = express.Router();
const postsController = require('../controllers/posts.controller');

router.get('/', postsController.getAll);
router.post('/', postsController.create);
router.post('/:id/like', postsController.toggleLike);
router.get('/:id/comments', postsController.getComments);
router.post('/:id/comments', postsController.addComment);

module.exports = router;
