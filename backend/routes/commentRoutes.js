const express = require('express');
const protect = require('../middleware/auth');
const { addComment, getCommentsByTask } = require('../controllers/commentController');

const router = express.Router();

router.post('/', protect, addComment);
router.get('/task/:taskId', protect, getCommentsByTask);

module.exports = router;