const mongoose = require('mongoose');

const variantSchema = new mongoose.Schema({
  sku: { type: String, required: true },
  weight: { type: String, required: true }, // e.g. "250g", "500g", "1kg"
  price: { type: Number, required: true, min: 0 },
  mrp: { type: Number, required: true, min: 0 },
  stock: { type: Number, required: true, default: 0, min: 0 },
  isDefault: { type: Boolean, default: false },
});

const productImageSchema = new mongoose.Schema({
  url: { type: String, required: true },
  public_id: { type: String, default: '' },
  alt: { type: String, default: '' },
  isPrimary: { type: Boolean, default: false },
});

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please provide product name'],
      trim: true,
      maxlength: [120, 'Name cannot exceed 120 characters'],
    },
    tamilName: {
      type: String,
      trim: true,
      default: '',
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
      index: true,
    },
    shortDescription: {
      type: String,
      trim: true,
      maxlength: [250, 'Short description cannot exceed 250 characters'],
    },
    description: {
      type: String,
      required: [true, 'Please provide product description'],
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Product must belong to a category'],
    },
    images: {
      type: [productImageSchema],
      validate: [val => val.length > 0, 'Please provide at least one product image'],
    },
    price: {
      type: Number,
      required: true,
      min: 0,
      index: true,
    },
    mrp: {
      type: Number,
      required: true,
      min: 0,
    },
    variants: {
      type: [variantSchema],
      validate: [val => val.length > 0, 'Please provide at least one variant'],
    },
    ingredients: [{ type: String, trim: true }],
    healthBenefits: [{ type: String, trim: true }],
    shelfLife: {
      type: String,
      default: '30 days from packaging',
    },
    tags: [{ type: String, trim: true, index: true }], // e.g. 'sugar-free', 'jaggery-based', 'gluten-free', 'vegan'
    rating: {
      type: Number,
      default: 5.0,
      min: 1,
      max: 5,
    },
    numReviews: {
      type: Number,
      default: 0,
      min: 0,
    },
    isFeatured: {
      type: Boolean,
      default: false,
      index: true,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    storageInstructions: {
      type: String,
      default: 'Store in an airtight container in a cool, dry place away from direct sunlight.',
    },
    metaTitle: { type: String, trim: true },
    metaDescription: { type: String, trim: true },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Virtual for overall stock
productSchema.virtual('totalStock').get(function () {
  if (!this.variants) return 0;
  return this.variants.reduce((acc, curr) => acc + (curr.stock || 0), 0);
});

// Text index for search
productSchema.index({
  name: 'text',
  tamilName: 'text',
  shortDescription: 'text',
  description: 'text',
  tags: 'text',
});

module.exports = mongoose.model('Product', productSchema);
