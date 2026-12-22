const express = require('express');
const router = express.Router();
const {
  createRazorpayOrder,
  verifyRazorpayPayment,
  razorpayWebhook,
} = require('../controllers/paymentController');
const { protect } = require('../middleware/auth');

router.post('/razorpay-order', protect, createRazorpayOrder);
router.post('/verify', protect, verifyRazorpayPayment);
router.post('/webhook', razorpayWebhook);

module.exports = router;
