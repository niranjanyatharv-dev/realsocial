const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const users = await prisma.user.findMany();
  const broker = users.find(u => u.role === 'broker') || users[0];
  
  for (const user of users) {
    if (user.id === broker.id) continue;
    
    // Check if chat exists
    const existing = await prisma.chat.findFirst({
      where: {
        AND: [
          { participants: { some: { id: user.id } } },
          { participants: { some: { id: broker.id } } }
        ]
      }
    });
    
    if (!existing) {
      await prisma.chat.create({
        data: {
          participants: {
            connect: [{ id: user.id }, { id: broker.id }]
          },
          lastMessage: 'Welcome to RealSocial!',
          messages: {
            create: [
              { senderId: broker.id, content: 'Welcome to RealSocial! How can I help you today?' }
            ]
          }
        }
      });
      console.log('Seeded chat for user:', user.id);
    }
  }
}
main().catch(console.error);
