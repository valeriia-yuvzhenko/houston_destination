const express = require('express');
const multer = require('multer');
const sshController = require('../controllers/sshController');
const router = express.Router();

// Multer configuration
const storage = multer.diskStorage({
  destination: 'temp/',
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  },
});

const fileFilter = (req, file, cb) => {
  const allowedExtensions = ['.pem', '.pub'];
  const ext = require('path').extname(file.originalname);
  if (allowedExtensions.includes(ext)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only .pem and .pub files are allowed.'));
  }
};

const upload = multer({ storage, fileFilter });

// Routes
router.post('/upload', upload.single('sshKey'), sshController.uploadSSHKey);

module.exports = router;