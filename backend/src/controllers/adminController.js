const User = require('../models/User');
const Product = require('../models/Product');
const Category = require('../models/Category');
const Order = require('../models/Order');
const Review = require('../models/Review');
const Coupon = require('../models/Coupon');
const Banner = require('../models/Banner');
const Settings = require('../models/Settings');
const ContactMessage = require('../models/ContactMessage');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/apiError');
const sendEmail = require('../utils/sendEmail');
const slugify = require('slugify');
const { uploadToCloudinary } = require('../middleware/upload');

// ==========================================
// 1. DASHBOARD ANALYTICS & REVENUE CHARTS
// ==========================================

// @desc    Get Admin Dashboard Stats & Metrics
// @route   GET /api/v1/admin/dashboard
// @access  Private/Admin
exports.getDashboardStats = asyncHandler(async (req, res) => {
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  // Total Sales & Total Orders
  const salesAggregate = await Order.aggregate([
    { $match: { orderStatus: { $ne: 'Cancelled' } } },
    {
      $group: {
        _id: null,
        totalRevenue: { $sum: '$totalPrice' },
        totalOrders: { $sum: 1 },
      },
    },
  ]);

  const totalRevenue = salesAggregate[0]?.totalRevenue || 0;
  const totalOrders = salesAggregate[0]?.totalOrders || 0;

  // Orders today
  const ordersToday = await Order.countDocuments({
    createdAt: { $gte: startOfToday },
  });

  // Pending orders
  const pendingOrders = await Order.countDocuments({
    orderStatus: { $in: ['Placed', 'Packed'] },
  });

  // Total Customers
  const totalCustomers = await User.countDocuments({ role: 'user' });

  // Low Stock Items (variant stock <= 10)
  const lowStockProducts = await Product.find({
    'variants.stock': { $lte: 10 },
  }).select('name slug variants');

  // Revenue by Day for the last 7 days (Recharts format)
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
  sevenDaysAgo.setHours(0, 0, 0, 0);

  const dailyRevenue = await Order.aggregate([
    {
      $match: {
        createdAt: { $gte: sevenDaysAgo },
        orderStatus: { $ne: 'Cancelled' },
      },
    },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
        revenue: { $sum: '$totalPrice' },
        orders: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  // Top Selling Products
  const topProducts = await Order.aggregate([
    { $match: { orderStatus: { $ne: 'Cancelled' } } },
    { $unwind: '$orderItems' },
    {
      $group: {
        _id: '$orderItems.product',
        name: { $first: '$orderItems.name' },
        totalSold: { $sum: '$orderItems.quantity' },
        totalRevenue: { $sum: { $multiply: ['$orderItems.price', '$orderItems.quantity'] } },
      },
    },
    { $sort: { totalSold: -1 } },
    { $limit: 5 },
  ]);

  // Recent 5 Orders
  const recentOrders = await Order.find()
    .populate('user', 'name email')
    .sort('-createdAt')
    .limit(5);

  res.status(200).json({
    success: true,
    stats: {
      totalRevenue,
      totalOrders,
      ordersToday,
      pendingOrders,
      totalCustomers,
      lowStockCount: lowStockProducts.length,
    },
    dailyRevenue,
    topProducts,
    recentOrders,
    lowStockProducts,
  });
});

// ==========================================
// 2. PRODUCT MANAGEMENT (CRUD)
// ==========================================

// @desc    Create new product
// @route   POST /api/v1/admin/products
// @access  Private/Admin
exports.createProduct = asyncHandler(async (req, res, next) => {
  let productData = { ...req.body };

  // Generate slug
  if (productData.name) {
    productData.slug = slugify(productData.name, { lower: true, strict: true });
  }

  // Parse variants and images if sent as JSON string
  if (typeof productData.variants === 'string') {
    try {
      productData.variants = JSON.parse(productData.variants);
    } catch (e) {}
  }
  if (typeof productData.images === 'string') {
    try {
      productData.images = JSON.parse(productData.images);
    } catch (e) {}
  }

  // Parse ingredients/benefits if string
  if (typeof productData.ingredients === 'string') {
    productData.ingredients = productData.ingredients.split(',').map((s) => s.trim());
  }
  if (typeof productData.healthBenefits === 'string') {
    productData.healthBenefits = productData.healthBenefits.split(',').map((s) => s.trim());
  }
  if (typeof productData.tags === 'string') {
    productData.tags = productData.tags.split(',').map((s) => s.trim());
  }

  // Handle uploaded images
  if (req.files && req.files.length > 0) {
    productData.images = [];
    for (let i = 0; i < req.files.length; i++) {
      const uploaded = await uploadToCloudinary(req.files[i].buffer, 'sisterschoice/products');
      productData.images.push({
        url: uploaded.secure_url,
        public_id: uploaded.public_id,
        isPrimary: i === 0,
      });
    }
  }

  // Determine base price from lowest variant price
  if (productData.variants && productData.variants.length > 0) {
    productData.price = Math.min(...productData.variants.map((v) => Number(v.price)));
    productData.mrp = Math.min(...productData.variants.map((v) => Number(v.mrp || v.price)));
  }

  const product = await Product.create(productData);

  res.status(201).json({
    success: true,
    message: 'Product created successfully',
    product,
  });
});

// @desc    Update product
// @route   PUT /api/v1/admin/products/:id
// @access  Private/Admin
exports.updateProduct = asyncHandler(async (req, res, next) => {
  let product = await Product.findById(req.params.id);
  if (!product) {
    return next(new ApiError('Product not found', 404));
  }

  let updateData = { ...req.body };
  delete updateData._id;
  delete updateData.__v;
  delete updateData.createdAt;
  delete updateData.updatedAt;
  delete updateData.hasSmtpPass;

  if (updateData.name && updateData.name !== product.name) {
    updateData.slug = slugify(updateData.name, { lower: true, strict: true });
  }

  // Parse strings if passed via multipart/form-data
  if (typeof updateData.variants === 'string') {
    try {
      updateData.variants = JSON.parse(updateData.variants);
    } catch (e) {}
  }
  if (typeof updateData.images === 'string') {
    try {
      updateData.images = JSON.parse(updateData.images);
    } catch (e) {}
  }
  if (typeof updateData.ingredients === 'string') {
    updateData.ingredients = updateData.ingredients.split(',').map((s) => s.trim());
  }
  if (typeof updateData.healthBenefits === 'string') {
    updateData.healthBenefits = updateData.healthBenefits.split(',').map((s) => s.trim());
  }
  if (typeof updateData.tags === 'string') {
    updateData.tags = updateData.tags.split(',').map((s) => s.trim());
  }

  // Handle additional new images if uploaded
  if (req.files && req.files.length > 0) {
    const newImages = [];
    for (let i = 0; i < req.files.length; i++) {
      const uploaded = await uploadToCloudinary(req.files[i].buffer, 'sisterschoice/products');
      newImages.push({
        url: uploaded.secure_url,
        public_id: uploaded.public_id,
        isPrimary: i === 0,
      });
    }
    if (updateData.replaceImages === 'true' || updateData.replaceImages === true) {
      updateData.images = newImages;
    } else {
      updateData.images = [...newImages, ...(product.images || [])];
    }
  }

  if (updateData.variants && updateData.variants.length > 0) {
    updateData.price = Math.min(...updateData.variants.map((v) => Number(v.price)));
    updateData.mrp = Math.min(...updateData.variants.map((v) => Number(v.mrp || v.price)));
  }

  product = await Product.findByIdAndUpdate(req.params.id, updateData, {
    new: true,
    runValidators: true,
  });

  res.status(200).json({
    success: true,
    message: 'Product updated successfully',
    product,
  });
});

// @desc    Delete product
// @route   DELETE /api/v1/admin/products/:id
// @access  Private/Admin
exports.deleteProduct = asyncHandler(async (req, res, next) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    return next(new ApiError('Product not found', 404));
  }

  await product.deleteOne();

  res.status(200).json({
    success: true,
    message: 'Product deleted successfully',
  });
});

