const imageService = require('../services/imageService');

/**
 * Controller to fetch service image details.
 * @param {Object} req - Express request object.
 * @param {Object} res - Express response object.
 */
const getServiceImages = async (req, res) => {
  try {
    const { namespace } = req.query;
    const images = await imageService.fetchServiceImages(namespace);
    res.status(200).json(images);
  } catch (error) {
    res.status(500).json({
      message: 'Failed to fetch service images.',
      error: error.message,
    });
  }
};

/**
 * Controller to update service image version.
 * @param {Object} req - Express request object.
 * @param {Object} res - Express response object.
 */
const updateServiceImage = async (req, res) => {
  try {
    const { namespace, serviceName, newImage } = req.body;
    const result = await imageService.updateServiceImage(namespace, serviceName, newImage);
    res.status(200).json({
      message: 'Service image updated successfully.',
      result,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Failed to update service image.',
      error: error.message,
    });
  }
};

module.exports = {
  getServiceImages,
  updateServiceImage,
};