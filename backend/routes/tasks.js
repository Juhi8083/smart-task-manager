const express = require('express');
const { body } = require('express-validator');
const {
  getTasks, createTask, updateTask, deleteTask, reorderTasks
} = require('../controllers/taskController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.get('/', getTasks);

router.post('/', [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('status').optional().isIn(['todo', 'inprogress', 'done']),
  body('priority').optional().isIn(['low', 'medium', 'high'])
], createTask);

router.put('/:id', updateTask);
router.delete('/:id', deleteTask);
router.patch('/reorder', reorderTasks);

module.exports = router;