// @desc    Toggle product featured status
// @route   PATCH /api/v1/admin/products/:id/toggle-featured
// @access  Private/Admin
exports.toggleFeatured = asyncHandler(async (req, res, next) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    return next(new ApiError('Product not found', 404));
  }

  product.isFeatured = !product.isFeatured;
  await product.save();

  res.status(200).json({
    success: true,
    message: `Product is ${product.isFeatured ? 'now featured' : 'no longer featured'}`,
    product,
  });
});

// ==========================================
// 3. CATEGORY MANAGEMENT (CRUD)
// ==========================================

// @desc    Create category
// @route   POST /api/v1/admin/categories
// @access  Private/Admin
exports.createCategory = asyncHandler(async (req, res, next) => {
  const { name, description, order } = req.body;
  const slug = slugify(name, { lower: true, strict: true });

  let image = { url: '', public_id: '' };
  if (req.file) {
    const uploaded = await uploadToCloudinary(req.file.buffer, 'sisterschoice/categories');
    image = { url: uploaded.secure_url, public_id: uploaded.public_id };
  } else if (req.body.imageUrl) {
    image = { url: req.body.imageUrl, public_id: '' };
  }

  const category = await Category.create({
    name,
    slug,
    description,
    image,
    order: order ? Number(order) : 0,
  });

  res.status(201).json({
    success: true,
    message: 'Category created successfully',
    category,
  });
});

