import { body } from 'express-validator';
import Task from '../models/Task.js';
import Project from '../models/Project.js';
import { getAccessibleProject } from './projectController.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const taskRules = [
  body('title').trim().isLength({ min: 3, max: 120 }).withMessage('Title must contain 3–120 characters.'),
  body('description').optional().isLength({ max: 2000 }).withMessage('Description must be 2,000 characters or fewer.'),
  body('type').optional().isIn(['task', 'bug']).withMessage('Type must be task or bug.'),
  body('status').optional().isIn(['todo', 'in-progress', 'review', 'done']).withMessage('Invalid task status.'),
  body('priority').optional().isIn(['low', 'medium', 'high', 'urgent']).withMessage('Invalid priority.')
];
const populateTask = query => query.populate('reporter', 'name email').populate('assignee', 'name email').populate('comments.author', 'name email').populate('activity.actor', 'name email');

export const listTasks = asyncHandler(async (req, res) => {
  const project = await getAccessibleProject(req.params.projectId, req.user._id);
  if (!project) return res.status(404).json({ message: 'Project not found.' });
  const filter = { project: project._id };
  if (req.query.status) filter.status = req.query.status;
  if (req.query.type) filter.type = req.query.type;
  if (req.query.priority) filter.priority = req.query.priority;
  if (req.query.search) filter.$or = [
    { title: { $regex: req.query.search, $options: 'i' } },
    { description: { $regex: req.query.search, $options: 'i' } }
  ];
  const tasks = await populateTask(Task.find(filter).sort({ updatedAt: -1 }));
  res.json({ tasks, project });
});

export const createTask = asyncHandler(async (req, res) => {
  const project = await getAccessibleProject(req.params.projectId, req.user._id);
  if (!project) return res.status(404).json({ message: 'Project not found.' });
  const { title, description = '', type = 'task', status = 'todo', priority = 'medium', assignee = null, dueDate = null } = req.body;
  if (assignee && !project.members.some(m => m.user._id?.toString() === assignee || m.user.toString?.() === assignee)) {
    return res.status(400).json({ message: 'Assignee must be a member of this project.' });
  }
  const task = await Task.create({ title, description, project: project._id, reporter: req.user._id, assignee: assignee || null, type, status, priority, dueDate: dueDate || null, activity: [{ action: 'created', detail: 'created this issue', actor: req.user._id }] });
  res.status(201).json({ task: await populateTask(Task.findById(task._id)) });
});

export const updateTask = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.taskId);
  if (!task) return res.status(404).json({ message: 'Task not found.' });
  const project = await getAccessibleProject(task.project, req.user._id);
  if (!project) return res.status(404).json({ message: 'Task not found.' });
  const allowed = ['title', 'description', 'type', 'status', 'priority', 'dueDate', 'assignee'];
  const changes = [];
  for (const field of allowed) {
    if (req.body[field] !== undefined && String(task[field] ?? '') !== String(req.body[field] ?? '')) {
      if (field === 'assignee' && req.body[field]) {
        const validMember = project.members.some(m => (m.user?._id || m.user).toString() === req.body[field]);
        if (!validMember) return res.status(400).json({ message: 'Assignee must be a member of this project.' });
      }
      task[field] = req.body[field] || (field === 'assignee' || field === 'dueDate' ? null : req.body[field]);
      changes.push(field === 'status' ? `moved this issue to ${req.body[field]}` : `updated ${field}`);
    }
  }
  if (changes.length) task.activity.push({ action: 'updated', detail: changes.join(', '), actor: req.user._id });
  await task.save();
  res.json({ task: await populateTask(Task.findById(task._id)) });
});

export const deleteTask = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.taskId);
  if (!task) return res.status(404).json({ message: 'Task not found.' });
  const project = await getAccessibleProject(task.project, req.user._id);
  if (!project) return res.status(404).json({ message: 'Task not found.' });
  await task.deleteOne();
  res.json({ message: 'Task deleted.' });
});

export const addComment = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.taskId);
  if (!task) return res.status(404).json({ message: 'Task not found.' });
  const project = await getAccessibleProject(task.project, req.user._id);
  if (!project) return res.status(404).json({ message: 'Task not found.' });
  const body = String(req.body.body || '').trim();
  if (!body || body.length > 1000) return res.status(400).json({ message: 'Comment must contain 1–1,000 characters.' });
  task.comments.push({ body, author: req.user._id });
  task.activity.push({ action: 'commented', detail: 'added a comment', actor: req.user._id });
  await task.save();
  res.status(201).json({ task: await populateTask(Task.findById(task._id)) });
});
