const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const authController = require('../controllers/authController');
const auth = require('../middleware/auth');

// Health check endpoint
router.get('/health', (req, res) => {
  const dbStatus = mongoose.connection.readyState;
  const dbStatusText = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting'
  };
  
  res.json({
    status: 'ok',
    mongodb: {
      connected: dbStatus === 1,
      status: dbStatusText[dbStatus] || 'unknown'
    },
    message: dbStatus === 1 
      ? 'Backend and database are ready!' 
      : 'Backend is running but MongoDB is not connected. Please check your MongoDB connection.'
  });
});

// Simple protected endpoint to validate token after login
router.get('/me', auth, (req, res) => {
  res.json({ ok: true, userId: req.user.id });
});

router.post('/register', authController.register);
router.post('/login', authController.login);

module.exports = router;
