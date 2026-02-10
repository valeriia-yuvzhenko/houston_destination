const express = require('express');
const podController = require('../controllers/podController');
const router = express.Router();

// Route to fetch pod details
router.get('/pods', podController.getPods);

module.exports = router;