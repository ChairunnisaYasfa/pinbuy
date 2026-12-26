const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const {
  getWishlist,
  createItem,
  syncItems,
  updateItem,
  deleteItem,
} = require('../controllers/wishlistController');

const router = express.Router();

router.use(authMiddleware);

router.get('/', getWishlist);
router.post('/', createItem);
router.post('/sync', syncItems);
router.patch('/:id', updateItem);
router.delete('/:id', deleteItem);

module.exports = router;
