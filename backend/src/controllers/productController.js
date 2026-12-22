const Product = require('../models/Product');
const Category = require('../models/Category');
const Review = require('../models/Review');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/apiError');
const ApiFeatures = require('../utils/apiFeatures');

// @desc    Get all products with search, filter, sort & pagination
// @route   GET /api/v1/products
// @access  Public
exports.getProducts = asyncHandler(async (req, res) => {
  const resultsPerPage = Number(req.query.limit) || 12;

  // Resolve category slug to category ID if slug provided
  if (req.query.category && !req.query.category.match(/^[0-9a-fA-F]{24}$/)) {
    const categoryDoc = await Category.findOne({ slug: req.query.category });
    if (categoryDoc) {
      req.query.category = categoryDoc._id;
    } else {
      // Category not found
      return res.status(200).json({
        success: true,
        count: 0,
        totalProducts: 0,
        totalPages: 0,
        currentPage: 1,
        products: [],
      });
    }
  }

  // Count total matching documents before pagination
  const countFeatures = new ApiFeatures(Product.find(), req.query)
    .search()
    .filter();
  const totalProducts = await countFeatures.query.countDocuments();

  // Execute actual paginated query
  const apiFeatures = new ApiFeatures(
    Product.find().populate('category', 'name slug'),
    req.query
  )
    .search()
    .filter()
    .sort()
    .paginate(resultsPerPage);

  const products = await apiFeatures.query;
  const currentPage = Number(req.query.page) || 1;
  const totalPages = Math.ceil(totalProducts / resultsPerPage) || 1;

  res.status(200).json({
    success: true,
    count: products.length,
    totalProducts,
    totalPages,
    currentPage,
    products,
  });
});

// @desc    Get single product by slug
// @route   GET /api/v1/products/slug/:slug
// @access  Public
exports.getProductBySlug = asyncHandler(async (req, res, next) => {
  const product = await Product.findOne({ slug: req.params.slug })
    .populate('category', 'name slug description');

  if (!product) {
    return next(new ApiError(`Product not found with slug: ${req.params.slug}`, 404));
  }

  // Fetch approved reviews
  const reviews = await Review.find({
    product: product._id,
    isApproved: true,
  }).sort('-createdAt');

  res.status(200).json({
    success: true,
    product,
    reviews,
  });
});

// @desc    Get single product by ID
// @route   GET /api/v1/products/:id
// @access  Public
exports.getProductById = asyncHandler(async (req, res, next) => {
  const product = await Product.findById(req.params.id)
    .populate('category', 'name slug');

  if (!product) {
    return next(new ApiError('Product not found', 404));
  }

  res.status(200).json({
    success: true,
    product,
  });
});

// @desc    Get featured products
// @route   GET /api/v1/products/featured
// @access  Public
exports.getFeaturedProducts = asyncHandler(async (req, res) => {
  const products = await Product.find({ isFeatured: true, isActive: true })
    .populate('category', 'name slug')
    .limit(8);

  res.status(200).json({
    success: true,
    count: products.length,
    products,
  });
});

// @desc    Get related products by category
// @route   GET /api/v1/products/:id/related
// @access  Public
exports.getRelatedProducts = asyncHandler(async (req, res, next) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    return next(new ApiError('Product not found', 404));
  }

  const related = await Product.find({
    category: product.category,
    _id: { $ne: product._id },
    isActive: true,
  })
    .populate('category', 'name slug')
    .limit(4);

  res.status(200).json({
    success: true,
    count: related.length,
    products: related,
  });
});

// @desc    Get filter metadata (tags, price min/max)
// @route   GET /api/v1/products/filters/meta
// @access  Public
exports.getProductFiltersMeta = asyncHandler(async (req, res) => {
  const categories = await Category.find({ isActive: true }).select('name slug');

  const priceStats = await Product.aggregate([
    { $match: { isActive: true } },
    {
      $group: {
        _id: null,
        minPrice: { $min: '$price' },
        maxPrice: { $max: '$price' },
      },
    },
  ]);

  const tags = await Product.distinct('tags', { isActive: true });

  res.status(200).json({
    success: true,
    categories,
    tags,
    priceRange: {
      min: priceStats[0]?.minPrice || 0,
      max: priceStats[0]?.maxPrice || 1500,
    },
  });
});
