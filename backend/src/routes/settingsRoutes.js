const express = require('express');
const router = express.Router();
const {
  getPublicSettings,
  checkPincode,
  getBanners,
} = require('../controllers/settingsController');

router.get('/', getPublicSettings);
router.get('/banners', getBanners);
router.get('/check-pincode/:pincode', checkPincode);

module.exports = router;
