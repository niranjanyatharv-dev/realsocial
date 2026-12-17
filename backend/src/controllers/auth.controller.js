const authService = require('../services/auth.service');

class AuthController {
  async register(req, res, next) {
    try {
      const data = await authService.register(req.body);
      res.status(201).json({ status: 'success', data });
    } catch (error) {
      if (error.message.includes('already exists')) {
        res.status(409).json({ status: 'error', message: error.message });
      } else {
        next(error);
      }
    }
  }

  async login(req, res, next) {
    try {
      const { email, password } = req.body;
      const data = await authService.login(email, password);
      res.json({ status: 'success', data });
    } catch (error) {
      if (error.message === 'Invalid email or password') {
        res.status(401).json({ status: 'error', message: error.message });
      } else if (error.message === 'Account is suspended') {
        res.status(403).json({ status: 'error', message: error.message });
      } else {
        next(error);
      }
    }
  }

  async adminLogin(req, res, next) {
    try {
      const { email, password } = req.body;
      if (!email || !password) {
        return res.status(400).json({ status: 'error', message: 'Email and password are required' });
      }
      const data = await authService.adminLogin(email, password);
      res.json({ status: 'success', data });
    } catch (error) {
      if (error.message === 'Invalid email or password') {
        res.status(401).json({ status: 'error', message: error.message });
      } else if (error.message.includes('Access denied') || error.message === 'Account is suspended') {
        res.status(403).json({ status: 'error', message: error.message });
      } else {
        next(error);
      }
    }
  }

  async getAll(req, res, next) {
    // Just a placeholder inherited from the generator
    res.json({ status: 'success', message: 'Auth endpoint' });
  }
}

module.exports = new AuthController();
