const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const userId = 'usr_3';
  const targetUser = await prisma.user.findFirst({ where: { role: 'broker' } });
  
  if (!targetUser) return console.log('No target user found');
  
  const chat = await prisma.chat.create({
    data: {
      participants: {
        connect: [{ id: userId }, { id: targetUser.id }]
      },
      lastMessage: 'Hi there, I am interested in your property.',
      messages: {
        create: [
          { senderId: userId, content: 'Hi there, I am interested in your property.' },
          { senderId: targetUser.id, content: 'Hello! I would be happy to help you with that. When are you free to chat?' }
        ]
      }
    }
  });
  console.log('Seeded chat:', chat.id);
}
main().catch(console.error);
