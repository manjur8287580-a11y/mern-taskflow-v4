const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const Task = require('./models/Task');

const app = express();
app.use(cors());
app.use(express.json());

// Seeded in-memory fallback when MONGODB_URI is not configured
let memoryTasks = [
  {
    _id: '1',
    title: 'Design MERN REST API Endpoints',
    description: 'Create Express routes for tasks CRUD with validation.',
    category: 'Dev',
    priority: 'High',
    status: 'Done',
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
  },
  {
    _id: '2',
    title: 'Connect MongoDB Atlas & Mongoose Schema',
    description: 'Configure Task schema with category, priority, and status enums.',
    category: 'Dev',
    priority: 'High',
    status: 'In Progress',
    createdAt: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    _id: '3',
    title: 'Build React Dashboard UI',
    description: 'Add live filters, search bar, and status toggle cards.',
    category: 'Work',
    priority: 'Medium',
    status: 'Todo',
    createdAt: new Date().toISOString(),
  },
];
let nextId = 4;

let dbConnected = false;
let dbPromise = null;

async function ensureDb() {
  if (dbConnected && mongoose.connection.readyState === 1) return true;
  const uri = process.env.MONGODB_URI;
  if (!uri) return false;
  if (!dbPromise) {
    dbPromise = mongoose
      .connect(uri, { serverSelectionTimeoutMS: 4000 })
      .then(() => {
        dbConnected = true;
        return true;
      })
      .catch(() => {
        dbConnected = false;
        dbPromise = null;
        return false;
      });
  }
  return dbPromise;
}

app.get('/api/health', async (_req, res) => {
  const usingMongo = await ensureDb();
  const count = usingMongo ? await Task.countDocuments() : memoryTasks.length;
  res.json({
    ok: true,
    version: 'v4.0.0',
    stack: 'MERN (MongoDB, Express, React, Node.js)',
    database: usingMongo ? 'MongoDB Connected' : 'In-Memory Demo Mode (set MONGODB_URI for Atlas)',
    totalTasks: count,
    timestamp: new Date().toISOString(),
  });
});

app.get('/api/tasks', async (req, res) => {
  try {
    const usingMongo = await ensureDb();
    const { status, priority, search } = req.query;

    if (usingMongo) {
      const filter = {};
      if (status && status !== 'All') filter.status = status;
      if (priority && priority !== 'All') filter.priority = priority;
      if (search && search.trim()) {
        const regex = new RegExp(search.trim(), 'i');
        filter.$or = [{ title: regex }, { description: regex }, { category: regex }];
      }
      const tasks = await Task.find(filter).sort({ createdAt: -1 });
      return res.json(tasks);
    }

    let list = [...memoryTasks];
    if (status && status !== 'All') list = list.filter((t) => t.status === status);
    if (priority && priority !== 'All') list = list.filter((t) => t.priority === priority);
    if (search && search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q) ||
          t.category.toLowerCase().includes(q)
      );
    }
    list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    return res.json(list);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

app.post('/api/tasks', async (req, res) => {
  try {
    const { title, description = '', category = 'Dev', priority = 'Medium', status = 'Todo' } = req.body;
    if (!title || !title.trim()) {
      return res.status(400).json({ error: 'Task title is required.' });
    }

    const usingMongo = await ensureDb();
    if (usingMongo) {
      const created = await Task.create({
        title: title.trim(),
        description: description.trim(),
        category,
        priority,
        status,
      });
      return res.status(201).json(created);
    }

    const created = {
      _id: String(nextId++),
      title: title.trim(),
      description: description.trim(),
      category,
      priority,
      status,
      createdAt: new Date().toISOString(),
    };
    memoryTasks.unshift(created);
    return res.status(201).json(created);
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
});

app.patch('/api/tasks/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updates = {};
    for (const key of ['title', 'description', 'category', 'priority', 'status']) {
      if (req.body[key] !== undefined) updates[key] = req.body[key];
    }

    const usingMongo = await ensureDb();
    if (usingMongo) {
      const updated = await Task.findByIdAndUpdate(id, updates, { new: true, runValidators: true });
      if (!updated) return res.status(404).json({ error: 'Task not found.' });
      return res.json(updated);
    }

    const idx = memoryTasks.findIndex((t) => t._id === id);
    if (idx === -1) return res.status(404).json({ error: 'Task not found.' });
    memoryTasks[idx] = { ...memoryTasks[idx], ...updates };
    return res.json(memoryTasks[idx]);
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
});

app.delete('/api/tasks/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const usingMongo = await ensureDb();
    if (usingMongo) {
      const deleted = await Task.findByIdAndDelete(id);
      if (!deleted) return res.status(404).json({ error: 'Task not found.' });
      return res.json({ deleted: true, id });
    }

    const before = memoryTasks.length;
    memoryTasks = memoryTasks.filter((t) => t._id !== id);
    if (memoryTasks.length === before) return res.status(404).json({ error: 'Task not found.' });
    return res.json({ deleted: true, id });
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
});

module.exports = app;