// @desc    Update category
// @route   PUT /api/v1/admin/categories/:id
// @access  Private/Admin
exports.updateCategory = asyncHandler(async (req, res, next) => {
  let category = await Category.findById(req.params.id);
  if (!category) {
    return next(new ApiError('Category not found', 404));
  }

  const updateData = { ...req.body };
  if (updateData.name && updateData.name !== category.name) {
    updateData.slug = slugify(updateData.name, { lower: true, strict: true });
  }

  if (req.file) {
    const uploaded = await uploadToCloudinary(req.file.buffer, 'sisterschoice/categories');
    updateData.image = { url: uploaded.secure_url, public_id: uploaded.public_id };
  }

  category = await Category.findByIdAndUpdate(req.params.id, updateData, {
    new: true,
    runValidators: true,
  });

  res.status(200).json({
    success: true,
    message: 'Category updated successfully',
    category,
  });
});

// @desc    Delete category
// @route   DELETE /api/v1/admin/categories/:id
// @access  Private/Admin
exports.deleteCategory = asyncHandler(async (req, res, next) => {
  const category = await Category.findById(req.params.id);
  if (!category) {
    return next(new ApiError('Category not found', 404));
  }

  // Check if any product is associated
  const productCount = await Product.countDocuments({ category: category._id });
  if (productCount > 0) {
    return next(
      new ApiError(
        `Cannot delete category. There are ${productCount} products assigned to it. Please reassign or delete them first.`,
        400
      )
    );
  }

  await category.deleteOne();

  res.status(200).json({
    success: true,
    message: 'Category deleted successfully',
  });
});

// ==========================================
// 4. ORDER MANAGEMENT
// ==========================================

// @desc    Get all orders with filtering & pagination
// @route   GET /api/v1/admin/orders
// @access  Private/Admin
exports.getAllOrders = asyncHandler(async (req, res) => {
  const { status, paymentMethod, paymentStatus, page = 1, limit = 20, search } = req.query;

  const query = {};

  if (status) query.orderStatus = status;
  if (paymentMethod) query['paymentInfo.method'] = paymentMethod;
  if (paymentStatus) query['paymentInfo.status'] = paymentStatus;

  if (search) {
    query.$or = [
      { orderNumber: { $regex: search, $options: 'i' } },
      { 'shippingAddress.fullName': { $regex: search, $options: 'i' } },
      { 'shippingAddress.phone': { $regex: search, $options: 'i' } },
    ];
  }

  const skip = (Number(page) - 1) * Number(limit);
  const totalOrders = await Order.countDocuments(query);

  const orders = await Order.find(query)
    .populate('user', 'name email phone')
    .sort('-createdAt')
    .skip(skip)
    .limit(Number(limit));

  res.status(200).json({
    success: true,
    totalOrders,
    totalPages: Math.ceil(totalOrders / Number(limit)),
    currentPage: Number(page),
    orders,
  });
});

