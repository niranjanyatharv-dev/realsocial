const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// List all businesses (supports optional ?category= or ?exclude=)
exports.getAllBusinesses = async (req, res) => {
  try {
    const { category, city } = req.query;
    const where = {};
    if (category) {
      const list = String(category).split(',').map(s => s.trim()).filter(Boolean);
      where.category = list.length > 1 ? { in: list } : list[0];
    }
    if (city) {
      where.city = String(city);
    }

    const businesses = await prisma.business.findMany({
      where,
      include: {
        _count: {
          select: { projects: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    res.status(200).json({ status: 'success', data: businesses });
  } catch (error) {
    console.error("Error listing businesses:", error);
    res.status(500).json({ status: 'error', message: 'Failed to list businesses' });
  }
};

// Create a new business (Draft)
exports.createBusiness = async (req, res) => {
  try {
    const { category, name, description, officeAddress, establishedYear, email, phone, website, gstNumber, city, state, pinCode, reraRegistrationNo, logoUrl, coverUrl } = req.body;
    
    // Assuming user id is passed via some auth middleware, for now we take it from body
    const { userId } = req.body; 
    
    if (!userId || !category || !name) {
      return res.status(400).json({ status: 'error', message: 'Missing required fields' });
    }

    console.log(`[DEBUG] Attempting to create business with userId: "${userId}"`);

    const business = await prisma.business.create({
      data: {
        category,
        name,
        description,
        officeAddress,
        establishedYear: establishedYear ? parseInt(establishedYear) : null,
        email,
        phone,
        website,
        logoUrl,
        coverUrl,
        gstNumber,
        city,
        state,
        pinCode,
        reraRegistrationNo,
        verificationStatus: 'draft',
        members: {
          create: {
            userId,
            role: 'owner'
          }
        }
      },
      include: {
        members: true
      }
    });

    res.status(201).json({ status: 'success', data: business });
  } catch (error) {
    console.error("Error creating business:", error);
    res.status(500).json({ status: 'error', message: 'Failed to create business' });
  }
};

// Get all businesses for a user
exports.getUserBusinesses = async (req, res) => {
  try {
    const { userId } = req.params;
    const businesses = await prisma.business.findMany({
      where: {
        members: {
          some: { userId }
        }
      },
      include: {
        _count: {
          select: { projects: true }
        }
      }
    });
    res.status(200).json({ status: 'success', data: businesses });
  } catch (error) {
    console.error("Error fetching businesses:", error);
    res.status(500).json({ status: 'error', message: 'Failed to fetch businesses' });
  }
};

// Get a single business by ID
exports.getBusinessById = async (req, res) => {
  try {
    const { id } = req.params;
    const business = await prisma.business.findUnique({
      where: { id },
      include: {
        members: {
          select: { userId: true, role: true }
        },
        _count: {
          select: { projects: true }
        }
      }
    });
    
    if (!business) {
      return res.status(404).json({ status: 'error', message: 'Business not found' });
    }
    
    res.status(200).json({ status: 'success', data: business });
  } catch (error) {
    console.error("Error fetching business:", error);
    res.status(500).json({ status: 'error', message: 'Failed to fetch business' });
  }
};

// Update an existing business / service provider profile
exports.updateBusiness = async (req, res) => {
  try {
    const { id } = req.params;
    const existing = await prisma.business.findUnique({ where: { id } });

    if (!existing) {
      return res.status(404).json({ status: 'error', message: 'Business not found' });
    }

    const {
      category,
      name,
      description,
      officeAddress,
      establishedYear,
      email,
      phone,
      website,
      gstNumber,
      city,
      state,
      pinCode,
      reraRegistrationNo,
      logoUrl,
      coverUrl
    } = req.body;

    const parsedYear =
      establishedYear !== undefined && establishedYear !== null && establishedYear !== ''
        ? parseInt(establishedYear, 10)
        : null;

    const updated = await prisma.business.update({
      where: { id },
      data: {
        ...(category !== undefined ? { category } : {}),
        ...(name !== undefined ? { name: name.trim() } : {}),
        ...(description !== undefined ? { description } : {}),
        ...(officeAddress !== undefined ? { officeAddress } : {}),
        ...(establishedYear !== undefined ? { establishedYear: Number.isNaN(parsedYear) ? null : parsedYear } : {}),
        ...(email !== undefined ? { email } : {}),
        ...(phone !== undefined ? { phone } : {}),
        ...(website !== undefined ? { website } : {}),
        ...(gstNumber !== undefined ? { gstNumber } : {}),
        ...(city !== undefined ? { city } : {}),
        ...(state !== undefined ? { state } : {}),
        ...(pinCode !== undefined ? { pinCode } : {}),
        ...(reraRegistrationNo !== undefined ? { reraRegistrationNo } : {}),
        ...(logoUrl !== undefined ? { logoUrl } : {}),
        ...(coverUrl !== undefined ? { coverUrl } : {}),
      },
      include: {
        _count: {
          select: { projects: true }
        }
      }
    });

    res.status(200).json({ status: 'success', data: updated });
  } catch (error) {
    console.error("Error updating business:", error);
    res.status(500).json({ status: 'error', message: 'Failed to update business' });
  }
};
