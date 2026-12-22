const Coupon = require('../models/Coupon');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/apiError');

// @desc    Validate coupon code
// @route   POST /api/v1/coupons/validate
// @access  Public
exports.validateCoupon = asyncHandler(async (req, res, next) => {
  const { code, orderAmount = 0 } = req.body;

  if (!code) {
    return next(new ApiError('Please provide a coupon code', 400));
  }

  const coupon = await Coupon.findOne({
    code: code.trim().toUpperCase(),
    isActive: true,
  });

  if (!coupon) {
    return next(new ApiError('Invalid or expired coupon code', 404));
  }

  const validity = coupon.isValid(Number(orderAmount));
  if (!validity.valid) {
    return next(new ApiError(validity.message, 400));
  }

  const discountAmount = coupon.calculateDiscount(Number(orderAmount));

  res.status(200).json({
    success: true,
    message: 'Coupon is valid',
    coupon: {
      code: coupon.code,
      description: coupon.description,
      discountType: coupon.discountType,
      discountValue: coupon.discountValue,
      discountAmount,
    },
  });
});
