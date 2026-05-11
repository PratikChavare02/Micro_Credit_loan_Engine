const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User } = require('../models');
const responseWrapper = require('../utils/responseWrapper');

const register = async (req, res, next) => {
  try {
    const { name, email, username, password, role } = req.body;

    const userRole = role || 'USER';

    // Check if user exists
    const existingUser = await User.findOne({ where: { username } });
    if (existingUser) {
      return res.status(400).json(responseWrapper.error('Username already exists', 400));
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create user
    const newUser = await User.create({
      name,
      email,
      username,
      password: hashedPassword,
      role: userRole
    });

    res.status(201).json(responseWrapper.success('User registered successfully', {
      user: { id: newUser.id, username: newUser.username, role: newUser.role }
    }));
  } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const { username, password } = req.body;

    // Find user
    const user = await User.findOne({ where: { username } });

    if (!user) {
      return res.status(400).json(responseWrapper.error('Invalid credentials', 400));
    }

    // Check password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json(responseWrapper.error('Invalid credentials', 400));
    }

    // Create token
    const payload = {
      id: user.id,
      username: user.username,
      role: user.role,
      name: user.name
    };

    const token = jwt.sign(payload, process.env.JWT_SECRET || 'fallback_secret_key', {
      expiresIn: '24h'
    });

    res.json(responseWrapper.success('Login successful', { token, user: payload }));
  } catch (error) {
    next(error);
  }
};

module.exports = { register, login };
