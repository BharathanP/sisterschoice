const mongoose = require('mongoose');

const bannerSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    subtitle: {
      type: String,
      trim: true,
    },
    badgeText: {
      type: String,
      default: 'Handcrafted With Love',
    },
    link: {
      type: String,
      default: '/shop',
    },
    buttonText: {
      type: String,
      default: 'Shop Fresh Now',
    },
    image: {
      url: { type: String, required: true },
      public_id: { type: String, default: '' },
    },
    mobileImage: {
      url: { type: String, default: '' },
      public_id: { type: String, default: '' },
    },
    bgColor: {
      type: String,
      default: '#FAF6EE',
    },
    textColor: {
      type: String,
      default: '#3A522E',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    order: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Banner', bannerSchema);
