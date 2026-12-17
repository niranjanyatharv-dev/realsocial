const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

class ProjectsService {
  async getAll(filters = {}) {
    const { businessId, publishStatus } = filters;
    const where = {};
    if (businessId) where.businessId = businessId;
    if (publishStatus) where.publishStatus = publishStatus;
    
    return prisma.project.findMany({
      where,
      orderBy: { updatedAt: 'desc' },
      include: {
        media: { where: { isCover: true }, take: 1 },
        _count: {
          select: { followers: true, leads: true }
        }
      }
    });
  }

  async create(data) {
    const { configurations, amenities, media, ...projectData } = data;
    
    const project = await prisma.project.create({ 
      data: {
        ...projectData,
        configurations: configurations ? { create: configurations } : undefined,
        amenities: amenities ? { create: amenities } : undefined,
        media: media ? { create: media } : undefined,
      },
      include: {
        configurations: true,
        amenities: true,
        media: true
      }
    });

    if (project.publishStatus === 'published') {
      const business = await prisma.business.findUnique({ 
        where: { id: project.businessId }, 
        include: { members: true } 
      });
      const ownerId = business?.members?.[0]?.userId;
      
      if (ownerId) {
        await prisma.post.create({
          data: {
            authorId: ownerId,
            content: `Excited to announce our new project: ${project.name} in ${project.locality || project.city || 'your area'}! ${project.shortDescription || ''}`,
            postType: 'PROJECT_LAUNCH',
            relatedProjectId: project.id
          }
        });
      }
    }

    return project;
  }
  
  async update(id, data) {
    const { configurations, amenities, media, ...projectData } = data;
    
    // In a real app we'd carefully upsert these, but for simplicity here we delete and recreate
    const updateData = { ...projectData };
    
    if (configurations) {
      updateData.configurations = { deleteMany: {}, create: configurations };
    }
    if (amenities) {
      updateData.amenities = { deleteMany: {}, create: amenities };
    }
    if (media) {
      updateData.media = { deleteMany: {}, create: media };
    }

    return prisma.project.update({
      where: { id },
      data: updateData,
      include: {
        configurations: true,
        amenities: true,
        media: true
      }
    });
  }

  async getById(id) {
    const record = await prisma.project.findUnique({ 
      where: { id },
      include: {
        business: {
          include: { members: { include: { user: { include: { profile: true } } } } }
        },
        configurations: true,
        amenities: true,
        media: true,
        documents: true,
        followers: true,
        _count: {
          select: { followers: true, leads: true }
        }
      }
    });
    if (!record) throw new Error('Project not found');
    return record;
  }
  
  async getBySlug(slugOrId) {
    const record = await prisma.project.findFirst({ 
      where: { 
        OR: [
          { slug: slugOrId },
          { id: slugOrId }
        ]
      },
      include: {
        business: true,
        configurations: true,
        amenities: true,
        media: true,
        documents: true,
        _count: {
          select: { followers: true, leads: true }
        }
      }
    });
    if (!record) throw new Error('Project not found');
    return record;
  }
}

module.exports = new ProjectsService();
