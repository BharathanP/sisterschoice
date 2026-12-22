const express = require('express');
const router = express.Router();
const {
  getProductReviews,
  addReview,
  deleteMyReview,
} = require('../controllers/reviewController');
const { protect } = require('../middleware/auth');
const { reviewRules, validate } = require('../middleware/validators');
const { upload } = require('../middleware/upload');

router.get('/product/:productId', getProductReviews);

router.post(
  '/product/:productId',
  protect,
  upload.array('images', 3),
  reviewRules,
  validate,
  addReview
);

router.delete('/:id', protect, deleteMyReview);

module.exports = router;
