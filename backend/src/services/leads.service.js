const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

class LeadsService {
  async getAll(filters = {}) {
    return prisma.lead.findMany();
  }

  async create(data) {
    return prisma.lead.create({ data });
  }

  async getById(id) {
    const record = await prisma.lead.findUnique({ where: { id } });
    if (!record) throw new Error('Leads not found');
    return record;
  }
}

module.exports = new LeadsService();
