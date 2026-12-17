const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

class PropertiesService {
  async getAll(filters = {}) {
    const { status, type, minPrice, maxPrice, city } = filters;
    
    let whereClause = {};
    if (status) whereClause.status = status;
    if (type) whereClause.propertyType = type;
    if (minPrice || maxPrice) {
      whereClause.price = {};
      if (minPrice) whereClause.price.gte = parseFloat(minPrice);
      if (maxPrice) whereClause.price.lte = parseFloat(maxPrice);
    }

    return prisma.property.findMany({
      where: whereClause,
      include: {
        owner: {
          select: { id: true, role: true, profile: { select: { firstName: true, lastName: true } } }
        },
        project: {
          select: { id: true, name: true, city: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
  }

  async createProperty(ownerId, data) {
    const { title, description, propertyType, price, areaSqft, bedrooms, bathrooms, projectId } = data;
    
    return prisma.property.create({
      data: {
        ownerId,
        title,
        description,
        propertyType,
        price,
        areaSqft,
        bedrooms,
        bathrooms,
        projectId
      }
    });
  }

  async getPropertyById(id) {
    const property = await prisma.property.findUnique({
      where: { id },
      include: {
        owner: {
          select: { id: true, role: true, phone: true, email: true, profile: true }
        },
        project: true
      }
    });
    if (!property) throw new Error('Property not found');
    return property;
  }
}

module.exports = new PropertiesService();
