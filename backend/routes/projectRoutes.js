const express = require('express');
const protect = require('../middleware/auth');
const { createProject, getProjects, getProjectById, addMember } = require('../controllers/projectController');

const router = express.Router();

router.post('/', protect, createProject);
router.get('/', protect, getProjects);
router.get('/:id', protect, getProjectById);
router.post('/add-member', protect, addMember);

module.exports = router;