const Comment = require('../models/Comment');
const Task = require('../models/Task');

const addComment = async (req, res) => {
  try {
    const { text, taskId } = req.body;

    const comment = await Comment.create({
      text,
      task: taskId,
      author: req.user.id
    });

    const populatedComment = await comment.populate('author', 'name email');

    const task = await Task.findById(taskId);
    req.io.to(task.project.toString()).emit('comment-added', populatedComment);

    res.status(201).json(populatedComment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getCommentsByTask = async (req, res) => {
  try {
    const comments = await Comment.find({ task: req.params.taskId })
      .populate('author', 'name email')
      .sort({ createdAt: 1 });

    res.json(comments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { addComment, getCommentsByTask };