const express = require('express');
const protect = require('../middleware/auth');
const { createTask, getTasksByProject, getTaskById, updateTask, deleteTask } = require('../controllers/taskController');

const router = express.Router();

router.post('/', protect, createTask);
router.get('/project/:projectId', protect, getTasksByProject);
router.get('/:id', protect, getTaskById);
router.put('/:id', protect, updateTask);
router.delete('/:id', protect, deleteTask);

module.exports = router;