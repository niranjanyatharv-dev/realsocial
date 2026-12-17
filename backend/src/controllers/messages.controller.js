const messagesService = require('../services/messages.service');

class MessagesController {
  async getUserChats(req, res, next) {
    try {
      const { userId } = req.params;
      const data = await messagesService.getUserChats(userId);
      res.json({ status: 'success', data });
    } catch (error) {
      next(error);
    }
  }

  async getChat(req, res, next) {
    try {
      const { id } = req.params;
      const data = await messagesService.getChat(id);
      if (!data) {
        return res.status(404).json({ status: 'error', message: 'Chat not found' });
      }
      res.json({ status: 'success', data });
    } catch (error) {
      next(error);
    }
  }

  async createChat(req, res, next) {
    try {
      const { userId, targetUserId } = req.body;
      if (!userId || !targetUserId) {
        return res.status(400).json({ status: 'error', message: 'userId and targetUserId are required' });
      }
      const data = await messagesService.createChat(userId, targetUserId);
      res.status(201).json({ status: 'success', data });
    } catch (error) {
      next(error);
    }
  }

  async sendMessage(req, res, next) {
    try {
      const { id } = req.params;
      const { senderId, content } = req.body;
      if (!senderId || !content) {
        return res.status(400).json({ status: 'error', message: 'senderId and content are required' });
      }
      const data = await messagesService.sendMessage(id, senderId, content);
      res.status(201).json({ status: 'success', data });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new MessagesController();
