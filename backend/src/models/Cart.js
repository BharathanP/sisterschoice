const mongoose = require('mongoose');

const cartItemSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true,
  },
  variantSku: {
    type: String,
    required: true,
  },
  weight: {
    type: String,
    required: true,
  },
  price: {
    type: Number,
    required: true,
  },
  quantity: {
    type: Number,
    required: true,
    min: 1,
    default: 1,
  },
});

const cartSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      index: true,
    },
    guestId: {
      type: String,
      index: true,
    },
    items: [cartItemSchema],
    appliedCoupon: {
      code: String,
      discountType: { type: String, enum: ['percentage', 'flat'] },
      discountValue: Number,
      discountAmount: { type: Number, default: 0 },
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Virtual for subtotal
cartSchema.virtual('subtotal').get(function () {
  if (!this.items) return 0;
  return this.items.reduce((acc, item) => acc + item.price * item.quantity, 0);
});

// Virtual for total amount after discount
cartSchema.virtual('total').get(function () {
  const subtotal = this.subtotal;
  const discount = (this.appliedCoupon && this.appliedCoupon.discountAmount) || 0;
  return Math.max(0, subtotal - discount);
});

module.exports = mongoose.model('Cart', cartSchema);
