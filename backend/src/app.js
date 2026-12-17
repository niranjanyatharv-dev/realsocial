const express = require('express');
const cors = require('cors');

const app = express();

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Import Modular Routes
const authRoutes = require('./routes/auth.routes');
const usersRoutes = require('./routes/users.routes');
const businessesRoutes = require('./routes/businesses.routes');
const buildersRoutes = require('./routes/builders.routes');
const projectsRoutes = require('./routes/projects.routes');
const propertiesRoutes = require('./routes/properties.routes');
const postsRoutes = require('./routes/posts.routes');
const commentsRoutes = require('./routes/comments.routes');
const searchRoutes = require('./routes/search.routes');
const matchesRoutes = require('./routes/matches.routes');
const messagesRoutes = require('./routes/messages.routes');
const leadsRoutes = require('./routes/leads.routes');
const siteVisitsRoutes = require('./routes/siteVisits.routes');
const reviewsRoutes = require('./routes/reviews.routes');
const communitiesRoutes = require('./routes/communities.routes');
const notificationsRoutes = require('./routes/notifications.routes');
const subscriptionsRoutes = require('./routes/subscriptions.routes');
const adminRoutes = require('./routes/admin.routes');
const groupsRoutes = require('./routes/groups.routes');
const dealersRoutes = require('./routes/dealers.routes');
// Decoupled Interest & Algorithm Engine (Can be routed to external microservice via reverse proxy in future)
const interestRoutes = require('./modules/interest-engine/interest.routes');
// Decoupled Post Engine & Scheduling Module
const postEngineRoutes = require('./modules/post-engine/post.routes');

// Mount API Domains
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/users', usersRoutes);
app.use('/api/v1/businesses', businessesRoutes);
app.use('/api/v1/builders', buildersRoutes);
app.use('/api/v1/projects', projectsRoutes);
app.use('/api/v1/properties', propertiesRoutes);
app.use('/api/v1/posts', postsRoutes);
app.use('/api/v1/comments', commentsRoutes);
app.use('/api/v1/search', searchRoutes);
app.use('/api/v1/matches', matchesRoutes);
app.use('/api/v1/messages', messagesRoutes);
app.use('/api/v1/leads', leadsRoutes);
app.use('/api/v1/site-visits', siteVisitsRoutes);
app.use('/api/v1/reviews', reviewsRoutes);
app.use('/api/v1/communities', communitiesRoutes);
app.use('/api/v1/notifications', notificationsRoutes);
app.use('/api/v1/subscriptions', subscriptionsRoutes);
app.use('/api/v1/admin', adminRoutes);
app.use('/api/v1/groups', groupsRoutes);
app.use('/api/v1/dealers', dealersRoutes);
app.use('/api/v1/interest', interestRoutes);
app.use('/api/v1/post-engine', postEngineRoutes);

// Global Error Handler (Business logic separated)
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ status: 'error', message: 'Internal Server Error' });
});

module.exports = app;
