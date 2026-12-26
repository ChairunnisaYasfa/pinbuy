const express = require('express');
const { searchStoresHandler } = require('../controllers/storeController');

const router = express.Router();

router.get('/search', searchStoresHandler);

module.exports = router;
