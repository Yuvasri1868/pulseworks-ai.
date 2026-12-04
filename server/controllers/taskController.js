const fs = require('fs');
const path = require('path');
const Task = require('../models/Task');
const { STATUSES, PRIORITIES } = require('../config/constants');

const UPLOAD_DIR = path.join(__dirname, '../uploads');

const removeFile = (filename) =>
  fs.unlink(path.join(UPLOAD_DIR, filename), () => {}); // ignore missing files

// Members see their own tasks, admins see every task
const scope = (req) => (req.user.role === 'admin' ? {} : { owner: req.user.id });

const findTask = async (req, res) => {
  const task = await Task.findOne({ _id: req.params.id, ...scope(req) });
  if (!task) res.status(404).json({ message: 'Task not found' });
  return task;
};

const pick = (body) => {
  const out = {};
  ['title', 'description', 'status', 'priority', 'dueDate'].forEach((k) => {
    if (body[k] !== undefined) out[k] = body[k] === '' ? null : body[k];
  });
  return out;
};

exports.list = async (req, res) => {
  const filter = scope(req);
  const { status, priority } = req.query;
  if (status && status !== 'All') {
    if (!STATUSES.includes(status)) return res.status(400).json({ message: 'Invalid status filter' });
    filter.status = status;
  }
  if (priority) {
    if (!PRIORITIES.includes(priority)) return res.status(400).json({ message: 'Invalid priority filter' });
    filter.priority = priority;
  }
  const tasks = await Task.find(filter).sort({ updatedAt: -1 });
  res.json({ tasks });
};

exports.create = async (req, res) => {
  const task = await Task.create({ ...pick(req.body), owner: req.user.id });
  res.status(201).json({ task });
};

exports.getOne = async (req, res) => {
  const task = await findTask(req, res);
  if (task) res.json({ task });
};

exports.update = async (req, res) => {
  const task = await findTask(req, res);
  if (!task) return;
  Object.assign(task, pick(req.body));
  await task.save(); // runs schema validators
  res.json({ task });
};

exports.remove = async (req, res) => {
  const task = await findTask(req, res);
  if (!task) return;
  task.attachments.forEach((a) => removeFile(a.filename));
  await task.deleteOne();
  res.json({ message: 'Task deleted' });
};

exports.addAttachment = async (req, res) => {
  const task = await findTask(req, res);
  if (!task) {
    if (req.file) removeFile(req.file.filename);
    return;
  }
  if (!req.file) return res.status(400).json({ message: 'No file uploaded' });
  task.attachments.push({
    originalName: req.file.originalname,
    filename: req.file.filename,
    mimeType: req.file.mimetype,
    size: req.file.size,
  });
  await task.save();
  res.status(201).json({ task });
};

exports.removeAttachment = async (req, res) => {
  const task = await findTask(req, res);
  if (!task) return;
  const att = task.attachments.id(req.params.attachmentId);
  if (!att) return res.status(404).json({ message: 'Attachment not found' });
  removeFile(att.filename);
  att.deleteOne();
  await task.save();
  res.json({ task });
};

// ---- Simulated AI features (no external API needed) ----
exports.summarise = async (req, res) => {
  const task = await findTask(req, res);
  if (!task) return;
  const desc = (task.description || '').trim();
  const files = task.attachments.map((a) => a.originalName);
  const parts = [
    `"${task.title}" is a ${task.priority.toLowerCase()}-priority task currently marked ${task.status}.`,
    task.dueDate ? `It is due on ${task.dueDate.toDateString()}.` : 'No due date has been set.',
    desc ? `Scope: ${desc.length > 220 ? desc.slice(0, 220) + '…' : desc}` : 'No description has been provided yet.',
    files.length ? `Supporting files: ${files.join(', ')}.` : 'No attachments yet.',
  ];
  res.json({ summary: parts.join(' ') });
};

exports.ask = async (req, res) => {
  const task = await findTask(req, res);
  if (!task) return;
  const question = (req.body.question || '').trim();
  if (!question) return res.status(400).json({ message: 'Question is required' });

  const q = question.toLowerCase();
  const words = q.split(/\W+/).filter((w) => w.length > 3);
  const docs = task.attachments.map((a) => a.originalName);
  const hit = docs.filter((d) => words.some((w) => d.toLowerCase().includes(w)));
  const sources = hit.length ? hit : docs;

  let answer;
  if (/due|deadline|when/.test(q))
    answer = task.dueDate ? `This task is due on ${task.dueDate.toDateString()}.` : 'No due date is set for this task.';
  else if (/status|progress/.test(q))
    answer = `The task is currently "${task.status}" with ${task.priority} priority.`;
  else if (task.description)
    answer = `Based on the task notes: ${task.description.slice(0, 200)}${task.description.length > 200 ? '…' : ''}`;
  else answer = 'I could not find relevant details in this task yet. Try adding a description or attachments.';

  res.json({ answer, sources });
};
