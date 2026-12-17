const express = require('express');
const router = express.Router();
const groupController = require('../controllers/group.controller');
// const { authenticate } = require('../middleware/auth.middleware');

// Demand Pools
router.get('/demand-pools', groupController.getDemandPools);
router.post('/demand-pools', groupController.createDemandPool);
router.post('/demand-pools/:id/join', groupController.joinDemandPool);

// Group Deals
router.get('/deals', groupController.getGroupDeals);
router.post('/deals', groupController.createGroupDeal);
router.get('/deals/:id', groupController.getGroupDealById);
router.post('/deals/:id/join', groupController.joinGroupDeal);

// Group Deal Community
router.get('/deals/:id/community', groupController.getCommunity);
router.post('/deals/:id/community/posts', groupController.createCommunityPost);
router.post('/deals/:id/community/posts/:postId/like', groupController.toggleCommunityPostLike);
router.post('/deals/:id/community/posts/:postId/reply', groupController.replyCommunityPost);
router.post('/deals/:id/community/poll/vote', groupController.voteCommunityPoll);

// Offers
router.post('/offers', groupController.submitOffer);

module.exports = router;
