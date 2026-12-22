const express = require('express');
const router = express.Router();
const {
  getCart,
  addToCart,
  updateCartItemQuantity,
  removeCartItem,
  clearCart,
  applyCoupon,
  removeCoupon,
  syncGuestCart,
} = require('../controllers/cartController');
const { optionalAuth, protect } = require('../middleware/auth');

router.route('/')
  .get(optionalAuth, getCart)
  .delete(optionalAuth, clearCart);

router.post('/items', optionalAuth, addToCart);
router.route('/items/:itemId')
  .put(optionalAuth, updateCartItemQuantity)
  .delete(optionalAuth, removeCartItem);

router.route('/coupon')
  .post(optionalAuth, applyCoupon)
  .delete(optionalAuth, removeCoupon);

router.post('/sync', protect, syncGuestCart);

module.exports = router;
