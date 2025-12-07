const app = require('./app');
const mongoose = require('mongoose');
require('dotenv').config();

const PORT = process.env.PORT || 5000;

// Start server even if MongoDB connection fails (for testing)
const startServer = () => {
  app.listen(PORT, () => {
    console.log(`✅ Server running on port ${PORT}`);
    console.log(`📡 API available at http://localhost:${PORT}/api`);
  });
};

// Connect to MongoDB
if (process.env.MONGODB_URI) {
  mongoose.connect(process.env.MONGODB_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  }).then(() => {
    console.log('✅ MongoDB connected successfully');
    console.log('📊 Database:', mongoose.connection.db.databaseName);
    startServer();
  }).catch(err => {
    console.error('❌ MongoDB connection error:', err.message);
    console.log('\n⚠️  IMPORTANT: Server will start but database operations will fail!');
    console.log('🔍 Check:');
    console.log('   1. MongoDB Atlas IP whitelist (add 0.0.0.0/0 for testing)');
    console.log('   2. MongoDB connection string in .env file');
    console.log('   3. Internet connection (for Atlas)');
    console.log('\n⚠️  Starting server without MongoDB connection...');
    startServer();
  });
} else {
  console.warn('⚠️  MONGODB_URI not set in .env file');
  console.log('⚠️  Starting server without MongoDB...');
  startServer();
}



