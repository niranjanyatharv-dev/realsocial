const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const communityStore = require('../modules/groups/community.store');

const detectIsVehicleDeal = (deal) => {
  if (!deal) return false;
  const cat = deal.business?.category;
  const cfg = String(deal.config || '');
  return cat === 'dealer' || cat === 'auto_dealer' || cfg.startsWith('Car •') || cfg.startsWith('Bike •');
};

// Get all demand pools (supports ?category=car | bike | property)
exports.getDemandPools = async (req, res) => {
  try {
    const { category } = req.query;
    const pools = await prisma.demandPool.findMany({
      where: category ? { category } : undefined,
      include: {
        creator: { select: { id: true, profile: true } },
        members: true,
      },
      orderBy: { createdAt: 'desc' }
    });
    res.json({ status: 'success', data: pools });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: 'error', message: 'Failed to fetch demand pools' });
  }
};

// Create a demand pool (Builders & Dealers only)
exports.createDemandPool = async (req, res) => {
  try {
    const { creatorId, category = 'property', targetModel, location, propertyType = 'Vehicle', bhk, budgetMin, budgetMax, possessionYear, buyersNeeded, purpose, expiresAt } = req.body;

    if (!creatorId || creatorId === 'mock-user-id') {
      return res.status(401).json({ status: 'error', message: 'Authentication required to create a buyer pool' });
    }

    const creator = await prisma.user.findUnique({ where: { id: creatorId } });
    if (!creator || !['builder', 'dealer'].includes(creator.role)) {
      return res.status(403).json({ status: 'error', message: 'Only builders and dealers can create buyer pools' });
    }
    
    const newPool = await prisma.demandPool.create({
      data: {
        creatorId,
        location: location || 'Pune',
        propertyType: targetModel ? `${propertyType} - ${targetModel}` : propertyType,
        bhk: bhk || null,
        budgetMin: parseFloat(budgetMin || 0),
        budgetMax: parseFloat(budgetMax || 0),
        possessionYear: possessionYear || null,
        buyersNeeded: parseInt(buyersNeeded, 10) || 10,
        purpose: purpose || null,
        expiresAt: expiresAt ? new Date(expiresAt) : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
      }
    });
    
    // Automatically add the creator as a member
    await prisma.groupMember.create({
      data: {
        userId: creatorId,
        demandPoolId: newPool.id,
        budget: parseFloat(budgetMax || 0),
        purpose,
        timeline: possessionYear
      }
    });

    res.status(201).json({ status: 'success', data: newPool });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: 'error', message: 'Failed to create demand pool' });
  }
};

// Get group deals (supports ?category=car | bike | property)
exports.getGroupDeals = async (req, res) => {
  try {
    const { category } = req.query;
    const deals = await prisma.groupDeal.findMany({
      where: category ? { category } : undefined,
      include: {
        business: true,
        project: true,
        members: {
          include: {
            user: {
              include: { profile: true }
            }
          }
        },
        tiers: true
      },
      orderBy: { createdAt: 'desc' }
    });
    res.json({ status: 'success', data: deals });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: 'error', message: 'Failed to fetch group deals' });
  }
};

// Get a single group deal by ID
exports.getGroupDealById = async (req, res) => {
  try {
    const { id } = req.params;
    const deal = await prisma.groupDeal.findUnique({
      where: { id },
      include: {
        business: true,
        project: true,
        members: {
          include: { user: { include: { profile: true } } }
        },
        tiers: true
      }
    });
    if (!deal) return res.status(404).json({ status: 'error', message: 'Deal not found' });
    res.json({ status: 'success', data: deal });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: 'error', message: 'Failed to fetch deal' });
  }
};

