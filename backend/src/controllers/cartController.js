const Cart = require('../models/Cart');
const Product = require('../models/Product');
const Coupon = require('../models/Coupon');
const Settings = require('../models/Settings');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/apiError');

// Helper to find or create cart for user or guest
const getOrCreateCart = async (userId, guestId) => {
  let cart;

  if (userId) {
    cart = await Cart.findOne({ user: userId });
  } else if (guestId) {
    cart = await Cart.findOne({ guestId });
  }

  if (!cart) {
    cart = new Cart({
      user: userId || undefined,
      guestId: !userId ? guestId : undefined,
      items: [],
    });
  }

  return cart;
};

// Helper to calculate cart totals and shipping
const populateAndCalculateCart = async (cart) => {
  await cart.populate({
    path: 'items.product',
    select: 'name tamilName slug images variants isActive',
  });

  // Filter out any items whose products were deleted or deactivated
  cart.items = cart.items.filter((item) => item.product && item.product.isActive);

  let subtotal = 0;
  cart.items.forEach((item) => {
    subtotal += item.price * item.quantity;
  });

  // Calculate coupon discount
  let discountAmount = 0;
  if (cart.appliedCoupon && cart.appliedCoupon.code) {
    const coupon = await Coupon.findOne({
      code: cart.appliedCoupon.code,
      isActive: true,
    });

    if (coupon && subtotal >= coupon.minOrderValue) {
      discountAmount = coupon.calculateDiscount(subtotal);
      cart.appliedCoupon.discountAmount = discountAmount;
    } else {
      // Invalidate coupon if minimum order amount not met
      cart.appliedCoupon = undefined;
    }
  }

  // Get shipping settings
  const settings = (await Settings.findOne()) || {
    deliveryCharges: 50,
    freeShippingThreshold: 500,
  };

  const deliveryPrice =
    subtotal >= settings.freeShippingThreshold || subtotal === 0
      ? 0
      : settings.deliveryCharges;

  const total = Math.max(0, subtotal - discountAmount + deliveryPrice);

  return {
    cart,
    subtotal,
    discountAmount,
    deliveryPrice,
    total,
    freeShippingThreshold: settings.freeShippingThreshold,
    amountForFreeShipping: Math.max(0, settings.freeShippingThreshold - subtotal),
  };
};

// @desc    Get cart contents
// @route   GET /api/v1/cart
// @access  Public / Optional Auth
exports.getCart = asyncHandler(async (req, res) => {
  const userId = req.user ? req.user._id : null;
  const guestId = req.query.guestId || req.headers['x-guest-id'];

  const cart = await getOrCreateCart(userId, guestId);
  const cartSummary = await populateAndCalculateCart(cart);

  res.status(200).json({
    success: true,
    ...cartSummary,
  });
});

// @desc    Add item to cart
// @route   POST /api/v1/cart/items
// @access  Public / Optional Auth
exports.addToCart = asyncHandler(async (req, res, next) => {
  const { productId, variantSku, quantity = 1, guestId } = req.body;
  const userId = req.user ? req.user._id : null;
  const effectiveGuestId = guestId || req.headers['x-guest-id'];

  const product = await Product.findById(productId);
  if (!product || !product.isActive) {
    return next(new ApiError('Product not found or currently unavailable', 404));
  }

  const variant = product.variants.find((v) => v.sku === variantSku);
  if (!variant) {
    return next(new ApiError(`Variant not found for SKU: ${variantSku}`, 404));
  }

  if (variant.stock < quantity) {
    return next(
      new ApiError(
        `Only ${variant.stock} units left in stock for ${variant.weight}`,
        400
      )
    );
  }

  const cart = await getOrCreateCart(userId, effectiveGuestId);

  // Check if item variant already in cart
  const existingItemIndex = cart.items.findIndex(
    (item) =>
      item.product.toString() === productId && item.variantSku === variantSku
  );

  if (existingItemIndex > -1) {
    const newQty = cart.items[existingItemIndex].quantity + Number(quantity);
    if (newQty > variant.stock) {
      return next(
        new ApiError(
          `Cannot add more. Maximum available stock is ${variant.stock}`,
          400
        )
      );
    }
    cart.items[existingItemIndex].quantity = newQty;
  } else {
    cart.items.push({
      product: product._id,
      variantSku: variant.sku,
      weight: variant.weight,
      price: variant.price,
      quantity: Number(quantity),
    });
  }

  await cart.save();
  const cartSummary = await populateAndCalculateCart(cart);

  res.status(200).json({
    success: true,
    message: `${product.name} (${variant.weight}) added to cart`,
    ...cartSummary,
  });
});

// @desc    Update cart item quantity
// @route   PUT /api/v1/cart/items/:itemId
// @access  Public / Optional Auth
exports.updateCartItemQuantity = asyncHandler(async (req, res, next) => {
  const { quantity, guestId } = req.body;
  const userId = req.user ? req.user._id : null;
  const effectiveGuestId = guestId || req.headers['x-guest-id'];

  const cart = await getOrCreateCart(userId, effectiveGuestId);
  const item = cart.items.id(req.params.itemId);

  if (!item) {
    return next(new ApiError('Cart item not found', 404));
  }

  if (Number(quantity) <= 0) {
    item.remove();
  } else {
    // Check product stock
    const product = await Product.findById(item.product);
    if (product) {
      const variant = product.variants.find((v) => v.sku === item.variantSku);
      if (variant && variant.stock < Number(quantity)) {
        return next(
          new ApiError(`Cannot update quantity. Only ${variant.stock} units available in stock.`, 400)
        );
      }
    }
    item.quantity = Number(quantity);
  }

  await cart.save();
  const cartSummary = await populateAndCalculateCart(cart);

  res.status(200).json({
    success: true,
    message: 'Cart updated',
    ...cartSummary,
  });
});

