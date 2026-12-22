const multer = require('multer');
const cloudinary = require('cloudinary').v2;
const ApiError = require('../utils/apiError');

// Configure Cloudinary
if (process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
}

// Multer in-memory storage for streaming directly to Cloudinary or base64 conversion
const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new ApiError('Only image files (jpeg, jpg, png, webp) are allowed!', 400), false);
  }
};

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB max
  fileFilter,
});

// Helper to upload a buffer to Cloudinary with fallback to data URL
const uploadToCloudinary = (fileBuffer, folder = 'sisterschoice') => {
  return new Promise((resolve, reject) => {
    // If real Cloudinary keys aren't set, return mock/data URL
    if (
      !process.env.CLOUDINARY_API_KEY ||
      process.env.CLOUDINARY_API_KEY === '123456789012345'
    ) {
      const base64 = fileBuffer.toString('base64');
      return resolve({
        secure_url: `data:image/jpeg;base64,${base64}`,
        public_id: `mock_${Date.now()}`,
      });
    }

    const uploadStream = cloudinary.uploader.upload_stream(
      { folder, resource_type: 'image' },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );

    uploadStream.end(fileBuffer);
  });
};

module.exports = {
  upload,
  uploadToCloudinary,
};
