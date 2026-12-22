const Settings = require('../models/Settings');
const Banner = require('../models/Banner');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/apiError');

// @desc    Get store public settings
// @route   GET /api/v1/settings
// @access  Public
exports.getPublicSettings = asyncHandler(async (req, res) => {
  let settings = await Settings.findOne().select('-adminEmail');
  if (!settings) {
    const created = await Settings.create({});
    settings = await Settings.findById(created._id).select('-adminEmail');
  }

  const publicSettings = settings.toObject();
  delete publicSettings.adminEmail;
  delete publicSettings.mailConfig;

  res.status(200).json({
    success: true,
    settings: publicSettings,
  });
});

// @desc    Check delivery pincode serviceability
// @route   GET /api/v1/settings/check-pincode/:pincode
// @access  Public
exports.checkPincode = asyncHandler(async (req, res) => {
  const { pincode } = req.params;

  if (!pincode || pincode.length !== 6) {
    return res.status(200).json({
      success: false,
      serviceable: false,
      message: 'Please enter a valid 6-digit Indian PIN code',
    });
  }

  const settings = await Settings.findOne();
  const serviceablePincodes = settings?.serviceablePincodes || [];

  // All valid Indian pincodes are serviceable (standard delivery across India)
  // Or match explicit list if populated
  const isExplicit = serviceablePincodes.includes(pincode);
  const isGeneralValid = /^[1-9][0-9]{5}$/.test(pincode);

  res.status(200).json({
    success: true,
    serviceable: isGeneralValid,
    pincode,
    estimatedDays: isExplicit ? '2-3 Business Days' : '3-5 Business Days',
    message: isGeneralValid
      ? `Delivery available to ${pincode}! Delivered fresh in hygienic packaging.`
      : 'Currently delivery is unavailable to this PIN code.',
  });
});

// @desc    Get active homepage promotional banners
// @route   GET /api/v1/settings/banners
// @access  Public
exports.getBanners = asyncHandler(async (req, res) => {
  const banners = await Banner.find({ isActive: true }).sort('order');

  res.status(200).json({
    success: true,
    count: banners.length,
    banners,
  });
});
