const commentsService = require('../services/comments.service');

class CommentsController {
  async getAll(req, res, next) {
    try {
      const data = await commentsService.getAll();
      res.json({ status: 'success', data });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new CommentsController();
