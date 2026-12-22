const Category = require('../models/Category');
const Product = require('../models/Product');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/apiError');

// @desc    Get all active categories
// @route   GET /api/v1/categories
// @access  Public
exports.getCategories = asyncHandler(async (req, res) => {
  const categories = await Category.find({ isActive: true }).sort('order');

  // Count active products in each category
  const categoriesWithCount = await Promise.resolve(
    Promise.all(
      categories.map(async (cat) => {
        const productCount = await Product.countDocuments({
          category: cat._id,
          isActive: true,
        });
        return {
          ...cat.toObject(),
          productCount,
        };
      })
    )
  );

  res.status(200).json({
    success: true,
    count: categoriesWithCount.length,
    categories: categoriesWithCount,
  });
});

// @desc    Get single category by slug
// @route   GET /api/v1/categories/:slug
// @access  Public
exports.getCategoryBySlug = asyncHandler(async (req, res, next) => {
  const category = await Category.findOne({ slug: req.params.slug, isActive: true });

  if (!category) {
    return next(new ApiError(`Category not found: ${req.params.slug}`, 404));
  }

  const productCount = await Product.countDocuments({
    category: category._id,
    isActive: true,
  });

  res.status(200).json({
    success: true,
    category: {
      ...category.toObject(),
      productCount,
    },
  });
});
