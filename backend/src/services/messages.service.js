const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

class MessagesService {
  async getUserChats(userId) {
    const chats = await prisma.chat.findMany({
      where: {
        participants: {
          some: { id: userId }
        }
      },
      include: {
        participants: {
          select: { id: true, profile: true }
        },
        messages: {
          orderBy: { createdAt: 'desc' },
          take: 1
        }
      },
      orderBy: {
        updatedAt: 'desc'
      }
    });
    
    return chats.map(chat => {
      return {
        id: chat.id,
        participants: chat.participants.map(p => ({
          id: p.id,
          name: p.profile ? `${p.profile.firstName || ''} ${p.profile.lastName || ''}`.trim() : 'User',
          avatarUrl: p.profile && p.profile.avatarUrl ? p.profile.avatarUrl : 'https://cdn-icons-png.flaticon.com/512/149/149071.png'
        })),
        messages: chat.messages,
        lastMessage: chat.lastMessage || '',
        unreadCount: 0,
        updatedAt: chat.updatedAt
      };
    });
  }

  async getChat(chatId) {
    const chat = await prisma.chat.findUnique({
      where: { id: chatId },
      include: {
        participants: {
          select: { id: true, profile: true }
        },
        messages: {
          orderBy: { createdAt: 'asc' }
        }
      }
    });
    
    if (!chat) return null;
    
    return {
      id: chat.id,
      participants: chat.participants.map(p => ({
        id: p.id,
        name: p.profile ? `${p.profile.firstName || ''} ${p.profile.lastName || ''}`.trim() : 'User',
        avatarUrl: p.profile && p.profile.avatarUrl ? p.profile.avatarUrl : 'https://cdn-icons-png.flaticon.com/512/149/149071.png'
      })),
      messages: chat.messages.map(m => ({
        id: m.id,
        senderId: m.senderId,
        content: m.content,
        timestamp: m.createdAt
      })),
      lastMessage: chat.lastMessage || '',
      updatedAt: chat.updatedAt
    };
  }

  async createChat(userId, targetUserId) {
    const existingChats = await prisma.chat.findMany({
      where: {
        AND: [
          { participants: { some: { id: userId } } },
          { participants: { some: { id: targetUserId } } }
        ]
      }
    });
    
    if (existingChats.length > 0) {
      return this.getChat(existingChats[0].id);
    }
    
    const newChat = await prisma.chat.create({
      data: {
        participants: {
          connect: [{ id: userId }, { id: targetUserId }]
        }
      }
    });
    
    return this.getChat(newChat.id);
  }

  async sendMessage(chatId, senderId, content) {
    const message = await prisma.message.create({
      data: {
        chatId,
        senderId,
        content
      }
    });
    
    await prisma.chat.update({
      where: { id: chatId },
      data: { 
        lastMessage: content,
        updatedAt: new Date()
      }
    });
    
    return {
      id: message.id,
      senderId: message.senderId,
      content: message.content,
      timestamp: message.createdAt
    };
  }
}

module.exports = new MessagesService();
