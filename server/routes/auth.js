const express = require('express');
const router = express.Router();
const User = require('../models/User');

// Simple Login (No JWT for prototype, just verify and return user)
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    
    // In a real app we'd hash passwords and use JWT
    const user = await User.findOne({ username, password });
    
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }
    
    // Return user info (excluding password)
    res.json({
      _id: user._id,
      username: user.username,
      role: user.role
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
