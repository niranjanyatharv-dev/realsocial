class NewsService {
  async getNews() {
    try {
      const response = await fetch("https://api.rss2json.com/v1/api.json?rss_url=https://www.thehindubusinessline.com/news/real-estate/feeder/default.rss");
      const data = await response.json();
      
      if (data && data.status === 'ok' && data.items) {
        return data.items.map((item, idx) => ({
          id: `news-${idx}`,
          postType: 'NEWS',
          content: `${item.title}\n\n${item.description.replace(/<[^>]+>/g, '')}`,
          imageUrl: item.thumbnail || null,
          createdAt: new Date(item.pubDate),
          author: {
            id: 'news-source',
            role: 'publisher',
            profile: {
              firstName: data.feed.title || 'Property News',
              lastName: '',
              avatarUrl: 'https://images.unsplash.com/photo-1585829365295-ab7cd400c167?q=80&w=150'
            }
          },
          _count: { likes: Math.floor(Math.random() * 50), comments: Math.floor(Math.random() * 10) },
          link: item.link
        }));
      }
      return [];
    } catch (err) {
      console.error('Failed to fetch news', err);
      return [];
    }
  }
}

module.exports = new NewsService();
