/**
 * Standalone Routes for the Interest & Algorithm Engine.
 * 
 * Can be mounted directly onto an Express app or run as an independent microservice router.
 */

const express = require('express');
const router = express.Router();
const interestService = require('./interest.service');

// Health check endpoint (for microservice monitoring)
router.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'realsocial-interest-engine',
    timestamp: new Date().toISOString()
  });
});

// Ingest a single interaction event
router.post('/events', async (req, res) => {
  try {
    const { userId, sessionId, eventType, category, metadata } = req.body;
    if (!eventType) {
      return res.status(400).json({ error: 'eventType is required' });
    }

    const result = await interestService.trackEvent({
      userId: userId || req.headers['x-user-id'] || 'guest',
      sessionId,
      eventType,
      category,
      metadata
    });

    res.status(202).json(result); // 202 Accepted for async ingestion
  } catch (err) {
    console.error('[Interest Engine API] Event tracking error:', err);
    res.status(500).json({ error: 'Internal interest tracking error' });
  }
});

// Batch ingest events (beacon/offline buffer)
router.post('/events/batch', async (req, res) => {
  try {
    const { events } = req.body;
    if (!Array.isArray(events)) {
      return res.status(400).json({ error: 'events array required' });
    }

    const result = await interestService.trackBatch(events);
    res.status(202).json(result);
  } catch (err) {
    console.error('[Interest Engine API] Batch tracking error:', err);
    res.status(500).json({ error: 'Internal batch tracking error' });
  }
});

// Set explicit user preferences
router.post('/preferences', async (req, res) => {
  try {
    const { userId, preferences } = req.body;
    const targetUserId = userId || req.headers['x-user-id'];
    if (!targetUserId) {
      return res.status(400).json({ error: 'userId is required' });
    }

    const saved = await interestService.setExplicitPreferences(targetUserId, preferences || {});
    res.json({ status: 'success', profile: saved });
  } catch (err) {
    console.error('[Interest Engine API] Preferences error:', err);
    res.status(500).json({ error: 'Internal preference error' });
  }
});

// Get user affinity profile & computed algorithm weights
router.get('/profile/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const profile = await interestService.getUserInterestVector(userId);
    res.json(profile);
  } catch (err) {
    console.error('[Interest Engine API] Profile computation error:', err);
    res.status(500).json({ error: 'Internal profile error' });
  }
});

// Rank candidate items using algorithm for a specific user
router.post('/rank', async (req, res) => {
  try {
    const { userId, items } = req.body;
    const targetUserId = userId || req.headers['x-user-id'] || 'guest';
    if (!Array.isArray(items)) {
      return res.status(400).json({ error: 'items array is required' });
    }

    const ranked = await interestService.rankItemsForUser(targetUserId, items);
    res.json({
      status: 'success',
      count: ranked.length,
      items: ranked
    });
  } catch (err) {
    console.error('[Interest Engine API] Ranking error:', err);
    res.status(500).json({ error: 'Internal ranking error' });
  }
});

module.exports = router;