// @desc    Update order status & add tracking entry
// @route   PUT /api/v1/admin/orders/:id/status
// @access  Private/Admin
exports.updateOrderStatus = asyncHandler(async (req, res, next) => {
  const { status, note } = req.body;

  const order = await Order.findById(req.params.id);
  if (!order) {
    return next(new ApiError('Order not found', 404));
  }

  order.orderStatus = status;
  order.statusHistory.push({
    status,
    timestamp: new Date(),
    note: note || `Order status updated to ${status} by store admin`,
  });

  if (status === 'Delivered') {
    order.isDelivered = true;
    order.deliveredAt = new Date();
    if (order.paymentInfo.method === 'COD') {
      order.isPaid = true;
      order.paidAt = new Date();
      order.paymentInfo.status = 'Completed';
    }
  }

  await order.save();

  res.status(200).json({
    success: true,
    message: `Order status updated to ${status}`,
    order,
  });
});

// ==========================================
// 5. CUSTOMER MANAGEMENT
// ==========================================

// @desc    Get all customers
// @route   GET /api/v1/admin/customers
// @access  Private/Admin
exports.getAllCustomers = asyncHandler(async (req, res) => {
  const customers = await User.find({ role: 'user' })
    .select('-password')
    .sort('-createdAt');

  // Attach order summary to each user
  const customerList = await Promise.all(
    customers.map(async (user) => {
      const orderCount = await Order.countDocuments({ user: user._id });
      return {
        ...user.toObject(),
        orderCount,
      };
    })
  );

  res.status(200).json({
    success: true,
    count: customerList.length,
    customers: customerList,
  });
});

// @desc    Block or Unblock customer
// @route   PATCH /api/v1/admin/customers/:id/toggle-block
// @access  Private/Admin
exports.toggleBlockCustomer = asyncHandler(async (req, res, next) => {
  const customer = await User.findById(req.params.id);
  if (!customer) {
    return next(new ApiError('Customer not found', 404));
  }

  customer.isBlocked = !customer.isBlocked;
  await customer.save();

  res.status(200).json({
    success: true,
    message: `Customer account is now ${customer.isBlocked ? 'Blocked' : 'Active'}`,
    customer,
  });
});

// ==========================================
// 6. COUPON MANAGEMENT
// ==========================================

// @desc    Get all coupons
// @route   GET /api/v1/admin/coupons
// @access  Private/Admin
exports.getAllCoupons = asyncHandler(async (req, res) => {
  const coupons = await Coupon.find().sort('-createdAt');
  res.status(200).json({ success: true, count: coupons.length, coupons });
});

// @desc    Create coupon
// @route   POST /api/v1/admin/coupons
// @access  Private/Admin
exports.createCoupon = asyncHandler(async (req, res) => {
  const coupon = await Coupon.create(req.body);
  res.status(201).json({ success: true, message: 'Coupon created successfully', coupon });
});

// @desc    Delete coupon
// @route   DELETE /api/v1/admin/coupons/:id
// @access  Private/Admin
exports.deleteCoupon = asyncHandler(async (req, res, next) => {
  const coupon = await Coupon.findById(req.params.id);
  if (!coupon) return next(new ApiError('Coupon not found', 404));

  await coupon.deleteOne();
  res.status(200).json({ success: true, message: 'Coupon deleted successfully' });
});

// ==========================================
// 7. REVIEW MODERATION
// ==========================================

