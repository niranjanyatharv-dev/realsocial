const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const cacheService = require('../services/cache.service'); // Mock cache service

exports.getFeed = async (req, res, next) => {
  try {
    const { cursor, limit = 10 } = req.query;
    
    // API Caching: Check if the first page of the feed is cached
    const cacheKey = `feed:foryou:${limit}:${cursor || 'start'}`;
    const cachedFeed = await cacheService.get(cacheKey);
    if (cachedFeed) {
      return res.json(cachedFeed);
    }

    // Cursor-based Pagination for Social Feed Performance
    const posts = await prisma.post.findMany({
      take: parseInt(limit) + 1, // Fetch one extra to determine if there is a next page
      cursor: cursor ? { id: cursor } : undefined,
      orderBy: { createdAt: 'desc' },
      include: {
        author: {
          select: { id: true, role: true, profile: { select: { firstName: true, lastName: true, avatarUrl: true } } }
        },
        project: {
          select: { id: true, name: true, city: true, status: true }
        }
      }
    });

    let nextCursor = null;
    if (posts.length > parseInt(limit)) {
      const nextItem = posts.pop(); // Remove the extra item
      nextCursor = nextItem.id;
    }

    const responseData = {
      data: posts,
      meta: {
        nextCursor,
        hasMore: nextCursor !== null
      }
    };

    // Cache the response briefly to reduce DB load
    await cacheService.set(cacheKey, responseData, 60);

    res.json(responseData);
  } catch (error) {
    next(error);
  }
};
