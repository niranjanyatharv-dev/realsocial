const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

class AuthService {
  async register(data) {
    const { email, password, firstName, lastName, companyName, businessName, serviceCategory } = data;
    const allowedRoles = ['buyer', 'builder', 'broker', 'dealer', 'service_provider'];
    const role = allowedRoles.includes(data.role) ? data.role : 'buyer';
    const cleanPhone = data.phone && String(data.phone).trim() ? String(data.phone).trim() : null;

    // Check if user exists
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [
          { email },
          ...(cleanPhone ? [{ phone: cleanPhone }] : [])
        ]
      }
    });

    if (existingUser) {
      throw new Error('User with this email or phone already exists');
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 10);

    // Prepare role-specific data
    const user = await prisma.user.create({
      data: {
        email,
        passwordHash,
        role,
        phone: cleanPhone,
        profile: {
          create: {
            firstName,
            lastName
          }
        }
      },
      include: {
        profile: true
      }
    });

    // Handle business creation for business roles
    if (role === 'builder' || role === 'broker' || role === 'dealer' || role === 'service_provider') {
      const businessCategory = role === 'service_provider' ? serviceCategory || 'services' : role;
      const businessNameFinal = (businessName && businessName.trim()) || (companyName && companyName.trim()) || (role === 'dealer' ? `${firstName} Motors` : `${firstName}'s Business`);
      
      await prisma.business.create({
        data: {
          category: businessCategory,
          name: businessNameFinal,
          email,
          phone: cleanPhone,
          members: {
            create: {
              userId: user.id,
              role: 'owner'
            }
          }
        }
      });
    }

    // Generate JWT token
    const token = jwt.sign(
      { userId: user.id, role: user.role },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    // Remove password hash from response
    delete user.passwordHash;

    return {
      user,
      token
    };
  }

  async login(email, password) {
    const user = await prisma.user.findUnique({ 
      where: { email },
      include: { profile: true }
    });
    if (!user) {
      throw new Error('Invalid email or password');
    }
    if (!user.isActive) {
      throw new Error('Account is suspended');
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      throw new Error('Invalid email or password');
    }

    const token = jwt.sign(
      { userId: user.id, role: user.role },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    delete user.passwordHash;

    return { user, token };
  }

  async adminLogin(email, password) {
    const result = await this.login(email, password);
    if (result.user.role !== 'super_admin' && result.user.role !== 'admin') {
      throw new Error('Access denied: Super Admin privileges required');
    }
    return result;
  }
}

module.exports = new AuthService();
