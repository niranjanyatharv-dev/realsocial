const usersService = require('../services/users.service');

class UsersController {
  async getUser(req, res, next) {
    try {
      const { id } = req.params;
      const data = await usersService.getUserById(id);
      res.json({ status: 'success', data });
    } catch (error) {
      if (error.message === 'User not found') {
        res.status(404).json({ status: 'error', message: error.message });
      } else {
        next(error);
      }
    }
  }

  async updateProfile(req, res, next) {
    try {
      const { id } = req.params;
      const data = await usersService.updateProfile(id, req.body);
      res.json({ status: 'success', data });
    } catch (error) {
      next(error);
    }
  }

  async getStats(req, res, next) {
    try {
      const { id } = req.params;
      const data = await usersService.getProfileStats(id);
      res.json({ status: 'success', data });
    } catch (error) {
      next(error);
    }
  }
  async getLikedPosts(req, res, next) {
    try {
      const { id } = req.params;
      const data = await usersService.getLikedPosts(id);
      res.json({ status: 'success', data });
    } catch (error) {
      next(error);
    }
  }

  async getFollowing(req, res, next) {
    try {
      const { id } = req.params;
      const data = await usersService.getFollowing(id);
      res.json({ status: 'success', data });
    } catch (error) {
      next(error);
    }
  }

  async toggleFollow(req, res, next) {
    try {
      const { id } = req.params;
      const { targetType, targetId } = req.body;
      if (!targetType || !targetId) return res.status(400).json({ status: 'error', message: 'targetType and targetId are required' });
      const data = await usersService.toggleFollow(id, targetType, targetId);
      res.json({ status: 'success', data });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new UsersController();