// Create a new group deal (by Builder)
exports.createGroupDeal = async (req, res) => {
  try {
    let { businessId, projectId, title, description, config, location, imageUrl, regularPrice, groupPrice, buyersNeeded, expiresAt, tiers } = req.body;
    
    // Quick fix for dummy UI data to bypass foreign key constraint
    if (businessId === 'mock-business-id' || !businessId) {
      let mockBusiness = await prisma.business.findFirst();
      if (!mockBusiness) {
        mockBusiness = await prisma.business.create({
          data: {
            name: 'EcoHomes Developers',
            category: 'builder',
            verificationStatus: 'verified'
          }
        });
      }
      businessId = mockBusiness.id;
    }
    
    const deal = await prisma.groupDeal.create({
      data: {
        businessId,
        projectId: projectId || null,
        title,
        description,
        config,
        location,
        imageUrl,
        regularPrice: parseFloat(regularPrice),
        groupPrice: parseFloat(groupPrice),
        buyersNeeded: parseInt(buyersNeeded, 10),
        expiresAt: new Date(expiresAt),
        tiers: {
          create: tiers || []
        }
      }
    });
    
    res.status(201).json({ status: 'success', data: deal });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: 'error', message: 'Failed to create group deal' });
  }
};

// Join a group deal (by a buyer)
exports.joinGroupDeal = async (req, res) => {
  try {
    const { id } = req.params;
    const { userId, preferredUnit, purpose, timeline } = req.body;

    if (!userId || userId === 'guest' || userId === 'mock-user-id') {
      return res.status(401).json({ status: 'error', message: 'Please log in to join a group deal' });
    }

    const deal = await prisma.groupDeal.findUnique({ where: { id } });
    if (!deal) {
      return res.status(404).json({ status: 'error', message: 'Group deal not found' });
    }

    // Prevent duplicate membership for the same user & group deal
    const existingMember = await prisma.groupMember.findFirst({
      where: { userId, groupDealId: id }
    });
    if (existingMember) {
      return res.status(200).json({ status: 'success', data: existingMember, alreadyJoined: true });
    }

    // Create membership
    const member = await prisma.groupMember.create({
      data: {
        userId,
        groupDealId: id,
        preferredUnit,
        purpose,
        timeline
      }
    });

    res.status(201).json({ status: 'success', data: member });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: 'error', message: 'Failed to join group deal' });
  }
};

// Join a demand pool (by a buyer)
exports.joinDemandPool = async (req, res) => {
  try {
    const { id } = req.params;
    const { userId, preferredUnit, purpose, timeline } = req.body;

    if (!userId || userId === 'guest' || userId === 'mock-user-id') {
      return res.status(401).json({ status: 'error', message: 'Please log in to join a buyer pool' });
    }

    const pool = await prisma.demandPool.findUnique({ where: { id } });
    if (!pool) {
      return res.status(404).json({ status: 'error', message: 'Buyer pool not found' });
    }

    const existingMember = await prisma.groupMember.findFirst({
      where: { userId, demandPoolId: id }
    });
    if (existingMember) {
      return res.status(200).json({ status: 'success', data: existingMember, alreadyJoined: true });
    }

    const member = await prisma.groupMember.create({
      data: {
        userId,
        demandPoolId: id,
        preferredUnit: preferredUnit || pool.propertyType || 'Standard',
        purpose: purpose || 'self',
        timeline: timeline || 'immediate'
      }
    });

    res.status(201).json({ status: 'success', data: member });
  } catch (error) {
    console.error('Error joining demand pool:', error);
    res.status(500).json({ status: 'error', message: 'Failed to join buyer pool' });
  }
};

// Submit an offer to a demand pool (by a builder)
exports.submitOffer = async (req, res) => {
  try {
    const { demandPoolId, businessId, projectId, unitType, basePrice, specialBenefit, message, validUntil } = req.body;
    
    const offer = await prisma.builderOffer.create({
      data: {
        demandPoolId,
        businessId,
        projectId,
        unitType,
        basePrice: parseFloat(basePrice),
        specialBenefit,
        message,
        validUntil: new Date(validUntil)
      }
    });
    
    res.status(201).json({ status: 'success', data: offer });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: 'error', message: 'Failed to submit offer' });
  }
};

