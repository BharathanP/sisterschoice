const path = require('path');
const dotenv = require('dotenv');

// Load env vars
dotenv.config({ path: path.join(__dirname, '../.env') });

const app = require('./app');
const connectDB = require('./config/db');

const PORT = process.env.PORT || 5000;
const HOST = '0.0.0.0';
let server;

const startServer = async () => {
  await connectDB();
  server = app.listen(PORT, HOST, () => {
    console.log(`🌾 Sisters Choice Laddus Server running in ${process.env.NODE_ENV || 'development'} mode on ${HOST}:${PORT}`);
    console.log(`📍 Health Check: http://${HOST}:${PORT}/api/v1/health`);
  });
};

startServer().catch((error) => {
  console.error(`❌ Backend startup failed: ${error.message}`);
  process.exit(1);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  console.error(`❌ Unhandled Rejection Error: ${err.message}`);
  if (server) {
    server.close(() => process.exit(1));
  } else {
    process.exit(1);
  }
});
