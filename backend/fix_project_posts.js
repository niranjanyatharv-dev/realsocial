const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function fix() {
  const projects = await prisma.project.findMany({
    where: { publishStatus: 'published' },
    include: { posts: true, business: { include: { members: true } } }
  });

  for (const project of projects) {
    if (project.posts.length === 0) {
      const ownerId = project.business?.members?.[0]?.userId;
      if (ownerId) {
        await prisma.post.create({
          data: {
            authorId: ownerId,
            content: `Excited to announce our new project: ${project.name} in ${project.locality || project.city || 'your area'}! ${project.shortDescription || ''}`,
            postType: 'PROJECT_LAUNCH',
            relatedProjectId: project.id
          }
        });
        console.log(`Created post for project: ${project.name}`);
      }
    }
  }
}

fix().then(() => console.log('Done')).catch(console.error);
