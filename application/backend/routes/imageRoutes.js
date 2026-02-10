const express = require('express');
const imageController = require('../controllers/imageController');
const router = express.Router();

// Route to fetch service image details
router.get('/images', imageController.getServiceImages);

// Route to update service image version
router.patch('/images', imageController.updateServiceImage);

module.exports = router;