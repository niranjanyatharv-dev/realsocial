/**
 * Standalone Microservice Runner for Post Engine.
 * 
 * To run independently on a dedicated server:
 *   PORT=5004 node backend/src/modules/post-engine/standalone-server.js
 */

const express = require('express');
const cors = require('cors');
const postRoutes = require('./post.routes');

const app = express();
const PORT = process.env.POST_ENGINE_PORT || process.env.PORT || 5004;

app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

app.use('/api/v1/post-engine', postRoutes);
app.use('/', postRoutes);

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`🤖 [Post Engine Microservice] Running independently on port ${PORT}`);
    console.log(`   Health check: http://localhost:${PORT}/health`);
  });
}

module.exports = app;

