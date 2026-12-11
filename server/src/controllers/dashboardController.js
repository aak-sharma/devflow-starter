import Project from '../models/Project.js';
import Task from '../models/Task.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getDashboard = asyncHandler(async (req, res) => {
  const projects = await Project.find({ 'members.user': req.user._id }).select('_id name key color');
  const projectIds = projects.map(p => p._id);
  const [total, done, inProgress, review, bugs, overdue, myTasks, recentTasks] = await Promise.all([
    Task.countDocuments({ project: { $in: projectIds } }),
    Task.countDocuments({ project: { $in: projectIds }, status: 'done' }),
    Task.countDocuments({ project: { $in: projectIds }, status: 'in-progress' }),
    Task.countDocuments({ project: { $in: projectIds }, status: 'review' }),
    Task.countDocuments({ project: { $in: projectIds }, type: 'bug', status: { $ne: 'done' } }),
    Task.countDocuments({ project: { $in: projectIds }, dueDate: { $lt: new Date() }, status: { $ne: 'done' } }),
    Task.countDocuments({ project: { $in: projectIds }, assignee: req.user._id, status: { $ne: 'done' } }),
    Task.find({ project: { $in: projectIds } }).sort({ updatedAt: -1 }).limit(6).populate('project', 'name key color').populate('assignee', 'name').populate('reporter', 'name')
  ]);
  res.json({ stats: { projects: projects.length, total, done, inProgress, review, bugs, overdue, myTasks }, recentTasks });
});
