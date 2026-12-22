const mongoose = require('mongoose');

const settingsSchema = new mongoose.Schema(
  {
    storeName: {
      type: String,
      default: 'Sisters Choice Laddus',
    },
    tagline: {
      type: String,
      default: 'Pure. Natural. Made with love.',
    },
    tamilTagline: {
      type: String,
      default: 'தூய்மை. இயற்கை. அன்போடு தயாரிக்கப்பட்டது.',
    },
    logoUrl: {
      type: String,
      default: '',
    },
    logo: {
      url: { type: String, default: '' },
      public_id: { type: String, default: '' },
    },
    email: {
      type: String,
      default: 'sisterschoice2026@gmail.com',
    },
    adminEmail: {
      type: String,
      default: 'sisterschoice2026@gmail.com',
      trim: true,
    },
    mailConfig: {
      smtpHost: { type: String, default: '', trim: true },
      smtpPort: { type: Number, default: 587 },
      smtpUser: { type: String, default: '', trim: true },
      smtpPass: { type: String, default: '', select: false },
      fromName: { type: String, default: '', trim: true },
      fromEmail: { type: String, default: 'sisterschoice2026@gmail.com', trim: true },
    },
    phone: {
      type: String,
      default: '8220864972',
    },
    whatsappNumber: {
      type: String,
      default: '918220864972',
    },
    address: {
      street: { type: String, default: '107 abdulkalam street avaniyapuram' },
      city: { type: String, default: 'Madurai' },
      state: { type: String, default: 'Tamil Nadu' },
      pincode: { type: String, default: '625003' },
      country: { type: String, default: 'India' },
    },
    socialLinks: {
      instagram: { type: String, default: 'https://www.instagram.com/sisters_choice2026?lqvp=MWh0c2Nzb3lwYWZ5NQ==' },
      facebook: { type: String, default: 'https://facebook.com/sisterschoiceladdus' },
      youtube: { type: String, default: 'https://youtube.com/@sisterschoiceladdus' },
    },
    deliveryCharges: {
      type: Number,
      default: 49,
    },
    freeShippingThreshold: {
      type: Number,
      default: 499,
    },
    codAvailable: {
      type: Boolean,
      default: true,
    },
    codExtraCharge: {
      type: Number,
      default: 0,
    },
    announcementBar: {
      text: {
        type: String,
        default: '🌾 Handcrafted Fresh Millet Laddus | Free Shipping Above ₹499!',
      },
      isActive: {
        type: Boolean,
        default: true,
      },
    },
    serviceablePincodes: [
      {
        type: String,
      },
    ],
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Settings', settingsSchema);
