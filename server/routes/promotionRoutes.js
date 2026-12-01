const express = require('express');
const router = express.Router();
const { getActivePromotions, validatePromotion } = require('../controllers/promotionController');

// Public endpoints for storefront customers
router.get('/', getActivePromotions);
router.get('/active', getActivePromotions);
router.post('/validate', validatePromotion);

module.exports = router;
