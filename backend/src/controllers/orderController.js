const Order = require('../models/Order');
const Product = require('../models/Product');
const Cart = require('../models/Cart');
const Coupon = require('../models/Coupon');
const Settings = require('../models/Settings');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/apiError');
const sendEmail = require('../utils/sendEmail');

// Helper to generate unique order number: SCL-20261012-XXXX
const generateOrderNumber = () => {
  const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const randomPart = Math.floor(1000 + Math.random() * 9000);
  return `SCL-${dateStr}-${randomPart}`;
};

// @desc    Create new order (COD or pre-paid)
// @route   POST /api/v1/orders
// @access  Private
exports.createOrder = asyncHandler(async (req, res, next) => {
  const {
    orderItems,
    shippingAddress,
    paymentMethod, // 'COD' or 'Razorpay'
    customerNotes,
    couponCode,
    razorpayOrderId,
    razorpayPaymentId,
    razorpaySignature,
  } = req.body;

  if (!orderItems || orderItems.length === 0) {
    return next(new ApiError('No order items provided', 400));
  }

  if (!shippingAddress || !shippingAddress.street || !shippingAddress.pincode) {
    return next(new ApiError('Complete shipping address is required', 400));
  }

  // 1. Verify item prices and stock in real time
  let itemsPrice = 0;
  const processedItems = [];

  for (const item of orderItems) {
    const productId = item.product?._id || item.product;
    const product = await Product.findById(productId);
    if (!product || !product.isActive) {
      return next(new ApiError(`Product ${item.name || 'item'} is no longer available`, 400));
    }

    const targetSku = item.variant?.sku || item.variantSku;
    const variant = product.variants.find((v) => v.sku === targetSku);
    if (!variant) {
      return next(
        new ApiError(
          `Variant ${item.variant?.weight || item.weight || targetSku || ''} for ${product.name} not found`,
          400
        )
      );
    }

    if (variant.stock < item.quantity) {
      return next(
        new ApiError(
          `Insufficient stock for ${product.name} (${variant.weight}). Only ${variant.stock} available.`,
          400
        )
      );
    }

    const itemTotal = variant.price * item.quantity;
    itemsPrice += itemTotal;

    const itemImage =
      item.image ||
      (typeof item.product === 'object' && item.product.images?.[0]?.url) ||
      product.images?.[0]?.url ||
      '/images/sisterbanner.png';

    processedItems.push({
      product: product._id,
      name: product.name,
      image: itemImage,
      variant: {
        sku: variant.sku,
        weight: variant.weight,
      },
      price: variant.price,
      quantity: item.quantity,
    });
  }

  // 2. Calculate discounts
  let discountPrice = 0;
  let couponApplied = undefined;

  if (couponCode) {
    const coupon = await Coupon.findOne({
      code: couponCode.trim().toUpperCase(),
      isActive: true,
    });

    if (coupon) {
      const validity = coupon.isValid(itemsPrice);
      if (validity.valid) {
        discountPrice = coupon.calculateDiscount(itemsPrice);
        couponApplied = {
          code: coupon.code,
          discountAmount: discountPrice,
        };
        // Increment coupon usage
        coupon.usedCount += 1;
        await coupon.save();
      }
    }
  }

  // 3. Shipping charges
  const settings = (await Settings.findOne()) || {
    deliveryCharges: 50,
    freeShippingThreshold: 500,
  };

  const deliveryPrice =
    itemsPrice >= settings.freeShippingThreshold ? 0 : settings.deliveryCharges;
  const totalPrice = Math.max(0, itemsPrice - discountPrice + deliveryPrice);

  // 4. Create Order
  const orderNumber = generateOrderNumber();
  const invoiceNumber = `INV-${orderNumber}`;

  const order = new Order({
    orderNumber,
    invoiceNumber,
    user: req.user._id,
    orderItems: processedItems,
    shippingAddress,
    paymentInfo: {
      method: paymentMethod || 'COD',
      status: paymentMethod === 'Razorpay' && razorpayPaymentId ? 'Completed' : 'Pending',
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
    },
    itemsPrice,
    deliveryPrice,
    discountPrice,
    totalPrice,
    couponApplied,
    customerNotes,
    orderStatus: 'Placed',
    isPaid: paymentMethod === 'Razorpay' && !!razorpayPaymentId,
    paidAt: paymentMethod === 'Razorpay' && razorpayPaymentId ? Date.now() : undefined,
    statusHistory: [
      {
        status: 'Placed',
        timestamp: new Date(),
        note: `Order received with ${paymentMethod} payment method`,
      },
    ],
  });

  await order.save();

  // 5. Decrement inventory stock
  for (const item of processedItems) {
    await Product.updateOne(
      { _id: item.product, 'variants.sku': item.variant.sku },
      { $inc: { 'variants.$.stock': -item.quantity } }
    );
  }

  // 6. Clear user cart
  await Cart.findOneAndUpdate(
    { user: req.user._id },
    { $set: { items: [], appliedCoupon: undefined } }
  );

  // 7. Send Order Confirmation Email asynchronously
  const emailHtml = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #EAE0D0; border-radius: 12px; background: #FAF6EE;">
      <h2 style="color: #3A522E;">Sisters Choice Laddus 🌾</h2>
      <h3>Vanakkam ${shippingAddress.fullName}!</h3>
      <p>Thank you for choosing homemade natural goodness. Your order has been placed successfully.</p>
      <div style="background: #fff; padding: 15px; border-radius: 8px; margin: 15px 0;">
        <p><strong>Order Number:</strong> ${order.orderNumber}</p>
        <p><strong>Total Amount:</strong> ₹${order.totalPrice}</p>
        <p><strong>Payment Method:</strong> ${order.paymentInfo.method}</p>
        <p><strong>Shipping To:</strong> ${shippingAddress.street}, ${shippingAddress.city} - ${shippingAddress.pincode}</p>
      </div>
      <p style="color: #8B5E3C;">"Pure. Natural. Made with love."</p>
    </div>
  `;

  sendEmail({
    to: req.user.email,
    subject: `Order Confirmed: ${order.orderNumber} - Sisters Choice Laddus`,
    html: emailHtml,
    text: `Your order ${order.orderNumber} for ₹${order.totalPrice} has been placed successfully!`,
  });

  res.status(201).json({
    success: true,
    message: 'Order placed successfully!',
    order,
  });
});

// @desc    Get logged in user orders
// @route   GET /api/v1/orders/myorders
// @access  Private
exports.getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort('-createdAt');

  res.status(200).json({
    success: true,
    count: orders.length,
    orders,
  });
});

// @desc    Get order details by ID or Order Number
// @route   GET /api/v1/orders/:id
// @access  Private
exports.getOrderById = asyncHandler(async (req, res, next) => {
  const query = req.params.id.startsWith('SCL-')
    ? { orderNumber: req.params.id }
    : { _id: req.params.id };

  const order = await Order.findOne(query).populate('user', 'name email phone');

  if (!order) {
    return next(new ApiError('Order not found', 404));
  }

  // Ensure only order owner or admin can view
  if (
    order.user._id.toString() !== req.user._id.toString() &&
    req.user.role !== 'admin'
  ) {
    return next(new ApiError('Not authorized to view this order', 403));
  }

  res.status(200).json({
    success: true,
    order,
  });
});

// @desc    Cancel order
// @route   PUT /api/v1/orders/:id/cancel
// @access  Private
exports.cancelOrder = asyncHandler(async (req, res, next) => {
  const order = await Order.findById(req.params.id);

  if (!order) {
    return next(new ApiError('Order not found', 404));
  }

  if (
    order.user.toString() !== req.user._id.toString() &&
    req.user.role !== 'admin'
  ) {
    return next(new ApiError('Not authorized to cancel this order', 403));
  }

  if (['Shipped', 'Delivered', 'Cancelled'].includes(order.orderStatus)) {
    return next(
      new ApiError(
        `Order cannot be cancelled as it is already marked as ${order.orderStatus}`,
        400
      )
    );
  }

  order.orderStatus = 'Cancelled';
  order.cancellationReason = req.body.reason || 'Customer requested cancellation';
  order.statusHistory.push({
    status: 'Cancelled',
    timestamp: new Date(),
    note: order.cancellationReason,
  });

  await order.save();

  // Restore inventory stock
  for (const item of order.orderItems) {
    await Product.updateOne(
      { _id: item.product, 'variants.sku': item.variant.sku },
      { $inc: { 'variants.$.stock': item.quantity } }
    );
  }

  res.status(200).json({
    success: true,
    message: 'Order cancelled successfully and stock restored',
    order,
  });
});