// @desc    Get all reviews for moderation
// @route   GET /api/v1/admin/reviews
// @access  Private/Admin
exports.getAllReviewsForAdmin = asyncHandler(async (req, res) => {
  const reviews = await Review.find()
    .populate('product', 'name slug images')
    .populate('user', 'name email')
    .sort('-createdAt');

  res.status(200).json({ success: true, count: reviews.length, reviews });
});

// @desc    Approve / reject review
// @route   PATCH /api/v1/admin/reviews/:id/toggle-approval
// @access  Private/Admin
exports.toggleReviewApproval = asyncHandler(async (req, res, next) => {
  const review = await Review.findById(req.params.id);
  if (!review) return next(new ApiError('Review not found', 404));

  review.isApproved = !review.isApproved;
  await review.save();

  res.status(200).json({
    success: true,
    message: `Review is now ${review.isApproved ? 'Approved' : 'Hidden'}`,
    review,
  });
});

// ==========================================
// 8. SETTINGS & BANNER UPDATES
// ==========================================

const sanitizeAdminSettings = (settingsDoc) => {
  const obj = settingsDoc.toObject ? settingsDoc.toObject() : { ...settingsDoc };
  const hasSmtpPass = Boolean(obj.mailConfig?.smtpPass);
  if (obj.mailConfig) {
    delete obj.mailConfig.smtpPass;
  }
  return { ...obj, hasSmtpPass };
};

// @desc    Get full store & mail settings (Admin only)
// @route   GET /api/v1/admin/settings
// @access  Private/Admin
exports.getAdminSettings = asyncHandler(async (req, res) => {
  let settings = await Settings.findOne().select('+mailConfig.smtpPass');
  if (!settings) {
    settings = await Settings.create({});
  }

  res.status(200).json({
    success: true,
    settings: sanitizeAdminSettings(settings),
  });
});

// @desc    Update store settings & branding logo
// @route   PUT /api/v1/admin/settings
// @access  Private/Admin
exports.updateSettings = asyncHandler(async (req, res, next) => {
  let settings = await Settings.findOne().select('+mailConfig.smtpPass');
  if (!settings) {
    settings = new Settings({});
  }

  let updateData = { ...req.body };
  delete updateData._id;
  delete updateData.__v;
  delete updateData.createdAt;
  delete updateData.updatedAt;
  delete updateData.hasSmtpPass;

  // Parse JSON strings if passed via FormData
  if (typeof updateData.announcementBar === 'string') {
    try {
      updateData.announcementBar = JSON.parse(updateData.announcementBar);
    } catch (e) {}
  }
  if (typeof updateData.address === 'string') {
    try {
      updateData.address = JSON.parse(updateData.address);
    } catch (e) {}
  }
  if (typeof updateData.socialLinks === 'string') {
    try {
      updateData.socialLinks = JSON.parse(updateData.socialLinks);
    } catch (e) {}
  }
  if (typeof updateData.mailConfig === 'string') {
    try {
      updateData.mailConfig = JSON.parse(updateData.mailConfig);
    } catch (e) {}
  }
  if (updateData.deliveryCharges !== undefined) {
    updateData.deliveryCharges = Number(updateData.deliveryCharges);
  }
  if (updateData.freeShippingThreshold !== undefined) {
    updateData.freeShippingThreshold = Number(updateData.freeShippingThreshold);
  }
  if (updateData.codAvailable !== undefined) {
    updateData.codAvailable = updateData.codAvailable === true || updateData.codAvailable === 'true';
  }

  // Merge mailConfig carefully so blank smtpPass preserves existing password
  if (updateData.mailConfig && typeof updateData.mailConfig === 'object') {
    const existingMail = settings.mailConfig ? settings.mailConfig.toObject() : {};
    const incomingMail = { ...updateData.mailConfig };
    if (incomingMail.smtpHost && incomingMail.smtpHost.includes('@')) {
      incomingMail.smtpHost = 'smtp.gmail.com';
    }
    if (incomingMail.smtpPort !== undefined && incomingMail.smtpPort !== '') {
      incomingMail.smtpPort = Number(incomingMail.smtpPort);
    }
    if (!incomingMail.smtpPass) {
      incomingMail.smtpPass = existingMail.smtpPass || '';
    }
    updateData.mailConfig = { ...existingMail, ...incomingMail };
  }

  // Handle uploaded logo image
  if (req.file) {
    const uploaded = await uploadToCloudinary(req.file.buffer, 'sisterschoice/branding');
    updateData.logo = { url: uploaded.secure_url, public_id: uploaded.public_id };
    updateData.logoUrl = uploaded.secure_url;
  } else if (updateData.logoUrl !== undefined) {
    updateData.logo = { url: updateData.logoUrl, public_id: '' };
  }

  Object.assign(settings, updateData);
  settings.markModified('address');
  settings.markModified('socialLinks');
  settings.markModified('mailConfig');
  settings.markModified('announcementBar');
  await settings.save();

  res.status(200).json({
    success: true,
    message: 'Store branding, name and settings updated successfully! 🌾',
    settings: sanitizeAdminSettings(settings),
  });
});

