const fs = require('fs');
const path = require('path');

const storagePath = process.env.SSH_KEY_STORAGE_PATH || './storage/ssh_keys';
if (!fs.existsSync(storagePath)) {
  fs.mkdirSync(storagePath, { recursive: true });
}

/**
 * Service to store SSH key securely.
 * @param {Object} file - Uploaded file object from multer.
 * @returns {string} - Path of the stored file.
 */
const storeSSHKey = (file) => {
  return new Promise((resolve, reject) => {
    if (!file) {
      return reject(new Error('No file provided.'));
    }

    const allowedExtensions = ['.pem', '.pub'];
    const ext = path.extname(file.originalname);

    if (!allowedExtensions.includes(ext)) {
      return reject(new Error('Invalid file type. Only .pem and .pub files are allowed.'));
    }

    const filePath = path.join(storagePath, `${Date.now()}-${file.originalname}`);

    fs.rename(file.path, filePath, (err) => {
      if (err) {
        return reject(new Error('Failed to store SSH key.'));
      }
      resolve(filePath);
    });
  });
};

module.exports = {
  storeSSHKey,
};