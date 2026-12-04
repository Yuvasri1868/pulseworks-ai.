const multer = require('multer');
const path = require('path');
const crypto = require('crypto');
const { MAX_FILE_SIZE, ALLOWED_MIME } = require('../config/constants');

const storage = multer.diskStorage({
  destination: path.join(__dirname, '../uploads'),
  filename: (req, file, cb) =>
    cb(null, crypto.randomUUID() + path.extname(file.originalname).toLowerCase()),
});

module.exports = multer({
  storage,
  limits: { fileSize: MAX_FILE_SIZE },
  fileFilter: (req, file, cb) => {
    if (ALLOWED_MIME.includes(file.mimetype)) return cb(null, true);
    const err = new Error('Only PNG / JPG files are allowed');
    err.status = 400;
    cb(err);
  },
});
