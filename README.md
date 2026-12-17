# RealSocial

A modern, premium, mobile-first real-estate social marketplace platform.

## 🌟 Product Vision
RealSocial combines Instagram-style real-estate content with a property marketplace, builder/developer project discovery, and AI property matching. It is designed to feel like a modern social network rather than a traditional property listing website.

---

## 🏗 Component Structure

The frontend application follows a feature-based architecture for scalability and maintainability.

```text
src/
├── assets/             # Static assets (images, icons)
├── components/         # Reusable UI components
│   ├── ui/             # Buttons, Inputs, Cards, Modals
│   ├── layout/         # Header, Sidebar, BottomNav
│   └── shared/         # PostCards, StoryRings
├── features/           # Feature-specific modules
│   ├── feed/           # Feed timeline, Post lists
│   ├── discover/       # Builder/developer discovery
│   ├── profile/        # User profiles, saved properties
│   └── crm/            # Builder CRM and analytics
├── hooks/              # Custom React hooks (e.g., useAuth, useFeed)
├── services/           # API clients and external services (Mocked initially)
├── store/              # Global state management (Zustand/Redux)
├── types/              # Type definitions (JSDoc or TypeScript interfaces)
├── utils/              # Helper functions and formatters
├── App.jsx             # Main Application Entry Point
└── index.css           # Global Styles and Design System Variables
```

---

## 🚀 Setup Instructions

1. **Clone the repository:**
   ```bash
   git clone https://github.com/your-org/realsocial.git
   cd realsocial
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Environment Setup:**
   Copy the example environment file and update the variables.
   ```bash
   cp .env.example .env
   ```

4. **Run the development server:**
   ```bash
   npm run dev
   ```
   The app will be available at `http://localhost:5173`.

---

## 🗄 Database Schema & Seeding

The application is designed to be backed by a relational database (e.g., PostgreSQL). 
- **Schema:** View the database schema in `db_schema.sql`.
- **Seed Script:** Run the mock seed script to populate your local/test database.
  ```bash
  node seed.js
  ```

---

## 📡 API Documentation

Base URL: `http://localhost:8000/api/v1`

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/auth/login` | POST | Authenticate user and receive JWT. |
| `/feed` | GET | Fetch personalized property feed for the user. |
| `/properties/:id` | GET | Get detailed information about a specific property. |
| `/discover/builders` | GET | Fetch premium featured builders/developers. |
| `/users/:id/saved` | GET | Retrieve a user's saved properties. |
| `/interactions/like` | POST | Like a property post. |

*Note: In the initial frontend development phase, all API calls are routed through a mock service layer located in `src/services/api.mock.js` to ensure the UI can be built and tested end-to-end without a live backend.*

---

## 🚢 Deployment Instructions

The application is optimized for deployment on Vercel, Netlify, or standard Node.js servers.

**Vercel / Netlify:**
1. Connect your GitHub repository to your Vercel/Netlify dashboard.
2. Set the framework preset to `Vite`.
3. Build Command: `npm run build`
4. Output Directory: `dist`
5. Add the environment variables from your `.env` file into the platform's environment variables settings.
6. Deploy!

**Manual Build (Docker/Nginx):**
```bash
npm run build
```
Serve the `dist` folder using a web server like Nginx. Ensure you configure fallback routing to `index.html` for client-side routing.
