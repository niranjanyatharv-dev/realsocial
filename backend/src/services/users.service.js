const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

class UsersService {
  async getUserById(userId) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        profile: true,
        businesses: {
          include: {
            business: true
          }
        }
      }
    });
    
    if (!user) throw new Error('User not found');
    
    // Don't expose password hash
    delete user.passwordHash;
    return user;
  }

  async updateProfile(userId, profileData) {
    // Only update allowed fields on Profile model
    const { firstName, lastName, bio, location, avatarUrl } = profileData;
    
    const updateFields = {
      ...(firstName !== undefined ? { firstName } : {}),
      ...(lastName !== undefined ? { lastName } : {}),
      ...(bio !== undefined ? { bio } : {}),
      ...(location !== undefined ? { location } : {}),
      ...(avatarUrl !== undefined ? { avatarUrl } : {}),
    };

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: {
        profile: {
          upsert: {
            create: {
              firstName: firstName || 'User',
              lastName: lastName || '',
              bio: bio || null,
              location: location || null,
              avatarUrl: avatarUrl || null,
            },
            update: updateFields
          }
        }
      },
      include: {
        profile: true
      }
    });

    delete updatedUser.passwordHash;
    return updatedUser;
  }

  async getProfileStats(userId) {
    // 1. Saved Properties (Likes on entityType='property')
    const savedPropertiesCount = await prisma.like.count({
      where: { userId, entityType: 'property' }
    });

    // 2. Communities Followed (Follows on targetType='community')
    const communitiesCount = await prisma.follow.count({
      where: { followerId: userId, targetType: 'community' }
    });

    // 3. Site Visits (SiteVisit via Lead where buyerId=userId)
    const siteVisitsCount = await prisma.siteVisit.count({
      where: { lead: { buyerId: userId } }
    });

    return {
      savedProperties: savedPropertiesCount,
      communities: communitiesCount,
      siteVisits: siteVisitsCount
    };
  }

  async getLikedPosts(userId) {
    const likes = await prisma.like.findMany({
      where: { userId, entityType: 'post' },
      select: { entityId: true }
    });
    return likes.map(l => l.entityId);
  }

  async getFollowing(followerId) {
    const follows = await prisma.follow.findMany({
      where: { followerId }
    });
    return follows;
  }

  async toggleFollow(followerId, targetType, targetId) {
    const existing = await prisma.follow.findFirst({
      where: { followerId, targetType, targetId }
    });
    
    if (existing) {
      await prisma.follow.delete({ where: { id: existing.id } });
      return { status: 'unfollowed' };
    } else {
      await prisma.follow.create({
        data: { followerId, targetType, targetId }
      });
      return { status: 'followed' };
    }
  }
}

module.exports = new UsersService();
