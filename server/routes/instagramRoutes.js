const express = require('express');
const router = express.Router();
const {
  getFeed,
  getConfig,
  updateConfig,
  syncFeed,
  addReelByLink,
  parseLink,
  updateFeedItem,
  deleteFeedItem,
} = require('../controllers/instagramController');

// Public route for customer storefront
router.get('/feed', getFeed);

// Super Admin management routes: Add Reel by Link & Manage Feeds
router.post('/feed', addReelByLink);
router.post('/parse-link', parseLink);
router.get('/config', getConfig);
router.put('/config', updateConfig);
router.post('/sync', syncFeed);
router.put('/feed/:id', updateFeedItem);
router.delete('/feed/:id', deleteFeedItem);

module.exports = router;