// @desc    Remove item from cart
// @route   DELETE /api/v1/cart/items/:itemId
// @access  Public / Optional Auth
exports.removeCartItem = asyncHandler(async (req, res, next) => {
  const userId = req.user ? req.user._id : null;
  const guestId = req.query.guestId || req.headers['x-guest-id'];

  const cart = await getOrCreateCart(userId, guestId);
  cart.items = cart.items.filter((item) => item._id.toString() !== req.params.itemId);

  await cart.save();
  const cartSummary = await populateAndCalculateCart(cart);

  res.status(200).json({
    success: true,
    message: 'Item removed from cart',
    ...cartSummary,
  });
});

// @desc    Clear entire cart
// @route   DELETE /api/v1/cart
// @access  Public / Optional Auth
exports.clearCart = asyncHandler(async (req, res) => {
  const userId = req.user ? req.user._id : null;
  const guestId = req.query.guestId || req.headers['x-guest-id'];

  const cart = await getOrCreateCart(userId, guestId);
  cart.items = [];
  cart.appliedCoupon = undefined;
  await cart.save();

  res.status(200).json({
    success: true,
    message: 'Cart cleared',
    cart,
    subtotal: 0,
    discountAmount: 0,
    deliveryPrice: 0,
    total: 0,
  });
});

// @desc    Apply coupon to cart
// @route   POST /api/v1/cart/coupon
// @access  Public / Optional Auth
exports.applyCoupon = asyncHandler(async (req, res, next) => {
  const { code, guestId } = req.body;
  const userId = req.user ? req.user._id : null;
  const effectiveGuestId = guestId || req.headers['x-guest-id'];

  if (!code) {
    return next(new ApiError('Please enter a coupon code', 400));
  }

  const coupon = await Coupon.findOne({
    code: code.trim().toUpperCase(),
    isActive: true,
  });

  if (!coupon) {
    return next(new ApiError('Invalid or expired coupon code', 400));
  }

  const cart = await getOrCreateCart(userId, effectiveGuestId);
  const cartSummary = await populateAndCalculateCart(cart);

  const validity = coupon.isValid(cartSummary.subtotal);
  if (!validity.valid) {
    return next(new ApiError(validity.message, 400));
  }

  const discountAmount = coupon.calculateDiscount(cartSummary.subtotal);

  cart.appliedCoupon = {
    code: coupon.code,
    discountType: coupon.discountType,
    discountValue: coupon.discountValue,
    discountAmount,
  };

  await cart.save();
  const updatedSummary = await populateAndCalculateCart(cart);

  res.status(200).json({
    success: true,
    message: `Coupon '${coupon.code}' applied! You saved ₹${discountAmount.toFixed(0)}`,
    ...updatedSummary,
  });
});

// @desc    Remove coupon from cart
// @route   DELETE /api/v1/cart/coupon
// @access  Public / Optional Auth
exports.removeCoupon = asyncHandler(async (req, res) => {
  const userId = req.user ? req.user._id : null;
  const guestId = req.query.guestId || req.headers['x-guest-id'];

  const cart = await getOrCreateCart(userId, guestId);
  cart.appliedCoupon = undefined;
  await cart.save();

  const cartSummary = await populateAndCalculateCart(cart);

  res.status(200).json({
    success: true,
    message: 'Coupon removed',
    ...cartSummary,
  });
});

// @desc    Sync guest cart with user cart on login
// @route   POST /api/v1/cart/sync
// @access  Private
exports.syncGuestCart = asyncHandler(async (req, res) => {
  const { guestId } = req.body;

  if (!guestId) {
    return res.status(200).json({ success: true, message: 'No guest cart to sync' });
  }

  const guestCart = await Cart.findOne({ guestId });
  if (!guestCart || guestCart.items.length === 0) {
    return res.status(200).json({ success: true, message: 'Guest cart empty' });
  }

  let userCart = await Cart.findOne({ user: req.user._id });
  if (!userCart) {
    userCart = new Cart({
      user: req.user._id,
      items: [],
    });
  }

  // Merge items
  guestCart.items.forEach((gItem) => {
    const existingIndex = userCart.items.findIndex(
      (uItem) =>
        uItem.product.toString() === gItem.product.toString() &&
        uItem.variantSku === gItem.variantSku
    );

    if (existingIndex > -1) {
      userCart.items[existingIndex].quantity += gItem.quantity;
    } else {
      userCart.items.push(gItem);
    }
  });

  if (guestCart.appliedCoupon) {
    userCart.appliedCoupon = guestCart.appliedCoupon;
  }

  await userCart.save();
  await Cart.findByIdAndDelete(guestCart._id);

  const cartSummary = await populateAndCalculateCart(userCart);

  res.status(200).json({
    success: true,
    message: 'Guest cart merged with user account',
    ...cartSummary,
  });
});
