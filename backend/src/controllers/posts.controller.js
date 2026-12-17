const postsService = require('../services/posts.service');

class PostsController {
  async getAll(req, res, next) {
    try {
      const data = await postsService.getAll();
      res.json({ status: 'success', data });
    } catch (error) {
      next(error);
    }
  }

  async create(req, res, next) {
    try {
      // In a real app, authorId would come from req.user.id (JWT)
      // For this implementation, we can take it from the body if no auth middleware is active yet
      const { authorId, content, postType, relatedProjectId, price, imageUrl, beds, baths, sqft } = req.body;
      
      if (!authorId || !content) {
        return res.status(400).json({ status: 'error', message: 'authorId and content are required' });
      }

      const data = await postsService.createPost(authorId, { content, postType, relatedProjectId, price, imageUrl, beds, baths, sqft });
      res.status(201).json({ status: 'success', data });
    } catch (error) {
      next(error);
    }
  }
  async toggleLike(req, res, next) {
    try {
      const { id } = req.params;
      const { userId } = req.body;
      if (!userId || userId === 'guest') {
        return res.status(401).json({ status: 'error', message: 'Authentication required to like a post' });
      }
      const data = await postsService.toggleLike(id, userId);
      res.json({ status: 'success', data });
    } catch (error) {
      next(error);
    }
  }

  async getComments(req, res, next) {
    try {
      const { id } = req.params;
      const data = await postsService.getComments(id);
      res.json({ status: 'success', data });
    } catch (error) {
      next(error);
    }
  }

  async addComment(req, res, next) {
    try {
      const { id } = req.params;
      const { userId, content } = req.body;
      if (!userId || !content) return res.status(400).json({ status: 'error', message: 'userId and content are required' });
      const data = await postsService.addComment(id, userId, content);
      res.json({ status: 'success', data });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new PostsController();
