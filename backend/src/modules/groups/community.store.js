const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, 'data');
const COMMUNITY_FILE = path.join(DATA_DIR, 'community.json');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

class GroupCommunityStore {
  constructor() {
    this.byDeal = this._load({});
  }

  _load(defaultVal) {
    try {
      if (fs.existsSync(COMMUNITY_FILE)) {
        return JSON.parse(fs.readFileSync(COMMUNITY_FILE, 'utf8'));
      }
    } catch (err) {
      console.warn('[GroupCommunityStore] Failed to load:', err.message);
    }
    return defaultVal;
  }

  _save() {
    try {
      fs.writeFileSync(COMMUNITY_FILE, JSON.stringify(this.byDeal, null, 2), 'utf8');
    } catch (err) {
      console.error('[GroupCommunityStore] Failed to save:', err.message);
    }
  }

  _ensureDeal(dealId, isVehicle = false) {
    if (!this.byDeal[dealId]) {
      this.byDeal[dealId] = {
        posts: [],
        poll: {
          question: isVehicle
            ? 'Which fleet benefit should we negotiate with the dealer if we hit target buyers?'
            : 'Which benefit should we negotiate with the builder if we hit target buyers?',
          optionA: isVehicle ? 'Free Extended Warranty + Accessories Pack' : 'Free Modular Kitchen',
          optionB: isVehicle ? 'Zero Insurance & Handling Fee Waiver' : 'Zero Stamp Duty / Registration Waiver',
          votesA: [],
          votesB: []
        }
      };
      this._save();
    }
    return this.byDeal[dealId];
  }

  getCommunity(dealId, isVehicle = false) {
    return this._ensureDeal(dealId, isVehicle);
  }

  addPost(dealId, { userId, authorName, authorRole, content }, isVehicle = false) {
    const entry = this._ensureDeal(dealId, isVehicle);
    const post = {
      id: `cpost_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      userId,
      authorName: authorName || 'Member',
      authorRole: authorRole || 'buyer',
      content: content.trim(),
      likes: [],
      replies: [],
      createdAt: new Date().toISOString()
    };
    entry.posts.unshift(post);
    this._save();
    return post;
  }

  toggleLike(dealId, postId, userId) {
    const entry = this._ensureDeal(dealId);
    const post = entry.posts.find(p => p.id === postId);
    if (!post) return null;
    if (!Array.isArray(post.likes)) post.likes = [];
    const idx = post.likes.indexOf(userId);
    if (idx === -1) {
      post.likes.push(userId);
    } else {
      post.likes.splice(idx, 1);
    }
    this._save();
    return post;
  }

  addReply(dealId, postId, { userId, authorName, authorRole, content }) {
    const entry = this._ensureDeal(dealId);
    const post = entry.posts.find(p => p.id === postId);
    if (!post) return null;
    if (!Array.isArray(post.replies)) post.replies = [];
    const reply = {
      id: `creply_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      userId,
      authorName: authorName || 'Member',
      authorRole: authorRole || 'buyer',
      content: content.trim(),
      createdAt: new Date().toISOString()
    };
    post.replies.push(reply);
    this._save();
    return post;
  }

  votePoll(dealId, { userId, choice }, isVehicle = false) {
    const entry = this._ensureDeal(dealId, isVehicle);
    entry.poll.votesA = (entry.poll.votesA || []).filter(id => id !== userId);
    entry.poll.votesB = (entry.poll.votesB || []).filter(id => id !== userId);
    if (choice === 'A') {
      entry.poll.votesA.push(userId);
    } else if (choice === 'B') {
      entry.poll.votesB.push(userId);
    }
    this._save();
    return entry.poll;
  }

  deleteDealData(dealId) {
    if (this.byDeal[dealId]) {
      delete this.byDeal[dealId];
      this._save();
    }
  }
}

module.exports = new GroupCommunityStore();
