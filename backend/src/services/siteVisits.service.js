const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

class SiteVisitsService {
  async getAll(filters = {}) {
    return prisma.siteVisit.findMany();
  }

  async create(data) {
    return prisma.siteVisit.create({ data });
  }

  async getById(id) {
    const record = await prisma.siteVisit.findUnique({ where: { id } });
    if (!record) throw new Error('SiteVisits not found');
    return record;
  }
}

module.exports = new SiteVisitsService();
