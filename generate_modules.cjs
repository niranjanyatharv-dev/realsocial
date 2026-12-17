const fs = require('fs');
const path = require('path');

const domains = [
  'auth', 'users', 'builders', 'projects', 'properties', 'posts', 
  'comments', 'search', 'matches', 'messages', 'leads', 
  'siteVisits', 'reviews', 'communities', 'notifications', 
  'subscriptions', 'admin'
];

const basePath = path.join(__dirname, 'backend', 'src');

domains.forEach(domain => {
  const Domain = domain.charAt(0).toUpperCase() + domain.slice(1);
  
  // Route
  const routePath = path.join(basePath, 'routes', `${domain}.routes.js`);
  const routeContent = `const express = require('express');
const router = express.Router();
const ${domain}Controller = require('../controllers/${domain}.controller');

// TODO: Define routes
router.get('/', ${domain}Controller.getAll);

module.exports = router;
`;
  fs.writeFileSync(routePath, routeContent);

  // Controller
  const controllerPath = path.join(basePath, 'controllers', `${domain}.controller.js`);
  const controllerContent = `const ${domain}Service = require('../services/${domain}.service');

class ${Domain}Controller {
  async getAll(req, res, next) {
    try {
      const data = await ${domain}Service.getAll();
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
  const serviceContent = `class ${Domain}Service {
  async getAll() {
    // TODO: Implement business logic
    return [];
  }
}

module.exports = new ${Domain}Service();
`;
  fs.writeFileSync(servicePath, serviceContent);
});
console.log('Modules generated successfully.');
