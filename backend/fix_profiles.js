const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const profiles = [
    { userId: 'usr_1', firstName: 'Aura', lastName: 'Villas', avatarUrl: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?q=80&w=2075&auto=format&fit=crop' },
    { userId: 'usr_2', firstName: 'Skyline', lastName: 'Penthouses', avatarUrl: 'https://images.unsplash.com/photo-1479839672679-a46483c0e7c8?q=80&w=2010&auto=format&fit=crop' },
    { userId: 'usr_3', firstName: 'Alex', lastName: 'Johnson', avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=1780&auto=format&fit=crop' },
    { userId: 'usr_4', firstName: 'Sarah', lastName: 'Broker', avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=1888&auto=format&fit=crop' }
  ];

  for (const profile of profiles) {
    try {
      await prisma.profile.upsert({
        where: { userId: profile.userId },
        update: profile,
        create: profile
      });
      console.log('Seeded profile for user:', profile.userId);
    } catch (e) {
      console.error('Error seeding profile for', profile.userId, e);
    }
  }
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