// @desc    Send a test email to verify admin mail configuration
// @route   POST /api/v1/admin/settings/test-email
// @access  Private/Admin
exports.sendTestEmail = asyncHandler(async (req, res, next) => {
  const settings = await Settings.findOne();
  const recipient =
    req.body?.to?.trim() ||
    settings?.adminEmail?.trim() ||
    process.env.ADMIN_EMAIL ||
    settings?.email?.trim();

  if (!recipient) {
    return next(new ApiError('Please configure an Admin Notification Email first.', 400));
  }

  const result = await sendEmail({
    to: recipient,
    subject: `Test Email — ${settings?.storeName || 'Sisters Choice Laddus'}`,
    text: `Vanakkam! Your admin mail configuration is working. Customer enquiries will be delivered to ${recipient}.`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; padding: 20px; border: 1px solid #e7e5e4; border-radius: 12px;">
        <h2 style="color: #78350f; margin-top: 0;">Mail Configuration Verified 🌾</h2>
        <p>Vanakkam! This is a test email from <strong>${settings?.storeName || 'Sisters Choice Laddus'}</strong>.</p>
        <p>Customer enquiries and notifications will be delivered to: <strong>${recipient}</strong></p>
      </div>
    `,
  });

  if (!result.success) {
    return next(new ApiError(`Failed to send test email: ${result.error}`, 500));
  }

  res.status(200).json({
    success: true,
    simulated: Boolean(result.simulated),
    message: result.simulated
      ? `SMTP credentials are not set yet — test email to ${recipient} was simulated in server logs.`
      : `Test email sent successfully to ${recipient}!`,
  });
});

// ==========================================
// 9. CUSTOMER CONTACT MESSAGES / ENQUIRIES
// ==========================================

// @desc    Get all customer contact messages
// @route   GET /api/v1/admin/messages
// @access  Private/Admin
exports.getContactMessages = asyncHandler(async (req, res) => {
  const messages = await ContactMessage.find().sort({ createdAt: -1 });
  res.status(200).json({
    success: true,
    count: messages.length,
    messages,
  });
});

// @desc    Update contact message status
// @route   PATCH /api/v1/admin/messages/:id
// @access  Private/Admin
exports.updateContactMessageStatus = asyncHandler(async (req, res, next) => {
  const { status } = req.body;
  if (!['new', 'read', 'replied'].includes(status)) {
    return next(new ApiError('Invalid status. Use new, read, or replied.', 400));
  }

  const msg = await ContactMessage.findByIdAndUpdate(
    req.params.id,
    { status },
    { new: true, runValidators: true }
  );

  if (!msg) {
    return next(new ApiError('Contact message not found', 404));
  }

  res.status(200).json({
    success: true,
    message: msg,
  });
});
