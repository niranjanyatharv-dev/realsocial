/**
 * Standalone Microservice Runner for Interest & Algorithm Engine.
 * 
 * To run on an independent server or port:
 *   PORT=5003 node backend/src/modules/interest-engine/standalone-server.js
 */

const express = require('express');
const cors = require('cors');
const interestRoutes = require('./interest.routes');

const app = express();
const PORT = process.env.INTEREST_ENGINE_PORT || process.env.PORT || 5003;

app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Mount routes directly at root or /api/v1/interest
app.use('/api/v1/interest', interestRoutes);
app.use('/', interestRoutes);

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`🚀 [Interest Engine Microservice] Running independently on port ${PORT}`);
    console.log(`   Health check: http://localhost:${PORT}/health`);
  });
}

module.exports = app;

