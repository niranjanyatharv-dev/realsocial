import data from './mock_db.json';

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5002/api/v1';

// Simulate network delay
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

export const api = {
  baseUrl: API_BASE_URL,

  // Feed
  getFeed: async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/properties`);
      if (res.ok) {
        const json = await res.json();
        if (json?.data) return json.data;
      }
    } catch {
      // Fallback to local data
    }
    await delay(200);
    return data.properties;
  },

  // Discover Builders
  getBuilders: async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/builders`);
      if (res.ok) {
        const json = await res.json();
        if (json?.data) return json.data;
      }
    } catch {
      // Fallback
    }
    await delay(200);
    return data.users.filter(u => u.role === 'builder');
  },

  // Post Actions
  likeProperty: async (propertyId, userId) => {
    try {
      await fetch(`${API_BASE_URL}/posts/${propertyId}/like`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId })
      });
    } catch {
      // Optimistic
    }
    return { success: true, propertyId };
  },

  saveProperty: async (propertyId) => {
    await delay(100);
    return { success: true, propertyId };
  },
  
  // Auth mock
  getCurrentUser: async () => {
    await delay(100);
    // Returning the buyer user as the current default
    return data.users.find(u => u.id === 'usr_3');
  },
  
  getUserById: async (id) => {
    await delay(100);
    return data.users.find(u => u.id === id);
  }
};
