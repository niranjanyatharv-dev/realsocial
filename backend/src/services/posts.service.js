const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const newsService = require('./news.service');

class PostsService {
  async getAll() {
    const posts = await prisma.post.findMany({
      include: {
        author: {
          select: {
            id: true,
            role: true,
            profile: {
              select: {
                firstName: true,
                lastName: true,
                avatarUrl: true
              }
            },
            businesses: {
              take: 1,
              select: {
                business: {
                  select: {
                    id: true,
                    name: true,
                    category: true,
                    logoUrl: true
                  }
                }
              }
            }
          }
        },
        project: true
      },
      orderBy: { createdAt: 'desc' }
    });

    const postIds = posts.map(p => p.id);

    const comments = await prisma.comment.groupBy({
      by: ['entityId'],
      where: { entityType: 'post', entityId: { in: postIds } },
      _count: { id: true }
    });

    const likes = await prisma.like.groupBy({
      by: ['entityId'],
      where: { entityType: 'post', entityId: { in: postIds } },
      _count: { id: true }
    });

    const commentsMap = {};
    comments.forEach(c => commentsMap[c.entityId] = c._count.id);
    
    const likesMap = {};
    likes.forEach(l => likesMap[l.entityId] = l._count.id);

    const formattedPosts = posts.map(post => ({
      ...post,
      _count: {
        comments: commentsMap[post.id] || 0,
        likes: likesMap[post.id] || 0
      }
    }));

    // Fetch news and interleave/append it
    const newsPosts = await newsService.getNews();
    
    // Sort combined feed by date
    const combined = [...formattedPosts, ...newsPosts].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    
    return combined;
  }

  async createPost(authorId, data) {
    const { content, postType, relatedProjectId, price, imageUrl, beds, baths, sqft } = data;
    
    // Create the post
    const post = await prisma.post.create({
      data: {
        authorId,
        content,
        postType,
        relatedProjectId,
        price,
        imageUrl,
        beds: beds ? parseInt(beds) : null,
        baths: baths ? parseInt(baths) : null,
        sqft: sqft ? parseInt(sqft) : null
      },
      include: {
        author: {
          select: {
            id: true,
            role: true,
            profile: {
              select: {
                firstName: true,
                lastName: true,
                avatarUrl: true
              }
            },
            businesses: {
              take: 1,
              select: {
                business: {
                  select: {
                    id: true,
                    name: true,
                    category: true,
                    logoUrl: true
                  }
                }
              }
            }
          }
        }
      }
    });

    return post;
  }
  async toggleLike(postId, userId) {
    const existing = await prisma.like.findUnique({
      where: { userId_entityType_entityId: { userId, entityType: 'post', entityId: postId } }
    });
    if (existing) {
      await prisma.like.delete({ where: { id: existing.id } });
      return { status: 'unliked' };
    } else {
      await prisma.like.create({ data: { userId, entityType: 'post', entityId: postId } });
      return { status: 'liked' };
    }
  }
  async getComments(postId) {
    return prisma.comment.findMany({
      where: { entityType: 'post', entityId: postId },
      include: {
        user: {
          select: {
            id: true,
            profile: {
              select: { firstName: true, lastName: true, avatarUrl: true }
            }
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
  }

  async addComment(postId, userId, content) {
    return prisma.comment.create({
      data: {
        userId,
        entityType: 'post',
        entityId: postId,
        content
      },
      include: {
        user: {
          select: {
            profile: {
              select: { firstName: true, lastName: true, avatarUrl: true }
            }
          }
        }
      }
    });
  }
}

module.exports = new PostsService();
