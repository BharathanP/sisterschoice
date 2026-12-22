const crypto = require('crypto');
const User = require('../models/User');
const Product = require('../models/Product');
const Settings = require('../models/Settings');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/apiError');
const sendToken = require('../utils/sendToken');
const sendEmail = require('../utils/sendEmail');

const escapeHtml = (str = '') =>
  String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

// @desc    Register new user
// @route   POST /api/v1/auth/register
// @access  Public
exports.register = asyncHandler(async (req, res, next) => {
  const { name, email, password, phone } = req.body;

  const userExists = await User.findOne({ email });
  if (userExists) {
    return next(new ApiError('Email is already registered. Please log in instead.', 400));
  }

  const user = await User.create({
    name,
    email,
    password,
    phone,
  });

  // Send welcome email asynchronously so registration is not blocked by SMTP latency
  Settings.findOne()
    .then((settings) => {
      const storeName = settings?.storeName || 'Sisters Choice Laddus';
      const clientUrl = process.env.CLIENT_URL || 'http://localhost:3000';
      const safeName = escapeHtml(user.name);
      const safeStoreName = escapeHtml(storeName);

      return sendEmail({
        to: user.email,
        subject: `Vanakkam ${user.name}! Welcome to ${storeName} 🌾`,
        text: `Vanakkam ${user.name},\n\nThank you for registering with ${storeName}! Your account (${user.email}) is now active.\n\nExplore our fresh homemade millet laddus at ${clientUrl}\n\nWarm regards,\n${storeName}`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e7e5e4; border-radius: 12px; overflow: hidden;">
            <div style="background-color: #78350f; color: #ffffff; padding: 24px; text-align: center;">
              <h1 style="margin: 0; font-size: 22px;">Vanakkam, ${safeName}! 🌾</h1>
              <p style="margin: 8px 0 0; font-size: 14px; color: #fef3c7;">Welcome to ${safeStoreName}</p>
            </div>
            <div style="padding: 24px; background-color: #ffffff; color: #292524; line-height: 1.6;">
              <p style="margin-top: 0;">Thank you for creating an account with <strong>${safeStoreName}</strong>.</p>
              <p>Your account (<strong>${escapeHtml(user.email)}</strong>) is ready! You can now browse our handcrafted millet laddus, track your orders, and save your favourite items.</p>
              <div style="text-align: center; margin: 24px 0;">
                <a href="${escapeHtml(clientUrl)}/products" style="display: inline-block; background-color: #78350f; color: #ffffff; text-decoration: none; padding: 12px 24px; border-radius: 8px; font-weight: bold; font-size: 14px;">
                  Explore Fresh Laddus
                </a>
              </div>
              <p style="margin-bottom: 0; font-size: 13px; color: #78716c;">
                Warm regards,<br />
                <strong>${safeStoreName}</strong>
              </p>
            </div>
          </div>
        `,
      });
    })
    .catch((err) => {
      console.error(`❌ Welcome email error: ${err.message}`);
    });

  sendToken(user, 201, res, 'Registration successful! Welcome to Sisters Choice Laddus 🌾');
});

// @desc    Login user
// @route   POST /api/v1/auth/login
// @access  Public
exports.login = asyncHandler(async (req, res, next) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return next(new ApiError('Please provide both email and password', 400));
  }

  const user = await User.findOne({ email }).select('+password');

  if (!user) {
    return next(new ApiError('Invalid email or password', 401));
  }

  if (user.isBlocked) {
    return next(new ApiError('Your account has been deactivated. Please contact support.', 403));
  }

  const isMatch = await user.matchPassword(password);
  if (!isMatch) {
    return next(new ApiError('Invalid email or password', 401));
  }

  sendToken(user, 200, res, 'Logged in successfully');
});

// @desc    Logout user / clear cookie
// @route   POST /api/v1/auth/logout
// @access  Public
exports.logout = asyncHandler(async (req, res) => {
  res.cookie('token', 'none', {
    expires: new Date(Date.now() + 10 * 1000),
    httpOnly: true,
  });

  res.status(200).json({
    success: true,
    message: 'Logged out successfully',
  });
});

// @desc    Get current logged in user profile
// @route   GET /api/v1/auth/me
// @access  Private
exports.getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id).populate('wishlist');

  res.status(200).json({
    success: true,
    user,
  });
});

// @desc    Update user profile details
// @route   PUT /api/v1/auth/updatedetails
// @access  Private
exports.updateDetails = asyncHandler(async (req, res, next) => {
  const fieldsToUpdate = {
    name: req.body.name,
    phone: req.body.phone,
  };

  const user = await User.findByIdAndUpdate(req.user.id, fieldsToUpdate, {
    new: true,
    runValidators: true,
  });

  res.status(200).json({
    success: true,
    message: 'Profile updated successfully',
    user,
  });
});

// @desc    Update password
// @route   PUT /api/v1/auth/updatepassword
// @access  Private
exports.updatePassword = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.user.id).select('+password');

  if (!(await user.matchPassword(req.body.currentPassword))) {
    return next(new ApiError('Incorrect current password', 401));
  }

  if (!req.body.newPassword || req.body.newPassword.length < 6) {
    return next(new ApiError('New password must be at least 6 characters', 400));
  }

  user.password = req.body.newPassword;
  await user.save();

  sendToken(user, 200, res, 'Password updated successfully');
});

// @desc    Forgot password / send reset token
// @route   POST /api/v1/auth/forgotpassword
// @access  Public
exports.forgotPassword = asyncHandler(async (req, res, next) => {
  const user = await User.findOne({ email: req.body.email });

  if (!user) {
    return next(new ApiError('There is no user with that email address', 404));
  }

  const resetToken = user.getResetPasswordToken();
  await user.save({ validateBeforeSave: false });

  const resetUrl = `${process.env.CLIENT_URL || 'http://localhost:3000'}/reset-password/${resetToken}`;

  const message = `
    <h1>Password Reset Request</h1>
    <p>You requested a password reset for your Sisters Choice Laddus account.</p>
    <p>Please click the link below to reset your password (valid for 10 minutes):</p>
    <a href="${resetUrl}" target="_blank" style="display:inline-block;padding:10px 20px;background:#5B7B4A;color:#fff;text-decoration:none;border-radius:6px;">Reset Password</a>
    <p>If you did not request this, please ignore this email.</p>
  `;

  try {
    await sendEmail({
      to: user.email,
      subject: 'Sisters Choice Laddus - Password Reset Token',
      html: message,
      text: `Reset your password at: ${resetUrl}`,
    });

    res.status(200).json({
      success: true,
      message: `Password reset email sent to ${user.email}`,
    });
  } catch (err) {
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save({ validateBeforeSave: false });

    return next(new ApiError('Email could not be sent. Please try again later.', 500));
  }
});

// @desc    Reset password
// @route   PUT /api/v1/auth/resetpassword/:resettoken
// @access  Public
exports.resetPassword = asyncHandler(async (req, res, next) => {
  const resetPasswordToken = crypto
    .createHash('sha256')
    .update(req.params.resettoken)
    .digest('hex');

  const user = await User.findOne({
    resetPasswordToken,
    resetPasswordExpire: { $gt: Date.now() },
  });

  if (!user) {
    return next(new ApiError('Invalid or expired reset token', 400));
  }

  if (!req.body.password || req.body.password.length < 6) {
    return next(new ApiError('Password must be at least 6 characters', 400));
  }

  user.password = req.body.password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpire = undefined;
  await user.save();

  sendToken(user, 200, res, 'Password reset successful. You are now logged in!');
});

// --- ADDRESS MANAGEMENT ---

// @desc    Add new address
// @route   POST /api/v1/auth/addresses
// @access  Private
exports.addAddress = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id);

  if (req.body.isDefault) {
    user.addresses.forEach((addr) => (addr.isDefault = false));
  } else if (user.addresses.length === 0) {
    req.body.isDefault = true;
  }

  user.addresses.push(req.body);
  await user.save();

  res.status(201).json({
    success: true,
    message: 'Address added successfully',
    addresses: user.addresses,
  });
});

// @desc    Update address
// @route   PUT /api/v1/auth/addresses/:addressId
// @access  Private
exports.updateAddress = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.user.id);
  const address = user.addresses.id(req.params.addressId);

  if (!address) {
    return next(new ApiError('Address not found', 404));
  }

  if (req.body.isDefault) {
    user.addresses.forEach((addr) => (addr.isDefault = false));
  }

  Object.assign(address, req.body);
  await user.save();

  res.status(200).json({
    success: true,
    message: 'Address updated successfully',
    addresses: user.addresses,
  });
});

// @desc    Delete address
// @route   DELETE /api/v1/auth/addresses/:addressId
// @access  Private
exports.deleteAddress = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.user.id);
  user.addresses = user.addresses.filter(
    (addr) => addr._id.toString() !== req.params.addressId
  );
  await user.save();

  res.status(200).json({
    success: true,
    message: 'Address deleted successfully',
    addresses: user.addresses,
  });
});

// --- WISHLIST MANAGEMENT ---

// @desc    Get user wishlist
// @route   GET /api/v1/auth/wishlist
// @access  Private
exports.getWishlist = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id).populate({
    path: 'wishlist',
    populate: { path: 'category', select: 'name slug' },
  });

  res.status(200).json({
    success: true,
    count: user.wishlist.length,
    wishlist: user.wishlist,
  });
});

// @desc    Toggle product in wishlist (Add/Remove)
// @route   POST /api/v1/auth/wishlist/:productId
// @access  Private
exports.toggleWishlist = asyncHandler(async (req, res, next) => {
  const product = await Product.findById(req.params.productId);
  if (!product) {
    return next(new ApiError('Product not found', 404));
  }

  const user = await User.findById(req.user.id);
  const existsIndex = user.wishlist.findIndex(
    (id) => id.toString() === req.params.productId
  );

  let inWishlist = false;
  if (existsIndex > -1) {
    user.wishlist.splice(existsIndex, 1);
    inWishlist = false;
  } else {
    user.wishlist.push(product._id);
    inWishlist = true;
  }

  await user.save();

  res.status(200).json({
    success: true,
    inWishlist,
    message: inWishlist ? 'Added to your wishlist' : 'Removed from your wishlist',
    wishlist: user.wishlist,
  });
});
