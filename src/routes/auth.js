const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { queryGet, queryRun } = require('../db');

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'recipe-recommendation-secret-key-1234';

// Helper to validate email format
const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Helper to validate phone format (digits, optional +, space, dash, parentheses, min 7 digits)
const isValidPhone = (phone) => {
  const cleaned = phone.replace(/[\s\-()]/g, '');
  const phoneRegex = /^\+?[0-9]{7,15}$/;
  return phoneRegex.test(cleaned);
};

// Helper to validate password (min 8 characters, at least one letter and one number)
const isValidPassword = (password) => {
  if (password.length < 8) return false;
  const hasLetter = /[a-zA-Z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  return hasLetter && hasNumber;
};

// Helper to validate name (non-empty, standard characters)
const isValidName = (name) => {
  return typeof name === 'string' && name.trim().length >= 1 && name.trim().length <= 50;
};

// Registration Endpoint
router.post('/register', async (req, res) => {
  const { first_name, last_name, email, phone_number, password } = req.body;

  // Validate inputs
  if (!first_name || !last_name || !email || !phone_number || !password) {
    return res.status(400).json({ error: 'All fields are required.' });
  }

  const fName = first_name.trim();
  const lName = last_name.trim();
  const mail = email.trim().toLowerCase();
  const phone = phone_number.trim();

  if (!isValidName(fName) || !isValidName(lName)) {
    return res.status(400).json({ error: 'First name and last name must be valid strings between 1 and 50 characters.' });
  }

  if (!isValidEmail(mail)) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }

  if (!isValidPhone(phone)) {
    return res.status(400).json({ error: 'Please enter a valid phone number (7 to 15 digits).' });
  }

  if (!isValidPassword(password)) {
    return res.status(400).json({ error: 'Password must be at least 8 characters long and contain at least one letter and one number.' });
  }

  try {
    // Check if user already exists
    const existingUser = await queryGet('SELECT id FROM users WHERE email = ?', [mail]);
    if (existingUser) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 10);

    // Insert user
    const result = await queryRun(
      'INSERT INTO users (first_name, last_name, email, phone_number, password_hash) VALUES (?, ?, ?, ?, ?)',
      [fName, lName, mail, phone, passwordHash]
    );

    // Generate JWT and set cookie to log the user in immediately
    const token = jwt.sign({ userId: result.id }, JWT_SECRET, { expiresIn: '24h' });

    res.cookie('token', token, {
      httpOnly: true,
      secure: false, // Set to true if running over HTTPS in production
      sameSite: 'lax',
      maxAge: 24 * 60 * 60 * 1000 // 1 day
    });

    return res.status(201).json({
      message: 'Registration successful!',
      user: {
        id: result.id,
        first_name: fName,
        last_name: lName,
        email: mail,
        phone_number: phone
      }
    });

  } catch (error) {
    console.error('Registration error:', error);
    return res.status(500).json({ error: 'An internal server error occurred. Please try again later.' });
  }
});

// Login Endpoint
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  const mail = email.trim().toLowerCase();

  if (!isValidEmail(mail)) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }

  try {
    // Get user from database
    const user = await queryGet('SELECT * FROM users WHERE email = ?', [mail]);
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    // Compare password
    const isPasswordCorrect = await bcrypt.compare(password, user.password_hash);
    if (!isPasswordCorrect) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    // Generate JWT and set cookie
    const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '24h' });

    res.cookie('token', token, {
      httpOnly: true,
      secure: false,
      sameSite: 'lax',
      maxAge: 24 * 60 * 60 * 1000 // 1 day
    });

    return res.status(200).json({
      message: 'Login successful!',
      user: {
        id: user.id,
        first_name: user.first_name,
        last_name: user.last_name,
        email: user.email,
        phone_number: user.phone_number
      }
    });

  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ error: 'An internal server error occurred. Please try again later.' });
  }
});

// Logout Endpoint
router.post('/logout', (req, res) => {
  res.clearCookie('token');
  return res.status(200).json({ message: 'Logged out successfully.' });
});

// Current User State Endpoint
router.get('/me', async (req, res) => {
  const token = req.cookies.token;

  if (!token) {
    return res.status(200).json({ user: null }); // Not logged in is a valid state, return null instead of 401
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await queryGet('SELECT id, first_name, last_name, email, phone_number FROM users WHERE id = ?', [decoded.userId]);

    if (!user) {
      res.clearCookie('token');
      return res.status(200).json({ user: null });
    }

    return res.status(200).json({ user });
  } catch (error) {
    res.clearCookie('token');
    return res.status(200).json({ user: null });
  }
});

module.exports = router;
