const { store } = require('../services/dbAdapter');
const { sendSuccess, sendError } = require('../utils/responseHandler');

/**
 * GET /api/promotions
 * Public endpoint to fetch all active promotions & coupons for storefront customers
 */
const getActivePromotions = async (req, res, next) => {
  try {
    const allCoupons = store.getCollection('coupons') || [];
    const today = new Date().toISOString().slice(0, 10);
    const storeQuery = req.query.store ? req.query.store.toUpperCase() : null;

    const activeCoupons = allCoupons
      .filter((coupon) => {
        if (!coupon.isActive) return false;
        // Check expiry date if specified
        if (coupon.expiryDate && coupon.expiryDate < today) return false;
        // Check usage limit
        if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) return false;
        // Check store filter if provided
        if (storeQuery) {
          if (coupon.applicableStores && coupon.applicableStores !== 'both') {
            const applicable = coupon.applicableStores.toUpperCase();
            if (applicable !== storeQuery && applicable !== `STORE_${storeQuery.toLowerCase()}`) {
              return false;
            }
          }
        }
        return true;
      })
      .map((coupon) => {
        let badgeText = `${coupon.discountValue}% OFF`;
        if (coupon.discountType === 'fixed' || coupon.discountType === 'both_stores') {
          badgeText = `₹${coupon.discountValue} OFF`;
        } else if (coupon.discountType === 'free_shipping') {
          badgeText = 'FREE SHIPPING';
        } else if (coupon.discountType === 'combo') {
          badgeText = `COMBO ₹${coupon.discountValue}`;
        }

        return {
          _id: coupon._id,
          code: coupon.code,
          name: coupon.name,
          description: coupon.description,
          discountType: coupon.discountType,
          discountValue: coupon.discountValue,
          applicableStores: coupon.applicableStores || 'both',
          applicableCategory: coupon.applicableCategory || '',
          minPurchaseAmount: coupon.minPurchaseAmount || 0,
          maxDiscountAmount: coupon.maxDiscountAmount || 0,
          expiryDate: coupon.expiryDate,
          badgeText,
          isActive: true,
        };
      });

    return sendSuccess(res, activeCoupons, 'Active promotions retrieved successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/promotions/validate
 * Validates a coupon code against subtotal, storeCode, and items
 */
const validatePromotion = async (req, res, next) => {
  try {
    const { code, subtotal = 0, items = [], storeCode = null } = req.body;

    if (!code || typeof code !== 'string' || !code.trim()) {
      return sendError(res, 'Please enter a valid coupon code', 400);
    }

    const cleanCode = code.trim().toUpperCase();
    const allCoupons = store.getCollection('coupons') || [];
    const coupon = allCoupons.find((c) => c.code && c.code.trim().toUpperCase() === cleanCode);

    if (!coupon) {
      return sendError(res, `Coupon code '${cleanCode}' is invalid`, 404);
    }

    if (!coupon.isActive) {
      return sendError(res, `Coupon '${cleanCode}' is currently inactive`, 400);
    }

    const today = new Date().toISOString().slice(0, 10);
    if (coupon.expiryDate && coupon.expiryDate < today) {
      return sendError(res, `Coupon '${cleanCode}' expired on ${coupon.expiryDate}`, 400);
    }

    if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
      return sendError(res, `Coupon '${cleanCode}' usage limit has been reached`, 400);
    }

    const numericSubtotal = Number(subtotal) || 0;
    const minRequired = Number(coupon.minPurchaseAmount) || 0;

    if (minRequired > 0 && numericSubtotal < minRequired) {
      const diff = minRequired - numericSubtotal;
      return sendError(
        res,
        `Minimum order value of ₹${minRequired.toLocaleString('en-IN')} required for coupon '${cleanCode}'. Add ₹${diff.toLocaleString('en-IN')} more to your cart.`,
        400
      );
    }

    // Check store applicability
    const applicableStores = coupon.applicableStores || 'both';
    if (applicableStores === 'AS' || applicableStores === 'store_as') {
      const hasAS = items.some((item) => (item.storeCode || '').toUpperCase() === 'AS') || (storeCode || '').toUpperCase() === 'AS' || items.length === 0;
      const allAF = items.length > 0 && items.every((item) => (item.storeCode || '').toUpperCase() === 'AF');
      if (allAF) {
        return sendError(res, `Coupon '${cleanCode}' is valid exclusively for Aaradhya Silks items.`, 400);
      }
    } else if (applicableStores === 'AF' || applicableStores === 'store_af') {
      const hasAF = items.some((item) => (item.storeCode || '').toUpperCase() === 'AF') || (storeCode || '').toUpperCase() === 'AF' || items.length === 0;
      const allAS = items.length > 0 && items.every((item) => (item.storeCode || '').toUpperCase() === 'AS');
      if (allAS) {
        return sendError(res, `Coupon '${cleanCode}' is valid exclusively for Aaradhya Fabrics items.`, 400);
      }
    } else if (applicableStores === 'both_stores') {
      // Cross-store promo: check if cart has items or qualifies
      if (minRequired > 0 && numericSubtotal < minRequired) {
        return sendError(res, `Minimum cart value of ₹${minRequired.toLocaleString('en-IN')} required for cross-store coupon '${cleanCode}'.`, 400);
      }
    }

    // Calculate discount amount
    let discountAmount = 0;
    const val = Number(coupon.discountValue) || 0;

    if (coupon.discountType === 'percentage' || coupon.discountType === 'category') {
      discountAmount = (numericSubtotal * val) / 100;
      if (coupon.maxDiscountAmount && coupon.maxDiscountAmount > 0) {
        discountAmount = Math.min(discountAmount, Number(coupon.maxDiscountAmount));
      }
    } else if (coupon.discountType === 'fixed' || coupon.discountType === 'both_stores') {
      discountAmount = Math.min(numericSubtotal, val);
    } else if (coupon.discountType === 'free_shipping') {
      discountAmount = 99; // Standard shipping fee waiver
    } else if (coupon.discountType === 'combo') {
      // E.g. COMBO2999: saves difference or flat value
      discountAmount = Math.max(0, numericSubtotal - val);
      if (discountAmount === 0 && numericSubtotal >= val) {
        discountAmount = 500; // Flat promotional bonus
      }
    } else {
      discountAmount = (numericSubtotal * val) / 100;
    }

    discountAmount = Math.round(discountAmount * 100) / 100;

    return sendSuccess(
      res,
      {
        valid: true,
        coupon: {
          _id: coupon._id,
          code: coupon.code,
          name: coupon.name,
          description: coupon.description,
          discountType: coupon.discountType,
          discountValue: coupon.discountValue,
          minPurchaseAmount: coupon.minPurchaseAmount || 0,
          maxDiscountAmount: coupon.maxDiscountAmount || 0,
          applicableStores: coupon.applicableStores || 'both',
        },
        discountAmount,
      },
      `Coupon '${coupon.code}' applied! You saved ₹${discountAmount.toLocaleString('en-IN')}`
    );
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getActivePromotions,
  validatePromotion,
};
