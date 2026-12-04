// Must be registered last
module.exports = (err, req, res, next) => {
  if (err.code === 'LIMIT_FILE_SIZE')
    return res.status(400).json({ message: 'File exceeds 5 MB' });
  if (err.name === 'ValidationError') {
    const first = Object.values(err.errors || {})[0];
    return res.status(400).json({ message: first ? first.message : err.message });
  }
  if (err.name === 'CastError') return res.status(404).json({ message: 'Resource not found' });
  if (err.code === 11000) return res.status(400).json({ message: 'Email already registered' });
  if (!err.status) console.error(err);
  res.status(err.status || 500).json({ message: err.message || 'Server error' });
};
