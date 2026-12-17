import data from './mock_db.json';

// Simulate network delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const api = {
  // Auth mock
  getCurrentUser: async () => {
    await delay(200);
    return data.users.find(u => u.id === 'usr_3');
  },
  
  getUserById: async (id: string) => {
    await delay(200);
    if (id === 'guest') {
      return { id: 'guest', role: 'guest', full_name: 'Guest User', avatar_url: 'https://cdn-icons-png.flaticon.com/512/149/149071.png' };
    }
    return data.users.find(u => u.id === id);
  }
};
