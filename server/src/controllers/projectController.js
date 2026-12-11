import { body } from 'express-validator';
import Project from '../models/Project.js';
import User from '../models/User.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const projectRules = [
  body('name').trim().isLength({ min: 2, max: 80 }).withMessage('Project name must contain 2–80 characters.'),
  body('key').trim().isLength({ min: 2, max: 8 }).matches(/^[a-zA-Z0-9]+$/).withMessage('Project key must be 2–8 letters or numbers.'),
  body('description').optional().isLength({ max: 500 }).withMessage('Description must be 500 characters or fewer.')
];

export async function getAccessibleProject(projectId, userId) {
  return Project.findOne({ _id: projectId, 'members.user': userId })
    .populate('owner', 'name email')
    .populate('members.user', 'name email');
}

export const listProjects = asyncHandler(async (req, res) => {
  const projects = await Project.find({ 'members.user': req.user._id })
    .populate('owner', 'name email').populate('members.user', 'name email').sort({ updatedAt: -1 });
  res.json({ projects });
});

export const createProject = asyncHandler(async (req, res) => {
  const { name, key, description = '', color = '#6959d8' } = req.body;
  const project = await Project.create({ name, key: key.toUpperCase(), description, color, owner: req.user._id, members: [{ user: req.user._id, role: 'owner' }] });
  const populated = await Project.findById(project._id).populate('owner', 'name email').populate('members.user', 'name email');
  res.status(201).json({ project: populated });
});

export const getProject = asyncHandler(async (req, res) => {
  const project = await getAccessibleProject(req.params.projectId, req.user._id);
  if (!project) return res.status(404).json({ message: 'Project not found.' });
  res.json({ project });
});

export const updateProject = asyncHandler(async (req, res) => {
  const project = await Project.findOne({ _id: req.params.projectId, owner: req.user._id });
  if (!project) return res.status(404).json({ message: 'Project not found or you are not the owner.' });
  const allowed = ['name', 'description', 'color'];
  for (const field of allowed) if (req.body[field] !== undefined) project[field] = req.body[field];
  await project.save();
  const populated = await getAccessibleProject(project._id, req.user._id);
  res.json({ project: populated });
});

export const deleteProject = asyncHandler(async (req, res) => {
  const project = await Project.findOneAndDelete({ _id: req.params.projectId, owner: req.user._id });
  if (!project) return res.status(404).json({ message: 'Project not found or you are not the owner.' });
  const { default: Task } = await import('../models/Task.js');
  await Task.deleteMany({ project: project._id });
  res.json({ message: 'Project and its tasks were deleted.' });
});

export const addMember = asyncHandler(async (req, res) => {
  const project = await Project.findOne({ _id: req.params.projectId, owner: req.user._id });
  if (!project) return res.status(404).json({ message: 'Project not found or you are not the owner.' });
  const email = String(req.body.email || '').toLowerCase().trim();
  const user = await User.findOne({ email });
  if (!user) return res.status(404).json({ message: 'No registered user was found with that email.' });
  if (project.members.some(m => m.user.toString() === user._id.toString())) return res.status(409).json({ message: 'This person is already a project member.' });
  project.members.push({ user: user._id, role: 'member' });
  await project.save();
  const populated = await getAccessibleProject(project._id, req.user._id);
  res.status(201).json({ project: populated });
});
