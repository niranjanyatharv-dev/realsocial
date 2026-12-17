/**
 * RealSocial Mock Data Seed Script
 * 
 * In a production environment, this would connect to your database via an ORM 
 * (like Prisma, TypeORM, or Sequelize) and populate it with initial data.
 * 
 * For local development without a database, this script generates a JSON file
 * that can be used by the mock API services to serve consistent data.
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const MOCK_DB_PATH = path.join(__dirname, 'src', 'services', 'mock_db.json');

const users = [
  {
    id: "usr_1",
    role: "builder",
    full_name: "Aura Villas",
    email: "contact@auravillas.com",
    avatar_url: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?q=80&w=2075&auto=format&fit=crop"
  },
  {
    id: "usr_2",
    role: "builder",
    full_name: "Skyline Penthouses",
    email: "sales@skyline.com",
    avatar_url: "https://images.unsplash.com/photo-1479839672679-a46483c0e7c8?q=80&w=2010&auto=format&fit=crop"
  },
  {
    id: "usr_3",
    role: "buyer",
    full_name: "Alex Johnson",
    email: "alex.j@example.com",
    avatar_url: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=1780&auto=format&fit=crop"
  },
  {
    id: "usr_4",
    role: "broker",
    full_name: "Sarah Broker",
    company_name: "Prime Estates",
    email: "sarah@primeestates.com",
    avatar_url: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=1888&auto=format&fit=crop"
  },
  {
    id: "usr_5",
    role: "service_provider",
    full_name: "Modern Interiors",
    company_name: "Modern Interiors LLC",
    email: "hello@moderninteriors.com",
    avatar_url: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=1887&auto=format&fit=crop"
  },
  {
    id: "usr_6",
    role: "admin",
    full_name: "System Admin",
    email: "admin@realsocial.com",
    avatar_url: "https://images.unsplash.com/photo-1560250097-0b93528c311a?q=80&w=1887&auto=format&fit=crop"
  }
];

const properties = [
  {
    id: "prop_1",
    builder_id: "usr_1",
    title: "Minimalist Beverly Hills Villa",
    description: "Experience minimalist luxury living in this stunning newly renovated villa. Featuring seamless indoor-outdoor flow, smart home tech, and panoramic views.",
    price: 4500000,
    location_name: "Beverly Hills, CA",
    media: [
      {
        url: "https://images.unsplash.com/photo-1613490908578-1a523a60a701?q=80&w=1974&auto=format&fit=crop",
        type: "image",
        is_primary: true
      }
    ],
    tags: ["Minimalist", "Villa", "BeverlyHills"],
    stats: {
      likes: 1245,
      comments: 148
    },
    created_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString() // 2 hours ago
  },
  {
    id: "prop_2",
    builder_id: "usr_2",
    title: "Manhattan Crown Penthouse",
    description: "The pinnacle of urban living. This 3-bed penthouse offers unobstructed skyline views and bespoke interiors curated by top designers.",
    price: 8250000,
    location_name: "Manhattan, NY",
    media: [
      {
        url: "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?q=80&w=2070&auto=format&fit=crop",
        type: "image",
        is_primary: true
      }
    ],
    tags: ["Penthouse", "NYC", "Exclusive"],
    stats: {
      likes: 3892,
      comments: 421
    },
    created_at: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString() // 5 hours ago
  }
];

const mockDatabase = {
  users,
  properties
};

// Ensure the services directory exists
const servicesDir = path.join(__dirname, 'src', 'services');
if (!fs.existsSync(servicesDir)){
    fs.mkdirSync(servicesDir, { recursive: true });
}

fs.writeFileSync(MOCK_DB_PATH, JSON.stringify(mockDatabase, null, 2));

console.log('✅ Mock database successfully seeded at src/services/mock_db.json');
