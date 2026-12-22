const path = require('path');
const dotenv = require('dotenv');

// Load environment variables from backend/.env
dotenv.config({ path: path.join(__dirname, '../../.env') });

const connectDB = require('../config/db');

// Models
const User = require('../models/User');
const Category = require('../models/Category');
const Product = require('../models/Product');
const Coupon = require('../models/Coupon');
const Banner = require('../models/Banner');
const Settings = require('../models/Settings');
const Review = require('../models/Review');
const Cart = require('../models/Cart');
const Order = require('../models/Order');
const Wishlist = require('../models/Wishlist');

// Data
const categoriesData = require('./categories.data');
const usersData = require('./users.data');
const productsData = require('./products.data');
const couponsData = require('./coupons.data');
const bannersData = require('./banners.data');
const settingsData = require('./settings.data');

const seedAllData = async () => {
  try {
    await connectDB();
    console.log('🌱 Starting database seeding process...');

    // 1. Clear existing collections
    await User.deleteMany();
    await Category.deleteMany();
    await Product.deleteMany();
    await Coupon.deleteMany();
    await Banner.deleteMany();
    await Settings.deleteMany();
    await Review.deleteMany();
    await Cart.deleteMany();
    await Order.deleteMany();
    await Wishlist.deleteMany();

    console.log('🧹 Cleared all existing database collections.');

    // 2. Insert Categories
    const createdCategories = await Category.insertMany(categoriesData);
    console.log(`✅ Seeded ${createdCategories.length} categories.`);

    const categoryMap = {};
    createdCategories.forEach(cat => {
      categoryMap[cat.slug] = cat._id;
    });

    // 3. Insert Users (use loop so User.pre('save') hashes passwords)
    const createdUsers = [];
    for (const userData of usersData) {
      const user = new User(userData);
      await user.save();
      createdUsers.push(user);
    }
    console.log(`✅ Seeded ${createdUsers.length} users (Admin & Customer).`);

    const customerUser = createdUsers.find(u => u.role === 'user');

    // 4. Insert Products with mapped category IDs
    const preparedProducts = productsData.map(p => {
      const categoryId = categoryMap[p.categorySlug] || createdCategories[0]._id;
      const { categorySlug, ...rest } = p;
      return {
        ...rest,
        category: categoryId,
      };
    });

    const createdProducts = await Product.insertMany(preparedProducts);
    console.log(`✅ Seeded ${createdProducts.length} handcrafted products.`);

    // 5. Insert Coupons
    await Coupon.insertMany(couponsData);
    console.log(`✅ Seeded ${couponsData.length} promotional coupons.`);

    // 6. Insert Banners
    await Banner.insertMany(bannersData);
    console.log(`✅ Seeded ${bannersData.length} promotional banners.`);

    // 7. Insert Store Settings
    await Settings.create(settingsData);
    console.log('✅ Seeded store business settings & shipping thresholds.');

    // 8. Add sample reviews for featured items
    if (customerUser && createdProducts.length > 0) {
      const ragiProduct = createdProducts.find(p => p.slug === 'ragi-finger-millet-laddu');
      const kambuProduct = createdProducts.find(p => p.slug === 'kambu-pearl-millet-laddu');

      if (ragiProduct) {
        await Review.create({
          product: ragiProduct._id,
          user: customerUser._id,
          name: customerUser.name,
          rating: 5,
          title: 'Unbelievably soft and aromatic!',
          comment: 'The aroma of pure ghee and cardamom is heavenly. You can truly taste the difference of country jaggery instead of sugar. My children ask for these every single evening!',
          isVerifiedPurchase: true,
          isApproved: true,
        });
      }

      if (kambuProduct) {
        await Review.create({
          product: kambuProduct._id,
          user: customerUser._id,
          name: customerUser.name,
          rating: 5,
          title: 'Wholesome and melt-in-mouth delicious!',
          comment: 'Best traditional Kambu laddus we have ordered online. Roasted with pure desi ghee and native jaggery, so authentic and nutritious.',
          isVerifiedPurchase: true,
          isApproved: true,
        });
      }
      console.log('✅ Seeded initial customer reviews.');
    }

    console.log('\n🎉 ALL SEED DATA SUCCESSFULLY IMPORTED FOR SISTERS CHOICE LADDUS!');
    console.log('------------------------------------------------------------');
    console.log('🔑 Admin Login: admin@sisterschoice.com | Admin@12345');
    console.log('🔑 Customer Login: customer@sisterschoice.com | Customer@12345');
    console.log('------------------------------------------------------------\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed with error:', error);
    process.exit(1);
  }
};

const destroyData = async () => {
  try {
    await connectDB();
    await User.deleteMany();
    await Category.deleteMany();
    await Product.deleteMany();
    await Coupon.deleteMany();
    await Banner.deleteMany();
    await Settings.deleteMany();
    await Review.deleteMany();
    await Cart.deleteMany();
    await Order.deleteMany();
    await Wishlist.deleteMany();

    console.log('🗑️ All database data destroyed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error destroying data:', error);
    process.exit(1);
  }
};

if (process.argv[2] === '-d') {
  destroyData();
} else {
  seedAllData();
}
