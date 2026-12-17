const express = require('express');
const router = express.Router();
const messagesController = require('../controllers/messages.controller');

router.get('/user/:userId', messagesController.getUserChats);
router.get('/:id', messagesController.getChat);
router.post('/', messagesController.createChat);
router.post('/:id/messages', messagesController.sendMessage);

module.exports = router;
