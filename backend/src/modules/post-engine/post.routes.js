/**
 * Standalone Routes for the Automated Post Engine.
 * 
 * Endpoints:
 * - POST /api/v1/post-engine/upload: Ingest CSV / JSON deal rows & create schedule
 * - GET  /api/v1/post-engine/schedules/:builderId: List scheduled & published posts
 * - POST /api/v1/post-engine/publish-now/:id: Force publish immediately
 * - DELETE /api/v1/post-engine/schedules/:id: Cancel a scheduled post
 * - GET  /api/v1/post-engine/template: Download a sample CSV format
 */

const express = require('express');
const router = express.Router();
const postService = require('./post.service');

// Health check
router.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'realsocial-post-engine', timestamp: new Date().toISOString() });
});

// Download sample CSV format
router.get('/template', (req, res) => {
  const sampleCSV = `title,category,price,discount,location,specs,image,description
Luxury 3BHK Penthouse,property,"₹1.45 Cr","12%","Whitefield, Bangalore","3 BHK, 2150 Sq.Ft, Pool View","https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80","Ultra luxury residential penthouse with private terrace jacuzzi and smart home automation."
Tata Curvv EV Empowered,car,"₹19.49 Lakh","₹1.2 Lakh","Mumbai / Pune","502 km Range, ADAS L2, Sunroof","https://images.unsplash.com/photo-1593941707882-a5bba14938c7?auto=format&fit=crop&w=1200&q=80","Dealer group discount pool open for 15 buyers. Save additional on road tax."
BMW 330i M Sport Shadow,car,"₹52.00 Lakh","₹4.5 Lakh","Bangalore","258 bhp, 0-100 in 5.8s","https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=1200&q=80","End of quarter dealer consortium deal with complimentary 3-year service package."
Godrej Woods Premium Villa,property,"₹2.85 Cr","₹25 Lakh","Sector 43, Noida","4 BHK + Servant, 3400 Sq.Ft","https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1200&q=80","Limited edition forest-themed villas near golf course."
`;

  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename="realsocial_deals_template.csv"');
  res.send(sampleCSV);
});

// Upload deals & create schedule
router.post('/upload', async (req, res) => {
  try {
    const { builderId, deals, csvContent, scheduleConfig } = req.body;
    const authorId = builderId || req.headers['x-user-id'] || 'usr_3';

    const inputData = csvContent || deals;
    if (!inputData) {
      return res.status(400).json({ status: 'error', message: 'Either csvContent or deals array is required' });
    }

    const result = await postService.processBatchUpload(authorId, inputData, scheduleConfig || {});
    res.status(201).json(result);
  } catch (error) {
    console.error('[Post Engine Route] Upload failed:', error);
    res.status(500).json({ status: 'error', message: error.message });
  }
});

// List schedules for a builder
router.get('/schedules/:builderId', (req, res) => {
  try {
    const { builderId } = req.params;
    const items = postService.getBuilderSchedules(builderId);
    res.json({ status: 'success', count: items.length, data: items });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
});

// Publish now
router.post('/publish-now/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { builderId } = req.body;
    const published = await postService.triggerInstantPublish(id, builderId);
    res.json({ status: 'success', data: published });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
});

// Cancel a scheduled post
router.delete('/schedules/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { builderId } = req.query;
    const removed = postService.cancelSchedule(id, builderId);
    if (!removed) {
      return res.status(404).json({ status: 'error', message: 'Scheduled post not found' });
    }
    res.json({ status: 'success', removed });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
});

module.exports = router;

