const fs = require('fs');
const path = require('path');

const domains = [
  { name: 'builders', model: 'builder' },
  { name: 'projects', model: 'project' },
  { name: 'search', model: null }, // special logic
  { name: 'matches', model: null }, // special logic
  { name: 'messages', model: null }, // not in prisma yet, mock
  { name: 'leads', model: 'lead' },
  { name: 'siteVisits', model: 'siteVisit' },
  { name: 'reviews', model: 'review' }, // not in schema yet
  { name: 'communities', model: null }, // mock
  { name: 'notifications', model: null }, // mock
  { name: 'subscriptions', model: null }, // mock
  { name: 'admin', model: null } // special logic
];

const basePath = path.join(__dirname, 'backend', 'src');

domains.forEach(d => {
  const domain = d.name;
  const model = d.model;
  const Domain = domain.charAt(0).toUpperCase() + domain.slice(1);
  
  // Route
  const routePath = path.join(basePath, 'routes', `${domain}.routes.js`);
  const routeContent = `const express = require('express');
const router = express.Router();
const ${domain}Controller = require('../controllers/${domain}.controller');

router.get('/', ${domain}Controller.getAll);
router.post('/', ${domain}Controller.create);
router.get('/:id', ${domain}Controller.getById);

module.exports = router;
`;
  fs.writeFileSync(routePath, routeContent);

  // Controller
  const controllerPath = path.join(basePath, 'controllers', `${domain}.controller.js`);
  const controllerContent = `const ${domain}Service = require('../services/${domain}.service');

class ${Domain}Controller {
  async getAll(req, res, next) {
    try {
      const data = await ${domain}Service.getAll(req.query);
      res.json({ status: 'success', data });
    } catch (error) {
      next(error);
    }
  }

  async create(req, res, next) {
    try {
      const data = await ${domain}Service.create(req.body);
      res.status(201).json({ status: 'success', data });
    } catch (error) {
      next(error);
    }
  }

  async getById(req, res, next) {
    try {
      const { id } = req.params;
      const data = await ${domain}Service.getById(id);
      res.json({ status: 'success', data });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new ${Domain}Controller();
`;
  fs.writeFileSync(controllerPath, controllerContent);

  // Service
  const servicePath = path.join(basePath, 'services', `${domain}.service.js`);
  
  let serviceContent = '';
  
  if (model && model !== 'review') {
    serviceContent = `const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

class ${Domain}Service {
  async getAll(filters = {}) {
    return prisma.${model}.findMany();
  }

  async create(data) {
    return prisma.${model}.create({ data });
  }

  async getById(id) {
    const record = await prisma.${model}.findUnique({ where: { id } });
    if (!record) throw new Error('${Domain} not found');
    return record;
  }
}

module.exports = new ${Domain}Service();
`;
  } else {
    // Mock / Special logic for domains not cleanly mapping to a single Prisma model
    serviceContent = `class ${Domain}Service {
  async getAll(filters = {}) {
    // TODO: Implement custom logic for ${domain}
    return [];
  }

  async create(data) {
    // TODO: Implement custom logic for ${domain}
    return { id: 'mock-id', ...data };
  }

  async getById(id) {
    // TODO: Implement custom logic for ${domain}
    return { id };
  }
}

module.exports = new ${Domain}Service();
`;
  }

  fs.writeFileSync(servicePath, serviceContent);
});

console.log('Successfully generated remaining services with boilerplate Prisma implementation.');
