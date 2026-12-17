const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

class BuildersService {
  async getAll(filters = {}) {
    return prisma.builder.findMany();
  }

  async create(data) {
    return prisma.builder.create({ data });
  }

  async getById(id) {
    const record = await prisma.builder.findUnique({ where: { id } });
    if (!record) throw new Error('Builders not found');
    return record;
  }
}

module.exports = new BuildersService();
