const express = require('express');
const router = express.Router();
const {
  getDashboardStats,
  createProduct,
  updateProduct,
  deleteProduct,
  toggleFeatured,
  createCategory,
  updateCategory,
  deleteCategory,
  getAllOrders,
  updateOrderStatus,
  getAllCustomers,
  toggleBlockCustomer,
  getAllCoupons,
  createCoupon,
  deleteCoupon,
  getAllReviewsForAdmin,
  toggleReviewApproval,
  getAdminSettings,
  updateSettings,
  sendTestEmail,
  getContactMessages,
  updateContactMessageStatus,
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');
const { upload } = require('../middleware/upload');
const { couponRules, validate } = require('../middleware/validators');

// Restrict all routes in this router to admin
router.use(protect, authorize('admin'));

// 1. Dashboard
router.get('/dashboard', getDashboardStats);

// 2. Products
router.route('/products')
  .post(upload.array('images', 5), createProduct);

router.route('/products/:id')
  .put(upload.array('images', 5), updateProduct)
  .delete(deleteProduct);

router.patch('/products/:id/toggle-featured', toggleFeatured);

// 3. Categories
router.route('/categories')
  .post(upload.single('image'), createCategory);

router.route('/categories/:id')
  .put(upload.single('image'), updateCategory)
  .delete(deleteCategory);

// 4. Orders
router.get('/orders', getAllOrders);
router.put('/orders/:id/status', updateOrderStatus);

// 5. Customers
router.get('/customers', getAllCustomers);
router.patch('/customers/:id/toggle-block', toggleBlockCustomer);

// 6. Coupons
router.route('/coupons')
  .get(getAllCoupons)
  .post(couponRules, validate, createCoupon);

router.delete('/coupons/:id', deleteCoupon);

// 7. Reviews
router.get('/reviews', getAllReviewsForAdmin);
router.patch('/reviews/:id/toggle-approval', toggleReviewApproval);

// 8. Settings
router.get('/settings', getAdminSettings);
router.put('/settings', upload.single('logo'), updateSettings);
router.post('/settings/test-email', sendTestEmail);

// 9. Customer Contact Messages
router.get('/messages', getContactMessages);
router.patch('/messages/:id', updateContactMessageStatus);

module.exports = router;
