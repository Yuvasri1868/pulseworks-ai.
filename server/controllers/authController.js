const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { COOKIE_OPTS } = require('../config/constants');

const sign = (u) =>
  jwt.sign({ id: u._id, role: u.role }, process.env.JWT_SECRET, { expiresIn: '7d' });

const publicUser = (u) => ({ id: u._id, name: u.name, email: u.email, role: u.role });

exports.signup = async (req, res) => {
  const { name, email, password } = req.body; // role is never read from the body
  if (!name || !email || !password)
    return res.status(400).json({ message: 'Name, email and password are required' });
  if (password.length < 6)
    return res.status(400).json({ message: 'Password must be at least 6 characters' });
  if (await User.findOne({ email: email.toLowerCase() }))
    return res.status(400).json({ message: 'Email already registered' });

  const user = await User.create({ name, email, password });
  const token = sign(user);
  res.cookie('token', token, COOKIE_OPTS).status(201).json({ token, user: publicUser(user) });
};

exports.login = async (req, res) => {
  const { email, password } = req.body;
  const user = email ? await User.findOne({ email: email.toLowerCase() }).select('+password') : null;
  if (!user || !password || !(await user.matchPassword(password)))
    return res.status(401).json({ message: 'Invalid email or password' });
  const token = sign(user);
  res.cookie('token', token, COOKIE_OPTS).json({ token, user: publicUser(user) });
};

exports.logout = (req, res) => {
  res.clearCookie('token').json({ message: 'Logged out' });
};

exports.me = async (req, res) => {
  const user = await User.findById(req.user.id);
  if (!user) return res.status(401).json({ message: 'User no longer exists' });
  res.json({ user: publicUser(user) });
};
