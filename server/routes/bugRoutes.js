const express = require('express');
const {
  getBugs,
  getBugById,
  createBug,
  updateBug,
  deleteBug,
} = require('../controllers/bugController');

const router = express.Router();

router.get('/', getBugs);
router.get('/:id', getBugById);
router.post('/', createBug);
router.patch('/:id', updateBug);
router.delete('/:id', deleteBug);

module.exports = router;