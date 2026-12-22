const Review = require('../models/Review');
const Product = require('../models/Product');
const Order = require('../models/Order');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/apiError');
const { uploadToCloudinary } = require('../middleware/upload');

// @desc    Get all reviews for a product
// @route   GET /api/v1/reviews/product/:productId
// @access  Public
exports.getProductReviews = asyncHandler(async (req, res) => {
  const reviews = await Review.find({
    product: req.params.productId,
    isApproved: true,
  })
    .populate('user', 'name avatar')
    .sort('-createdAt');

  res.status(200).json({
    success: true,
    count: reviews.length,
    reviews,
  });
});

// @desc    Add review for a product (verified buyers)
// @route   POST /api/v1/reviews/product/:productId
// @access  Private
exports.addReview = asyncHandler(async (req, res, next) => {
  const { rating, title, comment } = req.body;
  const productId = req.params.productId;

  const product = await Product.findById(productId);
  if (!product) {
    return next(new ApiError('Product not found', 404));
  }

  // Check if user already reviewed this product
  const alreadyReviewed = await Review.findOne({
    product: productId,
    user: req.user._id,
  });

  if (alreadyReviewed) {
    return next(new ApiError('You have already submitted a review for this product', 400));
  }

  // Check if buyer has ordered this product (verified purchase check)
  const hasPurchased = await Order.findOne({
    user: req.user._id,
    'orderItems.product': productId,
  });

  // Handle uploaded images if any
  const reviewImages = [];
  if (req.files && req.files.length > 0) {
    for (const file of req.files) {
      const uploaded = await uploadToCloudinary(file.buffer, 'sisterschoice/reviews');
      reviewImages.push({
        url: uploaded.secure_url,
        public_id: uploaded.public_id,
      });
    }
  }

  const review = await Review.create({
    product: productId,
    user: req.user._id,
    name: req.user.name,
    order: hasPurchased ? hasPurchased._id : undefined,
    rating: Number(rating),
    title,
    comment,
    images: reviewImages,
    isVerifiedPurchase: !!hasPurchased,
    isApproved: true, // auto-approve for responsive UX
  });

  res.status(201).json({
    success: true,
    message: 'Thank you for your valuable review! 🌾',
    review,
  });
});

// @desc    Delete own review
// @route   DELETE /api/v1/reviews/:id
// @access  Private
exports.deleteMyReview = asyncHandler(async (req, res, next) => {
  const review = await Review.findById(req.params.id);

  if (!review) {
    return next(new ApiError('Review not found', 404));
  }

  if (
    review.user.toString() !== req.user._id.toString() &&
    req.user.role !== 'admin'
  ) {
    return next(new ApiError('Not authorized to delete this review', 403));
  }

  await review.deleteOne();

  res.status(200).json({
    success: true,
    message: 'Review removed successfully',
  });
});
