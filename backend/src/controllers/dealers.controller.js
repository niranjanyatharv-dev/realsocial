const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const vehiclesStore = require('../modules/dealers/vehicles.store');
const testDrivesStore = require('../modules/dealers/testDrives.store');

// List all registered dealerships (Business where category is dealer/auto_dealer)
exports.getAllDealers = async (req, res) => {
  try {
    const businesses = await prisma.business.findMany({
      where: {
        category: { in: ['dealer', 'auto_dealer'] }
      },
      include: {
        _count: {
          select: { groupDeals: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    const formatted = businesses.map(b => {
      const vehicles = vehiclesStore.getByDealer(b.id);
      return {
        id: b.id,
        name: b.name,
        type: 'dealer',
        brandName: b.category === 'auto_dealer' ? 'Multi-Brand Auto' : 'Authorized Dealer',
        category: b.category,
        tagline: b.description || 'Authorized Automotive Dealership',
        logo: b.logoUrl || 'https://images.unsplash.com/photo-1560250097-0b93528c311a?q=80&w=200&auto=format&fit=crop',
        coverImg: b.coverUrl || 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?q=80&w=1600&auto=format&fit=crop',
        address: b.officeAddress || 'Showroom Address',
        city: b.city || 'Pune',
        state: b.state || '',
        phone: b.phone || 'Not provided',
        email: b.email || 'Not provided',
        rating: 4.8,
        reviewsCount: 0,
        isVerified: b.verificationStatus === 'verified',
        verificationStatus: b.verificationStatus,
        vehiclesCount: vehicles.length,
        openDeals: b._count?.groupDeals || 0,
        isRegisteredDealer: true
      };
    });

    res.json({ status: 'success', data: formatted });
  } catch (error) {
    console.error('Error fetching dealers:', error);
    res.status(500).json({ status: 'error', message: 'Failed to fetch dealers' });
  }
};

// Get a single dealership profile with vehicles & group deals
exports.getDealerById = async (req, res) => {
  try {
    const { id } = req.params;
    const business = await prisma.business.findUnique({
      where: { id },
      include: {
        groupDeals: {
          include: {
            members: {
              include: {
                user: {
                  select: {
                    id: true,
                    email: true,
                    phone: true,
                    role: true,
                    profile: {
                      select: { firstName: true, lastName: true, location: true, avatarUrl: true }
                    }
                  }
                }
              },
              orderBy: { joinedAt: 'desc' }
            },
            tiers: true
          },
          orderBy: { createdAt: 'desc' }
        }
      }
    });

    if (!business) {
      return res.status(404).json({ status: 'error', message: 'Dealer not found' });
    }

    const vehicles = vehiclesStore.getByDealer(id);

    res.json({
      status: 'success',
      data: {
        id: business.id,
        name: business.name,
        type: 'dealer',
        brandName: business.category === 'auto_dealer' ? 'Multi-Brand Auto' : 'Authorized Dealership',
        category: business.category,
        tagline: business.description || 'Authorized Vehicle Showroom & Bulk Buy Desk',
        description: business.description || 'Verified vehicle dealership offering test drives and group buying allocations.',
        logo: business.logoUrl || 'https://images.unsplash.com/photo-1560250097-0b93528c311a?q=80&w=200&auto=format&fit=crop',
        coverImg: business.coverUrl || 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?q=80&w=1600&auto=format&fit=crop',
        address: business.officeAddress || 'Showroom Location',
        city: business.city || 'Pune',
        state: business.state || '',
        phone: business.phone || 'Not provided',
        email: business.email || 'Not provided',
        website: business.website || '',
        rating: 4.8,
        reviewsCount: 0,
        isVerified: business.verificationStatus === 'verified',
        verificationStatus: business.verificationStatus,
        vehicles,
        groupDeals: business.groupDeals || []
      }
    });
  } catch (error) {
    console.error('Error fetching dealer:', error);
    res.status(500).json({ status: 'error', message: 'Failed to fetch dealer profile' });
  }
};

// List all dealer-added vehicles across all dealerships
exports.getAllVehicles = async (req, res) => {
  try {
    const vehicles = vehiclesStore.getAll();
    res.json({ status: 'success', data: vehicles });
  } catch (error) {
    console.error('Error fetching vehicles:', error);
    res.status(500).json({ status: 'error', message: 'Failed to fetch vehicles' });
  }
};

// Get a single vehicle by ID
exports.getVehicleById = async (req, res) => {
  try {
    const { vehicleId } = req.params;
    const vehicle = vehiclesStore.getById(vehicleId);
    if (!vehicle) {
      return res.status(404).json({ status: 'error', message: 'Vehicle not found' });
    }
    res.json({ status: 'success', data: vehicle });
  } catch (error) {
    console.error('Error fetching vehicle:', error);
    res.status(500).json({ status: 'error', message: 'Failed to fetch vehicle' });
  }
};

// Add a vehicle to a dealership's inventory (and optionally launch a bulk buy GroupDeal)
exports.addVehicle = async (req, res) => {
  try {
    const { id: dealerId } = req.params;
    const business = await prisma.business.findUnique({ where: { id: dealerId } });
    if (!business) {
      return res.status(404).json({ status: 'error', message: 'Dealership business not found' });
    }

    const {
      name,
      category = 'cars',
      subCategory = 'SUV',
      brand,
      price,
      location,
      coverImg,
      summary,
      specs = {},
      variants = [],
      colors = [],
      createBulkDeal = false,
      groupPrice,
      buyersNeeded = 10,
      bulkBenefit = 'Priority Delivery + Cash Discount'
    } = req.body;

    if (!name || !brand || !price) {
      return res.status(400).json({ status: 'error', message: 'Vehicle name, brand, and price are required' });
    }

    const fallbackImg =
      category === 'bikes'
        ? 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?q=80&w=1200&auto=format&fit=crop'
        : 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?q=80&w=1200&auto=format&fit=crop';

    let createdDeal = null;
    const finalCoverImg = coverImg && String(coverImg).trim() ? coverImg.trim() : fallbackImg;

    if (createBulkDeal) {
      const regNum = parseFloat(String(price).replace(/[^0-9.]/g, '')) || 0;
      const grpNum = parseFloat(String(groupPrice || price).replace(/[^0-9.]/g, '')) || regNum;
      const dealTypeLabel = category === 'bikes' ? 'Bike' : 'Car';

      createdDeal = await prisma.groupDeal.create({
        data: {
          businessId: dealerId,
          title: `${name.trim()} — Dealer Bulk Deal`,
          description: summary || `Group buying allocation by ${business.name}.`,
          config: `${dealTypeLabel} • ${subCategory} • ${brand.trim()}`,
          location: location || business.city || 'Pune',
          imageUrl: finalCoverImg,
          regularPrice: regNum,
          groupPrice: grpNum,
          buyersNeeded: parseInt(buyersNeeded, 10) || 10,
          expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
          tiers: {
            create: [
              {
                buyersRequired: parseInt(buyersNeeded, 10) || 10,
                benefit: bulkBenefit
              }
            ]
          }
        }
      });
    }

    const vehicle = vehiclesStore.create({
      dealerId,
      dealer: business.name,
      dealerRating: 4.8,
      isVerified: business.verificationStatus === 'verified',
      verificationBadge: 'Authorized Dealer',
      name: name.trim(),
      category,
      subCategory,
      brand: brand.trim(),
      price: String(price).trim(),
      location: location || business.city || 'Pune',
      tag: createBulkDeal ? 'BULK DEAL LIVE' : 'NEW ARRIVAL',
      coverImg: finalCoverImg,
      authorImg: business.logoUrl || 'https://images.unsplash.com/photo-1560250097-0b93528c311a?q=80&w=150&auto=format&fit=crop',
      likes: 0,
      comments: 0,
      summary: summary || `${name.trim()} available at ${business.name}.`,
      specs,
      variants: variants.length > 0 ? variants : [{ name: 'Standard Variant', price: String(price).trim() }],
      colors: colors.length > 0 ? colors : [{ name: 'Pearl White', hex: '#f8fafc' }, { name: 'Obsidian Black', hex: '#0f172a' }],
      bulkBuyAvailable: Boolean(createBulkDeal),
      bulkBuyDealId: createdDeal ? createdDeal.id : null
    });

    res.status(201).json({ status: 'success', data: { vehicle, groupDeal: createdDeal } });
  } catch (error) {
    console.error('Error adding vehicle:', error);
    res.status(500).json({ status: 'error', message: 'Failed to add vehicle' });
  }
};

// Update an existing vehicle in dealer inventory
exports.updateVehicle = async (req, res) => {
  try {
    const { id: dealerId, vehicleId } = req.params;
    const business = await prisma.business.findUnique({ where: { id: dealerId } });
    if (!business) {
      return res.status(404).json({ status: 'error', message: 'Dealership business not found' });
    }

    const existing = vehiclesStore.getById(vehicleId);
    if (!existing || existing.dealerId !== dealerId) {
      return res.status(404).json({ status: 'error', message: 'Vehicle not found' });
    }

    const {
      name,
      category,
      subCategory,
      brand,
      price,
      location,
      coverImg,
      summary,
      specs,
      variants,
      colors,
      createBulkDeal,
      groupPrice,
      buyersNeeded,
      bulkBenefit
    } = req.body;

    const nextName = name !== undefined ? String(name).trim() : existing.name;
    const nextBrand = brand !== undefined ? String(brand).trim() : existing.brand;
    const nextPrice = price !== undefined ? String(price).trim() : existing.price;
    const nextCategory = category || existing.category;
    const nextSubCategory = subCategory || existing.subCategory;
    const nextLocation = location !== undefined && String(location).trim() ? String(location).trim() : existing.location;
    const nextCoverImg = coverImg !== undefined && String(coverImg).trim() ? String(coverImg).trim() : existing.coverImg;
    const nextSummary = summary !== undefined ? String(summary).trim() : existing.summary;
    const nextSpecs = specs && typeof specs === 'object' ? { ...(existing.specs || {}), ...specs } : existing.specs;
    const nextColors = Array.isArray(colors) && colors.length > 0 ? colors : existing.colors;
    const nextVariants = Array.isArray(variants) && variants.length > 0 ? variants : existing.variants;

    let linkedDeal = null;
    let bulkBuyDealId = existing.bulkBuyDealId || null;
    let bulkBuyAvailable = Boolean(existing.bulkBuyAvailable);

    if (createBulkDeal) {
      const regNum = parseFloat(String(nextPrice).replace(/[^0-9.]/g, '')) || 0;
      const grpNum = parseFloat(String(groupPrice || nextPrice).replace(/[^0-9.]/g, '')) || regNum;
      const dealTypeLabel = nextCategory === 'bikes' ? 'Bike' : 'Car';

      if (bulkBuyDealId) {
        linkedDeal = await prisma.groupDeal.update({
          where: { id: bulkBuyDealId },
          data: {
            title: `${nextName} — Dealer Bulk Deal`,
            description: nextSummary || `Group buying allocation by ${business.name}.`,
            config: `${dealTypeLabel} • ${nextSubCategory} • ${nextBrand}`,
            location: nextLocation,
            imageUrl: nextCoverImg,
            regularPrice: regNum,
            groupPrice: grpNum,
            buyersNeeded: parseInt(buyersNeeded, 10) || 10
          }
        }).catch(() => null);
      } else {
        linkedDeal = await prisma.groupDeal.create({
          data: {
            businessId: dealerId,
            title: `${nextName} — Dealer Bulk Deal`,
            description: nextSummary || `Group buying allocation by ${business.name}.`,
            config: `${dealTypeLabel} • ${nextSubCategory} • ${nextBrand}`,
            location: nextLocation,
            imageUrl: nextCoverImg,
            regularPrice: regNum,
            groupPrice: grpNum,
            buyersNeeded: parseInt(buyersNeeded, 10) || 10,
            expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
            tiers: {
              create: [
                {
                  buyersRequired: parseInt(buyersNeeded, 10) || 10,
                  benefit: bulkBenefit || 'Priority Delivery + Cash Discount'
                }
              ]
            }
          }
        });
        bulkBuyDealId = linkedDeal.id;
      }
      bulkBuyAvailable = true;
    }

    const updated = vehiclesStore.update(dealerId, vehicleId, {
      name: nextName,
      category: nextCategory,
      subCategory: nextSubCategory,
      brand: nextBrand,
      price: nextPrice,
      location: nextLocation,
      coverImg: nextCoverImg,
      summary: nextSummary,
      specs: nextSpecs,
      variants: nextVariants,
      colors: nextColors,
      bulkBuyAvailable,
      bulkBuyDealId,
      tag: bulkBuyAvailable ? 'BULK DEAL LIVE' : (existing.tag || 'NEW ARRIVAL')
    });

    res.json({ status: 'success', data: { vehicle: updated, groupDeal: linkedDeal } });
  } catch (error) {
    console.error('Error updating vehicle:', error);
    res.status(500).json({ status: 'error', message: 'Failed to update vehicle' });
  }
};

// Remove a vehicle from dealer inventory
exports.deleteVehicle = async (req, res) => {
  try {
    const { id: dealerId, vehicleId } = req.params;
    const removed = vehiclesStore.delete(dealerId, vehicleId);
    if (!removed) {
      return res.status(404).json({ status: 'error', message: 'Vehicle not found' });
    }
    res.json({ status: 'success', data: removed });
  } catch (error) {
    console.error('Error deleting vehicle:', error);
    res.status(500).json({ status: 'error', message: 'Failed to delete vehicle' });
  }
};

// Book a test drive (persists to TestDriveBooking table)
exports.bookTestDrive = async (req, res) => {
  try {
    let { userId, vehicleId, vehicleName, dealerName, bookingType = 'showroom', deliveryAddress, preferredDate, timeSlot, driverLicense } = req.body;

    if (!vehicleId || !vehicleName || !dealerName || !timeSlot) {
      return res.status(400).json({ status: 'error', message: 'Missing required booking fields' });
    }

    if (!userId || userId === 'guest') {
      const fallbackUser = await prisma.user.findFirst();
      if (!fallbackUser) {
        return res.status(400).json({ status: 'error', message: 'Please log in to book a test drive' });
      }
      userId = fallbackUser.id;
    }

    const booking = testDrivesStore.create({
      userId,
      vehicleId,
      vehicleName,
      dealerName,
      bookingType,
      deliveryAddress: deliveryAddress || null,
      preferredDate: preferredDate ? new Date(preferredDate).toISOString() : new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      timeSlot,
      driverLicense: driverLicense || null,
      status: 'confirmed'
    });

    res.status(201).json({ status: 'success', data: booking });
  } catch (error) {
    console.error('Error booking test drive:', error);
    res.status(500).json({ status: 'error', message: 'Failed to book test drive' });
  }
};

// Get test drive bookings for a dealer (matched by dealerName or all if requested)
exports.getDealerTestDrives = async (req, res) => {
  try {
    const { id: dealerId } = req.params;
    const business = await prisma.business.findUnique({ where: { id: dealerId } });
    const bookings = testDrivesStore.getByDealerName(business ? business.name : null);

    res.json({ status: 'success', data: bookings });
  } catch (error) {
    console.error('Error fetching test drive bookings:', error);
    res.status(500).json({ status: 'error', message: 'Failed to fetch test drive bookings' });
  }
};