// --- Group Deal Community (Posts, Likes, Replies, Poll) ---

exports.getCommunity = async (req, res) => {
  try {
    const { id } = req.params;
    const deal = await prisma.groupDeal.findUnique({ where: { id }, include: { business: true } });
    if (!deal) return res.status(404).json({ status: 'error', message: 'Deal not found' });
    const data = communityStore.getCommunity(id, detectIsVehicleDeal(deal));
    res.json({ status: 'success', data });
  } catch (error) {
    console.error('Error fetching group community:', error);
    res.status(500).json({ status: 'error', message: 'Failed to fetch community' });
  }
};

exports.createCommunityPost = async (req, res) => {
  try {
    const { id } = req.params;
    const { userId, authorName, authorRole, content } = req.body;
    if (!userId || userId === 'guest') {
      return res.status(401).json({ status: 'error', message: 'Please log in to post in group community' });
    }
    if (!content || !String(content).trim()) {
      return res.status(400).json({ status: 'error', message: 'Post content is required' });
    }
    const deal = await prisma.groupDeal.findUnique({ where: { id }, include: { business: true } });
    if (!deal) return res.status(404).json({ status: 'error', message: 'Deal not found' });

    const post = communityStore.addPost(
      id,
      { userId, authorName, authorRole, content },
      detectIsVehicleDeal(deal)
    );
    res.status(201).json({ status: 'success', data: post });
  } catch (error) {
    console.error('Error creating community post:', error);
    res.status(500).json({ status: 'error', message: 'Failed to create post' });
  }
};

exports.toggleCommunityPostLike = async (req, res) => {
  try {
    const { id, postId } = req.params;
    const { userId } = req.body;
    if (!userId || userId === 'guest') {
      return res.status(401).json({ status: 'error', message: 'Please log in to like posts' });
    }
    const updated = communityStore.toggleLike(id, postId, userId);
    if (!updated) return res.status(404).json({ status: 'error', message: 'Post not found' });
    res.json({ status: 'success', data: updated });
  } catch (error) {
    console.error('Error liking community post:', error);
    res.status(500).json({ status: 'error', message: 'Failed to update like' });
  }
};

exports.replyCommunityPost = async (req, res) => {
  try {
    const { id, postId } = req.params;
    const { userId, authorName, authorRole, content } = req.body;
    if (!userId || userId === 'guest') {
      return res.status(401).json({ status: 'error', message: 'Please log in to reply' });
    }
    if (!content || !String(content).trim()) {
      return res.status(400).json({ status: 'error', message: 'Reply content is required' });
    }
    const updated = communityStore.addReply(id, postId, { userId, authorName, authorRole, content });
    if (!updated) return res.status(404).json({ status: 'error', message: 'Post not found' });
    res.status(201).json({ status: 'success', data: updated });
  } catch (error) {
    console.error('Error replying to post:', error);
    res.status(500).json({ status: 'error', message: 'Failed to add reply' });
  }
};

exports.voteCommunityPoll = async (req, res) => {
  try {
    const { id } = req.params;
    const { userId, choice } = req.body;
    if (!userId || userId === 'guest') {
      return res.status(401).json({ status: 'error', message: 'Please log in to vote in poll' });
    }
    if (choice !== 'A' && choice !== 'B') {
      return res.status(400).json({ status: 'error', message: 'Choice must be A or B' });
    }
    const deal = await prisma.groupDeal.findUnique({ where: { id }, include: { business: true } });
    if (!deal) return res.status(404).json({ status: 'error', message: 'Deal not found' });

    const poll = communityStore.votePoll(id, { userId, choice }, detectIsVehicleDeal(deal));
    res.json({ status: 'success', data: poll });
  } catch (error) {
    console.error('Error voting in community poll:', error);
    res.status(500).json({ status: 'error', message: 'Failed to vote' });
  }
};
