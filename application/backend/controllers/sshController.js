const sshService = require('../services/sshService');

/**
 * Controller to handle SSH key upload.
 * @param {Object} req - Express request object.
 * @param {Object} res - Express response object.
 */
const uploadSSHKey = async (req, res) => {
  try {
    const filePath = await sshService.storeSSHKey(req.file);
    res.status(200).json({
      message: 'SSH key uploaded successfully.',
      filePath,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Failed to upload SSH key.',
      error: error.message,
    });
  }
};

module.exports = {
  uploadSSHKey,
};