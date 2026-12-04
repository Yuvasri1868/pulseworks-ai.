const User = require('../models/User');

exports.listUsers = async (req, res) => {
  const page = Math.max(+req.query.page || 1, 1);
  const limit = Math.min(Math.max(+req.query.limit || 10, 1), 100);
  const [users, total] = await Promise.all([
    User.find().sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    User.countDocuments(),
  ]);
  res.json({ users, page, limit, total, pages: Math.ceil(total / limit) });
};
