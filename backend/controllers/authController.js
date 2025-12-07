const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const User = require('../models/User');
const { secret } = require('../config/jwt');

exports.register = async (req, res) => {
  try {
    // Check if MongoDB is connected
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ error: 'Database not connected. Please check MongoDB connection.' });
    }

    console.log('📥 Registration request received:', JSON.stringify(req.body, null, 2));
    const { name, email, collegeId, phoneNumber, password } = req.body;
    
    // Validate required fields
    if (!name || !email || !collegeId || !phoneNumber || !password) {
      const missing = [];
      if (!name) missing.push('name');
      if (!email) missing.push('email');
      if (!collegeId) missing.push('collegeId');
      if (!phoneNumber) missing.push('phoneNumber');
      if (!password) missing.push('password');
      console.log('❌ Missing fields:', missing);
      return res.status(400).json({ error: `Missing required fields: ${missing.join(', ')}` });
    }

    // Normalize email: trim whitespace and convert to lowercase
    const normalizedEmail = email.trim().toLowerCase();
    
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) return res.status(400).json({ error: 'Email already registered.' });
    
    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email: normalizedEmail, collegeId, phoneNumber, password: hashed });
    console.log('✅ User registered:', normalizedEmail);
    res.json({ message: 'Registered!' });
  } catch (err) {
    console.error('Registration error:', err);
    
    // Handle MongoDB errors specifically
    if (err.name === 'MongoServerError' && err.code === 11000) {
      return res.status(400).json({ error: 'Email already registered.' });
    }
    
    if (err.name === 'ValidationError') {
      return res.status(400).json({ error: err.message });
    }
    
    res.status(500).json({ error: err.message || 'Registration failed. Please try again.' });
  }
};

exports.login = async (req, res) => {
  try {
    // Check if MongoDB is connected
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ error: 'Database not connected. Please check MongoDB connection.' });
    }

    console.log('📥 Login request received:', JSON.stringify(req.body, null, 2));
    const { email, password } = req.body;
    
    // Validate required fields
    if (!email || !password) {
      const missing = [];
      if (!email) missing.push('email');
      if (!password) missing.push('password');
      console.log('❌ Missing fields:', missing);
      return res.status(400).json({ error: `Missing required fields: ${missing.join(', ')}` });
    }

    // Normalize email: trim whitespace and convert to lowercase (same as registration)
    const normalizedEmail = email.trim().toLowerCase();
    
    console.log('🔍 Login attempt for:', normalizedEmail);
    // Use case-insensitive email search to handle existing users
    const user = await User.findOne({ 
      email: { $regex: new RegExp(`^${normalizedEmail}$`, 'i') } 
    });
    
    if (!user) {
      console.log('❌ User not found:', normalizedEmail);
      return res.status(400).json({ error: 'Invalid credentials.' });
    }
    
    console.log('✅ User found, checking password...');
    const match = await bcrypt.compare(password, user.password);
    
    if (!match) {
      console.log('❌ Password mismatch for:', normalizedEmail);
      return res.status(400).json({ error: 'Invalid credentials.' });
    }
    
    console.log('✅ Login successful for:', normalizedEmail);
    const token = jwt.sign({ id: user._id }, secret, { expiresIn: '7d' });
    res.json({
      token,
      user: { name: user.name, email: user.email, collegeId: user.collegeId, phoneNumber: user.phoneNumber, isAdmin: user.isAdmin },
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: err.message || 'Login failed. Please try again.' });
  }
};
