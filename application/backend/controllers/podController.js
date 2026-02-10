const podService = require('../services/podService');

/**
 * Controller to fetch Kubernetes pod details.
 * @param {Object} req - Express request object.
 * @param {Object} res - Express response object.
 */
const getPods = async (req, res) => {
  try {
    const { namespace, labelSelector } = req.query;
    const pods = await podService.fetchPods(namespace, labelSelector);
    res.status(200).json(pods);
  } catch (error) {
    res.status(500).json({
      message: 'Failed to fetch pods.',
      error: error.message,
    });
  }
};

module.exports = {
  getPods,
};